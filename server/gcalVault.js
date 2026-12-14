import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const MAX_GCAL_FEEDS = 2;

const GCAL_VAULT_AAD = Buffer.from('dk-studio-gcal-vault-v1', 'utf8');
const DPAPI_ENTROPY_B64 = Buffer.from('TeacherSpace-GcalVault-v1', 'utf8').toString('base64');

function resolveDefaultVaultDir() {
  const base = process.env.LOCALAPPDATA || path.join(os.homedir(), '.config');
  return path.join(base, 'TeacherSpace');
}

function dpapiProtectWindows(rawBuf) {
  const script = [
    '$ErrorActionPreference = "Stop"',
    'Add-Type -AssemblyName System.Security',
    '$inB64 = [Console]::In.ReadToEnd().Trim()',
    '$bytes = [Convert]::FromBase64String($inB64)',
    `$ent = [Convert]::FromBase64String('${DPAPI_ENTROPY_B64}')`,
    '$prot = [System.Security.Cryptography.ProtectedData]::Protect($bytes, $ent, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)',
    '[Console]::Out.Write([Convert]::ToBase64String($prot))'
  ].join('; ');

  const res = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', script],
    {
      input: rawBuf.toString('base64'),
      encoding: 'utf8',
      timeout: 10000,
      windowsHide: true
    }
  );
  if (res.status !== 0 || !res.stdout) {
    throw new Error('Windows DPAPI protection failed.');
  }
  return res.stdout.trim();
}

function dpapiUnprotectWindows(wrappedB64) {
  const script = [
    '$ErrorActionPreference = "Stop"',
    'Add-Type -AssemblyName System.Security',
    '$inB64 = [Console]::In.ReadToEnd().Trim()',
    '$bytes = [Convert]::FromBase64String($inB64)',
    `$ent = [Convert]::FromBase64String('${DPAPI_ENTROPY_B64}')`,
    '$raw = [System.Security.Cryptography.ProtectedData]::Unprotect($bytes, $ent, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)',
    '[Console]::Out.Write([Convert]::ToBase64String($raw))'
  ].join('; ');

  const res = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', script],
    {
      input: String(wrappedB64 || '').trim(),
      encoding: 'utf8',
      timeout: 10000,
      windowsHide: true
    }
  );
  if (res.status !== 0 || !res.stdout) {
    throw new Error('Windows DPAPI unprotect failed.');
  }
  return Buffer.from(res.stdout.trim(), 'base64');
}

function readOrCreatePosixKek(vaultDir) {
  const kekPath = path.join(vaultDir, 'gcal-master.key');
  if (fs.existsSync(kekPath)) {
    const raw = fs.readFileSync(kekPath, 'utf8').trim();
    const buf = Buffer.from(raw, 'base64');
    if (buf.length === 32) return buf;
  }
  fs.mkdirSync(vaultDir, { recursive: true, mode: 0o700 });
  const fresh = crypto.randomBytes(32);
  fs.writeFileSync(kekPath, fresh.toString('base64') + '\n', { encoding: 'utf8', mode: 0o600 });
  return fresh;
}

function wrapDek(dek, vaultDir) {
  if (process.platform === 'win32') {
    return { mode: 'dpapi-currentuser', blob: dpapiProtectWindows(dek) };
  }
  const kek = readOrCreatePosixKek(vaultDir);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', kek, iv);
  cipher.setAAD(GCAL_VAULT_AAD);
  const enc = Buffer.concat([cipher.update(dek), cipher.final()]);
  return {
    mode: 'posix-kek',
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    blob: enc.toString('base64')
  };
}

function unwrapDek(wrapObj, vaultDir) {
  if (!wrapObj || typeof wrapObj !== 'object') throw new Error('Invalid key wrapper.');
  if (wrapObj.mode === 'dpapi-currentuser') {
    if (process.platform !== 'win32') throw new Error('DPAPI vault cannot be opened on non-Windows host.');
    return dpapiUnprotectWindows(wrapObj.blob);
  }
  const kek = readOrCreatePosixKek(vaultDir);
  const decipher = crypto.createDecipheriv('aes-256-gcm', kek, Buffer.from(wrapObj.iv, 'base64'));
  decipher.setAAD(GCAL_VAULT_AAD);
  decipher.setAuthTag(Buffer.from(wrapObj.tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(wrapObj.blob, 'base64')), decipher.final()]);
}

function encryptText(secretText, vaultDir) {
  const dek = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', dek, iv);
  cipher.setAAD(GCAL_VAULT_AAD);
  const payload = Buffer.from(JSON.stringify({ url: secretText }), 'utf8');
  const ciphertext = Buffer.concat([cipher.update(payload), cipher.final()]);
  const tag = cipher.getAuthTag();
  const wrap = wrapDek(dek, vaultDir);
  dek.fill(0);
  return {
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ciphertext: ciphertext.toString('base64'),
    wrap
  };
}

function decryptText(secretObj, vaultDir) {
  if (!secretObj || secretObj.alg !== 'aes-256-gcm') return '';
  const dek = unwrapDek(secretObj.wrap, vaultDir);
  const decipher = crypto.createDecipheriv('aes-256-gcm', dek, Buffer.from(secretObj.iv, 'base64'));
  decipher.setAAD(GCAL_VAULT_AAD);
  decipher.setAuthTag(Buffer.from(secretObj.tag, 'base64'));
  const pt = Buffer.concat([
    decipher.update(Buffer.from(secretObj.ciphertext, 'base64')),
    decipher.final()
  ]);
  const parsed = JSON.parse(pt.toString('utf8'));
  return String(parsed?.url || '');
}

function normalizeColor(val, fallback = '#0EA5E9') {
  const s = String(val || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : fallback;
}

export function validateGoogleIcsUrl(rawUrl) {
  const val = String(rawUrl || '').trim();
  if (!val) return { ok: false, error: 'Please paste your Google Calendar Secret iCal URL.' };
  let parsed;
  try {
    parsed = new URL(val);
  } catch {
    return { ok: false, error: 'Invalid URL format.' };
  }
  if (parsed.protocol !== 'https:') {
    return { ok: false, error: 'Google Calendar URL must use https://.' };
  }
  if (parsed.hostname.toLowerCase() !== 'calendar.google.com') {
    return { ok: false, error: 'Only calendar.google.com Secret iCal (.ics) links are allowed.' };
  }
  if (!parsed.pathname.startsWith('/calendar/ical/') || !parsed.pathname.endsWith('.ics')) {
    return { ok: false, error: 'URL must be a Google Calendar iCal feed ending in .ics.' };
  }
  return { ok: true, normalizedUrl: parsed.toString() };
}

export function createGcalVault({ vaultDir = resolveDefaultVaultDir(), filename = 'gcal-vault.v1.json' } = {}) {
  const vaultPath = path.join(vaultDir, filename);
  let loaded = false;
  const memoryUrls = new Map();
  let state = { feeds: [] };

  const hydrateUrl = (feed) => {
    if (!feed || !feed.id) return '';
    const hit = memoryUrls.get(feed.id);
    if (hit) return hit;
    if (!feed.secret) return '';
    try {
      const url = decryptText(feed.secret, vaultDir);
      if (url) memoryUrls.set(feed.id, url);
      return url;
    } catch {
      return '';
    }
  };

  const ensureLoaded = () => {
    if (loaded) return;
    loaded = true;
    if (!fs.existsSync(vaultPath)) {
      state = { feeds: [] };
      return;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
      const list = Array.isArray(parsed?.feeds) ? parsed.feeds.slice(0, MAX_GCAL_FEEDS) : [];
      state = {
        feeds: list
          .map((item, idx) => ({
            id: String(item?.id || `gc_${idx + 1}`).trim() || `gc_${idx + 1}`,
            label: String(item?.label || 'Google Calendar').trim().slice(0, 50) || 'Google Calendar',
            color: normalizeColor(item?.color, idx === 0 ? '#0EA5E9' : '#10B981'),
            autoSyncMinutes: Math.max(5, Math.min(120, Number(item?.autoSyncMinutes) || 15)),
            syncRangeMode: item?.syncRangeMode === 'custom' ? 'custom' : 'default',
            syncFromDate: /^\d{4}-\d{2}-\d{2}$/.test(String(item?.syncFromDate || '')) ? String(item.syncFromDate) : '',
            enabled: item?.enabled !== false,
            secret: item?.secret || null,
            updatedAt: String(item?.updatedAt || new Date().toISOString())
          }))
          .filter((f) => Boolean(f.secret))
      };
      state.feeds.forEach((f) => hydrateUrl(f));
    } catch {
      state = { feeds: [] };
    }
  };

  const writeDisk = () => {
    fs.mkdirSync(vaultDir, { recursive: true, mode: 0o700 });
    const tmpPath = `${vaultPath}.tmp`;
    fs.writeFileSync(
      tmpPath,
      JSON.stringify(
        {
          version: 1,
          feeds: state.feeds,
          updatedAt: new Date().toISOString()
        },
        null,
        2
      ),
      { encoding: 'utf8', mode: 0o600 }
    );
    fs.renameSync(tmpPath, vaultPath);
  };

  const getPublicConfig = () => {
    ensureLoaded();
    const feeds = state.feeds.map((f) => ({
      id: f.id,
      label: f.label,
      color: f.color,
      autoSyncMinutes: f.autoSyncMinutes,
      syncRangeMode: f.syncRangeMode || 'default',
      syncFromDate: f.syncFromDate || '',
      enabled: f.enabled,
      hasUrl: Boolean(memoryUrls.get(f.id) || f.secret),
      updatedAt: f.updatedAt
    }));
    return {
      configured: feeds.some((f) => f.enabled && f.hasUrl),
      maxFeeds: MAX_GCAL_FEEDS,
      feeds
    };
  };

  const resolveFeeds = () => {
    ensureLoaded();
    return state.feeds
      .filter((f) => f.enabled)
      .map((f) => ({
        id: f.id,
        label: f.label,
        color: f.color,
        autoSyncMinutes: f.autoSyncMinutes,
        syncRangeMode: f.syncRangeMode || 'default',
        syncFromDate: f.syncFromDate || '',
        icsUrl: hydrateUrl(f)
      }))
      .filter((f) => Boolean(f.icsUrl));
  };

  const saveFeed = (payload = {}) => {
    ensureLoaded();
    const cleanId = String(payload.id || '').trim();
    const existingIdx = cleanId ? state.feeds.findIndex((f) => f.id === cleanId) : -1;
    const existing = existingIdx >= 0 ? state.feeds[existingIdx] : null;

    if (!existing && state.feeds.length >= MAX_GCAL_FEEDS) {
      throw new Error(`Maximum ${MAX_GCAL_FEEDS} Google Calendar feeds supported.`);
    }

    const rawUrl = typeof payload.icsUrl === 'string' ? payload.icsUrl.trim() : '';
    let nextUrl = existing ? hydrateUrl(existing) : '';
    let nextSecret = existing?.secret || null;

    if (rawUrl) {
      const check = validateGoogleIcsUrl(rawUrl);
      if (!check.ok) throw new Error(check.error);
      nextUrl = check.normalizedUrl;
      nextSecret = encryptText(nextUrl, vaultDir);
    } else if (!nextUrl || !nextSecret) {
      throw new Error('Please paste your Google Calendar Secret iCal (.ics) URL.');
    }

    const rawRangeMode = payload.syncRangeMode ?? existing?.syncRangeMode ?? 'default';
    const syncRangeMode = rawRangeMode === 'custom' ? 'custom' : 'default';
    const rawFromDate = String(payload.syncFromDate ?? existing?.syncFromDate ?? '').trim();
    const syncFromDate =
      syncRangeMode === 'custom' && /^\d{4}-\d{2}-\d{2}$/.test(rawFromDate)
        ? rawFromDate
        : '';

    const id = existing?.id || `gc_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
    const saved = {
      id,
      label: String(payload.label || existing?.label || 'Google Calendar').trim().slice(0, 50) || 'Google Calendar',
      color: normalizeColor(payload.color || existing?.color, state.feeds.length === 0 ? '#0EA5E9' : '#10B981'),
      autoSyncMinutes: Math.max(5, Math.min(120, Number(payload.autoSyncMinutes ?? existing?.autoSyncMinutes) || 15)),
      syncRangeMode,
      syncFromDate,
      enabled: payload.enabled !== undefined ? Boolean(payload.enabled) : true,
      secret: nextSecret,
      updatedAt: new Date().toISOString()
    };

    if (existingIdx >= 0) state.feeds[existingIdx] = saved;
    else state.feeds.push(saved);

    if (nextUrl) memoryUrls.set(id, nextUrl);
    writeDisk();
    return getPublicConfig();
  };

  const deleteFeed = (id = '') => {
    ensureLoaded();
    const cleanId = String(id || '').trim();
    if (cleanId) {
      state.feeds = state.feeds.filter((f) => f.id !== cleanId);
      memoryUrls.delete(cleanId);
    } else {
      state.feeds = [];
      memoryUrls.clear();
    }
    if (state.feeds.length === 0) {
      try {
        if (fs.existsSync(vaultPath)) fs.unlinkSync(vaultPath);
      } catch {}
    } else {
      writeDisk();
    }
    return getPublicConfig();
  };

  return {
    getPublicConfig,
    resolveFeeds,
    saveFeed,
    deleteFeed
  };
}
