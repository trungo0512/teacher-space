/**
 * Calendar Data Store & Pure Date Engine (Du Kich Teacher Space)
 * Week always starts on Monday (Mon - Sun).
 * Supports Light & Dark palettes, Google Calendar-style Event & To-Do Recurrence,
 * customizable Event Tags & To-Do Priority metadata, and strict past-date rules.
 */

import { tuitionGroups } from './tuition.js';
import { addTodo, deleteTodo, loadTodos, updateTodo } from './todos.js';

const STORAGE_CALENDAR_EVENTS_KEY = 'dk_teacher_calendar_events_v1';
const STORAGE_CALENDAR_TAGS_KEY = 'dk_teacher_calendar_tags_v1';
const STORAGE_CALENDAR_PRIORITY_KEY = 'dk_teacher_calendar_priority_meta_v1';
export const CALENDAR_UPDATED_EVENT = 'dk-calendar-updated';

const VALID_CAL_REPEATS = new Set(['none', 'daily', 'weekly', 'custom']);
const VALID_REPEAT_UNITS = new Set(['day', 'week', 'month', 'year']);
const VALID_END_MODES = new Set(['never', 'until', 'count']);
const VALID_NOTIF_UNITS = new Set(['minutes', 'hours', 'days']);

export const CALENDAR_COLOR_PRESETS = [
  '#F9735B',
  '#A3E635',
  '#3B82F6',
  '#A855F7',
  '#F59E0B',
  '#10B981',
  '#EC4899',
  '#64748B'
];

export const CALENDAR_TYPE_META = {
  important: {
    id: 'important',
    color: '#F9735B',
    softBg: 'rgba(249, 115, 91, 0.14)',
    i18nKey: 'calTypeImportant'
  },
  study: {
    id: 'study',
    color: '#A3E635',
    softBg: 'rgba(163, 230, 53, 0.16)',
    i18nKey: 'calTypeStudy'
  },
  quiz: {
    id: 'quiz',
    color: '#3B82F6',
    softBg: 'rgba(59, 130, 246, 0.14)',
    i18nKey: 'calTypeQuiz'
  },
  personal: {
    id: 'personal',
    color: '#A855F7',
    softBg: 'rgba(168, 85, 247, 0.14)',
    i18nKey: 'calTypePersonal'
  }
};

export const CALENDAR_TYPES = Object.keys(CALENDAR_TYPE_META);

function normalizeHexColor(val, fallback = '#3B82F6') {
  const s = String(val || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    const r = s[1];
    const g = s[2];
    const b = s[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

function getDefaultTags(lang = 'vi') {
  const isEn = lang === 'en';
  return [
    { id: 'important', label: isEn ? 'Important' : 'Quan trọng', color: '#F9735B' },
    { id: 'study', label: isEn ? 'Study' : 'Học tập', color: '#A3E635' },
    { id: 'quiz', label: isEn ? 'Quiz' : 'Ôn Quiz', color: '#3B82F6' },
    { id: 'personal', label: isEn ? 'Personal' : 'Cá nhân', color: '#A855F7' }
  ];
}

function getDefaultPriorityMeta(lang = 'vi') {
  const isEn = lang === 'en';
  return {
    high: { id: 'high', label: isEn ? 'High' : 'Cao', color: '#F9735B' },
    medium: { id: 'medium', label: isEn ? 'Medium' : 'Trung bình', color: '#3B82F6' },
    low: { id: 'low', label: isEn ? 'Low' : 'Thấp', color: '#10B981' }
  };
}

function emitCalendarUpdated(detail = {}) {
  try {
    window.dispatchEvent(new CustomEvent(CALENDAR_UPDATED_EVENT, { detail }));
  } catch {}
}

export function loadCalendarTags(lang = 'vi') {
  const defaults = getDefaultTags(lang);
  try {
    const raw = localStorage.getItem(STORAGE_CALENDAR_TAGS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleaned = parsed
          .slice(0, 24)
          .map((item, idx) => {
            if (!item || typeof item !== 'object') return null;
            const id = String(item.id || `tag_${idx}`).trim().slice(0, 40);
            const label = String(item.label || '').trim().slice(0, 40);
            if (!id || !label) return null;
            return {
              id,
              label,
              color: normalizeHexColor(item.color, CALENDAR_COLOR_PRESETS[idx % CALENDAR_COLOR_PRESETS.length])
            };
          })
          .filter(Boolean);
        if (cleaned.length > 0) return cleaned;
      }
    }
  } catch {}
  return defaults;
}

export function saveCalendarTags(tags, lang = 'vi') {
  const defaults = getDefaultTags(lang);
  const input = Array.isArray(tags) ? tags : defaults;
  const seen = new Set();
  const list = [];
  for (let i = 0; i < input.length && list.length < 24; i += 1) {
    const item = input[i];
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id || '').trim().slice(0, 40);
    const label = String(item.label || '').trim().slice(0, 40);
    if (!id || !label || seen.has(id)) continue;
    seen.add(id);
    list.push({
      id,
      label,
      color: normalizeHexColor(item.color, CALENDAR_COLOR_PRESETS[list.length % CALENDAR_COLOR_PRESETS.length])
    });
  }
  const finalTags = list.length > 0 ? list : defaults;
  try {
    localStorage.setItem(STORAGE_CALENDAR_TAGS_KEY, JSON.stringify(finalTags));
  } catch {}
  emitCalendarUpdated({ tags: finalTags });
  return finalTags;
}

export function upsertCalendarTag(tag = {}, lang = 'vi') {
  const cleanLabel = String(tag.label || '').trim().slice(0, 40);
  if (!cleanLabel) return { ok: false, error: 'Tag name cannot be empty.' };
  const current = loadCalendarTags(lang);
  const existingId = String(tag.id || '').trim().slice(0, 40);
  const idx = existingId ? current.findIndex((tg) => tg.id === existingId) : -1;
  const color = normalizeHexColor(
    tag.color,
    idx >= 0 ? current[idx].color : CALENDAR_COLOR_PRESETS[current.length % CALENDAR_COLOR_PRESETS.length]
  );

  let nextTag;
  let nextList;
  if (idx >= 0) {
    nextTag = { id: current[idx].id, label: cleanLabel, color };
    nextList = [...current];
    nextList[idx] = nextTag;
  } else {
    const newId =
      existingId ||
      `tag_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    nextTag = { id: newId, label: cleanLabel, color };
    nextList = [...current, nextTag];
  }
  const tags = saveCalendarTags(nextList, lang);
  return { ok: true, tag: nextTag, tags };
}

export function deleteCalendarTag(tagId, lang = 'vi') {
  const current = loadCalendarTags(lang);
  if (current.length <= 1) {
    return { ok: false, error: 'Cannot delete the last tag.', tags: current };
  }
  const next = current.filter((tg) => tg.id !== tagId);
  if (next.length === current.length) {
    return { ok: false, error: 'Tag not found.', tags: current };
  }
  const tags = saveCalendarTags(next, lang);
  return { ok: true, tags };
}

export function loadPriorityMeta(lang = 'vi') {
  const defaults = getDefaultPriorityMeta(lang);
  try {
    const raw = localStorage.getItem(STORAGE_CALENDAR_PRIORITY_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const result = { ...defaults };
        for (const key of ['high', 'medium', 'low']) {
          const entry = parsed[key];
          if (entry && typeof entry === 'object') {
            const label = String(entry.label || '').trim().slice(0, 40);
            result[key] = {
              id: key,
              label: label || defaults[key].label,
              color: normalizeHexColor(entry.color, defaults[key].color)
            };
          }
        }
        return result;
      }
    }
  } catch {}
  return defaults;
}

export function savePriorityMeta(meta, lang = 'vi') {
  const defaults = getDefaultPriorityMeta(lang);
  const src = meta && typeof meta === 'object' ? meta : {};
  const normalized = {};
  for (const key of ['high', 'medium', 'low']) {
    const entry = src[key] && typeof src[key] === 'object' ? src[key] : {};
    const label = String(entry.label || '').trim().slice(0, 40);
    normalized[key] = {
      id: key,
      label: label || defaults[key].label,
      color: normalizeHexColor(entry.color, defaults[key].color)
    };
  }
  try {
    localStorage.setItem(STORAGE_CALENDAR_PRIORITY_KEY, JSON.stringify(normalized));
  } catch {}
  emitCalendarUpdated({ priorityMeta: normalized });
  return normalized;
}

export function updatePriorityMeta(priorityId, patch = {}, lang = 'vi') {
  if (priorityId !== 'high' && priorityId !== 'medium' && priorityId !== 'low') {
    return { ok: false, error: 'Invalid priority key.' };
  }
  const current = loadPriorityMeta(lang);
  const prev = current[priorityId];
  const nextLabel =
    patch.label !== undefined ? String(patch.label || '').trim().slice(0, 40) : prev.label;
  if (!nextLabel) {
    return { ok: false, error: 'Priority label cannot be empty.' };
  }
  const nextColor =
    patch.color !== undefined ? normalizeHexColor(patch.color, prev.color) : prev.color;
  const meta = savePriorityMeta(
    {
      ...current,
      [priorityId]: {
        id: priorityId,
        label: nextLabel,
        color: nextColor
      }
    },
    lang
  );
  return { ok: true, meta };
}

export function resolveTagMeta(item = {}, lang = 'vi') {
  if (item?.source === 'tuition') {
    return {
      id: 'tuition',
      label: item.overdue ? (lang === 'vi' ? 'Quá hạn' : 'Overdue') : (lang === 'vi' ? 'Học phí' : 'Tuition'),
      color: item.overdue ? '#DC2626' : '#D97706'
    };
  }
  if (item && item.source === 'gcal') {
    return {
      id: 'gcal',
      label: item.feedLabel || 'Google Calendar',
      color: normalizeHexColor(item.color, '#0EA5E9')
    };
  }
  if (item && item.source === 'class') {
    return {
      id: 'class',
      label: lang === 'vi' ? 'Lớp học' : 'Class',
      color: '#2563EB'
    };
  }
  if (item && item.source === 'todo') {
    const prioMap = loadPriorityMeta(lang);
    const key = item.priority === 'high' || item.priority === 'low' ? item.priority : 'medium';
    return prioMap[key] || prioMap.medium;
  }
  const tags = loadCalendarTags(lang);
  const typeId = String(item?.type || 'study');
  return tags.find((tg) => tg.id === typeId) || tags[0] || { id: 'study', label: 'Study', color: '#A3E635' };
}

export function toIsoDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getTodayIso() {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isPastDate(isoDate) {
  const clean = String(isoDate || '').trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  return clean < getTodayIso();
}

export function parseIsoDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!m) return null;
  const year = Number(m[1]);
  const monthIndex = Number(m[2]) - 1;
  const day = Number(m[3]);
  const d = new Date(year, monthIndex, day);
  if (Number.isNaN(d.getTime()) || d.getFullYear() !== year || d.getMonth() !== monthIndex || d.getDate() !== day) {
    return null;
  }
  return { year, monthIndex, day, date: d };
}

export function shiftIsoDate(iso, deltaDays) {
  const parsed = parseIsoDate(iso);
  if (!parsed) return getTodayIso();
  const next = new Date(parsed.year, parsed.monthIndex, parsed.day + Number(deltaDays || 0));
  return toIsoDate(next.getFullYear(), next.getMonth(), next.getDate());
}

export function getIsoDayOfWeek(isoDate) {
  const parsed = parseIsoDate(isoDate);
  return parsed ? parsed.date.getDay() : new Date().getDay();
}

function normalizeWeekdays(days, fallbackIso) {
  const set = new Set();
  if (Array.isArray(days)) {
    for (const v of days) {
      const n = Number(v);
      if (Number.isInteger(n) && n >= 0 && n <= 6) set.add(n);
    }
  }
  if (set.size === 0) {
    set.add(getIsoDayOfWeek(fallbackIso));
  }
  return Array.from(set).sort((a, b) => a - b);
}

/**
 * Builds complete 7-column calendar matrix starting Monday (Mon - Sun).
 */
export function buildMonthMatrix(year, monthIndex) {
  const todayIso = getTodayIso();
  const firstOfMonth = new Date(year, monthIndex, 1);
  const leadingCount = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((leadingCount + daysInMonth) / 7) * 7;

  const cells = [];
  for (let i = 0; i < totalCells; i += 1) {
    const offsetDay = i - leadingCount + 1;
    const d = new Date(year, monthIndex, offsetDay);
    const y = d.getFullYear();
    const m = d.getMonth();
    const day = d.getDate();
    const iso = toIsoDate(y, m, day);
    cells.push({
      iso,
      year: y,
      monthIndex: m,
      day,
      inCurrentMonth: y === year && m === monthIndex,
      isToday: iso === todayIso
    });
  }
  return cells;
}

function parseMinutes(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function normalizeTimeStr(val, fallback = '09:00') {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(val || '').trim());
  if (!m) return fallback;
  const h = Math.max(0, Math.min(23, Number(m[1])));
  const min = Math.max(0, Math.min(59, Number(m[2])));
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

export function formatDurationLabel(startTime, endTime, lang = 'vi') {
  const start = parseMinutes(startTime);
  const end = parseMinutes(endTime);
  if (start === null || end === null || end <= start) return '';
  const diff = end - start;
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  const isEn = lang === 'en';
  if (hrs === 0) {
    return isEn ? `${mins} min` : `${mins} phút`;
  }
  if (mins === 0) {
    return isEn ? `${hrs} ${hrs === 1 ? 'hour' : 'hours'}` : `${hrs} giờ`;
  }
  return isEn ? `${hrs}h ${mins}m` : `${hrs}g ${mins}p`;
}

export function groupItemsByHour(dayItems = []) {
  const sorted = [...dayItems].sort((a, b) => {
    const am = a?.allDay ? -1 : parseMinutes(a?.startTime);
    const bm = b?.allDay ? -1 : parseMinutes(b?.startTime);
    if (am !== null && bm !== null && am !== bm) return am - bm;
    if (am !== null && bm === null) return -1;
    if (am === null && bm !== null) return 1;
    return String(a?.title || '').localeCompare(String(b?.title || ''));
  });

  const groups = [];
  const byHour = new Map();
  for (const item of sorted) {
    const mins = item?.allDay ? null : parseMinutes(item?.startTime);
    const hourLabel =
      item?.allDay
        ? 'All day'
        : mins !== null
          ? `${String(Math.floor(mins / 60)).padStart(2, '0')}:00`
          : 'To-do';
    if (!byHour.has(hourLabel)) {
      const grp = { hourLabel, items: [] };
      byHour.set(hourLabel, grp);
      groups.push(grp);
    }
    byHour.get(hourLabel).items.push(item);
  }
  return groups;
}

function normalizeNotifications(list) {
  if (!Array.isArray(list)) return [{ value: 30, unit: 'minutes' }];
  return list
    .slice(0, 5)
    .map((n) => {
      if (!n || typeof n !== 'object') return null;
      const val = Math.max(1, Math.min(999, Math.round(Number(n.value) || 30)));
      const unit = VALID_NOTIF_UNITS.has(n.unit) ? n.unit : 'minutes';
      return { value: val, unit };
    })
    .filter(Boolean);
}

export function normalizeCalendarEvent(raw = {}) {
  const id = String(raw.id || `cal_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
  const parsedDate = parseIsoDate(raw.date);
  const date = parsedDate ? toIsoDate(parsedDate.year, parsedDate.monthIndex, parsedDate.day) : getTodayIso();

  // Map legacy 'monthly' repeat cleanly to custom 1 month
  const isLegacyMonthly = raw.repeat === 'monthly';
  const repeat = isLegacyMonthly
    ? 'custom'
    : VALID_CAL_REPEATS.has(raw.repeat)
      ? raw.repeat
      : 'none';

  const repeatInterval = isLegacyMonthly
    ? 1
    : Math.max(1, Math.min(99, parseInt(raw.repeatInterval, 10) || 1));

  const repeatUnit = isLegacyMonthly
    ? 'month'
    : VALID_REPEAT_UNITS.has(raw.repeatUnit)
      ? raw.repeatUnit
      : 'week';

  const repeatDays =
    repeat === 'custom' && repeatUnit === 'week'
      ? normalizeWeekdays(raw.repeatDays, date)
      : [];

  const repeatEndMode =
    repeat !== 'none' && VALID_END_MODES.has(raw.repeatEndMode) ? raw.repeatEndMode : 'never';

  let repeatEndDate = '';
  if (repeat !== 'none' && repeatEndMode === 'until') {
    const parsedEnd = parseIsoDate(raw.repeatEndDate);
    if (parsedEnd) {
      const isoEnd = toIsoDate(parsedEnd.year, parsedEnd.monthIndex, parsedEnd.day);
      repeatEndDate = isoEnd >= date ? isoEnd : date;
    }
  }

  const repeatCount =
    repeat !== 'none' && repeatEndMode === 'count'
      ? Math.max(1, Math.min(365, parseInt(raw.repeatCount, 10) || 1))
      : 0;

  const rawType = String(raw.type || '').trim().slice(0, 40);
  const type = rawType || 'study';
  const allDay = Boolean(raw.allDay);
  const startTime = allDay ? '00:00' : normalizeTimeStr(raw.startTime, '09:00');
  const endTime = allDay ? '23:59' : normalizeTimeStr(raw.endTime, '10:00');

  return {
    id,
    date,
    allDay,
    title: String(raw.title || '').trim().slice(0, 140),
    note: String(raw.note || '').trim().slice(0, 1000),
    location: String(raw.location || '').trim().slice(0, 160),
    repeat,
    repeatInterval,
    repeatUnit,
    repeatDays,
    repeatEndMode,
    repeatEndDate,
    repeatCount,
    notifications: normalizeNotifications(raw.notifications),
    type,
    startTime,
    endTime,
    source: 'event'
  };
}

function getStarterCalendarEvents(lang = 'vi') {
  const isEn = lang === 'en';
  const todayIso = getTodayIso();
  const parsedToday = parseIsoDate(todayIso);
  const y = parsedToday ? parsedToday.year : new Date().getFullYear();
  const m = parsedToday ? parsedToday.monthIndex : new Date().getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const clampDay = (d) => toIsoDate(y, m, Math.max(1, Math.min(daysInMonth, d)));
  const tomorrowIso = shiftIsoDate(todayIso, 1);
  const plus3Iso = shiftIsoDate(todayIso, 3);

  const list = isEn
    ? [
        {
          id: 'cal_st_1',
          date: todayIso,
          title: 'IELTS Writing Task 2 Drill',
          note: 'Outline + coherence check on Apollo',
          location: 'Study Room A',
          type: 'important',
          startTime: '09:00',
          endTime: '10:15'
        },
        {
          id: 'cal_st_2',
          date: todayIso,
          title: 'Active Recall Quiz Set',
          note: 'Review Cognitive Science deck',
          type: 'quiz',
          startTime: '10:30',
          endTime: '11:30'
        },
        {
          id: 'cal_st_3',
          date: todayIso,
          title: 'Listening Section 3 Practice',
          note: 'Audio shadowing and keyword notes',
          type: 'study',
          startTime: '14:00',
          endTime: '16:00'
        },
        {
          id: 'cal_st_4',
          date: tomorrowIso,
          title: 'Speaking Part 2 Cue Cards',
          note: '2-minute fluency timing run',
          type: 'personal',
          startTime: '09:30',
          endTime: '10:30'
        },
        {
          id: 'cal_st_5',
          date: plus3Iso,
          title: 'Study Wiki Vocabulary Review',
          note: 'Collocations & Academic Verbs',
          type: 'study',
          startTime: '19:00',
          endTime: '19:45'
        },
        {
          id: 'cal_st_6',
          date: clampDay(15),
          title: 'Mock Test Reading Passage',
          note: 'Timed 20-minute passage practice',
          type: 'important',
          startTime: '15:00',
          endTime: '16:00'
        }
      ]
    : [
        {
          id: 'cal_st_1',
          date: todayIso,
          title: 'Luyện IELTS Writing Task 2',
          note: 'Lập dàn ý & kiểm tra mạch lạc với Apollo',
          location: 'Phòng tự học A',
          type: 'important',
          startTime: '09:00',
          endTime: '10:15'
        },
        {
          id: 'cal_st_2',
          date: todayIso,
          title: 'Ôn bộ Quiz Active Recall',
          note: 'Làm 12 câu hỏi trắc nghiệm & ghép chữ',
          type: 'quiz',
          startTime: '10:30',
          endTime: '11:30'
        },
        {
          id: 'cal_st_3',
          date: todayIso,
          title: 'Luyện nghe Section 3',
          note: 'Nghe chép từ khóa và ghi chú nhanh',
          type: 'study',
          startTime: '14:00',
          endTime: '16:00'
        },
        {
          id: 'cal_st_4',
          date: tomorrowIso,
          title: 'Luyện Speaking Part 2',
          note: 'Bấm giờ nói 2 phút theo dàn ý ARE',
          type: 'personal',
          startTime: '09:30',
          endTime: '10:30'
        },
        {
          id: 'cal_st_5',
          date: plus3Iso,
          title: 'Ôn từ vựng Study Wiki',
          note: 'Collocations & thuật ngữ học thuật',
          type: 'study',
          startTime: '19:00',
          endTime: '19:45'
        },
        {
          id: 'cal_st_6',
          date: clampDay(15),
          title: 'Luyện Reading Passage 2',
          note: 'Canh thời gian 20 phút chuẩn thi máy',
          type: 'important',
          startTime: '15:00',
          endTime: '16:00'
        }
      ];

  return list.map(normalizeCalendarEvent);
}

export function loadCalendarEvents(lang = 'vi') {
  try {
    const raw = localStorage.getItem(STORAGE_CALENDAR_EVENTS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeCalendarEvent).filter((ev) => ev.title.length > 0);
      }
    }
  } catch {}
  return getStarterCalendarEvents(lang);
}

export function saveCalendarEvents(events) {
  const list = (Array.isArray(events) ? events : [])
    .slice(0, 1000)
    .map(normalizeCalendarEvent)
    .filter((ev) => ev.title.length > 0);
  try {
    localStorage.setItem(STORAGE_CALENDAR_EVENTS_KEY, JSON.stringify(list));
  } catch {}
  emitCalendarUpdated({ events: list });
  return list;
}

export function addCalendarEvent(data = {}, lang = 'vi') {
  const cleanTitle = String(data.title || '').trim();
  if (!cleanTitle) return { ok: false, error: 'Title cannot be empty.' };
  const targetDate = parseIsoDate(data.date) ? String(data.date).slice(0, 10) : getTodayIso();
  if (isPastDate(targetDate)) {
    return { ok: false, error: 'Cannot add new events on past dates.' };
  }
  const existing = loadCalendarEvents(lang);
  const created = normalizeCalendarEvent({
    ...data,
    date: targetDate,
    title: cleanTitle
  });
  const events = saveCalendarEvents([created, ...existing]);
  return { ok: true, event: created, events };
}

export function updateCalendarEvent(id, patch = {}, lang = 'vi') {
  const existing = loadCalendarEvents(lang);
  const idx = existing.findIndex((ev) => ev.id === id);
  if (idx === -1) return { ok: false, error: 'Event not found.', events: existing };
  const prev = existing[idx];
  const pastLocked = isPastDate(prev.date);

  const mergedRaw = {
    ...prev,
    ...patch,
    id: prev.id
  };

  if (pastLocked) {
    // Strictly lock Start Date and Start Time for past-date events
    mergedRaw.date = prev.date;
    mergedRaw.startTime = prev.startTime;
  }

  const updated = normalizeCalendarEvent(mergedRaw);
  if (!updated.title) return { ok: false, error: 'Title cannot be empty.', events: existing };

  const next = [...existing];
  next[idx] = updated;
  const events = saveCalendarEvents(next);
  return { ok: true, event: updated, events };
}

export function deleteCalendarEvent(id, lang = 'vi') {
  const existing = loadCalendarEvents(lang);
  const next = saveCalendarEvents(existing.filter((ev) => ev.id !== id));
  return { ok: true, events: next };
}

export function addCalendarTodo(data = {}, lang = 'vi') {
  const cleanTitle = String(data.title || '').trim();
  if (!cleanTitle) return { ok: false, error: 'Title cannot be empty.' };
  const targetDate = parseIsoDate(data.date) ? String(data.date).slice(0, 10) : getTodayIso();
  if (isPastDate(targetDate)) {
    return { ok: false, error: 'Cannot add new to-do items on past dates.' };
  }
  const cleanEnd =
    parseIsoDate(data.endDate) && String(data.endDate).slice(0, 10) >= targetDate
      ? String(data.endDate).slice(0, 10)
      : '';
  const timeStr = /^\d{1,2}:\d{2}$/.test(String(data.startTime || '').trim())
    ? normalizeTimeStr(data.startTime, '')
    : '';
  const repeat = VALID_CAL_REPEATS.has(data.repeat) ? data.repeat : 'none';
  const repeatDays = repeat === 'custom' ? normalizeWeekdays(data.repeatDays, targetDate) : [];
  const repeatEndMode =
    repeat !== 'none' && VALID_END_MODES.has(data.repeatEndMode) ? data.repeatEndMode : 'never';
  const rawRepeatEnd =
    repeat !== 'none' && repeatEndMode === 'until' && parseIsoDate(data.repeatEndDate)
      ? String(data.repeatEndDate).slice(0, 10)
      : '';
  const repeatEndDate = rawRepeatEnd && rawRepeatEnd >= targetDate ? rawRepeatEnd : '';
  const repeatCount =
    repeat !== 'none' && repeatEndMode === 'count'
      ? Math.max(1, Math.min(365, parseInt(data.repeatCount, 10) || 1))
      : 0;
  const priority = data.priority === 'high' || data.priority === 'low' ? data.priority : 'medium';

  const nextTodos = addTodo({
    text: cleanTitle,
    priority,
    dueDate: targetDate,
    endDate: repeat === 'none' ? cleanEnd : '',
    remindAt: timeStr ? `${targetDate}T${timeStr}` : '',
    repeat,
    repeatDays,
    repeatEndMode,
    repeatEndDate,
    repeatCount,
    note: String(data.note || '').trim()
  });

  return { ok: true, todos: nextTodos, todo: nextTodos[0] || null };
}

export function updateCalendarTodo(todoId, patch = {}, lang = 'vi') {
  const list = loadTodos(lang);
  const prev = list.find((td) => td.id === todoId);
  if (!prev) return { ok: false, error: 'To-do item not found.' };

  const prevStartDate = (prev.dueDate || (prev.remindAt ? prev.remindAt.slice(0, 10) : '')).slice(0, 10);
  const pastLocked = isPastDate(prevStartDate);

  const nextTitle = String(patch.title !== undefined ? patch.title : prev.text || '').trim();
  if (!nextTitle) return { ok: false, error: 'Title cannot be empty.' };

  const startDate = pastLocked
    ? prevStartDate
    : parseIsoDate(patch.date)
      ? String(patch.date).slice(0, 10)
      : prevStartDate || getTodayIso();

  const prevTime = prev.remindAt && prev.remindAt.length >= 16 ? prev.remindAt.slice(11, 16) : '';
  const startTime = pastLocked
    ? prevTime
    : /^\d{1,2}:\d{2}$/.test(String(patch.startTime || '').trim())
      ? normalizeTimeStr(patch.startTime, '')
      : '';

  const repeat = VALID_CAL_REPEATS.has(patch.repeat) ? patch.repeat : prev.repeat || 'none';
  const repeatDays =
    repeat === 'custom'
      ? normalizeWeekdays(patch.repeatDays !== undefined ? patch.repeatDays : prev.repeatDays, startDate)
      : [];
  const repeatEndMode =
    repeat !== 'none' && VALID_END_MODES.has(patch.repeatEndMode)
      ? patch.repeatEndMode
      : repeat !== 'none'
        ? prev.repeatEndMode || 'never'
        : 'never';

  const rawRepeatEnd =
    repeat !== 'none' && repeatEndMode === 'until' && parseIsoDate(patch.repeatEndDate)
      ? String(patch.repeatEndDate).slice(0, 10)
      : '';
  const repeatEndDate = rawRepeatEnd && rawRepeatEnd >= startDate ? rawRepeatEnd : '';
  const repeatCount =
    repeat !== 'none' && repeatEndMode === 'count'
      ? Math.max(1, Math.min(365, parseInt(patch.repeatCount, 10) || prev.repeatCount || 1))
      : 0;

  const rawEnd = parseIsoDate(patch.endDate) ? String(patch.endDate).slice(0, 10) : '';
  const resolvedEnd = repeat === 'none' && rawEnd && rawEnd >= startDate ? rawEnd : '';

  const priority =
    patch.priority === 'high' || patch.priority === 'low' || patch.priority === 'medium'
      ? patch.priority
      : prev.priority || 'medium';

  const nextTodos = updateTodo(todoId, {
    text: nextTitle,
    priority,
    dueDate: startDate,
    endDate: resolvedEnd,
    remindAt: startTime ? `${startDate}T${startTime}` : '',
    repeat,
    repeatDays,
    repeatEndMode,
    repeatEndDate,
    repeatCount,
    note: patch.note !== undefined ? String(patch.note || '').trim() : prev.note || ''
  });

  return { ok: true, todos: nextTodos };
}

export function deleteCalendarTodo(todoId) {
  return deleteTodo(todoId);
}

export function loadCalendarCombinedItems(lang = 'vi') {
  const calEvents = loadCalendarEvents(lang);
  const todos = loadTodos(lang);

  const mappedTodos = todos
    .filter((td) => (td.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(td.dueDate)) || (td.remindAt && td.remindAt.length >= 10))
    .map((td) => {
      const startDate = (td.dueDate || td.remindAt.slice(0, 10)).slice(0, 10);
      const timeStr = td.remindAt && td.remindAt.length >= 16 ? td.remindAt.slice(11, 16) : '';
      const rawEnd = td.endDate || '';
      const endDate = rawEnd && rawEnd >= startDate ? rawEnd : startDate;
      return {
        id: td.id,
        todoId: td.id,
        source: 'todo',
        date: startDate,
        endDate,
        allDay: !timeStr,
        title: td.text,
        note: td.note || '',
        location: '',
        repeat: td.repeat || 'none',
        repeatInterval: 1,
        repeatUnit: 'week',
        repeatDays: Array.isArray(td.repeatDays) ? td.repeatDays : [],
        repeatEndMode: td.repeatEndMode || 'never',
        repeatEndDate: td.repeatEndDate || '',
        repeatCount: Number(td.repeatCount) || 0,
        notifications: [],
        priority: td.priority || 'medium',
        done: Boolean(td.done),
        startTime: timeStr || '09:00',
        endTime: '',
        type: td.priority === 'high' ? 'important' : 'quiz'
      };
    });

  return [...calEvents, ...mappedTodos];
}

function addMonthsClamped(baseParsed, monthsToAdd) {
  const totalMonths = baseParsed.year * 12 + baseParsed.monthIndex + monthsToAdd;
  const y = Math.floor(totalMonths / 12);
  const m = ((totalMonths % 12) + 12) % 12;
  const daysInTarget = new Date(y, m + 1, 0).getDate();
  const d = Math.min(baseParsed.day, daysInTarget);
  return toIsoDate(y, m, d);
}

function addYearsClamped(baseParsed, yearsToAdd) {
  const y = baseParsed.year + yearsToAdd;
  const m = baseParsed.monthIndex;
  const daysInTarget = new Date(y, m + 1, 0).getDate();
  const d = Math.min(baseParsed.day, daysInTarget);
  return toIsoDate(y, m, d);
}

const MONDAY_FIRST_WEEKDAYS = [1, 2, 3, 4, 5, 6, 0];

export function expandRecurringDates(item, windowStartIso, windowEndIso) {
  if (!item || !item.date) return [];
  const start = String(item.date).slice(0, 10);
  const baseParsed = parseIsoDate(start);
  if (!baseParsed) return [];
  if (windowEndIso && windowEndIso < start) return [];

  const repeat = VALID_CAL_REPEATS.has(item.repeat) ? item.repeat : 'none';

  // Non-recurring items
  if (repeat === 'none') {
    if (item.source === 'todo' && item.endDate && item.endDate > start) {
      const end = String(item.endDate).slice(0, 10);
      const out = [];
      let cursor = start;
      for (let i = 0; i < 365; i += 1) {
        if (windowEndIso && cursor > windowEndIso) break;
        if (!windowStartIso || cursor >= windowStartIso) out.push(cursor);
        if (cursor >= end) break;
        cursor = shiftIsoDate(cursor, 1);
      }
      return out;
    }
    if (
      (!windowStartIso || start >= windowStartIso) &&
      (!windowEndIso || start <= windowEndIso)
    ) {
      return [start];
    }
    return [];
  }

  const endMode = VALID_END_MODES.has(item.repeatEndMode) ? item.repeatEndMode : 'never';
  const untilParsed = endMode === 'until' ? parseIsoDate(item.repeatEndDate) : null;
  const untilIso = untilParsed
    ? toIsoDate(untilParsed.year, untilParsed.monthIndex, untilParsed.day)
    : '';
  const maxOccurrences =
    endMode === 'count' ? Math.max(1, Math.min(365, parseInt(item.repeatCount, 10) || 1)) : Infinity;

  let hardEndIso = windowEndIso || shiftIsoDate(start, 365);
  if (untilIso && untilIso < hardEndIso) {
    hardEndIso = untilIso;
  }
  if (hardEndIso < start) return [];

  const interval = Math.max(1, Math.min(99, parseInt(item.repeatInterval, 10) || 1));
  const unit =
    repeat === 'daily'
      ? 'day'
      : repeat === 'weekly'
        ? 'week'
        : VALID_REPEAT_UNITS.has(item.repeatUnit)
          ? item.repeatUnit
          : 'week';

  const effectiveInterval = repeat === 'custom' ? interval : 1;
  const results = [];
  let occCount = 0;

  if (repeat === 'custom' && unit === 'week') {
    const daysSet = new Set(normalizeWeekdays(item.repeatDays, start));
    const orderedWeekdays = MONDAY_FIRST_WEEKDAYS.filter((wd) => daysSet.has(wd));
    const startOffsetFromMon = (getIsoDayOfWeek(start) + 6) % 7;
    const mondayOfStart = shiftIsoDate(start, -startOffsetFromMon);

    for (let w = 0; w < 2000; w += 1) {
      const weekMonday = shiftIsoDate(mondayOfStart, w * effectiveInterval * 7);
      if (weekMonday > hardEndIso) break;
      for (const wd of orderedWeekdays) {
        const offset = (wd + 6) % 7;
        const cand = shiftIsoDate(weekMonday, offset);
        if (cand < start) continue;
        if (cand > hardEndIso) return results;
        occCount += 1;
        if (occCount > maxOccurrences) return results;
        if (!windowStartIso || cand >= windowStartIso) {
          results.push(cand);
        }
      }
    }
    return results;
  }

  for (let k = 0; k < 2000; k += 1) {
    let cand;
    if (unit === 'day') {
      cand = shiftIsoDate(start, k * effectiveInterval);
    } else if (unit === 'week') {
      cand = shiftIsoDate(start, k * 7);
    } else if (unit === 'month') {
      cand = addMonthsClamped(baseParsed, k * effectiveInterval);
    } else {
      cand = addYearsClamped(baseParsed, k * effectiveInterval);
    }

    if (cand > hardEndIso) break;
    occCount += 1;
    if (occCount > maxOccurrences) break;
    if (!windowStartIso || cand >= windowStartIso) {
      results.push(cand);
    }
  }

  return results;
}

export function expandItemsByDateMap(items = [], windowStartIso = '', windowEndIso = '') {
  const today = getTodayIso();
  const winStart = parseIsoDate(windowStartIso) ? windowStartIso.slice(0, 10) : shiftIsoDate(today, -60);
  const winEnd = parseIsoDate(windowEndIso) ? windowEndIso.slice(0, 10) : shiftIsoDate(today, 365);

  const map = new Map();
  for (const item of items) {
    if (!item || !item.date) continue;
    const dates = expandRecurringDates(item, winStart, winEnd);
    for (const iso of dates) {
      if (!map.has(iso)) map.set(iso, []);
      map.get(iso).push(item);
    }
  }
  return map;
}

const CLASS_DAY_TO_JS_WD = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6
};

function parseFlexibleDateIso(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return '';
}

function parseAmPmTo24h(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{2}:\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return '';
  let h = parseInt(m[1], 10);
  const min = m[2];
  const period = m[3].toUpperCase();
  if (period === 'AM') {
    if (h === 12) h = 0;
  } else if (period === 'PM') {
    if (h < 12) h += 12;
  }
  return `${String(h).padStart(2, '0')}:${min}`;
}

export const CLASSES_UPDATED_EVENT = 'dk-classes-updated';

export function mapClassesToCalendarItems(classesList = [], lang = 'vi') {
  if (!Array.isArray(classesList) || classesList.length === 0) return [];
  const today = getTodayIso();
  const out = [];
  for (const cls of classesList) {
    if (!cls || cls.archived) continue;
    const startIso = parseFlexibleDateIso(cls.startDate) || today;
    const endIso = parseFlexibleDateIso(cls.endDate);
    const slots = Array.isArray(cls.timeSlots) ? cls.timeSlots : [];
    const title = cls.code ? `${cls.name} (@${cls.code})` : cls.name || 'Class';
    const location = [cls.location, cls.room].filter(Boolean).join(' - ');
    const note = [cls.level, cls.teacher, cls.syllabus].filter(Boolean).join(' · ');

    if (slots.length === 0) {
      out.push({
        id: `cls-${cls.id}-base`,
        classId: cls.id,
        source: 'class',
        date: startIso,
        endDate: startIso,
        allDay: true,
        startTime: '',
        endTime: '',
        title,
        location,
        note,
        repeat: 'none',
        repeatInterval: 1,
        repeatUnit: 'week',
        repeatDays: [],
        repeatEndMode: 'never',
        repeatEndDate: '',
        repeatCount: 0,
        type: 'class'
      });
      continue;
    }

    slots.forEach((slot, sIdx) => {
      const days = (Array.isArray(slot?.days) ? slot.days : [])
        .map((d) => CLASS_DAY_TO_JS_WD[d])
        .filter((n) => Number.isInteger(n));
      if (days.length === 0) return;
      const start24 = parseAmPmTo24h(slot.startTime);
      const end24 = parseAmPmTo24h(slot.endTime);
      out.push({
        id: `cls-${cls.id}-s${sIdx}`,
        classId: cls.id,
        source: 'class',
        date: startIso,
        endDate: startIso,
        allDay: !start24,
        startTime: start24,
        endTime: end24,
        title,
        location,
        note,
        repeat: 'custom',
        repeatInterval: 1,
        repeatUnit: 'week',
        repeatDays: days,
        repeatEndMode: endIso ? 'until' : 'never',
        repeatEndDate: endIso,
        repeatCount: 0,
        type: 'class'
      });
    });
  }
  return out;
}

export function mapTuitionToCalendarItems(classes, tuition, lang = 'vi') {
  const vi = lang === 'vi';
  return tuitionGroups(classes, tuition).map(group => {
    const { classId, classCode, className, periodLabel, dueDate, overdue, studentCount, totalAmount } = group;
    const amount = totalAmount.toLocaleString(vi ? 'vi-VN' : 'en-US') + ' ₫';
    const pending = vi ? studentCount + ' học viên chưa đóng' : studentCount + ' unpaid';
    return {
      id: 'tuition-' + JSON.stringify([classId, periodLabel, dueDate]),
      source: 'tuition', classId, overdue, studentCount, totalAmount,
      date: dueDate, endDate: dueDate, allDay: true, repeat: 'none', startTime: '', endTime: '',
      title: [vi ? 'Học phí' : 'Tuition', classCode || className, periodLabel, pending, amount].join(' · '),
      note: classCode ? className : ''
    };
  });
}
