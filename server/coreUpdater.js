import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import {
  APP_DIR,
  CORE_DIR,
  IS_DESKTOP_SHELL,
  UPDATE_REPO,
  readAppVersion
} from './runtimePaths.js';
import { guardRequest, resolveSafeChildPath, sendJsonError } from './securityGuard.js';

export const RESTART_FOR_UPDATE_EXIT_CODE = 42;
const MAX_CORE_ZIP_BYTES = 80 * 1024 * 1024;
const CHECK_CACHE_TTL_MS = 10 * 60 * 1000;

let cachedCheck = null;
let cachedAt = 0;
let applyInProgress = false;

function parseSemver(v) {
  const clean = String(v || '').trim().replace(/^v/i, '');
  const parts = clean.split('-')[0].split('.').map((n) => Number.parseInt(n, 10));
  if (parts.length < 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
    return null;
  }
  return parts.slice(0, 3);
}

export function isNewerVersion(candidate, current) {
  const a = parseSemver(candidate);
  const b = parseSemver(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i += 1) {
    if (a[i] > b[i]) return true;
    if (a[i] < b[i]) return false;
  }
  return false;
}

function isAllowedReleaseUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    if (host === 'github.com') {
      return u.pathname.toLowerCase().startsWith(`/${UPDATE_REPO.toLowerCase()}/releases/`);
    }
    return host === 'objects.githubusercontent.com' || host.endsWith('.githubusercontent.com');
  } catch {
    return false;
  }
}

function sendJsonOk(res, payload) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ ok: true, ...payload }));
}

function readCurrentManifest() {
  if (!CORE_DIR) return null;
  const manifestPath = path.join(CORE_DIR, 'current.json');
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch {
    return null;
  }
}

function writeCurrentManifestAtomic(nextState) {
  if (!CORE_DIR) throw new Error('CORE_DIR is not configured.');
  fs.mkdirSync(CORE_DIR, { recursive: true });
  const target = path.join(CORE_DIR, 'current.json');
  const tmp = `${target}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(nextState, null, 2), 'utf8');
  fs.renameSync(tmp, target);
}

async function fetchLatestManifest(force = false) {
  const now = Date.now();
  if (!force && cachedCheck && now - cachedAt < CHECK_CACHE_TTL_MS) {
    return cachedCheck;
  }

  const currentVersion = readAppVersion();
  const manifestUrl = `https://github.com/${UPDATE_REPO}/releases/latest/download/latest-core.json`;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 12000);

  try {
    const resp = await fetch(manifestUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: ac.signal,
      headers: {
        'User-Agent': `DuKich-TeacherSpace/${currentVersion}`,
        Accept: 'application/json'
      }
    });

    if (resp.status === 404) {
      const result = {
        currentVersion,
        latestVersion: currentVersion,
        updateAvailable: false,
        notes: '',
        publishedAt: '',
        downloadUrl: '',
        sha256: ''
      };
      cachedCheck = result;
      cachedAt = now;
      return result;
    }

    if (!resp.ok) {
      throw new Error(`Update check failed with HTTP ${resp.status}`);
    }

    const data = await resp.json();
    const latestVersion = String(data?.version || '').trim();
    const downloadUrl = String(data?.url || '').trim();
    const sha256 = String(data?.sha256 || '').trim().toLowerCase();
    const updateAvailable = Boolean(
      latestVersion &&
      downloadUrl &&
      isAllowedReleaseUrl(downloadUrl) &&
      /^[a-f0-9]{64}$/.test(sha256) &&
      isNewerVersion(latestVersion, currentVersion)
    );

    const result = {
      currentVersion,
      latestVersion: latestVersion || currentVersion,
      updateAvailable,
      notes: String(data?.notes || '').trim().slice(0, 600),
      publishedAt: String(data?.publishedAt || '').trim(),
      downloadUrl,
      sha256
    };
    cachedCheck = result;
    cachedAt = now;
    return result;
  } finally {
    clearTimeout(timer);
  }
}

async function downloadAndVerifyZip(url, expectedSha256) {
  if (!isAllowedReleaseUrl(url)) {
    throw new Error('Blocked update download URL outside the configured GitHub repository.');
  }

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 120000);
  try {
    const resp = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: ac.signal,
      headers: {
        'User-Agent': `DuKich-TeacherSpace/${readAppVersion()}`
      }
    });
    if (!resp.ok) {
      throw new Error(`Download failed with HTTP ${resp.status}`);
    }

    const arrayBuf = await resp.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_CORE_ZIP_BYTES) {
      throw new Error('Downloaded update archive size is out of bounds.');
    }

    const buffer = Buffer.from(arrayBuf);
    const actualSha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    if (actualSha256 !== expectedSha256) {
      throw new Error('Update archive checksum mismatch. Aborting installation.');
    }

    return buffer;
  } finally {
    clearTimeout(timer);
  }
}

async function extractCoreArchive(zipBuffer, targetDir) {
  const zip = await JSZip.loadAsync(zipBuffer);
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });

  const entries = Object.values(zip.files);
  for (const entry of entries) {
    const cleanRel = String(entry.name || '').replace(/\\/g, '/').replace(/^\/+/, '');
    if (!cleanRel || cleanRel.includes('\0')) continue;

    const destPath = resolveSafeChildPath(targetDir, cleanRel);
    if (!destPath) {
      throw new Error(`Invalid archive entry path: ${cleanRel}`);
    }

    if (entry.dir) {
      fs.mkdirSync(destPath, { recursive: true });
      continue;
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    const content = await entry.async('nodebuffer');
    fs.writeFileSync(destPath, content);
  }

  const hasIndex = fs.existsSync(path.join(targetDir, 'dist', 'index.html'));
  const hasServer = fs.existsSync(path.join(targetDir, 'server.bundle.mjs'));
  if (!hasIndex || !hasServer) {
    fs.rmSync(targetDir, { recursive: true, force: true });
    throw new Error('Update archive is missing required dist/index.html or server.bundle.mjs.');
  }
}

export function handleCoreUpdaterRequest(req, res, urlPath) {
  if (!urlPath.startsWith('/@api/updater/')) return false;

  if (urlPath === '/@api/updater/status') {
    if (!guardRequest(req, res, { requireToken: false, allowedMethods: ['GET'] })) return true;
    sendJsonOk(res, {
      desktopShell: IS_DESKTOP_SHELL,
      canSelfUpdate: Boolean(IS_DESKTOP_SHELL && CORE_DIR),
      currentVersion: readAppVersion(),
      repo: UPDATE_REPO,
      appDir: APP_DIR,
      applying: applyInProgress
    });
    return true;
  }

  if (urlPath === '/@api/updater/check') {
    if (!guardRequest(req, res, { requireToken: false, allowedMethods: ['GET'] })) return true;
    const force = req.url?.includes('force=1') || false;
    fetchLatestManifest(force)
      .then((info) => {
        sendJsonOk(res, {
          desktopShell: IS_DESKTOP_SHELL,
          canSelfUpdate: Boolean(IS_DESKTOP_SHELL && CORE_DIR),
          ...info
        });
      })
      .catch((err) => {
        sendJsonError(res, 502, err?.message || 'Unable to check for updates right now.');
      });
    return true;
  }

  if (urlPath === '/@api/updater/apply') {
    if (!guardRequest(req, res, { requireToken: true, allowedMethods: ['POST'] })) return true;
    if (!IS_DESKTOP_SHELL || !CORE_DIR) {
      sendJsonError(res, 400, 'Automatic core updates are only available in the desktop app.');
      return true;
    }
    if (applyInProgress) {
      sendJsonError(res, 409, 'An update is already being installed.');
      return true;
    }

    applyInProgress = true;
    (async () => {
      try {
        const info = await fetchLatestManifest(true);
        if (!info.updateAvailable) {
          applyInProgress = false;
          sendJsonOk(res, { updated: false, message: 'Already on the latest version.', version: info.currentVersion });
          return;
        }

        const safeTag = `v${info.latestVersion.replace(/[^0-9A-Za-z._-]/g, '')}`;
        const versionsDir = path.join(CORE_DIR, 'versions');
        const targetDir = resolveSafeChildPath(versionsDir, safeTag);
        if (!targetDir) {
          throw new Error('Invalid target version folder.');
        }

        const zipBuffer = await downloadAndVerifyZip(info.downloadUrl, info.sha256);
        await extractCoreArchive(zipBuffer, targetDir);

        const prevManifest = readCurrentManifest();
        const prevActive = prevManifest?.active || 'bundled';
        writeCurrentManifestAtomic({
          active: safeTag,
          previous: prevActive !== safeTag ? prevActive : prevManifest?.previous || 'bundled',
          pendingVerification: true,
          updatedAt: new Date().toISOString()
        });

        sendJsonOk(res, {
          updated: true,
          restartRequired: true,
          version: info.latestVersion
        });

        setTimeout(() => {
          process.exit(RESTART_FOR_UPDATE_EXIT_CODE);
        }, 450);
      } catch (err) {
        applyInProgress = false;
        console.error('[UPDATER] Apply failed:', err);
        sendJsonError(res, 500, err?.message || 'Failed to apply update.');
      }
    })();
    return true;
  }

  return false;
}
