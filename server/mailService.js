import { stripDashes } from './apolloStore.js';
import { normalizeMailConfigMeta } from './mailVault.js';

let cachedMailPackages = null;

async function loadMailPackages() {
  if (cachedMailPackages) return cachedMailPackages;
  try {
    const [imapMod, parserMod, mailerMod] = await Promise.all([
      import('imapflow'),
      import('mailparser'),
      import('nodemailer')
    ]);
    cachedMailPackages = {
      ImapFlow: imapMod.ImapFlow || imapMod.default?.ImapFlow || imapMod.default,
      simpleParser: parserMod.simpleParser || parserMod.default?.simpleParser || parserMod.default,
      nodemailer: mailerMod.default || mailerMod
    };
    return cachedMailPackages;
  } catch {
    throw new Error('Mail features require a one-time "npm install" inside the teacher-space folder.');
  }
}

const CACHE_TTL_MS = 180000;
const MSG_CACHE_TTL_MS = 600000;
const BOX_CACHE_TTL_MS = 900000;

function formatFriendlyMailError(err, providerPreset = 'gmail') {
  const raw = String(err?.responseText || err?.message || 'Mail connection failed.');
  if (/authentication|invalid credentials|username and password not accepted|535|534|login failed/i.test(raw)) {
    if (providerPreset === 'gmail') {
      return 'Login rejected by Gmail. Please enable 2-Step Verification and use a 16-character Google App Password.';
    }
    if (providerPreset === 'icloud' || providerPreset === 'yahoo' || providerPreset === 'zoho' || providerPreset === 'fastmail') {
      return 'Login rejected by mail provider. Please verify your email and App Password in account security settings.';
    }
    return 'Login failed. Please verify your email, username, and password or App Password.';
  }
  if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket/i.test(raw)) {
    return 'Cannot reach the mail server. Please check IMAP/SMTP host, port, and internet connection.';
  }
  return stripDashes(raw).slice(0, 220);
}

function cleanEmailText(rawText = '', htmlFallback = '', maxChars = 3200) {
  let txt = String(rawText || '');
  if (!txt && htmlFallback) {
    txt = String(htmlFallback)
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|tr|h\d)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>');
  }

  const lines = txt
    .replace(/\r/g, '')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('>'));

  const cleaned = stripDashes(lines.join('\n'))
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars - 3)}...`;
}

function formatAddressList(addrList = []) {
  if (!Array.isArray(addrList) || addrList.length === 0) return { name: '', email: '' };
  const first = addrList[0] || {};
  const email = String(first.address || '').trim();
  const name = stripDashes(String(first.name || '').trim()) || email;
  return { name, email };
}

function bodyStructureHasAttachment(node) {
  if (!node || typeof node !== 'object') return false;
  const disp = String(node.disposition || '').toLowerCase();
  const hasFilename = Boolean(node.dispositionParameters?.filename || node.parameters?.name);
  if (disp === 'attachment') return true;
  if (hasFilename && disp !== 'inline') return true;
  if (Array.isArray(node.childNodes)) {
    return node.childNodes.some((ch) => bodyStructureHasAttachment(ch));
  }
  return false;
}

function normalizeEmailAttachments(parsed) {
  const rawAtts = Array.isArray(parsed?.attachments) ? parsed.attachments : [];
  return rawAtts
    .map((att, idx) => ({
      index: idx,
      filename: stripDashes(String(att?.filename || `attachment-${idx + 1}`)).slice(0, 140),
      contentType: String(att?.contentType || 'application/octet-stream').slice(0, 80),
      size: Number(att?.size || att?.content?.length || 0),
      inline: att?.contentDisposition === 'inline' && !att?.filename
    }))
    .filter((att) => !att.inline);
}

async function resolveMailboxPath(imap, folderKey = 'inbox') {
  const key = String(folderKey || 'inbox').trim().toLowerCase();
  if (!key || key === 'inbox') return 'INBOX';
  let boxes = [];
  try {
    boxes = await imap.list();
  } catch {
    boxes = [];
  }
  if (key === 'sent') {
    const byUse = boxes.find((b) => b.specialUse === '\\Sent');
    if (byUse?.path) return byUse.path;
    const byName = boxes.find((b) => /\bsent\b/i.test(String(b.name || b.path || '')));
    if (byName?.path) return byName.path;
    return '[Gmail]/Sent Mail';
  }
  if (key === 'drafts') {
    const byUse = boxes.find((b) => b.specialUse === '\\Drafts');
    if (byUse?.path) return byUse.path;
    const byName = boxes.find((b) => /\bdrafts?\b/i.test(String(b.name || b.path || '')));
    if (byName?.path) return byName.path;
    return '[Gmail]/Drafts';
  }
  if (key === 'scheduled') {
    const byAll = boxes.find((b) => b.specialUse === '\\All');
    if (byAll?.path) return byAll.path;
    const byGmailAll = boxes.find((b) => /all mail/i.test(String(b.name || b.path || '')));
    if (byGmailAll?.path) return byGmailAll.path;
    return '[Gmail]/All Mail';
  }
  if (key === 'archive' || key === 'all') {
    const byArchive = boxes.find((b) => b.specialUse === '\\Archive');
    if (byArchive?.path) return byArchive.path;
    const byAll = boxes.find((b) => b.specialUse === '\\All');
    if (byAll?.path) return byAll.path;
    const byName = boxes.find((b) => /\b(archive|all mail)\b/i.test(String(b.name || b.path || '')));
    if (byName?.path) return byName.path;
    return '[Gmail]/All Mail';
  }
  if (key === 'trash') {
    const byTrash = boxes.find((b) => b.specialUse === '\\Trash');
    if (byTrash?.path) return byTrash.path;
    const byName = boxes.find((b) => /\b(trash|deleted|bin)\b/i.test(String(b.name || b.path || '')));
    if (byName?.path) return byName.path;
    return '[Gmail]/Trash';
  }
  return 'INBOX';
}

async function createImapClient(creds) {
  const { ImapFlow } = await loadMailPackages();
  return new ImapFlow({
    host: creds.imapHost,
    port: Number(creds.imapPort) || 993,
    secure: creds.imapSecure !== false,
    auth: {
      user: creds.email,
      pass: creds.password
    },
    logger: false,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
}

async function createSmtpTransport(creds) {
  const { nodemailer } = await loadMailPackages();
  const port = Number(creds.smtpPort) || 465;
  return nodemailer.createTransport({
    host: creds.smtpHost,
    port,
    secure: typeof creds.smtpSecure === 'boolean' ? creds.smtpSecure : port === 465,
    auth: {
      user: creds.email,
      pass: creds.password
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
}

export function createMailService({ mailVault }) {
  const folderCache = new Map();
  const messageCache = new Map();
  const mailboxPathCache = new Map();

  let pooledClient = null;
  let pooledKey = '';
  let idleTimer = null;
  let imapQueue = Promise.resolve();

  const closePooledClient = () => {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    const prev = pooledClient;
    pooledClient = null;
    pooledKey = '';
    if (prev) {
      try { prev.logout().catch(() => {}); } catch {}
      try { prev.close(); } catch {}
    }
  };

  const scheduleIdleClose = () => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => closePooledClient(), 120000);
    idleTimer.unref?.();
  };

  const getConnectedImap = async (creds) => {
    const nextKey = `${creds.email}|${creds.imapHost}|${creds.imapPort}|${creds.password}`;
    if (pooledClient && pooledKey === nextKey && pooledClient.usable) {
      scheduleIdleClose();
      return pooledClient;
    }
    closePooledClient();
    const client = await createImapClient(creds);
    client.on('error', () => {
      if (pooledClient === client) closePooledClient();
    });
    client.on('close', () => {
      if (pooledClient === client) {
        pooledClient = null;
        pooledKey = '';
      }
    });
    await client.connect();
    pooledClient = client;
    pooledKey = nextKey;
    scheduleIdleClose();
    return client;
  };

  const withImap = (creds, fn) => {
    const task = imapQueue.then(async () => {
      try {
        const client = await getConnectedImap(creds);
        const out = await fn(client);
        scheduleIdleClose();
        return out;
      } catch (err) {
        if (/connection|socket|closed|timeout|usable|ECONNRESET|ETIMEDOUT/i.test(String(err?.message || ''))) {
          closePooledClient();
          const freshClient = await getConnectedImap(creds);
          const out = await fn(freshClient);
          scheduleIdleClose();
          return out;
        }
        throw err;
      }
    });
    imapQueue = task.catch(() => {});
    return task;
  };

  const resolveCachedBox = async (imap, email, folderKey) => {
    const k = `${email}:${String(folderKey || 'inbox').toLowerCase()}`;
    const hit = mailboxPathCache.get(k);
    if (hit && Date.now() - hit.at < BOX_CACHE_TTL_MS) return hit.path;
    const resolved = await resolveMailboxPath(imap, folderKey);
    mailboxPathCache.set(k, { path: resolved, at: Date.now() });
    return resolved;
  };

  const clearCache = () => {
    folderCache.clear();
    messageCache.clear();
    mailboxPathCache.clear();
    closePooledClient();
  };

  const resolveActiveCreds = (overridePayload = null, accountId = '') => {
    const saved = mailVault.resolveCredentials(accountId || overridePayload?.accountId || '');
    if (!overridePayload || typeof overridePayload !== 'object') {
      if (!saved.configured || !saved.password) {
        throw new Error('Mail account is not configured yet. Please set it up in Settings -> Mail.');
      }
      return saved;
    }
    const meta = normalizeMailConfigMeta(overridePayload);
    const suppliedPass = typeof overridePayload.appPassword === 'string' ? overridePayload.appPassword.trim() : '';
    const cleanPass = suppliedPass
      ? (meta.providerPreset === 'gmail' || meta.providerPreset === 'icloud'
          ? suppliedPass.replace(/\s+/g, '')
          : suppliedPass)
      : saved.password;
    if (!meta.email || !meta.imapHost || !meta.smtpHost || !cleanPass) {
      throw new Error('Please fill in your email, server settings, and App Password.');
    }
    return {
      ...meta,
      password: cleanPass
    };
  };

  const testConnection = async (overridePayload = null) => {
    const creds = resolveActiveCreds(overridePayload);
    const imap = await createImapClient(creds);
    try {
      await imap.connect();
      const lock = await imap.getMailboxLock('INBOX');
      lock.release();
      await imap.logout().catch(() => {});

      const smtp = await createSmtpTransport(creds);
      await smtp.verify();
      return {
        ok: true,
        email: creds.email,
        providerPreset: creds.providerPreset
      };
    } catch (err) {
      try {
        imap.close();
      } catch {}
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  const listMessages = async ({
    folder = 'inbox',
    unreadOnly = false,
    limit = 15,
    refresh = false,
    primaryOnly = true
  } = {}) => {
    const creds = resolveActiveCreds(null);
    const folderKey = String(folder || 'inbox').trim().toLowerCase();
    const cappedLimit = Math.max(1, Math.min(60, Number(limit) || 15));
    const isGmail = creds.providerPreset === 'gmail' || /gmail\.com$/i.test(String(creds.imapHost || ''));
    if (folderKey === 'scheduled' && !isGmail) {
      return [];
    }
    const usePrimaryFilter = isGmail && primaryOnly && folderKey === 'inbox';
    const cacheKey = `${creds.email}:${folderKey}:${unreadOnly ? 1 : 0}:${usePrimaryFilter ? 1 : 0}:${cappedLimit}`;
    const cached = folderCache.get(cacheKey);
    if (!refresh && cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return cached.messages;
    }

    try {
      const items = await withImap(creds, async (imap) => {
        const mailboxPath = await resolveCachedBox(imap, creds.email, folderKey);
        const lock = await imap.getMailboxLock(mailboxPath);
        const out = [];
        try {
          const baseCriteria = unreadOnly ? { seen: false } : { all: true };
          let uids = [];
          let gmailQuery = '';
          if (isGmail) {
            if (usePrimaryFilter) {
              gmailQuery = unreadOnly ? 'category:primary is:unread' : 'category:primary';
            } else if (folderKey === 'archive') {
              gmailQuery = '-in:inbox -in:drafts -in:sent -in:scheduled -in:spam -in:trash';
            } else if (folderKey === 'scheduled') {
              gmailQuery = 'in:scheduled';
            } else if (folderKey === 'drafts') {
              gmailQuery = 'in:draft -in:scheduled';
            }
          }
          if (gmailQuery) {
            try {
              uids = await imap.search({ gmraw: gmailQuery }, { uid: true });
            } catch {
              uids = await imap.search(baseCriteria, { uid: true });
            }
          } else {
            uids = await imap.search(baseCriteria, { uid: true });
          }
          const targetUids = Array.isArray(uids) ? uids.slice(-cappedLimit).reverse() : [];
          if (targetUids.length > 0) {
            for await (const msg of imap.fetch(
              targetUids,
              { uid: true, envelope: true, flags: true, internalDate: true, bodyStructure: true },
              { uid: true }
            )) {
              const fromInfo = formatAddressList(msg.envelope?.from);
              const toInfo = formatAddressList(msg.envelope?.to);
              const flags = msg.flags instanceof Set ? msg.flags : new Set(msg.flags || []);
              out.push({
                uid: Number(msg.uid),
                folder: folderKey,
                subject: stripDashes(String(msg.envelope?.subject || '(No subject)')).slice(0, 140),
                from: fromInfo.name.slice(0, 80),
                fromEmail: fromInfo.email.slice(0, 120),
                toEmail: toInfo.email.slice(0, 120),
                date: msg.envelope?.date ? new Date(msg.envelope.date).toISOString() : (msg.internalDate ? new Date(msg.internalDate).toISOString() : ''),
                unread: !flags.has('\\Seen'),
                hasAttachments: bodyStructureHasAttachment(msg.bodyStructure),
                messageId: String(msg.envelope?.messageId || '').slice(0, 180)
              });
            }
            out.sort((a, b) => Number(b.uid) - Number(a.uid));
          }
        } finally {
          lock.release();
        }
        return out;
      });
      folderCache.set(cacheKey, { at: Date.now(), messages: items });
      return items;
    } catch (err) {
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  const searchMessages = async ({ query = '', from = '', folder = 'inbox', limit = 12 } = {}) => {
    const q = String(query || '').trim().toLowerCase();
    const f = String(from || '').trim().toLowerCase();
    const recent = await listMessages({ folder, unreadOnly: false, limit: 30, refresh: false, primaryOnly: true });
    if (!q && !f) return recent.slice(0, limit);
    return recent
      .filter((m) => {
        const hitQ = !q || m.subject.toLowerCase().includes(q) || m.from.toLowerCase().includes(q) || m.fromEmail.toLowerCase().includes(q);
        const hitF = !f || m.from.toLowerCase().includes(f) || m.fromEmail.toLowerCase().includes(f);
        return hitQ && hitF;
      })
      .slice(0, Math.max(1, Math.min(20, Number(limit) || 12)));
  };

  const readMessage = async (uidInput, folder = 'inbox') => {
    const uid = Number(uidInput);
    if (!Number.isInteger(uid) || uid <= 0) {
      throw new Error('Invalid email UID.');
    }
    const creds = resolveActiveCreds(null);
    const folderKey = String(folder || 'inbox').trim().toLowerCase();
    const msgCacheKey = `${creds.email}:${folderKey}:${uid}`;
    const hit = messageCache.get(msgCacheKey);
    if (hit && Date.now() - hit.at < MSG_CACHE_TTL_MS) {
      return hit.data;
    }

    try {
      const fetched = await withImap(creds, async (imap) => {
        const mailboxPath = await resolveCachedBox(imap, creds.email, folderKey);
        const lock = await imap.getMailboxLock(mailboxPath);
        let found = null;
        try {
          for await (const msg of imap.fetch([uid], { uid: true, source: true, flags: true, envelope: true }, { uid: true })) {
            found = msg;
            break;
          }
        } finally {
          lock.release();
        }
        return found;
      });

      if (!fetched || !fetched.source) {
        throw new Error(`Email #${uid} was not found.`);
      }

      const { simpleParser } = await loadMailPackages();
      const parsed = await simpleParser(fetched.source);
      const fromObj = parsed.from?.value?.[0] || fetched.envelope?.from?.[0] || {};
      const toList = (parsed.to?.value || []).map((t) => t.address).filter(Boolean);
      const flags = fetched.flags instanceof Set ? fetched.flags : new Set(fetched.flags || []);
      const htmlRaw = typeof parsed.html === 'string' ? parsed.html : '';
      const textClean = cleanEmailText(parsed.text || '', htmlRaw, 3400);
      const attachments = normalizeEmailAttachments(parsed);
      const hasListHeader = Boolean(parsed.headers?.get('list-unsubscribe') || parsed.headers?.get('list-id'));
      const precHeader = String(parsed.headers?.get('precedence') || '').toLowerCase();
      const autoSubmitted = String(parsed.headers?.get('auto-submitted') || '').toLowerCase();
      const isAutomated =
        hasListHeader ||
        precHeader === 'bulk' ||
        precHeader === 'list' ||
        (Boolean(autoSubmitted) && autoSubmitted !== 'no');

      const result = {
        uid,
        subject: stripDashes(String(parsed.subject || fetched.envelope?.subject || '(No subject)')).slice(0, 180),
        from: stripDashes(String(fromObj.name || fromObj.address || '')).slice(0, 90),
        fromEmail: String(fromObj.address || '').slice(0, 140),
        to: toList.join(', ').slice(0, 200),
        date: parsed.date ? new Date(parsed.date).toISOString() : '',
        unread: !flags.has('\\Seen'),
        isAutomated,
        messageId: String(parsed.messageId || fetched.envelope?.messageId || '').slice(0, 200),
        textClean,
        htmlRaw,
        attachments
      };
      if (messageCache.size >= 40) {
        const oldestKey = messageCache.keys().next().value;
        if (oldestKey) messageCache.delete(oldestKey);
      }
      messageCache.set(msgCacheKey, { at: Date.now(), data: result });
      return result;
    } catch (err) {
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  const getAttachment = async (uidInput, indexInput, folder = 'inbox') => {
    const uid = Number(uidInput);
    const idx = Number(indexInput);
    if (!Number.isInteger(uid) || uid <= 0 || !Number.isInteger(idx) || idx < 0) {
      throw new Error('Invalid attachment reference.');
    }
    const creds = resolveActiveCreds(null);
    const folderKey = String(folder || 'inbox').trim().toLowerCase();
    try {
      const fetched = await withImap(creds, async (imap) => {
        const mailboxPath = await resolveCachedBox(imap, creds.email, folderKey);
        const lock = await imap.getMailboxLock(mailboxPath);
        let found = null;
        try {
          for await (const msg of imap.fetch([uid], { uid: true, source: true }, { uid: true })) {
            found = msg;
            break;
          }
        } finally {
          lock.release();
        }
        return found;
      });

      if (!fetched || !fetched.source) {
        throw new Error(`Email #${uid} was not found.`);
      }
      const { simpleParser } = await loadMailPackages();
      const parsed = await simpleParser(fetched.source);
      const rawAtts = Array.isArray(parsed.attachments) ? parsed.attachments : [];
      const target = rawAtts[idx];
      if (!target || !target.content) {
        throw new Error('Attachment not found.');
      }
      return {
        filename: String(target.filename || `attachment-${idx + 1}`),
        contentType: String(target.contentType || 'application/octet-stream'),
        content: Buffer.isBuffer(target.content) ? target.content : Buffer.from(target.content)
      };
    } catch (err) {
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  const setMessageRead = async (uidInput, seen = true, folder = 'inbox') => {
    const uid = Number(uidInput);
    if (!Number.isInteger(uid) || uid <= 0) throw new Error('Invalid email UID.');
    const creds = resolveActiveCreds(null);
    const folderKey = String(folder || 'inbox').trim().toLowerCase();
    try {
      await withImap(creds, async (imap) => {
        const mailboxPath = await resolveCachedBox(imap, creds.email, folderKey);
        const lock = await imap.getMailboxLock(mailboxPath);
        try {
          if (seen) await imap.messageFlagsAdd([uid], ['\\Seen'], { uid: true });
          else await imap.messageFlagsRemove([uid], ['\\Seen'], { uid: true });
        } finally {
          lock.release();
        }
      });
      folderCache.clear();
      const cachedMsg = messageCache.get(`${creds.email}:${folderKey}:${uid}`);
      if (cachedMsg?.data) cachedMsg.data.unread = !seen;
      return { ok: true, uid, unread: !seen };
    } catch (err) {
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  const archiveMessage = async (uidInput, folder = 'inbox') => {
    const uid = Number(uidInput);
    if (!Number.isInteger(uid) || uid <= 0) throw new Error('Invalid email UID.');
    const creds = resolveActiveCreds(null);
    const folderKey = String(folder || 'inbox').trim().toLowerCase();
    try {
      await withImap(creds, async (imap) => {
        const srcPath = await resolveCachedBox(imap, creds.email, folderKey);
        const archivePath = await resolveCachedBox(imap, creds.email, 'archive');
        const lock = await imap.getMailboxLock(srcPath);
        try {
          if (archivePath && archivePath !== srcPath) {
            await imap.messageMove([uid], archivePath, { uid: true });
          }
        } finally {
          lock.release();
        }
      });
      folderCache.clear();
      messageCache.delete(`${creds.email}:${folderKey}:${uid}`);
      return { ok: true, uid };
    } catch (err) {
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  const deleteMessage = async (uidInput, folder = 'inbox') => {
    const uid = Number(uidInput);
    if (!Number.isInteger(uid) || uid <= 0) throw new Error('Invalid email UID.');
    const creds = resolveActiveCreds(null);
    const folderKey = String(folder || 'inbox').trim().toLowerCase();
    try {
      await withImap(creds, async (imap) => {
        const srcPath = await resolveCachedBox(imap, creds.email, folderKey);
        const trashPath = await resolveCachedBox(imap, creds.email, 'trash');
        const lock = await imap.getMailboxLock(srcPath);
        try {
          if (trashPath && trashPath !== srcPath) {
            await imap.messageMove([uid], trashPath, { uid: true });
          } else {
            await imap.messageFlagsAdd([uid], ['\\Deleted'], { uid: true });
            await imap.messageDelete([uid], { uid: true });
          }
        } finally {
          lock.release();
        }
      });
      folderCache.clear();
      messageCache.delete(`${creds.email}:${folderKey}:${uid}`);
      return { ok: true, uid };
    } catch (err) {
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  const sendMessage = async ({ to, subject, text, inReplyTo = '', attachments = [], accountId = '' } = {}) => {
    const creds = resolveActiveCreds(null, accountId);
    const cleanTo = String(to || '').trim();
    const cleanSubject = stripDashes(String(subject || '')).trim().slice(0, 200);
    const cleanBody = stripDashes(String(text || '')).trim().slice(0, 16000);

    if (!cleanTo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTo)) {
      throw new Error('Please provide a valid recipient email address.');
    }
    if (!cleanSubject) {
      throw new Error('Email subject cannot be empty.');
    }
    if (!cleanBody) {
      throw new Error('Email body cannot be empty.');
    }

    const mailAttachments = [];
    if (Array.isArray(attachments)) {
      let totalBytes = 0;
      for (const att of attachments.slice(0, 5)) {
        if (!att || typeof att !== 'object') continue;
        const filename = stripDashes(String(att.filename || 'attachment')).trim().slice(0, 140);
        const b64 = String(att.contentBase64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
        if (!filename || !b64) continue;
        const buf = Buffer.from(b64, 'base64');
        if (buf.length === 0) continue;
        if (totalBytes + buf.length > 10 * 1024 * 1024) {
          throw new Error('Total attachment size cannot exceed 10 MB.');
        }
        totalBytes += buf.length;
        mailAttachments.push({
          filename,
          content: buf,
          contentType: String(att.contentType || 'application/octet-stream').slice(0, 90)
        });
      }
    }

    const smtp = await createSmtpTransport(creds);
    const fromHeader = creds.displayName ? `"${creds.displayName.replace(/"/g, '')}" <${creds.email}>` : creds.email;
    const mailOptions = {
      from: fromHeader,
      to: cleanTo,
      subject: cleanSubject,
      text: cleanBody
    };
    if (mailAttachments.length > 0) {
      mailOptions.attachments = mailAttachments;
    }
    if (inReplyTo && String(inReplyTo).trim()) {
      mailOptions.inReplyTo = String(inReplyTo).trim();
      mailOptions.references = String(inReplyTo).trim();
    }

    try {
      const info = await smtp.sendMail(mailOptions);
    clearCache();
    return {
      ok: true,
      messageId: String(info?.messageId || ''),
      to: cleanTo,
      subject: cleanSubject
    };
    } catch (err) {
      throw new Error(formatFriendlyMailError(err, creds.providerPreset));
    }
  };

  return {
    getPublicConfig: () => mailVault.getPublicConfig(),
    clearCache,
    testConnection,
    listMessages,
    searchMessages,
    readMessage,
    getAttachment,
    setMessageRead,
    archiveMessage,
    deleteMessage,
    sendMessage
  };
}
