import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

let bootPromise = null;

async function isOllamaReachable(host = 'http://127.0.0.1:11434') {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 2000);
  try {
    const resp = await fetch(`${host.replace(/\/+$/, '')}/api/tags`, {
      method: 'GET',
      redirect: 'error',
      signal: ac.signal
    });
    return resp.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function isOllamaProcessRunningWindows() {
  if (process.platform !== 'win32') return false;
  try {
    const res = spawnSync('tasklist', ['/FI', 'IMAGENAME eq ollama.exe', '/NH'], {
      encoding: 'utf8',
      timeout: 2500,
      windowsHide: true
    });
    return res.status === 0 && /ollama\.exe/i.test(res.stdout || '');
  } catch {
    return false;
  }
}

function findOllamaBinary() {
  const candidates = process.platform === 'win32'
    ? [
        'D:\\Ollama\\ollama.exe',
        path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Ollama', 'ollama.exe'),
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Ollama', 'ollama.exe')
      ]
    : ['/usr/local/bin/ollama', '/opt/homebrew/bin/ollama', '/usr/bin/ollama'];

  for (const cand of candidates) {
    if (cand && fs.existsSync(cand)) return cand;
  }

  try {
    const cmd = process.platform === 'win32' ? 'where.exe' : 'which';
    const res = spawnSync(cmd, ['ollama'], {
      encoding: 'utf8',
      timeout: 2500,
      windowsHide: true
    });
    if (res.status === 0 && res.stdout) {
      const firstLine = res.stdout.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
      if (firstLine && fs.existsSync(firstLine)) return firstLine;
    }
  } catch {}

  return '';
}

export function ensureOllamaRunning({ host = 'http://127.0.0.1:11434' } = {}) {
  if (bootPromise) return bootPromise;

  bootPromise = (async () => {
    if (await isOllamaReachable(host)) {
      console.log(`[OLLAMA] Already running at ${host}`);
      return { running: true, started: false };
    }

    if (isOllamaProcessRunningWindows()) {
      console.log('[OLLAMA] Process ollama.exe is already running.');
      return { running: true, started: false };
    }

    const bin = findOllamaBinary();
    if (!bin) {
      console.log('[OLLAMA] Not installed on this machine (skipping auto-start).');
      return { running: false, installed: false };
    }

    try {
      const isWin = process.platform === 'win32';
      // On Windows, detached:true forces CREATE_NEW_CONSOLE and overrides windowsHide:true,
      // causing visible terminal flashes. Keep detached:false so ollama.exe stays hidden.
      const child = spawn(bin, ['serve'], {
        detached: !isWin,
        stdio: 'ignore',
        windowsHide: true
      });
      if (isWin) {
        process.once('exit', () => {
          try {
            if (!child.killed) child.kill();
          } catch {}
        });
      } else {
        child.unref();
      }
      console.log(`[OLLAMA] Started background service via ${bin}`);
      return { running: true, started: true, binary: bin };
    } catch (err) {
      console.warn(`[OLLAMA] Could not auto-start (${err?.message || 'spawn error'}).`);
      return { running: false, started: false, error: err?.message || 'spawn error' };
    }
  })();

  return bootPromise;
}
