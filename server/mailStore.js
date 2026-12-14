import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { stripDashes } from './apolloStore.js';

function cleanStr(val, max = 500) {
  return stripDashes(String(val ?? '').trim()).slice(0, max);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function sanitizeAttachments(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  let totalChars = 0;
  for (const item of rawList.slice(0, 5)) {
    if (!item || typeof item !== 'object') continue;
    const filename = cleanStr(item.filename || 'attachment', 140);
    const contentType = cleanStr(item.contentType || 'application/octet-stream', 90);
    const b64 = String(item.contentBase64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
    if (!filename || !b64) continue;
    if (totalChars + b64.length > 14 * 1024 * 1024) break;
    totalChars += b64.length;
    out.push({ filename, contentType, contentBase64: b64 });
  }
  return out;
}

export function createMailStore({ rootDir = process.cwd() } = {}) {
  const storePath = path.join(rootDir, 'data', 'apollo', 'mail-local.json');

  const readStore = () => {
    const raw = readJsonSafe(storePath, {});
    return {
      drafts: Array.isArray(raw?.drafts) ? raw.drafts : [],
      scheduled: Array.isArray(raw?.scheduled) ? raw.scheduled : []
    };
  };

  const writeStore = (state) => {
    writeJsonAtomic(storePath, {
      drafts: Array.isArray(state.drafts) ? state.drafts : [],
      scheduled: Array.isArray(state.scheduled) ? state.scheduled : []
    });
  };

  const listDrafts = (accountId = '') => {
    const st = readStore();
    const cleanAcc = cleanStr(accountId, 64);
    return [...st.drafts]
      .filter((d) => !cleanAcc || !d.accountId || d.accountId === cleanAcc)
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  };

  const saveDraft = ({
    id = '',
    to = '',
    subject = '',
    body = '',
    inReplyTo = '',
    accountId = '',
    accountEmail = ''
  } = {}) => {
    const st = readStore();
    const nowIso = new Date().toISOString();
    const cleanId = cleanStr(id, 64);
    const idx = cleanId ? st.drafts.findIndex((d) => d.id === cleanId) : -1;
    const nextItem = {
      id: idx >= 0 ? st.drafts[idx].id : `drf_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
      to: cleanStr(to, 180),
      subject: cleanStr(subject, 200),
      body: cleanStr(body, 16000),
      inReplyTo: cleanStr(inReplyTo, 200),
      accountId: cleanStr(accountId || (idx >= 0 ? st.drafts[idx].accountId : ''), 64),
      accountEmail: cleanStr(accountEmail || (idx >= 0 ? st.drafts[idx].accountEmail : ''), 140),
      createdAt: idx >= 0 ? st.drafts[idx].createdAt : nowIso,
      updatedAt: nowIso
    };
    if (idx >= 0) st.drafts[idx] = nextItem;
    else st.drafts.unshift(nextItem);
    st.drafts = st.drafts.slice(0, 60);
    writeStore(st);
    return nextItem;
  };

  const deleteDraft = (id) => {
    const cleanId = cleanStr(id, 64);
    const st = readStore();
    const next = st.drafts.filter((d) => d.id !== cleanId);
    if (next.length === st.drafts.length) return false;
    st.drafts = next;
    writeStore(st);
    return true;
  };

  const listScheduled = (accountId = '') => {
    const st = readStore();
    const cleanAcc = cleanStr(accountId, 64);
    return [...st.scheduled]
      .filter((s) => !cleanAcc || !s.accountId || s.accountId === cleanAcc)
      .sort((a, b) => String(a.sendAtIso || '').localeCompare(String(b.sendAtIso || '')))
      .map((s) => ({
        ...s,
        attachmentCount: Array.isArray(s.attachments) ? s.attachments.length : 0,
        attachments: (s.attachments || []).map((a) => ({
          filename: a.filename,
          contentType: a.contentType
        }))
      }));
  };

  const getScheduledRaw = (id) => {
    const cleanId = cleanStr(id, 64);
    const st = readStore();
    return st.scheduled.find((s) => s.id === cleanId) || null;
  };

  const addScheduled = ({
    to = '',
    subject = '',
    body = '',
    inReplyTo = '',
    sendAtIso = '',
    attachments = [],
    accountId = '',
    accountEmail = ''
  } = {}) => {
    const cleanTo = cleanStr(to, 180);
    const cleanSub = cleanStr(subject, 200);
    const cleanBody = cleanStr(body, 16000);
    if (!cleanTo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTo)) {
      throw new Error('Please provide a valid recipient email address.');
    }
    if (!cleanSub) throw new Error('Email subject cannot be empty.');
    if (!cleanBody) throw new Error('Email body cannot be empty.');
    const dt = new Date(sendAtIso);
    if (Number.isNaN(dt.getTime())) {
      throw new Error('Please select a valid scheduled date and time.');
    }

    const st = readStore();
    const nowIso = new Date().toISOString();
    const item = {
      id: `sch_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
      to: cleanTo,
      subject: cleanSub,
      body: cleanBody,
      inReplyTo: cleanStr(inReplyTo, 200),
      accountId: cleanStr(accountId, 64),
      accountEmail: cleanStr(accountEmail, 140),
      sendAtIso: dt.toISOString(),
      attachments: sanitizeAttachments(attachments),
      status: 'pending',
      error: '',
      sentAt: '',
      createdAt: nowIso
    };
    st.scheduled.push(item);
    st.scheduled = st.scheduled.slice(-80);
    writeStore(st);
    return item;
  };

  const updateScheduled = (id, patch = {}) => {
    const cleanId = cleanStr(id, 64);
    const st = readStore();
    const idx = st.scheduled.findIndex((s) => s.id === cleanId);
    if (idx < 0) return null;
    st.scheduled[idx] = {
      ...st.scheduled[idx],
      ...patch
    };
    writeStore(st);
    return st.scheduled[idx];
  };

  const deleteScheduled = (id) => {
    const cleanId = cleanStr(id, 64);
    const st = readStore();
    const next = st.scheduled.filter((s) => s.id !== cleanId);
    if (next.length === st.scheduled.length) return false;
    st.scheduled = next;
    writeStore(st);
    return true;
  };

  const getDueScheduled = (nowIso = new Date().toISOString()) => {
    const st = readStore();
    return st.scheduled.filter((s) => s && s.status === 'pending' && String(s.sendAtIso || '') <= nowIso);
  };

  return {
    listDrafts,
    saveDraft,
    deleteDraft,
    listScheduled,
    getScheduledRaw,
    addScheduled,
    updateScheduled,
    deleteScheduled,
    getDueScheduled
  };
}
