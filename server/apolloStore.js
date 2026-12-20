import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { resolveSafeChildPath } from './securityGuard.js';

export function stripDashes(value) {
  return String(value ?? '').replace(/[\u2013\u2014]/g, '-');
}

function cleanText(value, maxLen = 400) {
  return stripDashes(value).replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function writeFileAtomic(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function writeJsonAtomic(filePath, payload) {
  writeFileAtomic(filePath, JSON.stringify(payload, null, 2));
}

function readJsonSafe(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

const VALID_SESSION_ID_RE = /^[a-z0-9_-]{4,64}$/i;
const VALID_MEMORY_ID_RE = /^[a-z0-9_-]{3,40}$/i;
const VALID_DATE_ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

function getHcmcDateParts(offsetDays = 0) {
  const target = new Date(Date.now() + offsetDays * 86400000);
  try {
    const dParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).formatToParts(target);
    const getP = (tp) => dParts.find((p) => p.type === tp)?.value || '';
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(target);
    return {
      iso: `${getP('year')}-${getP('month')}-${getP('day')}`,
      time
    };
  } catch {
    return {
      iso: target.toISOString().slice(0, 10),
      time: target.toISOString().slice(11, 16)
    };
  }
}

function parseMemoryMarkdown(mdText) {
  const lines = stripDashes(mdText || '').split(/\r?\n/);
  const items = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('-')) continue;
    const body = trimmed.slice(1).trim();
    const tagMatch = /^\[([a-z0-9_-]{3,40})(?:\|([a-z0-9_-]{1,24}))?\]\s*(.+)$/i.exec(body);
    if (tagMatch) {
      items.push({
        id: tagMatch[1],
        category: (tagMatch[2] || 'general').toLowerCase(),
        text: cleanText(tagMatch[3], 180)
      });
    } else if (body.length > 0) {
      const autoId = `mem_${crypto.createHash('sha1').update(body).digest('hex').slice(0, 8)}`;
      items.push({
        id: autoId,
        category: 'general',
        text: cleanText(body, 180)
      });
    }
  }
  return items;
}

function formatMemoryMarkdown(items) {
  const header = [
    '# Apollo Long-Term Memory',
    'Ghi nho ngan gon ve lop hoc, phong cach day va quy uoc rieng cua giao vien.',
    ''
  ];
  const bullets = items.map((it) => `- [${it.id}|${it.category || 'general'}] ${cleanText(it.text, 180)}`);
  return [...header, ...bullets, ''].join('\n');
}

function defaultUnifiedSettings() {
  return {
    appearance: {
      theme: 'du-kich',
      showGrid: true,
      accentColor: '',
      fontScale: 'normal',
      lang: 'en'
    },
    assistant: {
      defaultMode: 'agent',
      defaultExecutionMode: 'manual',
      autoDailyNotes: true,
      autoCompaction: true,
      maxSteps: 4
    }
  };
}

function normalizeSettings(raw = {}, prev = defaultUnifiedSettings()) {
  const appIn = raw.appearance && typeof raw.appearance === 'object' ? raw.appearance : {};
  const astIn = raw.assistant && typeof raw.assistant === 'object' ? raw.assistant : {};
  const rawSteps = Number(astIn.maxSteps ?? prev.assistant.maxSteps);
  const maxSteps = Number.isFinite(rawSteps) ? Math.max(1, Math.min(4, Math.round(rawSteps))) : 4;
  const accentRaw = cleanText(appIn.accentColor ?? prev.appearance.accentColor ?? '', 24);
  const accentColor = /^#[0-9a-f]{3,8}$/i.test(accentRaw) ? accentRaw : '';
  const fontScale = ['compact', 'normal', 'relaxed'].includes(appIn.fontScale)
    ? appIn.fontScale
    : prev.appearance.fontScale;

  return {
    appearance: {
      theme: cleanText(appIn.theme ?? prev.appearance.theme, 40) || 'du-kich',
      showGrid: typeof appIn.showGrid === 'boolean' ? appIn.showGrid : prev.appearance.showGrid,
      accentColor,
      fontScale,
      lang: appIn.lang === 'en' ? 'en' : appIn.lang === 'vi' ? 'vi' : prev.appearance.lang
    },
    assistant: {
      defaultMode: astIn.defaultMode === 'chat' ? 'chat' : astIn.defaultMode === 'agent' ? 'agent' : prev.assistant.defaultMode,
      defaultExecutionMode:
        astIn.defaultExecutionMode === 'auto'
          ? 'auto'
          : astIn.defaultExecutionMode === 'manual'
            ? 'manual'
            : prev.assistant.defaultExecutionMode,
      autoDailyNotes:
        typeof astIn.autoDailyNotes === 'boolean' ? astIn.autoDailyNotes : prev.assistant.autoDailyNotes,
      autoCompaction:
        typeof astIn.autoCompaction === 'boolean' ? astIn.autoCompaction : prev.assistant.autoCompaction,
      maxSteps
    }
  };
}

// Zero-cost deterministic distiller: compacts older turns beyond the latest 8 messages into <= 450 chars
function distillRollingSummary(messages = [], prevSummary = '') {
  if (!Array.isArray(messages) || messages.length <= 10) return cleanText(prevSummary, 450);
  const older = messages.slice(0, -8);
  const snippets = [];
  const seen = new Set();

  for (const m of older.slice(-14)) {
    const single = cleanText(m?.content || '', 90).replace(/\s+/g, ' ');
    if (!single) continue;
    const prefix = m.role === 'user' ? 'User' : 'Apollo';
    const tag = `${prefix}: ${single}`;
    const key = tag.toLowerCase().slice(0, 40);
    if (seen.has(key)) continue;
    seen.add(key);
    snippets.push(tag);
  }

  const combined = snippets.join(' | ');
  if (combined.length <= 450) return combined;
  return `${combined.slice(0, 447)}...`;
}

export function createApolloStore({ rootDir = process.cwd() } = {}) {
  const apolloDir = path.join(rootDir, 'data', 'apollo');
  const sessionsDir = path.join(apolloDir, 'sessions');
  const dailyDir = path.join(apolloDir, 'daily');
  const userMdPath = path.join(apolloDir, 'USER.md');
  const memoryMdPath = path.join(apolloDir, 'MEMORY.md');
  const activityLogPath = path.join(apolloDir, 'activity-log.json');
  const settingsPath = path.join(apolloDir, 'settings.json');

  const resolveSessionPath = (id) => {
    const cleanId = String(id || '').trim();
    if (!VALID_SESSION_ID_RE.test(cleanId)) return null;
    return resolveSafeChildPath(sessionsDir, `${cleanId}.json`);
  };

  const resolveDailyPath = (dateIso) => {
    const cleanDate = String(dateIso || '').trim();
    if (!VALID_DATE_ISO_RE.test(cleanDate)) return null;
    return resolveSafeChildPath(dailyDir, `${cleanDate}.md`);
  };

  const sanitizeMessage = (msg) => {
    if (!msg || typeof msg !== 'object') return null;
    const role = msg.role === 'assistant' ? 'assistant' : msg.role === 'user' ? 'user' : null;
    if (!role) return null;
    const content = cleanText(msg.content || '', 16000);
    const out = {
      id: cleanText(msg.id || `msg_${crypto.randomBytes(4).toString('hex')}`, 48),
      role,
      content,
      createdAt: msg.createdAt || new Date().toISOString()
    };
    if (Array.isArray(msg.toolsUsed) && msg.toolsUsed.length > 0) {
      out.toolsUsed = msg.toolsUsed.slice(0, 12).map((t) => ({
        name: cleanText(t?.name || '', 60),
        statusLabel: cleanText(t?.statusLabel || '', 120),
        ok: t?.ok !== false,
        summary: cleanText(t?.summary || '', 240)
      }));
    }
    if (Array.isArray(msg.proposals) && msg.proposals.length > 0) {
      out.proposals = msg.proposals.slice(0, 6);
    }
    if (Array.isArray(msg.savedMemories) && msg.savedMemories.length > 0) {
      out.savedMemories = msg.savedMemories
        .slice(0, 6)
        .map((m) => ({
          id: cleanText(m?.id || '', 48),
          text: cleanText(m?.text || '', 260)
        }))
        .filter((m) => m.id && m.text);
    }
    return out;
  };

  const deriveTitle = (messages = [], fallback = 'New Chat') => {
    const firstUser = messages.find((m) => m.role === 'user' && m.content);
    if (!firstUser) return fallback;
    const singleLine = firstUser.content.replace(/\s+/g, ' ').trim();
    return singleLine.length > 52 ? `${singleLine.slice(0, 49)}...` : singleLine;
  };

  const listSessions = ({ includeArchived = false, archivedOnly = false, limit = 40 } = {}) => {
    if (!fs.existsSync(sessionsDir)) return [];
    const files = fs.readdirSync(sessionsDir, { withFileTypes: true });
    const list = [];
    for (const ent of files) {
      if (!ent.isFile() || !ent.name.endsWith('.json')) continue;
      const fullPath = resolveSafeChildPath(sessionsDir, ent.name);
      if (!fullPath) continue;
      const data = readJsonSafe(fullPath, null);
      if (!data || typeof data !== 'object' || !data.id) continue;
      const isArchived = Boolean(data.archived);
      if (archivedOnly && !isArchived) continue;
      if (!archivedOnly && !includeArchived && isArchived) continue;
      const msgs = Array.isArray(data.messages) ? data.messages : [];
      if (msgs.length === 0) continue;
      const lastMsg = msgs[msgs.length - 1];
      const preview = cleanText(lastMsg?.content || '', 100).replace(/\s+/g, ' ');
      list.push({
        id: data.id,
        title: cleanText(data.title || 'New Chat', 80),
        mode: data.mode === 'chat' ? 'chat' : 'agent',
        executionMode: data.executionMode === 'auto' ? 'auto' : 'manual',
        archived: isArchived,
        messageCount: msgs.length,
        preview,
        createdAt: data.createdAt || '',
        updatedAt: data.updatedAt || data.createdAt || ''
      });
    }
    list.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    return list.slice(0, limit);
  };

  const getSession = (id) => {
    const filePath = resolveSessionPath(id);
    if (!filePath || !fs.existsSync(filePath)) return null;
    const data = readJsonSafe(filePath, null);
    if (!data || typeof data !== 'object') return null;
    const messages = Array.isArray(data.messages)
      ? data.messages.map(sanitizeMessage).filter(Boolean)
      : [];
    return {
      id: cleanText(data.id || id, 64),
      title: cleanText(data.title || deriveTitle(messages), 80),
      mode: data.mode === 'chat' ? 'chat' : 'agent',
      executionMode: data.executionMode === 'auto' ? 'auto' : 'manual',
      archived: Boolean(data.archived),
      rollingSummary: cleanText(data.rollingSummary || '', 450),
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString(),
      messages
    };
  };

  const saveSession = (raw = {}) => {
    const rawId = cleanText(raw.id || '', 64);
    const id = VALID_SESSION_ID_RE.test(rawId)
      ? rawId
      : `ses_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    const filePath = resolveSessionPath(id);
    if (!filePath) return null;

    const existing = getSession(id);
    const now = new Date().toISOString();
    const rawMessages = Array.isArray(raw.messages)
      ? raw.messages
      : existing?.messages || [];
    const messages = rawMessages.map(sanitizeMessage).filter(Boolean).slice(-120);
    const providedTitle = cleanText(raw.title || '', 80);
    const title = providedTitle || (existing?.title && existing.title !== 'New Chat' ? existing.title : deriveTitle(messages));
    const rollingSummary =
      raw.compact !== false
        ? distillRollingSummary(messages, raw.rollingSummary ?? existing?.rollingSummary ?? '')
        : cleanText(raw.rollingSummary ?? existing?.rollingSummary ?? '', 450);

    const record = {
      id,
      title: title || 'New Chat',
      mode: raw.mode === 'chat' ? 'chat' : raw.mode === 'agent' ? 'agent' : existing?.mode || 'agent',
      executionMode:
        raw.executionMode === 'auto'
          ? 'auto'
          : raw.executionMode === 'manual'
            ? 'manual'
            : existing?.executionMode || 'manual',
      archived: typeof raw.archived === 'boolean' ? raw.archived : Boolean(existing?.archived),
      rollingSummary,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      messages
    };
    writeJsonAtomic(filePath, record);
    return record;
  };

  const setSessionArchived = (id, archived = true) => {
    const existing = getSession(id);
    if (!existing) return null;
    return saveSession({ ...existing, archived: Boolean(archived) });
  };

  const appendMessagesToSession = (sessionId, newMessages = [], meta = {}) => {
    const existing = sessionId ? getSession(sessionId) : null;
    const baseMsgs = existing ? [...existing.messages] : [];
    const combined = [...baseMsgs, ...newMessages.map(sanitizeMessage).filter(Boolean)];
    return saveSession({
      id: existing?.id || sessionId || '',
      title: meta.title || existing?.title || '',
      mode: meta.mode || existing?.mode || 'agent',
      executionMode: meta.executionMode || existing?.executionMode || 'manual',
      archived: existing?.archived || false,
      compact: meta.compact !== false,
      messages: combined
    });
  };

  const deleteSession = (id) => {
    const filePath = resolveSessionPath(id);
    if (!filePath || !fs.existsSync(filePath)) return false;
    fs.unlinkSync(filePath);
    return true;
  };

  const searchSessions = (query, limit = 5) => {
    const needle = cleanText(query, 120).toLowerCase();
    if (!needle) return [];
    const terms = needle.split(/\s+/).filter((w) => w.length >= 2).slice(0, 6);
    if (terms.length === 0) return [];
    const summaries = listSessions({ includeArchived: true, limit: 60 });
    const hits = [];
    for (const sum of summaries) {
      const full = getSession(sum.id);
      if (!full) continue;
      let score = 0;
      let bestSnippet = '';
      const titleLower = full.title.toLowerCase();
      for (const term of terms) {
        if (titleLower.includes(term)) score += 3;
      }
      for (let i = full.messages.length - 1; i >= 0; i -= 1) {
        const msgText = full.messages[i].content;
        const lower = msgText.toLowerCase();
        let msgScore = 0;
        for (const term of terms) {
          if (lower.includes(term)) msgScore += 1;
        }
        if (msgScore > 0) {
          score += msgScore;
          if (!bestSnippet) {
            bestSnippet = msgText.replace(/\s+/g, ' ').slice(0, 180);
          }
        }
      }
      if (score > 0) {
        hits.push({
          id: full.id,
          title: full.title,
          archived: full.archived,
          updatedAt: full.updatedAt,
          score,
          snippet: bestSnippet || sum.preview
        });
      }
    }
    hits.sort((a, b) => b.score - a.score || String(b.updatedAt).localeCompare(String(a.updatedAt)));
    return hits.slice(0, limit);
  };

  // OpenClaw-style Daily Notes (today + yesterday)
  const readDailyNotes = ({ days = 2 } = {}) => {
    const today = getHcmcDateParts(0).iso;
    const yesterday = getHcmcDateParts(-1).iso;
    const dates = days <= 1 ? [today] : [today, yesterday];
    const entries = [];

    for (const dateIso of dates) {
      const filePath = resolveDailyPath(dateIso);
      if (!filePath || !fs.existsSync(filePath)) continue;
      try {
        const lines = stripDashes(fs.readFileSync(filePath, 'utf8'))
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l.startsWith('-'))
          .map((l) => cleanText(l.slice(1), 160));
        if (lines.length > 0) {
          entries.push({ date: dateIso, items: lines.slice(-10) });
        }
      } catch {}
    }

    const compactLines = [];
    for (const day of entries) {
      for (const it of day.items.slice(-4)) {
        compactLines.push(`[${day.date.slice(5)}] ${it}`);
      }
    }
    const compactDailyBlock = compactLines.join('\n').slice(0, 360);
    return { todayDate: today, yesterdayDate: yesterday, entries, compactDailyBlock };
  };

  const appendDailyNote = (rawText) => {
    const cleanBody = cleanText(rawText, 160).replace(/\s+/g, ' ');
    if (!cleanBody) return { ok: false, error: 'Daily note cannot be empty.' };
    const { iso, time } = getHcmcDateParts(0);
    const filePath = resolveDailyPath(iso);
    if (!filePath) return { ok: false, error: 'Invalid date path.' };

    let existingLines = [];
    if (fs.existsSync(filePath)) {
      try {
        existingLines = stripDashes(fs.readFileSync(filePath, 'utf8'))
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l.startsWith('-'));
      } catch {}
    }

    const lowBody = cleanBody.toLowerCase();
    const isDuplicate = existingLines.some((l) => l.toLowerCase().includes(lowBody));
    if (!isDuplicate) {
      existingLines.push(`- [${time}] ${cleanBody}`);
    }
    const capped = existingLines.slice(-15);
    const content = [`# Daily Log ${iso}`, '', ...capped, ''].join('\n');
    writeFileAtomic(filePath, content);
    return { ok: true, date: iso, ...readDailyNotes({ days: 2 }) };
  };

  const clearDailyNote = (dateIso) => {
    const filePath = resolveDailyPath(dateIso);
    if (!filePath || !fs.existsSync(filePath)) return false;
    fs.unlinkSync(filePath);
    return true;
  };

  const readProfileAndMemory = () => {
    let userProfile = '';
    if (fs.existsSync(userMdPath)) {
      try {
        userProfile = cleanText(fs.readFileSync(userMdPath, 'utf8'), 1200);
      } catch {}
    }

    let memoryItems = [];
    if (fs.existsSync(memoryMdPath)) {
      try {
        memoryItems = parseMemoryMarkdown(fs.readFileSync(memoryMdPath, 'utf8'));
      } catch {}
    }

    const daily = readDailyNotes({ days: 2 });
    const compactParts = [];
    if (userProfile) {
      compactParts.push(`Teacher Profile: ${userProfile.replace(/\s+/g, ' ').slice(0, 220)}`);
    }
    if (memoryItems.length > 0) {
      const memLines = memoryItems
        .slice(-6)
        .map((it) => `- ${it.text}`)
        .join('\n')
        .slice(0, 320);
      compactParts.push(`Saved Notes:\n${memLines}`);
    }
    if (daily.compactDailyBlock) {
      compactParts.push(`Recent Daily Log:\n${daily.compactDailyBlock}`);
    }
    const compactPromptBlock = compactParts.join('\n').slice(0, 850);
    return { userProfile, memoryItems, compactDailyBlock: daily.compactDailyBlock, compactPromptBlock };
  };

  const saveUserProfile = (rawText) => {
    const text = cleanText(rawText, 1200);
    writeFileAtomic(userMdPath, text ? `${text}\n` : '');
    return readProfileAndMemory();
  };

  const addMemoryItem = (rawText, category = 'general') => {
    const text = cleanText(rawText, 180);
    if (!text) return { ok: false, error: 'Memory content cannot be empty.' };
    const cleanCat = cleanText(category, 24).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'general';
    const { memoryItems } = readProfileAndMemory();
    const dup = memoryItems.find((it) => it.text.toLowerCase() === text.toLowerCase());
    if (dup) {
      return { ok: true, item: dup, deduplicated: true, ...readProfileAndMemory() };
    }
    const item = {
      id: `mem_${crypto.randomBytes(4).toString('hex')}`,
      category: cleanCat,
      text
    };
    const nextItems = [...memoryItems, item].slice(-30);
    writeFileAtomic(memoryMdPath, formatMemoryMarkdown(nextItems));
    return { ok: true, item, ...readProfileAndMemory() };
  };

  const deleteMemoryItem = (id) => {
    const cleanId = String(id || '').trim();
    if (!VALID_MEMORY_ID_RE.test(cleanId)) return false;
    const { memoryItems } = readProfileAndMemory();
    const nextItems = memoryItems.filter((it) => it.id !== cleanId);
    if (nextItems.length === memoryItems.length) return false;
    writeFileAtomic(memoryMdPath, formatMemoryMarkdown(nextItems));
    return true;
  };

  const listActivityLogs = (limit = 60) => {
    const raw = readJsonSafe(activityLogPath, []);
    if (!Array.isArray(raw)) return [];
    return raw.slice(-limit).reverse();
  };

  const appendActivityLog = (entry = {}) => {
    const prev = readJsonSafe(activityLogPath, []);
    const list = Array.isArray(prev) ? prev : [];
    const record = {
      id: `log_${crypto.randomBytes(4).toString('hex')}`,
      at: new Date().toISOString(),
      sessionId: cleanText(entry.sessionId || '', 64),
      provider: cleanText(entry.provider || '', 32),
      model: cleanText(entry.model || '', 80),
      mode: entry.mode === 'chat' ? 'chat' : 'agent',
      executionMode: entry.executionMode === 'auto' ? 'auto' : 'manual',
      stepsUsed: Number(entry.stepsUsed) || 1,
      toolsUsed: Array.isArray(entry.toolsUsed)
        ? entry.toolsUsed.slice(0, 8).map((t) => cleanText(t, 48))
        : [],
      proposalsCount: Number(entry.proposalsCount) || 0,
      status: entry.status === 'error' ? 'error' : 'ok',
      note: cleanText(entry.note || '', 180)
    };
    const next = [...list, record].slice(-200);
    writeJsonAtomic(activityLogPath, next);
    return record;
  };

  const clearActivityLogs = () => {
    writeJsonAtomic(activityLogPath, []);
    return [];
  };

  const readSettings = () => {
    const defaults = defaultUnifiedSettings();
    const raw = readJsonSafe(settingsPath, null);
    if (!raw || typeof raw !== 'object') return defaults;
    return normalizeSettings(raw, defaults);
  };

  const saveSettings = (partial = {}) => {
    const current = readSettings();
    const next = normalizeSettings(partial, current);
    writeJsonAtomic(settingsPath, next);
    return next;
  };

  const getSettingsHubSnapshot = (vaultPublicConfig = {}) => {
    const activeSessions = listSessions({ includeArchived: false, limit: 50 });
    const archivedSessions = listSessions({ archivedOnly: true, limit: 40 });
    return {
      config: vaultPublicConfig,
      settings: readSettings(),
      memory: readProfileAndMemory(),
      daily: readDailyNotes({ days: 2 }),
      archive: {
        activeCount: activeSessions.length,
        archivedCount: archivedSessions.length,
        archivedSessions
      },
      logs: listActivityLogs(50)
    };
  };

  return {
    apolloDir,
    listSessions,
    getSession,
    saveSession,
    setSessionArchived,
    appendMessagesToSession,
    deleteSession,
    searchSessions,
    readDailyNotes,
    appendDailyNote,
    clearDailyNote,
    readProfileAndMemory,
    saveUserProfile,
    addMemoryItem,
    deleteMemoryItem,
    listActivityLogs,
    appendActivityLog,
    clearActivityLogs,
    readSettings,
    saveSettings,
    getSettingsHubSnapshot
  };
}
