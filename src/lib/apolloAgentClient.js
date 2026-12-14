import { dkFetch } from './apiClient.js';
import { loadApolloConfig } from './apolloAi.js';
import { sanitizeNoDashes } from './apolloSanitizer.js';
import { getLang } from './i18n.js';
import { loadTodos } from './todos.js';

async function requestJson(url, options = {}) {
  const resp = await dkFetch(url, options);
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(sanitizeNoDashes(data.error || `Request failed (${resp.status})`));
  }
  return data;
}

export async function getApolloSettingsHub() {
  return requestJson('/@api/ai/settings-hub', { cache: 'no-store' });
}

export async function getApolloSettings() {
  const data = await requestJson('/@api/ai/settings', { cache: 'no-store' });
  return data.settings || null;
}

export async function saveApolloSettings(settings) {
  const data = await requestJson('/@api/ai/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings || {})
  });
  return data.settings || null;
}

export async function listApolloSessions({ includeArchived = false, archivedOnly = false } = {}) {
  const params = new URLSearchParams();
  if (archivedOnly) params.set('archived', '1');
  else if (includeArchived) params.set('includeArchived', '1');
  const q = params.toString();
  const data = await requestJson(`/@api/ai/sessions${q ? `?${q}` : ''}`, { cache: 'no-store' });
  return Array.isArray(data.sessions) ? data.sessions : [];
}

export async function getApolloSession(id) {
  const data = await requestJson(`/@api/ai/sessions/${encodeURIComponent(id)}`, { cache: 'no-store' });
  return data.session || null;
}

export async function saveApolloSession(session) {
  const data = await requestJson('/@api/ai/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(session || {})
  });
  return data.session || null;
}

export async function archiveApolloSession(id, archived = true) {
  const data = await requestJson(`/@api/ai/sessions/${encodeURIComponent(id)}/archive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ archived: Boolean(archived) })
  });
  return data.session || null;
}

export async function deleteApolloSession(id) {
  return requestJson(`/@api/ai/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getApolloMemory() {
  return requestJson('/@api/ai/memory', { cache: 'no-store' });
}

export async function saveApolloUserProfile(userProfile) {
  return requestJson('/@api/ai/memory/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userProfile: sanitizeNoDashes(userProfile || '') })
  });
}

export async function addApolloMemory(text, category = 'general') {
  return requestJson('/@api/ai/memory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: sanitizeNoDashes(text || ''), category })
  });
}

export async function deleteApolloMemory(id) {
  return requestJson(`/@api/ai/memory/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getApolloDailyNotes() {
  return requestJson('/@api/ai/daily', { cache: 'no-store' });
}

export async function clearApolloDailyNote(dateIso) {
  return requestJson(`/@api/ai/daily/${encodeURIComponent(dateIso)}`, { method: 'DELETE' });
}

export async function listApolloActivityLogs(limit = 60) {
  const data = await requestJson(`/@api/ai/logs?limit=${encodeURIComponent(String(limit))}`, { cache: 'no-store' });
  return Array.isArray(data.logs) ? data.logs : [];
}

export async function clearApolloActivityLogs() {
  return requestJson('/@api/ai/logs', { method: 'DELETE' });
}

export async function streamApolloAgent({
  sessionId = '',
  message = '',
  messages = [],
  mode = 'agent',
  executionMode = 'manual',
  activeContext = null,
  signal,
  onEvent
}) {
  const cfg = loadApolloConfig();
  let clientTasks = [];
  try {
    clientTasks = (loadTodos(getLang()) || []).slice(0, 40).map((t) => ({
      text: sanitizeNoDashes(t?.text || '').slice(0, 140),
      done: Boolean(t?.done),
      dueDate: String(t?.dueDate || '').slice(0, 10),
      priority: String(t?.priority || 'medium').slice(0, 16),
      remindAt: String(t?.remindAt || '').slice(0, 16)
    }));
  } catch {
    clientTasks = [];
  }

  let resp;
  try {
    resp = await dkFetch('/@api/ai/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: cfg.provider,
        model: cfg.model,
        baseUrl: cfg.baseUrl,
        sessionId,
        message: sanitizeNoDashes(message || ''),
        messages: Array.isArray(messages) ? messages.slice(-8) : [],
        mode: mode === 'chat' ? 'chat' : 'agent',
        executionMode: executionMode === 'auto' ? 'auto' : 'manual',
        activeContext,
        clientTasks
      }),
      signal
    });
  } catch (err) {
    if (err?.name === 'AbortError') return;
    onEvent?.({ type: 'error', message: sanitizeNoDashes(err?.message || 'Cannot connect to Apollo agent.') });
    return;
  }

  if (!resp.ok) {
    const errJson = await resp.json().catch(() => ({}));
    onEvent?.({
      type: 'error',
      message: sanitizeNoDashes(errJson.error || `Request failed (${resp.status})`)
    });
    return;
  }

  const reader = resp.body?.getReader();
  if (!reader) {
    onEvent?.({ type: 'error', message: 'Streaming reader unavailable.' });
    return;
  }

  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let finished = false;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split('\n\n');
      buffer = frames.pop() || '';
      for (const frame of frames) {
        const line = frame.split('\n').find((l) => l.startsWith('data: '));
        if (!line) continue;
        const jsonStr = line.slice(6).trim();
        if (!jsonStr) continue;
        let evt;
        try {
          evt = JSON.parse(jsonStr);
        } catch {
          continue;
        }
        if (evt.type === 'delta' && evt.text) {
          onEvent?.({ ...evt, text: sanitizeNoDashes(evt.text) });
        } else {
          onEvent?.(evt);
        }
        if (evt.type === 'done' || evt.type === 'error') {
          finished = true;
        }
      }
    }
    if (!finished) {
      onEvent?.({ type: 'done' });
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
    onEvent?.({ type: 'error', message: sanitizeNoDashes(err?.message || 'Stream interrupted.') });
  }
}
