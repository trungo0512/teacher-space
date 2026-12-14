import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { stripDashes } from './apolloStore.js';

const HCMC_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const ICS_DAY_TO_WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

function cleanText(raw, maxLen = 400) {
  return stripDashes(String(raw ?? ''))
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function unescapeIcsText(val = '') {
  return String(val || '')
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

function unfoldIcsLines(rawIcs = '') {
  return String(rawIcs || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n[ \t]/g, '')
    .split('\n');
}

function parsePropLine(line) {
  const colonIdx = line.indexOf(':');
  if (colonIdx <= 0) return null;
  const left = line.slice(0, colonIdx);
  const value = line.slice(colonIdx + 1);
  const parts = left.split(';');
  const name = parts[0].toUpperCase();
  const params = {};
  for (let i = 1; i < parts.length; i += 1) {
    const eq = parts[i].indexOf('=');
    if (eq > 0) {
      params[parts[i].slice(0, eq).toUpperCase()] = parts[i].slice(eq + 1);
    }
  }
  return { name, params, value };
}

function toHcmcIsoAndTime(dateObj) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(dateObj);
    const get = (k) => parts.find((p) => p.type === k)?.value || '';
    const hour = get('hour') === '24' ? '00' : get('hour');
    return {
      isoDate: `${get('year')}-${get('month')}-${get('day')}`,
      hhmm: `${hour}:${get('minute')}`
    };
  } catch {
    const shifted = new Date(dateObj.getTime() + HCMC_OFFSET_MS);
    return {
      isoDate: shifted.toISOString().slice(0, 10),
      hhmm: shifted.toISOString().slice(11, 16)
    };
  }
}

function parseIcsDateValue(rawVal, params = {}) {
  const v = String(rawVal || '').trim();
  const dateOnly = /^(\d{4})(\d{2})(\d{2})$/.exec(v);
  if (dateOnly || String(params.VALUE || '').toUpperCase() === 'DATE') {
    const m = /^(\d{4})(\d{2})(\d{2})/.exec(v);
    if (!m) return null;
    const isoDate = `${m[1]}-${m[2]}-${m[3]}`;
    return {
      allDay: true,
      isoDate,
      hhmm: '',
      utcMs: Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    };
  }

  const dtMatch = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/i.exec(v);
  if (!dtMatch) return null;
  const [, yy, mm, dd, hh, mi, ss, isZ] = dtMatch;

  if (isZ) {
    const utcMs = Date.UTC(Number(yy), Number(mm) - 1, Number(dd), Number(hh), Number(mi), Number(ss));
    const local = toHcmcIsoAndTime(new Date(utcMs));
    return { allDay: false, isoDate: local.isoDate, hhmm: local.hhmm, utcMs };
  }

  // Interpret floating/TZID wall-clock times (e.g. Asia/Ho_Chi_Minh or UTC+7 default) accurately when TZID matches or using Intl fallback
  const tz = String(params.TZID || '').trim();
  if (tz && tz !== 'Asia/Ho_Chi_Minh' && tz !== 'Asia/Saigon' && tz !== 'Asia/Bangkok') {
    // Approximate offset by formatting a probe UTC instant in that TZID
    try {
      const approxUtc = Date.UTC(Number(yy), Number(mm) - 1, Number(dd), Number(hh), Number(mi), Number(ss));
      const p = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        timeZoneName: 'shortOffset'
      }).formatToParts(new Date(approxUtc));
      const offStr = p.find((x) => x.type === 'timeZoneName')?.value || '';
      const offMatch = /GMT([+-])(\d{1,2})(?::(\d{2}))?/i.exec(offStr);
      if (offMatch) {
        const sign = offMatch[1] === '-' ? -1 : 1;
        const oh = Number(offMatch[2]) * 60 + Number(offMatch[3] || 0);
        const utcMs = approxUtc - sign * oh * 60000;
        const local = toHcmcIsoAndTime(new Date(utcMs));
        return { allDay: false, isoDate: local.isoDate, hhmm: local.hhmm, utcMs };
      }
    } catch {}
  }

  const isoDate = `${yy}-${mm}-${dd}`;
  const hhmm = `${hh}:${mi}`;
  const utcMs = Date.UTC(Number(yy), Number(mm) - 1, Number(dd), Number(hh), Number(mi), Number(ss)) - HCMC_OFFSET_MS;
  return { allDay: false, isoDate, hhmm, utcMs };
}

function isoDateToUtcMs(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
  if (!m) return 0;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function utcMsToIsoDate(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function shiftIso(isoDate, days) {
  return utcMsToIsoDate(isoDateToUtcMs(isoDate) + days * DAY_MS);
}

function parseRrule(rawRrule = '') {
  const out = { freq: '', interval: 1, byDay: [], count: 0, untilIso: '' };
  for (const part of String(rawRrule || '').split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).toUpperCase();
    const v = part.slice(eq + 1).toUpperCase();
    if (k === 'FREQ') out.freq = v;
    else if (k === 'INTERVAL') out.interval = Math.max(1, Number(v) || 1);
    else if (k === 'COUNT') out.count = Math.max(1, Math.min(500, Number(v) || 0));
    else if (k === 'BYDAY') {
      out.byDay = v
        .split(',')
        .map((d) => ICS_DAY_TO_WD[d.slice(-2)])
        .filter((n) => typeof n === 'number');
    } else if (k === 'UNTIL') {
      const parsed = parseIcsDateValue(v, {});
      if (parsed?.isoDate) out.untilIso = parsed.isoDate;
    }
  }
  return out;
}

function expandOccurrenceDates(startIso, rruleStr, exdatesSet, winStartIso, winEndIso) {
  if (!rruleStr) {
    if (startIso < winStartIso || startIso > winEndIso || exdatesSet.has(startIso)) return [];
    return [startIso];
  }
  const rule = parseRrule(rruleStr);
  if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(rule.freq)) {
    return startIso >= winStartIso && startIso <= winEndIso && !exdatesSet.has(startIso) ? [startIso] : [];
  }

  const effectiveEnd = rule.untilIso && rule.untilIso < winEndIso ? rule.untilIso : winEndIso;
  const maxProduced = rule.count || 300;
  const dates = [];
  let emitted = 0;

  if (rule.freq === 'DAILY') {
    let cur = startIso;
    while (cur <= effectiveEnd && emitted < maxProduced) {
      emitted += 1;
      if (cur >= winStartIso && !exdatesSet.has(cur)) dates.push(cur);
      cur = shiftIso(cur, rule.interval);
    }
    return dates;
  }

  if (rule.freq === 'WEEKLY') {
    const startMs = isoDateToUtcMs(startIso);
    const startWd = new Date(startMs).getUTCDay();
    const daysSet = rule.byDay.length > 0 ? new Set(rule.byDay) : new Set([startWd]);
    const weekMondayOffset = startWd === 0 ? -6 : 1 - startWd;
    let weekStartMs = startMs + weekMondayOffset * DAY_MS;
    const endMs = isoDateToUtcMs(effectiveEnd);
    let safety = 0;
    while (weekStartMs <= endMs && emitted < maxProduced && safety < 260) {
      safety += 1;
      for (let d = 0; d < 7; d += 1) {
        const curMs = weekStartMs + d * DAY_MS;
        const curIso = utcMsToIsoDate(curMs);
        if (curIso < startIso) continue;
        if (curIso > effectiveEnd) break;
        const wd = new Date(curMs).getUTCDay();
        if (!daysSet.has(wd)) continue;
        emitted += 1;
        if (curIso >= winStartIso && !exdatesSet.has(curIso)) dates.push(curIso);
        if (emitted >= maxProduced) break;
      }
      weekStartMs += rule.interval * 7 * DAY_MS;
    }
    return dates;
  }

  if (rule.freq === 'MONTHLY' || rule.freq === 'YEARLY') {
    const [, sy, sm, sd] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startIso) || [];
    let y = Number(sy);
    let mIdx = Number(sm) - 1;
    const day = Number(sd);
    let safety = 0;
    while (emitted < maxProduced && safety < 120) {
      safety += 1;
      const daysInTarget = new Date(Date.UTC(y, mIdx + 1, 0)).getUTCDate();
      const clampedDay = Math.min(day, daysInTarget);
      const curIso = `${y}-${String(mIdx + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
      if (curIso > effectiveEnd) break;
      emitted += 1;
      if (curIso >= winStartIso && !exdatesSet.has(curIso)) dates.push(curIso);
      if (rule.freq === 'MONTHLY') {
        const totalM = y * 12 + mIdx + rule.interval;
        y = Math.floor(totalM / 12);
        mIdx = totalM % 12;
      } else {
        y += rule.interval;
      }
    }
    return dates;
  }

  return [];
}

export function parseIcsEvents(rawIcs, feedMeta = {}, nowDate = new Date()) {
  const todayLocal = toHcmcIsoAndTime(nowDate).isoDate;
  const isCustomRange =
    feedMeta?.syncRangeMode === 'custom' && /^\d{4}-\d{2}-\d{2}$/.test(String(feedMeta?.syncFromDate || ''));
  const winStartIso = isCustomRange ? String(feedMeta.syncFromDate) : shiftIso(todayLocal, -30);
  const anchorEndBase = isCustomRange && winStartIso > todayLocal ? winStartIso : todayLocal;
  const winEndIso = shiftIso(anchorEndBase, isCustomRange ? 180 : 150);

  const lines = unfoldIcsLines(rawIcs);
  const rawEvents = [];
  let current = null;

  for (const line of lines) {
    const trimLine = line.trim();
    if (!trimLine) continue;
    if (trimLine === 'BEGIN:VEVENT') {
      current = { exdates: [] };
      continue;
    }
    if (trimLine === 'END:VEVENT') {
      if (current) rawEvents.push(current);
      current = null;
      continue;
    }
    if (!current) continue;

    const prop = parsePropLine(trimLine);
    if (!prop) continue;
    if (prop.name === 'UID') current.uid = prop.value.trim();
    else if (prop.name === 'SUMMARY') current.summary = unescapeIcsText(prop.value);
    else if (prop.name === 'DESCRIPTION') current.description = unescapeIcsText(prop.value);
    else if (prop.name === 'LOCATION') current.location = unescapeIcsText(prop.value);
    else if (prop.name === 'STATUS') current.status = prop.value.trim().toUpperCase();
    else if (prop.name === 'RRULE') current.rrule = prop.value.trim();
    else if (prop.name === 'DTSTART') current.dtstart = { raw: prop.value, params: prop.params };
    else if (prop.name === 'DTEND') current.dtend = { raw: prop.value, params: prop.params };
    else if (prop.name === 'EXDATE') {
      for (const token of prop.value.split(',')) {
        const parsedEx = parseIcsDateValue(token.trim(), prop.params);
        if (parsedEx?.isoDate) current.exdates.push(parsedEx.isoDate);
      }
    }
  }

  const normalized = [];
  const feedId = String(feedMeta.id || 'gc_1');
  const feedLabel = cleanText(feedMeta.label || 'Google Calendar', 50) || 'Google Calendar';
  const color = /^#[0-9a-fA-F]{6}$/.test(String(feedMeta.color || ''))
    ? String(feedMeta.color).toUpperCase()
    : '#0EA5E9';

  for (const ev of rawEvents) {
    if (ev.status === 'CANCELLED' || !ev.dtstart) continue;
    const startParsed = parseIcsDateValue(ev.dtstart.raw, ev.dtstart.params);
    if (!startParsed) continue;
    const endParsed = ev.dtend ? parseIcsDateValue(ev.dtend.raw, ev.dtend.params) : null;

    const allDay = Boolean(startParsed.allDay);
    const startTime = allDay ? '' : startParsed.hhmm;
    let endTime = allDay ? '' : endParsed?.hhmm || '';
    if (!allDay && endTime && endParsed?.isoDate === startParsed.isoDate && endTime <= startTime) {
      endTime = '';
    }

    const uidHash = crypto
      .createHash('sha1')
      .update(`${feedId}:${ev.uid || ev.summary || ''}:${startParsed.isoDate}`)
      .digest('hex')
      .slice(0, 10);

    const exSet = new Set(ev.exdates || []);
    const occDates = expandOccurrenceDates(startParsed.isoDate, ev.rrule || '', exSet, winStartIso, winEndIso);
    const title = cleanText(ev.summary || '(No title)', 140) || '(No title)';
    const location = cleanText(ev.location || '', 160);
    const note = cleanText(ev.description || '', 420);

    // Handle multi-day all-day spans for non-recurring events
    let spanDays = 0;
    if (allDay && endParsed?.isoDate && !ev.rrule) {
      const diff = Math.round((isoDateToUtcMs(endParsed.isoDate) - isoDateToUtcMs(startParsed.isoDate)) / DAY_MS);
      spanDays = Math.max(0, Math.min(14, diff - 1));
    }

    for (const occDate of occDates) {
      const spanEnd = spanDays > 0 ? shiftIso(occDate, spanDays) : occDate;
      normalized.push({
        id: `gcal_${feedId}_${uidHash}_${occDate}`,
        source: 'gcal',
        readOnly: true,
        feedId,
        feedLabel,
        color,
        type: 'gcal',
        date: occDate,
        endDate: spanEnd,
        allDay,
        startTime: startTime || '09:00',
        endTime,
        title,
        location,
        note,
        repeat: 'none'
      });
    }
  }

  normalized.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
    return String(a.startTime || '').localeCompare(String(b.startTime || ''));
  });

  return normalized;
}

export function createGcalService({ rootDir = process.cwd(), gcalVault } = {}) {
  const cachePath = path.join(rootDir, 'data', 'apollo', 'gcal-cache.json');
  let syncInFlight = null;

  const readCache = () => {
    try {
      if (!fs.existsSync(cachePath)) {
        return { syncedAt: '', count: 0, feedStats: [], events: [] };
      }
      const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
      return {
        syncedAt: String(parsed?.syncedAt || ''),
        count: Number(parsed?.count) || 0,
        feedStats: Array.isArray(parsed?.feedStats) ? parsed.feedStats : [],
        events: Array.isArray(parsed?.events) ? parsed.events : []
      };
    } catch {
      return { syncedAt: '', count: 0, feedStats: [], events: [] };
    }
  };

  const writeCache = (payload) => {
    const dir = path.dirname(cachePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${cachePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmpPath, cachePath);
  };

  const clearCache = () => {
    try {
      if (fs.existsSync(cachePath)) fs.unlinkSync(cachePath);
    } catch {}
  };

  const syncNow = async () => {
    if (syncInFlight) return syncInFlight;
    syncInFlight = (async () => {
      const feeds = gcalVault.resolveFeeds();
      if (feeds.length === 0) {
        clearCache();
        return { ok: true, syncedAt: '', count: 0, feedStats: [], events: [] };
      }

      const allEvents = [];
      const feedStats = [];

      for (const feed of feeds) {
        const ac = new AbortController();
        const timer = setTimeout(() => ac.abort(), 15000);
        try {
          const resp = await fetch(feed.icsUrl, {
            method: 'GET',
            headers: { 'User-Agent': 'TeacherSpace-CalendarSync/1.0' },
            redirect: 'follow',
            signal: ac.signal
          });
          if (!resp.ok) {
            throw new Error(`HTTP ${resp.status} while fetching Google Calendar feed.`);
          }
          const bodyText = await resp.text();
          if (bodyText.length > 6 * 1024 * 1024) {
            throw new Error('Google Calendar ICS feed exceeds 6MB limit.');
          }
          if (!bodyText.includes('BEGIN:VCALENDAR')) {
            throw new Error('Response is not a valid iCal (.ics) calendar feed.');
          }
          const parsedEvents = parseIcsEvents(bodyText, feed);
          allEvents.push(...parsedEvents);
          feedStats.push({ id: feed.id, label: feed.label, ok: true, count: parsedEvents.length });
        } catch (err) {
          feedStats.push({
            id: feed.id,
            label: feed.label,
            ok: false,
            count: 0,
            error: stripDashes(String(err?.message || 'Sync failed')).slice(0, 160)
          });
        } finally {
          clearTimeout(timer);
        }
      }

      if (feedStats.length > 0 && feedStats.every((s) => !s.ok)) {
        throw new Error(feedStats[0]?.error || 'Cannot reach Google Calendar feed.');
      }

      const syncedAt = new Date().toISOString();
      const cachePayload = {
        syncedAt,
        count: allEvents.length,
        feedStats,
        events: allEvents
      };
      writeCache(cachePayload);
      return { ok: true, ...cachePayload };
    })();

    try {
      return await syncInFlight;
    } finally {
      syncInFlight = null;
    }
  };

  const getCachedEvents = () => {
    const cfg = gcalVault.getPublicConfig();
    if (!cfg.configured) {
      return { configured: false, syncedAt: '', count: 0, feedStats: [], events: [] };
    }
    const cache = readCache();
    return { configured: true, ...cache };
  };

  const maybeAutoSync = async () => {
    const cfg = gcalVault.getPublicConfig();
    if (!cfg.configured) return null;
    const cache = readCache();
    const minMinutes = Math.min(
      ...cfg.feeds.filter((f) => f.enabled).map((f) => Number(f.autoSyncMinutes) || 15)
    );
    const maxAgeMs = Math.max(5, minMinutes) * 60 * 1000;
    const syncedMs = cache.syncedAt ? new Date(cache.syncedAt).getTime() : 0;
    if (!syncedMs || Date.now() - syncedMs >= maxAgeMs) {
      return syncNow().catch(() => null);
    }
    return null;
  };

  return {
    syncNow,
    getCachedEvents,
    maybeAutoSync,
    clearCache
  };
}
