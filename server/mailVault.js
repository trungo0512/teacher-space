import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const MAIL_PROVIDER_PRESETS = {
  gmail: {
    id: 'gmail',
    label: 'Gmail',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    imapSecure: true,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    smtpSecure: true
  },
  icloud: {
    id: 'icloud',
    label: 'iCloud Mail',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    imapSecure: true,
    smtpHost: 'smtp.mail.me.com',
    smtpPort: 587,
    smtpSecure: false
  },
  yahoo: {
    id: 'yahoo',
    label: 'Yahoo Mail',
    imapHost: 'imap.mail.yahoo.com',
    imapPort: 993,
    imapSecure: true,
    smtpHost: 'smtp.mail.yahoo.com',
    smtpPort: 465,
    smtpSecure: true
  },
  zoho: {
    id: 'zoho',
    label: 'Zoho Mail',
    imapHost: 'imap.zoho.com',
    imapPort: 993,
    imapSecure: true,
    smtpHost: 'smtp.zoho.com',
    smtpPort: 465,
    smtpSecure: true
  },
  fastmail: {
    id: 'fastmail',
    label: 'Fastmail',
    imapHost: 'imap.fastmail.com',
    imapPort: 993,
    imapSecure: true,
    smtpHost: 'smtp.fastmail.com',
    smtpPort: 465,
    smtpSecure: true
  },
  custom: {
    id: 'custom',
    label: 'Custom (IMAP / SMTP)',
    imapHost: '',
    imapPort: 993,
    imapSecure: true,
    smtpHost: '',
    smtpPort: 465,
    smtpSecure: true
  }
};

const MAIL_VAULT_AAD = Buffer.from('dk-studio-mail-vault-v1', 'utf8');
const DPAPI_ENTROPY_B64 = Buffer.from('DuKichStudio-MailVault-v1', 'utf8').toString('base64');

function resolveDefaultVaultDir() {
  const base = process.env.LOCALAPPDATA || path.join(os.homedir(), '.config');
  return path.join(base, 'DuKichStudio');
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
  const kekPath = path.join(vaultDir, 'mail-master.key');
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
  cipher.setAAD(MAIL_VAULT_AAD);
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
  decipher.setAAD(MAIL_VAULT_AAD);
  decipher.setAuthTag(Buffer.from(wrapObj.tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(wrapObj.blob, 'base64')), decipher.final()]);
}

function encryptPassword(password, vaultDir) {
  const dek = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', dek, iv);
  cipher.setAAD(MAIL_VAULT_AAD);
  const payload = Buffer.from(JSON.stringify({ password }), 'utf8');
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

function decryptPassword(secretObj, vaultDir) {
  if (!secretObj || secretObj.alg !== 'aes-256-gcm') return '';
  const dek = unwrapDek(secretObj.wrap, vaultDir);
  const decipher = crypto.createDecipheriv('aes-256-gcm', dek, Buffer.from(secretObj.iv, 'base64'));
  decipher.setAAD(MAIL_VAULT_AAD);
  decipher.setAuthTag(Buffer.from(secretObj.tag, 'base64'));
  const pt = Buffer.concat([
    decipher.update(Buffer.from(secretObj.ciphertext, 'base64')),
    decipher.final()
  ]);
  const parsed = JSON.parse(pt.toString('utf8'));
  return String(parsed?.password || '');
}

export const MAX_MAILBOXES = 2;

export function normalizeMailConfigMeta(raw = {}) {
  const presetKey = MAIL_PROVIDER_PRESETS[raw.providerPreset] ? raw.providerPreset : 'gmail';
  const preset = MAIL_PROVIDER_PRESETS[presetKey];
  const email = String(raw.email || '').trim().slice(0, 140);
  const displayName = String(raw.displayName || '').trim().slice(0, 80);
  const isCustom = presetKey === 'custom';

  const imapHost = isCustom
    ? String(raw.imapHost || '').trim().slice(0, 120)
    : preset.imapHost;
  const imapPort = isCustom
    ? Math.max(1, Math.min(65535, Number(raw.imapPort) || 993))
    : preset.imapPort;
  const imapSecure = isCustom
    ? raw.imapSecure !== false
    : preset.imapSecure;

  const smtpHost = isCustom
    ? String(raw.smtpHost || '').trim().slice(0, 120)
    : preset.smtpHost;
  const smtpPort = isCustom
    ? Math.max(1, Math.min(65535, Number(raw.smtpPort) || 465))
    : preset.smtpPort;
  const smtpSecure = isCustom
    ? (typeof raw.smtpSecure === 'boolean' ? raw.smtpSecure : smtpPort === 465)
    : preset.smtpSecure;

  return {
    providerPreset: presetKey,
    email,
    displayName,
    imapHost,
    imapPort,
    imapSecure,
    smtpHost,
    smtpPort,
    smtpSecure
  };
}

function toPublicAccount(acc, memoryPasswords) {
  if (!acc) {
    return {
      id: '',
      providerPreset: 'gmail',
      email: '',
      displayName: '',
      imapHost: 'imap.gmail.com',
      imapPort: 993,
      imapSecure: true,
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      smtpSecure: true,
      hasPassword: false,
      configured: false
    };
  }
  const hasPass = Boolean(memoryPasswords.get(acc.id) || acc.secret);
  return {
    id: acc.id,
    providerPreset: acc.providerPreset,
    email: acc.email,
    displayName: acc.displayName,
    imapHost: acc.imapHost,
    imapPort: acc.imapPort,
    imapSecure: acc.imapSecure,
    smtpHost: acc.smtpHost,
    smtpPort: acc.smtpPort,
    smtpSecure: acc.smtpSecure,
    hasPassword: hasPass,
    configured: Boolean(acc.email && acc.imapHost && acc.smtpHost && hasPass)
  };
}

export function createMailVault({ vaultDir = resolveDefaultVaultDir(), filename = 'mail-vault.v1.json' } = {}) {
  const vaultPath = path.join(vaultDir, filename);
  let loaded = false;
  const memoryPasswords = new Map();
  let vaultState = { activeAccountId: '', accounts: [] };

  const hydratePassword = (acc) => {
    if (!acc || !acc.id) return '';
    const cached = memoryPasswords.get(acc.id);
    if (cached) return cached;
    if (!acc.secret) return '';
    try {
      const dec = decryptPassword(acc.secret, vaultDir);
      if (dec) memoryPasswords.set(acc.id, dec);
      return dec;
    } catch {
      return '';
    }
  };

  const ensureLoaded = () => {
    if (loaded) return;
    loaded = true;
    if (!fs.existsSync(vaultPath)) {
      vaultState = { activeAccountId: '', accounts: [] };
      return;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
      if (Array.isArray(parsed?.accounts)) {
        const cleanAccounts = parsed.accounts
          .slice(0, MAX_MAILBOXES)
          .map((item, idx) => {
            const id = String(item?.id || `mb_${idx + 1}`).trim() || `mb_${idx + 1}`;
            const meta = normalizeMailConfigMeta(item);
            return {
              id,
              ...meta,
              secret: item?.secret || null,
              updatedAt: String(item?.updatedAt || new Date().toISOString())
            };
          })
          .filter((a) => Boolean(a.email));
        const activeId = cleanAccounts.some((a) => a.id === parsed.activeAccountId)
          ? parsed.activeAccountId
          : (cleanAccounts[0]?.id || '');
        vaultState = { activeAccountId: activeId, accounts: cleanAccounts };
        cleanAccounts.forEach((a) => hydratePassword(a));
        return;
      }

      // Backward compatibility: migrate v1 single-account format cleanly without losing password
      const meta = normalizeMailConfigMeta(parsed || {});
      if (meta.email || parsed?.secret) {
        const migrated = {
          id: 'mb_1',
          ...meta,
          secret: parsed?.secret || null,
          updatedAt: String(parsed?.updatedAt || new Date().toISOString())
        };
        vaultState = { activeAccountId: 'mb_1', accounts: [migrated] };
        hydratePassword(migrated);
      } else {
        vaultState = { activeAccountId: '', accounts: [] };
      }
    } catch {
      vaultState = { activeAccountId: '', accounts: [] };
    }
  };

  const writeDiskState = () => {
    fs.mkdirSync(vaultDir, { recursive: true, mode: 0o700 });
    const tmpPath = `${vaultPath}.tmp`;
    const serialized = JSON.stringify(
      {
        version: 2,
        activeAccountId: vaultState.activeAccountId,
        accounts: vaultState.accounts.map((acc) => ({
          id: acc.id,
          providerPreset: acc.providerPreset,
          email: acc.email,
          displayName: acc.displayName,
          imapHost: acc.imapHost,
          imapPort: acc.imapPort,
          imapSecure: acc.imapSecure,
          smtpHost: acc.smtpHost,
          smtpPort: acc.smtpPort,
          smtpSecure: acc.smtpSecure,
          secret: acc.secret || null,
          updatedAt: acc.updatedAt || new Date().toISOString()
        })),
        updatedAt: new Date().toISOString()
      },
      null,
      2
    );
    fs.writeFileSync(tmpPath, serialized, { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, vaultPath);
  };

  const findAccount = (accountId = '') => {
    ensureLoaded();
    const id = String(accountId || '').trim();
    if (id) {
      const hit = vaultState.accounts.find((a) => a.id === id);
      if (hit) return hit;
    }
    return vaultState.accounts.find((a) => a.id === vaultState.activeAccountId) || vaultState.accounts[0] || null;
  };

  const getPublicConfig = () => {
    ensureLoaded();
    const accounts = vaultState.accounts.map((a) => toPublicAccount(a, memoryPasswords));
    const active = accounts.find((a) => a.id === vaultState.activeAccountId) || accounts[0] || toPublicAccount(null, memoryPasswords);
    return {
      ...active,
      activeAccountId: active.id || '',
      maxMailboxes: MAX_MAILBOXES,
      accounts
    };
  };

  const resolveCredentials = (accountId = '') => {
    const acc = findAccount(accountId);
    if (!acc) {
      return {
        ...toPublicAccount(null, memoryPasswords),
        password: ''
      };
    }
    const password = hydratePassword(acc);
    return {
      ...toPublicAccount(acc, memoryPasswords),
      password
    };
  };

  const saveConfig = (payload = {}) => {
    ensureLoaded();
    const meta = normalizeMailConfigMeta(payload);
    if (!meta.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(meta.email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!meta.imapHost || !meta.smtpHost) {
      throw new Error('IMAP and SMTP hosts are required.');
    }

    const reqId = String(payload.accountId || '').trim();
    const addNew = Boolean(payload.addNew);
    let existingIdx = -1;
    if (!addNew && reqId) {
      existingIdx = vaultState.accounts.findIndex((a) => a.id === reqId);
    }
    if (existingIdx < 0) {
      const byEmail = vaultState.accounts.findIndex((a) => a.email.toLowerCase() === meta.email.toLowerCase());
      if (byEmail >= 0) existingIdx = byEmail;
    }
    if (existingIdx < 0 && !addNew && !reqId && vaultState.accounts.length === 1 && !vaultState.activeAccountId) {
      existingIdx = 0;
    }

    if (existingIdx < 0 && vaultState.accounts.length >= MAX_MAILBOXES) {
      throw new Error(`Maximum ${MAX_MAILBOXES} mailboxes supported.`);
    }

    const existing = existingIdx >= 0 ? vaultState.accounts[existingIdx] : null;
    const suppliedPass = typeof payload.appPassword === 'string' ? payload.appPassword.trim() : '';
    let nextSecret = existing?.secret || null;
    let nextPass = existing ? hydratePassword(existing) : '';

    if (suppliedPass) {
      const normalizedPass =
        meta.providerPreset === 'gmail' || meta.providerPreset === 'icloud'
          ? suppliedPass.replace(/\s+/g, '')
          : suppliedPass;
      nextPass = normalizedPass;
      nextSecret = encryptPassword(normalizedPass, vaultDir);
    } else if (!nextPass && !nextSecret) {
      throw new Error('Please enter your App Password.');
    }

    const id = existing?.id || `mb_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
    const savedAccount = {
      id,
      ...meta,
      secret: nextSecret,
      updatedAt: new Date().toISOString()
    };

    if (existingIdx >= 0) {
      vaultState.accounts[existingIdx] = savedAccount;
    } else {
      vaultState.accounts.push(savedAccount);
    }
    if (nextPass) memoryPasswords.set(id, nextPass);
    vaultState.activeAccountId = id;
    writeDiskState();
    return getPublicConfig();
  };

  const setActiveAccount = (accountId) => {
    ensureLoaded();
    const cleanId = String(accountId || '').trim();
    const target = vaultState.accounts.find((a) => a.id === cleanId);
    if (!target) {
      throw new Error('Mailbox account not found.');
    }
    vaultState.activeAccountId = target.id;
    writeDiskState();
    return getPublicConfig();
  };

  const clearConfig = (accountId = '') => {
    ensureLoaded();
    const targetId = String(accountId || '').trim() || vaultState.activeAccountId;
    if (targetId) {
      vaultState.accounts = vaultState.accounts.filter((a) => a.id !== targetId);
      memoryPasswords.delete(targetId);
    } else {
      vaultState.accounts = [];
      memoryPasswords.clear();
    }
    vaultState.activeAccountId = vaultState.accounts[0]?.id || '';
    if (vaultState.accounts.length === 0) {
      try {
        if (fs.existsSync(vaultPath)) fs.unlinkSync(vaultPath);
      } catch {}
    } else {
      writeDiskState();
    }
    return getPublicConfig();
  };

  return {
    getPublicConfig,
    resolveCredentials,
    saveConfig,
    setActiveAccount,
    clearConfig
  };
}
