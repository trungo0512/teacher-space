import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function findHeadlessBrowser() {
  if (process.platform === 'win32') {
    const localApp = process.env.LOCALAPPDATA || '';
    const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const pf = process.env.ProgramFiles || 'C:\\Program Files';
    const candidates = [
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      localApp ? path.join(localApp, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
      localApp ? path.join(localApp, 'Microsoft', 'Edge', 'Application', 'msedge.exe') : ''
    ].filter(Boolean);
    return candidates.find((p) => fs.existsSync(p)) || '';
  }

  const unixCandidates = [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ];
  return unixCandidates.find((p) => fs.existsSync(p)) || '';
}

function runBrowserPrint(browserPath, headlessFlag, htmlFileUrl, pdfPath, userDataDir) {
  return new Promise((resolve, reject) => {
    const args = [
      headlessFlag,
      '--disable-gpu',
      '--no-sandbox',
      '--disable-extensions',
      '--run-all-compositor-stages-before-draw',
      '--no-pdf-header-footer',
      '--print-to-pdf-no-header',
      `--user-data-dir=${userDataDir}`,
      `--print-to-pdf=${pdfPath}`,
      htmlFileUrl
    ];
    const child = spawn(browserPath, args, {
      stdio: ['ignore', 'ignore', 'pipe'],
      windowsHide: true
    });
    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch {}
      reject(new Error('PDF export timed out.'));
    }, 35000);

    child.stderr?.on('data', (chunk) => {
      if (stderr.length < 1500) stderr += chunk.toString('utf8');
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0 && fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 200) {
        resolve();
      } else {
        reject(new Error(stderr.trim() || `Browser exited with code ${code}`));
      }
    });
  });
}

export async function renderHtmlToPdfBuffer(htmlString) {
  const browserPath = findHeadlessBrowser();
  if (!browserPath) {
    const err = new Error('Chrome or Edge binary not found for direct PDF export.');
    err.code = 'NO_BROWSER';
    throw err;
  }

  const stamp = `${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
  const tmpDir = path.join(os.tmpdir(), `dk_note_pdf_${stamp}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const htmlPath = path.join(tmpDir, 'document.html');
  const pdfPath = path.join(tmpDir, 'output.pdf');
  const userDataDir = path.join(tmpDir, 'profile');

  try {
    fs.writeFileSync(htmlPath, String(htmlString || ''), 'utf8');
    const htmlUrl = pathToFileURL(htmlPath).href;
    try {
      await runBrowserPrint(browserPath, '--headless=new', htmlUrl, pdfPath, userDataDir);
    } catch {
      await runBrowserPrint(browserPath, '--headless', htmlUrl, pdfPath, userDataDir);
    }
    return fs.readFileSync(pdfPath);
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  }
}
