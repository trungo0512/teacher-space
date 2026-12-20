/**
 * Shared Tasks & Reminders Store (Du Kich Teacher Space)
 * Synced across Dashboard Quick To-Do, Tasks & Planner folder, and Word Notes checklists.
 */

const STORAGE_TODO_KEY = 'dk_teacher_todo_v1';
const STORAGE_PROJECTS_KEY = 'dk_teacher_todo_projects_v1';
export const PROJECTS_UPDATED_EVENT = 'dk-projects-updated';

const VALID_PRIORITIES = new Set(['high', 'medium', 'low']);
const VALID_REPEATS = new Set(['none', 'daily', 'weekly', 'custom']);
const VALID_END_MODES = new Set(['never', 'until', 'count']);

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIsoDayOfWeek(isoDate) {
  const s = String(isoDate || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date().getDay();
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function normalizeRepeatDays(days, fallbackDateStr = '') {
  const set = new Set();
  if (Array.isArray(days)) {
    for (const val of days) {
      const n = Number(val);
      if (Number.isInteger(n) && n >= 0 && n <= 6) set.add(n);
    }
  }
  if (set.size === 0) {
    const base = String(fallbackDateStr || '').slice(0, 10);
    set.add(base ? getIsoDayOfWeek(base) : new Date().getDay());
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function getNextOccurrenceDate(fromDateIso, repeat, repeatDays = []) {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(String(fromDateIso || '').slice(0, 10))
    ? String(fromDateIso).slice(0, 10)
    : getTodayIsoDate();
  if (repeat === 'daily') return shiftDateIso(base, 1);
  if (repeat === 'weekly') return shiftDateIso(base, 7);
  if (repeat === 'custom') {
    const days = normalizeRepeatDays(repeatDays, base);
    for (let offset = 1; offset <= 7; offset += 1) {
      const cand = shiftDateIso(base, offset);
      if (days.includes(getIsoDayOfWeek(cand))) return cand;
    }
    return shiftDateIso(base, 7);
  }
  return base;
}

export function computeRepeatEndDate({
  startDate = '',
  repeat = 'none',
  repeatDays = [],
  repeatCount = 1
} = {}) {
  if (!VALID_REPEATS.has(repeat) || repeat === 'none') return '';
  const n = Math.max(1, Math.min(365, Math.floor(Number(repeatCount) || 1)));
  let cursor = /^\d{4}-\d{2}-\d{2}$/.test(String(startDate || '').slice(0, 10))
    ? String(startDate).slice(0, 10)
    : getTodayIsoDate();

  if (repeat === 'custom') {
    const days = normalizeRepeatDays(repeatDays, cursor);
    if (!days.includes(getIsoDayOfWeek(cursor))) {
      for (let offset = 1; offset <= 7; offset += 1) {
        const cand = shiftDateIso(cursor, offset);
        if (days.includes(getIsoDayOfWeek(cand))) {
          cursor = cand;
          break;
        }
      }
    }
    for (let i = 1; i < n; i += 1) {
      cursor = getNextOccurrenceDate(cursor, 'custom', days);
    }
    return cursor;
  }

  const stepDays = repeat === 'weekly' ? 7 : 1;
  return shiftDateIso(cursor, (n - 1) * stepDays);
}

export function normalizeTodoItem(raw = {}) {
  const id = String(raw.id || `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
  const text = String(raw.text || '').trim().slice(0, 200);
  const priority = VALID_PRIORITIES.has(raw.priority) ? raw.priority : 'medium';
  const repeat = VALID_REPEATS.has(raw.repeat) ? raw.repeat : 'none';
  const remindAt = String(raw.remindAt || '').trim();
  const rawDue = String(raw.dueDate || '').trim();
  const dueDate = rawDue || (remindAt ? remindAt.slice(0, 10) : '');
  const repeatDays = repeat === 'custom' ? normalizeRepeatDays(raw.repeatDays, dueDate || remindAt) : [];
  const repeatEndMode = repeat !== 'none' && VALID_END_MODES.has(raw.repeatEndMode) ? raw.repeatEndMode : 'never';
  const repeatCount =
    repeat !== 'none' && repeatEndMode === 'count'
      ? Math.max(1, Math.min(365, parseInt(raw.repeatCount, 10) || 1))
      : 0;
  let repeatEndDate = '';
  if (repeat !== 'none' && repeatEndMode === 'until') {
    const rawEnd = String(raw.repeatEndDate || '').slice(0, 10);
    repeatEndDate = /^\d{4}-\d{2}-\d{2}$/.test(rawEnd) ? rawEnd : '';
  } else if (repeat !== 'none' && repeatEndMode === 'count') {
    const rawEnd = String(raw.repeatEndDate || '').slice(0, 10);
    repeatEndDate = /^\d{4}-\d{2}-\d{2}$/.test(rawEnd)
      ? rawEnd
      : computeRepeatEndDate({
          startDate: dueDate || getTodayIsoDate(),
          repeat,
          repeatDays,
          repeatCount
        });
  }
  const repeatDoneCount = repeat !== 'none' ? Math.max(0, parseInt(raw.repeatDoneCount, 10) || 0) : 0;
  const rawEndSingle = String(raw.endDate || '').slice(0, 10);
  const endDate = /^\d{4}-\d{2}-\d{2}$/.test(rawEndSingle) ? rawEndSingle : '';
  return {
    id,
    text,
    done: Boolean(raw.done),
    priority,
    dueDate,
    endDate,
    remindAt,
    reminded: Boolean(raw.reminded),
    repeat,
    repeatDays,
    repeatEndMode,
    repeatEndDate,
    repeatCount,
    repeatDoneCount,
    note: String(raw.note || '').trim().slice(0, 500),
    projectId: String(raw.projectId || '').trim(),
    noteSlug: String(raw.noteSlug || '').trim(),
    noteTitle: String(raw.noteTitle || '').trim(),
    createdAt: Number(raw.createdAt) || Date.now()
  };
}

function normalizeProject(raw = {}) {
  return {
    id: String(raw.id || `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`),
    title: String(raw.title || '').trim().slice(0, 60),
    createdAt: Number(raw.createdAt) || Date.now()
  };
}

export function loadProjects() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_PROJECTS_KEY) || 'null');
    if (Array.isArray(raw)) {
      return raw
        .slice(0, 40)
        .map(normalizeProject)
        .filter((p) => p.title.length > 0);
    }
  } catch {}
  return [];
}

export function saveProjects(projects) {
  const list = (Array.isArray(projects) ? projects : [])
    .slice(0, 40)
    .map(normalizeProject)
    .filter((p) => p.title.length > 0);
  try {
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(list));
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(PROJECTS_UPDATED_EVENT, { detail: { projects: list } }));
  } catch {}
  return list;
}

export function createProject(title) {
  const cleanTitle = String(title || '').trim().slice(0, 60);
  if (!cleanTitle) return { ok: false, error: 'Project name cannot be empty.' };
  const existing = loadProjects();
  if (existing.some((p) => p.title.toLowerCase() === cleanTitle.toLowerCase())) {
    return { ok: false, error: 'Project already exists.' };
  }
  const project = normalizeProject({ title: cleanTitle, createdAt: Date.now() });
  const projects = saveProjects([...existing, project]);
  return { ok: true, project, projects };
}

export function renameProject(id, newTitle) {
  const cleanTitle = String(newTitle || '').trim().slice(0, 60);
  if (!cleanTitle) return { ok: false, error: 'Project name cannot be empty.' };
  const existing = loadProjects();
  const idx = existing.findIndex((p) => p.id === id);
  if (idx === -1) return { ok: false, error: 'Project not found.' };
  if (existing.some((p) => p.id !== id && p.title.toLowerCase() === cleanTitle.toLowerCase())) {
    return { ok: false, error: 'Another project already uses this name.' };
  }
  const next = [...existing];
  next[idx] = { ...next[idx], title: cleanTitle };
  const projects = saveProjects(next);
  return { ok: true, project: projects[idx], projects };
}

export function deleteProject(id) {
  const existing = loadProjects();
  const nextProjects = existing.filter((p) => p.id !== id);
  const projects = saveProjects(nextProjects);
  const todos = loadTodos();
  let changed = false;
  const nextTodos = todos.map((it) => {
    if (it.projectId === id) {
      changed = true;
      return { ...it, projectId: '' };
    }
    return it;
  });
  if (changed) saveTodos(nextTodos);
  return { ok: true, projects };
}

export function loadTodos(lang = 'vi') {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_TODO_KEY) || 'null');
    if (Array.isArray(raw)) {
      return raw
        .slice(0, 120)
        .map(normalizeTodoItem)
        .filter((it) => it.text.length > 0);
    }
    const legacyRaw = JSON.parse(localStorage.getItem('dk_quick_todo_v1') || 'null');
    if (Array.isArray(legacyRaw) && legacyRaw.length > 0) {
      const migrated = legacyRaw
        .slice(0, 120)
        .map((it) => normalizeTodoItem({ ...it, dueDate: it.dueDate || getTodayIsoDate() }))
        .filter((it) => it.text.length > 0);
      if (migrated.length > 0) {
        localStorage.setItem(STORAGE_TODO_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch {}
  const isEn = lang === 'en';
  return [
    normalizeTodoItem({
      id: 't1',
      text: isEn ? 'Prep next slide deck' : 'Chuẩn bị deck buổi tới',
      priority: 'medium',
      dueDate: getTodayIsoDate()
    }),
    normalizeTodoItem({
      id: 't2',
      text: isEn ? 'Review student Writing' : 'Chấm bài Writing học viên',
      priority: 'high',
      dueDate: getTodayIsoDate()
    })
  ];
}

export function saveTodos(items) {
  const list = (Array.isArray(items) ? items : [])
    .slice(0, 120)
    .map(normalizeTodoItem)
    .filter((it) => it.text.length > 0);
  try {
    localStorage.setItem(STORAGE_TODO_KEY, JSON.stringify(list));
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent('dk-todos-updated', { detail: { items: list } }));
  } catch {}
  return list;
}

export function shiftDateIso(isoDate, days) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shiftDateTimeLocal(dtStr, days) {
  if (!dtStr) return '';
  const d = new Date(dtStr);
  if (Number.isNaN(d.getTime())) return dtStr;
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${hh}:${mm}`;
}

export function addTodo({
  text,
  priority = 'medium',
  dueDate = '',
  endDate = '',
  remindAt = '',
  repeat = 'none',
  repeatDays = [],
  repeatEndMode = 'never',
  repeatEndDate = '',
  repeatCount = 0,
  note = '',
  projectId = '',
  noteSlug = '',
  noteTitle = ''
} = {}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return loadTodos();
  const list = loadTodos();
  const resolvedDue = dueDate || (remindAt ? remindAt.slice(0, 10) : '');
  const computedEnd =
    repeat !== 'none' && repeatEndMode === 'count'
      ? computeRepeatEndDate({
          startDate: resolvedDue || getTodayIsoDate(),
          repeat,
          repeatDays,
          repeatCount
        })
      : repeatEndDate;
  const next = normalizeTodoItem({
    id: `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    text: cleanText,
    done: false,
    priority,
    dueDate: resolvedDue,
    endDate,
    remindAt,
    reminded: false,
    repeat,
    repeatDays,
    repeatEndMode,
    repeatEndDate: computedEnd,
    repeatCount,
    repeatDoneCount: 0,
    note,
    projectId,
    noteSlug,
    noteTitle,
    createdAt: Date.now()
  });
  return saveTodos([next, ...list]);
}

export function advanceRecurringTask(item, { markDoneWhenEnded = true } = {}) {
  if (!item || item.repeat === 'none') {
    return {
      ...item,
      done: markDoneWhenEnded ? true : Boolean(item?.done),
      reminded: true
    };
  }
  const prevDone = Math.max(0, parseInt(item.repeatDoneCount, 10) || 0);
  const nextDoneCount = prevDone + 1;

  if (item.repeatEndMode === 'count') {
    const maxCount = Math.max(1, parseInt(item.repeatCount, 10) || 1);
    if (nextDoneCount >= maxCount) {
      return {
        ...item,
        repeatDoneCount: nextDoneCount,
        done: markDoneWhenEnded ? true : Boolean(item.done),
        reminded: true
      };
    }
  }

  const currentBase = item.dueDate || (item.remindAt ? item.remindAt.slice(0, 10) : '') || getTodayIsoDate();
  const nextDate = getNextOccurrenceDate(currentBase, item.repeat, item.repeatDays);

  if (item.repeatEndMode === 'until' && item.repeatEndDate && nextDate > item.repeatEndDate) {
    return {
      ...item,
      repeatDoneCount: nextDoneCount,
      done: markDoneWhenEnded ? true : Boolean(item.done),
      reminded: true
    };
  }

  const timePart = item.remindAt && item.remindAt.length >= 16 ? item.remindAt.slice(11, 16) : '';
  const nextRemindAt = timePart ? `${nextDate}T${timePart}` : '';

  return {
    ...item,
    done: false,
    dueDate: nextDate,
    remindAt: nextRemindAt,
    reminded: false,
    repeatDoneCount: nextDoneCount
  };
}

export function toggleTodo(id) {
  const list = loadTodos();
  const idx = list.findIndex((it) => it.id === id);
  if (idx === -1) return list;
  const item = list[idx];
  const nextDone = !item.done;
  if (nextDone && item.repeat && item.repeat !== 'none') {
    list[idx] = advanceRecurringTask(item, { markDoneWhenEnded: true });
  } else {
    list[idx] = { ...item, done: nextDone };
  }
  return saveTodos(list);
}

export function updateTodo(id, patch = {}) {
  const list = loadTodos();
  const idx = list.findIndex((it) => it.id === id);
  if (idx === -1) return list;
  const prev = list[idx];
  const nextRaw = { ...prev, ...patch, id: prev.id };
  if ('remindAt' in patch && !('dueDate' in patch)) {
    nextRaw.dueDate = patch.remindAt ? String(patch.remindAt).slice(0, 10) : '';
  }
  const ruleChanged =
    ('repeat' in patch && patch.repeat !== prev.repeat) ||
    ('repeatEndMode' in patch && patch.repeatEndMode !== prev.repeatEndMode) ||
    ('repeatCount' in patch && Number(patch.repeatCount) !== Number(prev.repeatCount)) ||
    ('repeatEndDate' in patch && patch.repeatEndDate !== prev.repeatEndDate);
  if (ruleChanged) {
    nextRaw.repeatDoneCount = 0;
  }
  if (nextRaw.repeat && nextRaw.repeat !== 'none' && nextRaw.repeatEndMode === 'count') {
    const startBase =
      nextRaw.dueDate || (nextRaw.remindAt ? String(nextRaw.remindAt).slice(0, 10) : '') || getTodayIsoDate();
    nextRaw.repeatEndDate = computeRepeatEndDate({
      startDate: startBase,
      repeat: nextRaw.repeat,
      repeatDays: nextRaw.repeatDays,
      repeatCount: nextRaw.repeatCount
    });
  }
  const merged = normalizeTodoItem(nextRaw);
  if (patch.remindAt !== undefined && patch.remindAt !== prev.remindAt) {
    merged.reminded = false;
  }
  list[idx] = merged;
  return saveTodos(list);
}

export function deleteTodo(id) {
  const list = loadTodos().filter((it) => it.id !== id);
  return saveTodos(list);
}

export function syncChecklistFromNote({ slug = '', title = '', items = [] } = {}) {
  const cleanItems = (Array.isArray(items) ? items : [])
    .map((s) => String(s || '').trim())
    .filter(Boolean);
  const existing = loadTodos();
  const existingKeys = new Set(
    existing.map((it) => `${it.noteSlug || ''}::${it.text.toLowerCase()}`)
  );
  const toAdd = [];
  for (const text of cleanItems) {
    const key = `${slug}::${text.toLowerCase()}`;
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);
    toAdd.push(
      normalizeTodoItem({
        text,
        priority: 'medium',
        dueDate: getTodayIsoDate(),
        noteSlug: slug,
        noteTitle: title || slug
      })
    );
  }
  if (toAdd.length > 0) {
    saveTodos([...toAdd, ...existing]);
  }
  const totalLinked = loadTodos().filter((it) => slug && it.noteSlug === slug).length;
  return { addedCount: toAdd.length, totalLinked };
}

export function isTaskOverdue(item, nowMs = Date.now()) {
  if (!item || item.done) return false;
  if (item.remindAt) {
    const ts = Date.parse(item.remindAt);
    if (!Number.isNaN(ts) && ts < nowMs) return true;
  }
  if (item.dueDate) {
    const today = getTodayIsoDate();
    if (item.dueDate < today) return true;
  }
  return false;
}

export function getTodoSummary(items = loadTodos()) {
  const today = getTodayIsoDate();
  const nowMs = Date.now();
  let pending = 0;
  let overdue = 0;
  let dueToday = 0;
  for (const it of items) {
    if (it.done) continue;
    pending += 1;
    if (isTaskOverdue(it, nowMs)) overdue += 1;
    if (it.dueDate === today || (it.remindAt && it.remindAt.slice(0, 10) === today)) {
      dueToday += 1;
    }
  }
  return { total: items.length, pending, overdue, today: dueToday };
}

export function formatRemindLabel(dtStr, lang = 'vi') {
  const s = String(dtStr || '').trim();
  if (!s) return '';
  if (s.length <= 10 && /^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [, mm, dd] = s.split('-');
    return `${dd}/${mm}`;
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  if (s.length <= 10) return `${dd}/${mm}`;
  return lang === 'vi' ? `${hh}:${min} ${dd}/${mm}` : `${dd}/${mm} ${hh}:${min}`;
}

const WEEKDAY_SHORT_VI = { 1: 'T2', 2: 'T3', 3: 'T4', 4: 'T5', 5: 'T6', 6: 'T7', 0: 'CN' };
const WEEKDAY_SHORT_EN = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat', 0: 'Sun' };
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function formatRepeatSummary(item, lang = 'vi') {
  if (!item || !item.repeat || item.repeat === 'none') return '';
  let base = '';
  if (item.repeat === 'daily') {
    base = lang === 'vi' ? 'Hằng ngày' : 'Daily';
  } else if (item.repeat === 'weekly') {
    base = lang === 'vi' ? 'Hằng tuần' : 'Weekly';
  } else if (item.repeat === 'custom') {
    const map = lang === 'vi' ? WEEKDAY_SHORT_VI : WEEKDAY_SHORT_EN;
    const days = normalizeRepeatDays(item.repeatDays, item.dueDate || item.remindAt);
    const ordered = WEEKDAY_ORDER.filter((d) => days.includes(d));
    base = ordered.map((d) => map[d]).join(', ');
  }
  if (!base) return '';
  if (item.repeatEndMode === 'until' && item.repeatEndDate) {
    const endLbl = formatRemindLabel(item.repeatEndDate, lang);
    return lang === 'vi' ? `${base} - đến ${endLbl}` : `${base} - until ${endLbl}`;
  }
  if (item.repeatEndMode === 'count' && item.repeatCount > 0) {
    const endLbl = item.repeatEndDate ? ` (${formatRemindLabel(item.repeatEndDate, lang)})` : '';
    const timesTxt = lang === 'vi' ? `${item.repeatCount} lần` : `${item.repeatCount}x`;
    return `${base} - ${timesTxt}${endLbl}`;
  }
  return base;
}
