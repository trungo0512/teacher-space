import { dkFetch } from './apiClient.js';
import { sanitizeNoDashes } from './apolloSanitizer.js';

export const GCAL_UPDATED_EVENT = 'dk-gcal-updated';

async function requestJson(url, options = {}) {
  const resp = await dkFetch(url, options);
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(sanitizeNoDashes(data.error || `Google Calendar request failed (${resp.status})`));
  }
  return data;
}

function emitGcalUpdated(detail = {}) {
  try {
    window.dispatchEvent(new CustomEvent(GCAL_UPDATED_EVENT, { detail }));
  } catch {}
}

export async function getGcalConfig() {
  return requestJson('/@api/gcal/config', { cache: 'no-store' });
}

export async function saveGcalConfig(payload) {
  const data = await requestJson('/@api/gcal/config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload || {})
  });
  emitGcalUpdated({
    config: data.config,
    syncedAt: data.syncedAt,
    count: data.count,
    events: data.events
  });
  return data;
}

export async function deleteGcalConfig(id = '') {
  const q = id ? `?id=${encodeURIComponent(String(id))}` : '';
  const data = await requestJson(`/@api/gcal/config${q}`, { method: 'DELETE' });
  emitGcalUpdated({ config: data.config });
  return data;
}

export async function fetchGcalEvents() {
  return requestJson('/@api/gcal/events', { cache: 'no-store' });
}

export async function triggerGcalSync() {
  const data = await requestJson('/@api/gcal/sync', { method: 'POST' });
  emitGcalUpdated({
    config: data.config,
    syncedAt: data.syncedAt,
    count: data.count,
    events: data.events
  });
  return data;
}
