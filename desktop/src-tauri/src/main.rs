#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::fs;
use std::io::{Read, Write};
use std::net::TcpStream;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{Manager, RunEvent, Url};

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

const SERVER_PORT: u16 = 5288;
const RESTART_FOR_UPDATE_EXIT_CODE: i32 = 42;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CoreManifest {
    active: String,
    previous: String,
    #[serde(default)]
    pending_verification: bool,
    #[serde(default)]
    updated_at: String,
}

struct SidecarState {
    child: Mutex<Option<Child>>,
    shutting_down: AtomicBool,
}

impl SidecarState {
    fn new() -> Self {
        Self {
            child: Mutex::new(None),
            shutting_down: AtomicBool::new(false),
        }
    }

    fn kill_child(&self) {
        self.shutting_down.store(true, Ordering::SeqCst);
        if let Ok(mut guard) = self.child.lock() {
            if let Some(mut c) = guard.take() {
                let _ = c.kill();
                let _ = c.wait();
            }
        }
    }
}

fn copy_dir_recursive(src: &Path, dst: &Path) -> std::io::Result<()> {
    if !src.exists() {
        return Ok(());
    }
    fs::create_dir_all(dst)?;
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let ty = entry.file_type()?;
        let target = dst.join(entry.file_name());
        if ty.is_dir() {
            copy_dir_recursive(&entry.path(), &target)?;
        } else if ty.is_file() {
            fs::copy(entry.path(), target)?;
        }
    }
    Ok(())
}

fn resolve_data_dir() -> PathBuf {
    let base = dirs::document_dir()
        .or_else(dirs::home_dir)
        .unwrap_or_else(|| PathBuf::from("."));
    base.join("DuKichTeacherSpace")
}

fn resolve_core_dir() -> PathBuf {
    let base = dirs::data_local_dir()
        .or_else(dirs::home_dir)
        .unwrap_or_else(|| PathBuf::from("."));
    base.join("DuKichTeacherSpace").join("core")
}

fn read_manifest(core_dir: &Path) -> CoreManifest {
    let manifest_path = core_dir.join("current.json");
    if let Ok(raw) = fs::read_to_string(&manifest_path) {
        if let Ok(parsed) = serde_json::from_str::<CoreManifest>(&raw) {
            if !parsed.active.trim().is_empty() {
                return parsed;
            }
        }
    }
    CoreManifest {
        active: "bundled".to_string(),
        previous: "bundled".to_string(),
        pending_verification: false,
        updated_at: String::new(),
    }
}

fn write_manifest(core_dir: &Path, manifest: &CoreManifest) {
    let _ = fs::create_dir_all(core_dir);
    let target = core_dir.join("current.json");
    if let Ok(json) = serde_json::to_string_pretty(manifest) {
        let _ = fs::write(target, json);
    }
}

fn ensure_seeded(resource_dir: &Path, core_dir: &Path, data_dir: &Path) {
    let bundled_core_dst = core_dir.join("versions").join("bundled");
    let bundled_core_src = resource_dir.join("resources").join("seed").join("core");
    if !bundled_core_dst.join("server.bundle.mjs").exists() && bundled_core_src.exists() {
        let _ = copy_dir_recursive(&bundled_core_src, &bundled_core_dst);
    }

    let manifest_path = core_dir.join("current.json");
    if !manifest_path.exists() {
        write_manifest(
            core_dir,
            &CoreManifest {
                active: "bundled".to_string(),
                previous: "bundled".to_string(),
                pending_verification: false,
                updated_at: String::new(),
            },
        );
    }

    let decks_dst = data_dir.join("decks");
    let decks_src = resource_dir.join("resources").join("seed").join("decks");
    if !decks_dst.exists() && decks_src.exists() {
        let _ = copy_dir_recursive(&decks_src, &decks_dst);
    }
}

fn find_node_binary(resource_dir: &Path) -> PathBuf {
    #[cfg(target_os = "windows")]
    let bin_name = "node.exe";
    #[cfg(not(target_os = "windows"))]
    let bin_name = "node";

    let bundled = resource_dir
        .join("resources")
        .join("runtime")
        .join(bin_name);
    if bundled.exists() {
        return bundled;
    }
    PathBuf::from(bin_name)
}

fn check_health(port: u16) -> bool {
    let addr = format!("127.0.0.1:{}", port);
    if let Ok(mut stream) = TcpStream::connect_timeout(
        &addr.parse().unwrap(),
        Duration::from_millis(450),
    ) {
        let _ = stream.set_read_timeout(Some(Duration::from_millis(600)));
        let _ = stream.set_write_timeout(Some(Duration::from_millis(600)));
        let req = format!(
            "GET /@api/health HTTP/1.1\r\nHost: 127.0.0.1:{}\r\nConnection: close\r\n\r\n",
            port
        );
        if stream.write_all(req.as_bytes()).is_ok() {
            let mut buf = [0u8; 256];
            if let Ok(n) = stream.read(&mut buf) {
                let text = String::from_utf8_lossy(&buf[..n]);
                return text.starts_with("HTTP/1.1 200") || text.starts_with("HTTP/1.0 200");
            }
        }
    }
    false
}

fn wait_for_health(port: u16, timeout: Duration) -> bool {
    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        if check_health(port) {
            return true;
        }
        thread::sleep(Duration::from_millis(250));
    }
    false
}

fn spawn_node_server(
    node_bin: &Path,
    app_dir: &Path,
    data_dir: &Path,
    core_dir: &Path,
) -> std::io::Result<Child> {
    let entry = app_dir.join("server.bundle.mjs");
    let mut cmd = Command::new(node_bin);
    cmd.arg(&entry)
        .current_dir(app_dir)
        .env("DK_APP_DIR", app_dir)
        .env("DK_DATA_DIR", data_dir)
        .env("DK_CORE_DIR", core_dir)
        .env("DK_DESKTOP_SHELL", "1")
        .env("HOST", "127.0.0.1")
        .env("PORT", SERVER_PORT.to_string())
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());

    #[cfg(target_os = "windows")]
    {
        // CREATE_NO_WINDOW prevents any flashing console window on Windows.
        cmd.creation_flags(0x08000000);
    }

    cmd.spawn()
}

fn start_supervisor(
    app_handle: tauri::AppHandle,
    state: Arc<SidecarState>,
    resource_dir: PathBuf,
    core_dir: PathBuf,
    data_dir: PathBuf,
) {
    thread::spawn(move || {
        let node_bin = find_node_binary(&resource_dir);
        let mut navigated_once = false;

        loop {
            if state.shutting_down.load(Ordering::SeqCst) {
                break;
            }

            let mut manifest = read_manifest(&core_dir);
            let mut active_dir = core_dir.join("versions").join(&manifest.active);
            if !active_dir.join("server.bundle.mjs").exists() {
                manifest.active = "bundled".to_string();
                manifest.pending_verification = false;
                write_manifest(&core_dir, &manifest);
                active_dir = core_dir.join("versions").join("bundled");
            }

            match spawn_node_server(&node_bin, &active_dir, &data_dir, &core_dir) {
                Ok(child) => {
                    if let Ok(mut guard) = state.child.lock() {
                        *guard = Some(child);
                    }
                }
                Err(_) => {
                    thread::sleep(Duration::from_secs(2));
                    continue;
                }
            }

            let healthy = wait_for_health(SERVER_PORT, Duration::from_secs(12));
            if healthy {
                if manifest.pending_verification {
                    manifest.pending_verification = false;
                    write_manifest(&core_dir, &manifest);
                }
                if !navigated_once {
                    navigated_once = true;
                    if let Some(win) = app_handle.get_webview_window("main") {
                        if let Ok(url) = Url::parse(&format!("http://127.0.0.1:{}/", SERVER_PORT)) {
                            let _ = win.navigate(url);
                        }
                    }
                }
            } else if manifest.pending_verification && manifest.previous != manifest.active {
                // Automatic rollback if a newly applied core update fails to pass health check.
                if let Ok(mut guard) = state.child.lock() {
                    if let Some(mut c) = guard.take() {
                        let _ = c.kill();
                        let _ = c.wait();
                    }
                }
                let fallback = manifest.previous.clone();
                manifest.active = fallback;
                manifest.pending_verification = false;
                write_manifest(&core_dir, &manifest);
                continue;
            }

            // Wait until the sidecar exits (e.g., exit code 42 for update reload, or shutdown).
            let exit_code = loop {
                if state.shutting_down.load(Ordering::SeqCst) {
                    break None;
                }
                let status_opt = if let Ok(mut guard) = state.child.lock() {
                    if let Some(ref mut c) = *guard {
                        c.try_wait().ok().flatten()
                    } else {
                        break None;
                    }
                } else {
                    break None;
                };
                if let Some(status) = status_opt {
                    if let Ok(mut guard) = state.child.lock() {
                        *guard = None;
                    }
                    break status.code();
                }
                thread::sleep(Duration::from_millis(300));
            };

            if state.shutting_down.load(Ordering::SeqCst) {
                break;
            }

            if exit_code == Some(RESTART_FOR_UPDATE_EXIT_CODE) {
                thread::sleep(Duration::from_millis(300));
                continue;
            }

            // Unexpected crash: short backoff before restarting.
            thread::sleep(Duration::from_secs(1));
        }
    });
}

fn main() {
    let sidecar_state = Arc::new(SidecarState::new());
    let state_for_setup = Arc::clone(&sidecar_state);
    let state_for_run = Arc::clone(&sidecar_state);

    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(win) = app.get_webview_window("main") {
                let _ = win.show();
                let _ = win.unminimize();
                let _ = win.set_focus();
            }
        }))
        .setup(move |app| {
            let resource_dir = app
                .path()
                .resource_dir()
                .unwrap_or_else(|_| PathBuf::from("."));
            let core_dir = resolve_core_dir();
            let data_dir = resolve_data_dir();

            ensure_seeded(&resource_dir, &core_dir, &data_dir);

            let open_item = MenuItem::with_id(app, "open", "Open Teacher Space", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit Teacher Space", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open_item, &quit_item])?;

            let mut tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("Du Kich Teacher Space")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.unminimize();
                            let _ = win.set_focus();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            let _ = tray_builder.build(app);

            start_supervisor(
                app.handle().clone(),
                Arc::clone(&state_for_setup),
                resource_dir,
                core_dir,
                data_dir,
            );

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("Failed to build Du Kich Teacher Space desktop app");

    app.run(move |_app_handle, event| {
        if let RunEvent::Exit = event {
            state_for_run.kill_child();
        }
    });
}
