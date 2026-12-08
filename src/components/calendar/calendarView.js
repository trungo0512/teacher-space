import { escapeHtml } from '../../lib/markdown.js';
import { getLang, t } from '../../lib/i18n.js';
import {
  CALENDAR_COLOR_PRESETS,
  CALENDAR_UPDATED_EVENT,
  CLASSES_UPDATED_EVENT,
  addCalendarEvent,
  addCalendarTodo,
  buildMonthMatrix,
  deleteCalendarEvent,
  deleteCalendarTag,
  deleteCalendarTodo,
  expandItemsByDateMap,
  formatDurationLabel,
  getIsoDayOfWeek,
  getTodayIso,
  groupItemsByHour,
  isPastDate,
  loadCalendarCombinedItems,
  loadCalendarTags,
  loadPriorityMeta,
  mapClassesToCalendarItems,
  parseIsoDate,
  resolveTagMeta,
  shiftIsoDate,
  updateCalendarEvent,
  updateCalendarTodo,
  updatePriorityMeta,
  upsertCalendarTag
} from '../../lib/calendar.js';
import {
  DAY_OPTIONS,
  TIME_OPTIONS_AMPM,
  deleteClassItem,
  fetchClassesData,
  saveClassItem
} from '../../lib/classes.js';
import { bindDkDropdowns, closeDkDropdownsOutside, renderDkDropdown } from '../dkDropdown.js';
import './studyCalendar.css';

const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_NAMES_VI = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
];

// Always Monday - Sunday
const WEEKDAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WEEKDAYS_VI = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

const WEEKDAY_CHIPS_EN = [
  { wd: 1, label: 'M' },
  { wd: 2, label: 'T' },
  { wd: 3, label: 'W' },
  { wd: 4, label: 'T' },
  { wd: 5, label: 'F' },
  { wd: 6, label: 'S' },
  { wd: 0, label: 'S' }
];

const WEEKDAY_CHIPS_VI = [
  { wd: 1, label: 'T2' },
  { wd: 2, label: 'T3' },
  { wd: 3, label: 'T4' },
  { wd: 4, label: 'T5' },
  { wd: 5, label: 'T6' },
  { wd: 6, label: 'T7' },
  { wd: 0, label: 'CN' }
];

const CHEV_LEFT_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 5.5 8 10 12.5"/></svg>';
const CHEV_RIGHT_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';
const CLOCK_SVG =
  '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.4"/></svg>';
const TODAY_ICON_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="3.2" width="11.6" height="10.6" rx="2"/><path d="M5 1.8v2.4M11 1.8v2.4M2.2 6.4h11.6"/><circle cx="8" cy="10.1" r="1.1" fill="currentColor" stroke="none"/></svg>';
const EXPAND_SVG =
  '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9"/></svg>';
const LOC_SVG =
  '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 14s4.5-4.1 4.5-7.7a4.5 4.5 0 1 0-9 0C3.5 9.9 8 14 8 14Z"/><circle cx="8" cy="6.3" r="1.5"/></svg>';
const BELL_SVG =
  '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 6.5a3.8 3.8 0 0 1 7.6 0c0 3.2 1.3 4.3 1.3 4.3H2.9s1.3-1.1 1.3-4.3Z"/><path d="M6.7 13a1.5 1.5 0 0 0 2.6 0"/></svg>';
const DESC_SVG =
  '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h7"/></svg>';
const TAG_SVG =
  '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/></svg>';
const EDIT_SVG =
  '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.3 2.7a1.5 1.5 0 0 1 2.1 2.1L5.7 12.5 2.5 13.5l1-3.2 7.8-7.6Z"/></svg>';

function generateClassShortCode() {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out += letters[Math.floor(Math.random() * letters.length)];
  }
  return out;
}

function isoToClassDayId(isoDate) {
  const wd = getIsoDayOfWeek(isoDate);
  const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[wd] || 'Mon';
}

function createDefaultClassDraft(startIso) {
  const cleanIso = parseIsoDate(startIso) ? startIso : getTodayIso();
  return {
    id: '',
    name: '',
    code: generateClassShortCode(),
    level: '',
    teacher: '',
    syllabus: '',
    startDate: cleanIso,
    endDate: '',
    timeSlots: [{ days: [isoToClassDayId(cleanIso)], startTime: '7:00 PM', endTime: '9:00 PM' }],
    location: '',
    room: '',
    note: '',
    archived: false
  };
}

function formatSelectedDateLabel(isoDate, lang) {
  const p = parseIsoDate(isoDate);
  if (!p) return isoDate;
  if (lang === 'en') {
    return `${p.day} ${MONTH_NAMES_EN[p.monthIndex]}, ${p.year}`;
  }
  return `${p.day} ${MONTH_NAMES_VI[p.monthIndex]}, ${p.year}`;
}

export function mountCalendarView(
  containerEl,
  { mode = 'full', stateRef = null, onOpenFullApp = null } = {}
) {
  if (!containerEl) return () => {};
  const isFull = mode === 'full';
  let unmounted = false;

  const todayIso = getTodayIso();
  const parsedToday = parseIsoDate(todayIso) || {
    year: new Date().getFullYear(),
    monthIndex: new Date().getMonth(),
    day: new Date().getDate()
  };

  let selectedDate = stateRef?.selectedDate || todayIso;
  let viewYear = typeof stateRef?.viewYear === 'number' ? stateRef.viewYear : parsedToday.year;
  let viewMonth = typeof stateRef?.viewMonth === 'number' ? stateRef.viewMonth : parsedToday.monthIndex;

  const syncStateRef = () => {
    if (!stateRef) return;
    stateRef.selectedDate = selectedDate;
    stateRef.viewYear = viewYear;
    stateRef.viewMonth = viewMonth;
  };

  let syncedClasses = [];
  let allItems = [];
  let modalState = null;

  const reloadClasses = () => {
    fetchClassesData()
      .then(({ classes }) => {
        if (unmounted) return;
        syncedClasses = Array.isArray(classes) ? classes : [];
        render();
      })
      .catch(() => {});
  };

  // Floating Hover Day Popover mounted on document.body so parent overflow never clips it
  const popoverEl = document.createElement('div');
  popoverEl.className = 'cal-hover-popover';
  popoverEl.setAttribute('role', 'tooltip');
  popoverEl.hidden = true;
  document.body.appendChild(popoverEl);

  // Add/Edit Modal container mounted on document.body
  const modalRootEl = document.createElement('div');
  modalRootEl.className = 'cal-modal-portal';
  document.body.appendChild(modalRootEl);

  function hidePopover() {
    popoverEl.classList.remove('is-visible');
    popoverEl.hidden = true;
  }

  function showPopoverForCell(cellEl, isoDate, dayEvents) {
    if (modalState || !dayEvents || dayEvents.length === 0) {
      hidePopover();
      return;
    }
    const lang = getLang();
    const visibleItems = dayEvents.slice(0, 5);
    const extra = Math.max(0, dayEvents.length - visibleItems.length);

    popoverEl.innerHTML = `
      <div class="cal-hover-head">
        <span class="cal-hover-date">${escapeHtml(formatSelectedDateLabel(isoDate, lang))}</span>
        <span class="cal-hover-badge">${dayEvents.length}</span>
      </div>
      <div class="cal-hover-list">
        ${visibleItems
          .map((ev) => {
            const tagMeta = resolveTagMeta(ev, lang);
            const timeLabel = ev.allDay
              ? t('calAllDay')
              : ev.endTime
                ? `${ev.startTime} - ${ev.endTime}`
                : ev.startTime || t('calKindTodo');
            return `
              <div class="cal-hover-item">
                <span class="cal-hover-dot" style="background:${escapeHtml(tagMeta.color)};"></span>
                <div class="cal-hover-info">
                  <span class="cal-hover-title">${escapeHtml(ev.title)}</span>
                  <span class="cal-hover-time">${escapeHtml(timeLabel)}</span>
                  ${ev.note ? `<span class="cal-hover-note">${escapeHtml(ev.note)}</span>` : ''}
                </div>
              </div>
            `;
          })
          .join('')}
        ${extra > 0 ? `<div class="cal-hover-time">${escapeHtml(t('calMoreCount', { n: extra }))}</div>` : ''}
      </div>
    `;

    popoverEl.hidden = false;
    const cellRect = cellEl.getBoundingClientRect();
    const popRect = popoverEl.getBoundingClientRect();
    const gap = 10;

    let left = cellRect.right + gap;
    if (left + popRect.width > window.innerWidth - 12) {
      left = cellRect.left - popRect.width - gap;
    }
    if (left < 12) {
      left = Math.max(12, Math.min(window.innerWidth - popRect.width - 12, cellRect.left));
    }

    let top = cellRect.top;
    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - popRect.height - 12);
    }

    popoverEl.style.left = `${Math.round(left)}px`;
    popoverEl.style.top = `${Math.round(top)}px`;
    popoverEl.classList.add('is-visible');
  }

  function openCreateModal(dateIso) {
    const cleanDate = parseIsoDate(dateIso) ? dateIso : selectedDate;
    if (isPastDate(cleanDate)) return;
    hidePopover();
    const tags = loadCalendarTags(getLang());
    const defaultTag = tags.find((tg) => tg.id === 'study')?.id || tags[0]?.id || 'study';
    modalState = {
      mode: 'create',
      kind: 'event',
      id: '',
      isPastLocked: false,
      classSaving: false,
      error: '',
      focusTarget: '#cal-modal-title',
      tagEditor: null,
      classDraft: createDefaultClassDraft(cleanDate),
      draft: {
        title: '',
        date: cleanDate,
        endDate: '',
        allDay: false,
        startTime: '09:00',
        endTime: '10:00',
        repeat: 'none',
        repeatInterval: 1,
        repeatUnit: 'week',
        repeatDays: [getIsoDayOfWeek(cleanDate)],
        repeatEndMode: 'never',
        repeatEndDate: '',
        repeatCount: 13,
        location: '',
        notifications: [{ value: 30, unit: 'minutes' }],
        type: defaultTag,
        priority: 'medium',
        note: ''
      }
    };
    renderModal();
  }

  function openEditModal(item) {
    if (!item) return;
    hidePopover();
    if (item.source === 'class') {
      const cls = syncedClasses.find((c) => c.id === item.classId);
      if (!cls) return;
      const startIso = /^\d{4}-\d{2}-\d{2}$/.test(String(cls.startDate || '')) ? cls.startDate : getTodayIso();
      const endIso = /^\d{4}-\d{2}-\d{2}$/.test(String(cls.endDate || '')) ? cls.endDate : '';
      modalState = {
        mode: 'edit',
        kind: 'class',
        id: cls.id,
        isPastLocked: false,
        classSaving: false,
        error: '',
        focusTarget: '#cal-modal-title',
        tagEditor: null,
        draft: {
          title: cls.name || '',
          date: startIso,
          note: cls.note || ''
        },
        classDraft: {
          id: cls.id,
          name: cls.name || '',
          code: cls.code || '',
          level: cls.level || '',
          teacher: cls.teacher || '',
          syllabus: cls.syllabus || '',
          startDate: startIso,
          endDate: endIso,
          timeSlots:
            Array.isArray(cls.timeSlots) && cls.timeSlots.length > 0
              ? cls.timeSlots.map((s) => ({ ...s, days: Array.isArray(s.days) ? [...s.days] : [] }))
              : [{ days: [], startTime: '', endTime: '' }],
          location: cls.location || '',
          room: cls.room || '',
          note: cls.note || '',
          archived: Boolean(cls.archived)
        }
      };
      renderModal();
      return;
    }
    const kind = item.source === 'todo' ? 'todo' : 'event';
    const isPastLocked = isPastDate(item.date);
    const startIso = item.date || getTodayIso();
    const initRepeat = item.repeat || 'none';
    const initUnit = item.repeatUnit || 'week';
    const initDays =
      Array.isArray(item.repeatDays) && item.repeatDays.length > 0
        ? [...item.repeatDays]
        : [getIsoDayOfWeek(startIso)];
    modalState = {
      mode: 'edit',
      kind,
      id: item.id,
      isPastLocked,
      error: '',
      focusTarget: '#cal-modal-title',
      tagEditor: null,
      draft: {
        title: item.title || '',
        date: startIso,
        endDate: kind === 'todo' && item.endDate && item.endDate > startIso ? item.endDate : '',
        allDay: Boolean(item.allDay),
        startTime: item.allDay && kind === 'todo' ? '' : item.startTime || '09:00',
        endTime: item.endTime || '10:00',
        repeat: initRepeat,
        repeatInterval: Math.max(1, Number(item.repeatInterval) || 1),
        repeatUnit: initUnit,
        repeatDays: initDays,
        repeatEndMode: item.repeatEndMode || 'never',
        repeatEndDate: item.repeatEndDate || '',
        repeatCount: Math.max(1, Number(item.repeatCount) || 13),
        location: item.location || '',
        notifications:
          Array.isArray(item.notifications) && item.notifications.length > 0
            ? item.notifications.map((n) => ({ ...n }))
            : [{ value: 30, unit: 'minutes' }],
        type: item.type || 'study',
        priority: item.priority || 'medium',
        note: item.note || ''
      }
    };
    renderModal();
  }

  function closeModal() {
    modalState = null;
    renderModal();
  }

  async function handleSaveModal() {
    if (!modalState) return;
    if (modalState.kind === 'class') {
      if (modalState.classSaving) return;
      const cd = modalState.classDraft || {};
      const className = String(modalState.draft.title || cd.name || '').trim();
      if (!className) {
        modalState.error = t('calTitleRequired');
        modalState.focusTarget = '#cal-modal-title';
        renderModal();
        return;
      }
      modalState.classSaving = true;
      modalState.error = '';
      renderModal();
      try {
        const res = await saveClassItem({
          ...cd,
          name: className,
          note: modalState.draft.note || '',
          startDate: cd.startDate || '',
          endDate: cd.endDate || ''
        });
        syncedClasses = Array.isArray(res.classes) ? res.classes : syncedClasses;
        window.dispatchEvent(new CustomEvent(CLASSES_UPDATED_EVENT));
        if (cd.startDate) {
          selectedDate = cd.startDate;
          const p = parseIsoDate(selectedDate);
          if (p) {
            viewYear = p.year;
            viewMonth = p.monthIndex;
          }
          syncStateRef();
        }
        closeModal();
        render();
      } catch (err) {
        if (!modalState) return;
        modalState.classSaving = false;
        modalState.error = err?.message || t('serverError');
        renderModal();
      }
      return;
    }

    const d = modalState.draft;
    const cleanTitle = String(d.title || '').trim();
    if (!cleanTitle) {
      modalState.error = t('calTitleRequired');
      modalState.focusTarget = '#cal-modal-title';
      renderModal();
      return;
    }

    const lang = getLang();
    let res;

    const repeatEndDateVal =
      d.repeat !== 'none' && d.repeatEndMode === 'until'
        ? d.repeatEndDate && d.repeatEndDate >= d.date
          ? d.repeatEndDate
          : d.date
        : '';

    const eventPayload = {
      title: cleanTitle,
      date: d.date,
      allDay: d.allDay,
      startTime: d.startTime || '09:00',
      endTime: d.endTime || '10:00',
      repeat: d.repeat || 'none',
      repeatInterval: Math.max(1, Math.min(99, parseInt(d.repeatInterval, 10) || 1)),
      repeatUnit: d.repeatUnit || 'week',
      repeatDays:
        d.repeat === 'custom' && d.repeatUnit === 'week'
          ? Array.isArray(d.repeatDays) && d.repeatDays.length > 0
            ? d.repeatDays
            : [getIsoDayOfWeek(d.date)]
          : [],
      repeatEndMode: d.repeat !== 'none' ? d.repeatEndMode || 'never' : 'never',
      repeatEndDate: repeatEndDateVal,
      repeatCount:
        d.repeat !== 'none' && d.repeatEndMode === 'count'
          ? Math.max(1, Math.min(365, parseInt(d.repeatCount, 10) || 1))
          : 0,
      location: d.location || '',
      notifications: d.notifications,
      type: d.type || 'study',
      note: d.note || ''
    };

    const todoPayload = {
      title: cleanTitle,
      date: d.date,
      endDate: d.repeat === 'none' && d.endDate && d.endDate >= d.date ? d.endDate : '',
      startTime: d.startTime || '',
      repeat: d.repeat || 'none',
      repeatDays:
        d.repeat === 'custom'
          ? Array.isArray(d.repeatDays) && d.repeatDays.length > 0
            ? d.repeatDays
            : [getIsoDayOfWeek(d.date)]
          : [],
      repeatEndMode: d.repeat !== 'none' ? d.repeatEndMode || 'never' : 'never',
      repeatEndDate: repeatEndDateVal,
      repeatCount:
        d.repeat !== 'none' && d.repeatEndMode === 'count'
          ? Math.max(1, Math.min(365, parseInt(d.repeatCount, 10) || 1))
          : 0,
      priority: d.priority || 'medium',
      note: d.note || ''
    };

    if (modalState.mode === 'create') {
      if (isPastDate(d.date)) {
        modalState.error = t('calPastNoAdd');
        renderModal();
        return;
      }
      res =
        modalState.kind === 'event'
          ? addCalendarEvent(eventPayload, lang)
          : addCalendarTodo(todoPayload, lang);
    } else {
      res =
        modalState.kind === 'event'
          ? updateCalendarEvent(modalState.id, eventPayload, lang)
          : updateCalendarTodo(modalState.id, todoPayload, lang);
    }

    if (res && res.ok === false) {
      modalState.error = res.error || t('serverError');
      renderModal();
      return;
    }

    selectedDate = d.date || selectedDate;
    const p = parseIsoDate(selectedDate);
    if (p) {
      viewYear = p.year;
      viewMonth = p.monthIndex;
    }
    syncStateRef();
    closeModal();
    render();
  }

  function renderRecurrencePanelHtml(kind, draft, lang) {
    if (!draft.repeat || draft.repeat === 'none') return '';
    const isEvent = kind === 'event';
    const isCustom = draft.repeat === 'custom';
    const showWeekdays = isCustom && (!isEvent || draft.repeatUnit === 'week');
    const chips = lang === 'en' ? WEEKDAY_CHIPS_EN : WEEKDAY_CHIPS_VI;
    const daysSet = new Set(Array.isArray(draft.repeatDays) ? draft.repeatDays : []);

    const recUnitOpts = [
      { value: 'day', label: t('calRecUnitDay') },
      { value: 'week', label: t('calRecUnitWeek') },
      { value: 'month', label: t('calRecUnitMonth') },
      { value: 'year', label: t('calRecUnitYear') }
    ];

    return `
      <div class="cal-recur-box">
        ${
          isCustom
            ? `
              ${
                isEvent
                  ? `
                    <div class="cal-recur-row">
                      <span class="cal-recur-lbl">${escapeHtml(t('calRepeatEvery'))}</span>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        id="cal-rec-interval"
                        class="cal-chip-input cal-notif-num"
                        value="${Math.max(1, Number(draft.repeatInterval) || 1)}"
                      >
                      ${renderDkDropdown({
                        id: 'cal-rec-unit',
                        value: draft.repeatUnit || 'week',
                        options: recUnitOpts,
                        small: true
                      })}
                    </div>
                  `
                  : ''
              }
              ${
                showWeekdays
                  ? `
                    <div class="cal-recur-row">
                      <span class="cal-recur-lbl">${escapeHtml(t('calRepeatOn'))}</span>
                      <div class="cal-wd-row">
                        ${chips
                          .map(
                            (ch) => `
                              <button
                                type="button"
                                class="cal-wd-btn ${daysSet.has(ch.wd) ? 'is-active' : ''}"
                                data-cal-rec-wd="${ch.wd}"
                              >${escapeHtml(ch.label)}</button>
                            `
                          )
                          .join('')}
                      </div>
                    </div>
                  `
                  : ''
              }
            `
            : ''
        }

        <div class="cal-ends-list">
          <span class="cal-recur-lbl">${escapeHtml(t('calRepeatEnds'))}</span>
          <label class="cal-ends-opt">
            <input
              type="radio"
              name="cal-rec-end-mode"
              value="never"
              ${draft.repeatEndMode === 'never' ? 'checked' : ''}
            >
            <span>${escapeHtml(t('calEndsNever'))}</span>
          </label>
          <label class="cal-ends-opt">
            <input
              type="radio"
              name="cal-rec-end-mode"
              value="until"
              ${draft.repeatEndMode === 'until' ? 'checked' : ''}
            >
            <span>${escapeHtml(t('calEndsOn'))}</span>
            <input
              type="date"
              id="cal-rec-end-date"
              class="cal-chip-input"
              value="${escapeHtml(draft.repeatEndDate || shiftIsoDate(draft.date, 30))}"
              min="${escapeHtml(draft.date || getTodayIso())}"
              ${draft.repeatEndMode === 'until' ? '' : 'disabled'}
            >
          </label>
          <label class="cal-ends-opt">
            <input
              type="radio"
              name="cal-rec-end-mode"
              value="count"
              ${draft.repeatEndMode === 'count' ? 'checked' : ''}
            >
            <span>${escapeHtml(t('calEndsAfter'))}</span>
            <input
              type="number"
              min="1"
              max="365"
              id="cal-rec-count"
              class="cal-chip-input cal-notif-num"
              value="${Math.max(1, Number(draft.repeatCount) || 13)}"
              ${draft.repeatEndMode === 'count' ? '' : 'disabled'}
            >
            <span class="cal-to-sep">${escapeHtml(t('calOccurrences'))}</span>
          </label>
        </div>
      </div>
    `;
  }

  function renderTagEditorHtml(tagEditor, canDelete) {
    if (!tagEditor || !tagEditor.open) return '';
    return `
      <div class="cal-tag-editor">
        <div class="cal-tag-editor-row">
          <input
            type="text"
            id="cal-tag-name-input"
            class="cal-text-input"
            value="${escapeHtml(tagEditor.label || '')}"
            placeholder="${escapeHtml(t('calTagNamePh'))}"
            maxlength="40"
            autocomplete="off"
          >
          <input
            type="color"
            id="cal-tag-color-input"
            class="cal-color-native"
            value="${escapeHtml(tagEditor.color || '#3B82F6')}"
            aria-label="${escapeHtml(t('calTagColor'))}"
          >
        </div>
        <div class="cal-tag-editor-foot">
          <div class="cal-color-swatches">
            ${CALENDAR_COLOR_PRESETS.map(
              (hex) => `
                <button
                  type="button"
                  class="cal-color-dot ${String(tagEditor.color || '').toUpperCase() === hex ? 'is-active' : ''}"
                  data-cal-tag-swatch="${hex}"
                  style="background:${hex};"
                  aria-label="${hex}"
                ></button>
              `
            ).join('')}
          </div>
          <div class="cal-tag-editor-acts">
            ${
              canDelete
                ? `<button type="button" class="cal-tag-action-btn is-danger" data-cal-tag-delete>${escapeHtml(t('delete'))}</button>`
                : ''
            }
            <button type="button" class="cal-tag-action-btn" data-cal-tag-cancel>${escapeHtml(t('cancel'))}</button>
            <button type="button" class="cal-tag-action-btn is-primary" data-cal-tag-save>${escapeHtml(t('save'))}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderModal() {
    if (!modalState) {
      modalRootEl.innerHTML = '';
      return;
    }

    const lang = getLang();
    const { mode: mMode, kind, isPastLocked, classSaving, draft, classDraft, error, tagEditor, focusTarget } = modalState;
    modalState.focusTarget = null;

    const minStartDate = isPastLocked ? draft.date : getTodayIso();
    const tags = loadCalendarTags(lang);
    const activeTag = tags.find((tg) => tg.id === draft.type) || tags[0];
    if (activeTag && draft.type !== activeTag.id) {
      draft.type = activeTag.id;
    }

    const prioMap = loadPriorityMeta(lang);
    const prioList = [prioMap.high, prioMap.medium, prioMap.low];

    const repeatOpts = [
      { value: 'none', label: t('calRepeatNone') },
      { value: 'daily', label: t('calRepeatDaily') },
      { value: 'weekly', label: t('calRepeatWeekly') },
      { value: 'custom', label: t('calRepeatCustom') }
    ];

    const notifUnitOpts = [
      { value: 'minutes', label: t('calUnitMin') },
      { value: 'hours', label: t('calUnitHour') },
      { value: 'days', label: t('calUnitDay') }
    ];

    modalRootEl.innerHTML = `
      <div class="cf-modal-backdrop" data-cal-close-modal>
        <div class="cf-modal cal-modal" role="dialog" aria-modal="true" aria-labelledby="cal-modal-title">
          <div class="cal-modal-topbar">
            <div class="cal-kind-seg" role="tablist" aria-label="Item Type">
              <button
                type="button"
                class="cal-kind-btn ${kind === 'event' ? 'is-active' : ''}"
                data-cal-kind="event"
                ${mMode === 'edit' ? 'disabled' : ''}
              >${escapeHtml(t('calKindEvent'))}</button>
              <button
                type="button"
                class="cal-kind-btn ${kind === 'todo' ? 'is-active' : ''}"
                data-cal-kind="todo"
                ${mMode === 'edit' ? 'disabled' : ''}
              >${escapeHtml(t('calKindTodo'))}</button>
              <button
                type="button"
                class="cal-kind-btn ${kind === 'class' ? 'is-active' : ''}"
                data-cal-kind="class"
                ${mMode === 'edit' ? 'disabled' : ''}
              >${escapeHtml(t('calKindClass'))}</button>
            </div>
            <div class="cal-modal-top-acts">
              <button type="button" class="ctrl-btn is-active" data-cal-modal-save ${classSaving ? 'disabled' : ''}>${escapeHtml(classSaving ? t('saving') : t('save'))}</button>
              <button type="button" class="cf-close-btn" data-cal-close-modal aria-label="${escapeHtml(t('close'))}">×</button>
            </div>
          </div>

          <input
            type="text"
            id="cal-modal-title"
            class="cal-title-input"
            value="${escapeHtml(draft.title)}"
            placeholder="${escapeHtml(kind === 'class' ? `${t('clsFieldName')} *` : t('calTitlePh'))}"
            maxlength="140"
            autocomplete="off"
          >

          ${isPastLocked ? `<div class="cal-past-notice">${escapeHtml(t('calPastStartLocked'))}</div>` : ''}

          ${
            kind === 'class' && classDraft
              ? `
                <div class="cal-cls-grid2">
                  <div class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldCode'))}</span>
                    <div class="cal-cls-code-row">
                      <input type="text" id="cal-cls-code" class="cal-chip-input" style="flex:1;min-width:0;" maxlength="24" value="${escapeHtml(classDraft.code)}" placeholder="abcd">
                      <button type="button" class="cal-tag-action-btn" id="cal-cls-regen-code">${lang === 'vi' ? 'Tạo mã' : 'Auto'}</button>
                    </div>
                  </div>
                  <label class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldLevel'))}</span>
                    <input type="text" id="cal-cls-level" class="cal-chip-input" maxlength="80" value="${escapeHtml(classDraft.level)}" placeholder="Basic / Foundation...">
                  </label>
                  <label class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldTeacher'))}</span>
                    <input type="text" id="cal-cls-teacher" class="cal-chip-input" maxlength="100" value="${escapeHtml(classDraft.teacher)}" placeholder="Mr. Alex / Ms. Lan">
                  </label>
                  <label class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldSyllabus'))}</span>
                    <input type="text" id="cal-cls-syllabus" class="cal-chip-input" maxlength="160" value="${escapeHtml(classDraft.syllabus)}" placeholder="Course Syllabus 32 lessons">
                  </label>
                  <label class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldStartDate'))}</span>
                    <input type="date" id="cal-cls-start" class="cal-chip-input" value="${escapeHtml(classDraft.startDate)}">
                  </label>
                  <label class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldEndDate'))}</span>
                    <input type="date" id="cal-cls-end" class="cal-chip-input" value="${escapeHtml(classDraft.endDate)}">
                  </label>
                </div>

                <div class="cal-cls-field">
                  <span>${escapeHtml(t('clsFieldTimeSlots'))}</span>
                  <div class="cal-cls-slots">
                    ${(classDraft.timeSlots.length > 0 ? classDraft.timeSlots : [{ days: [], startTime: '', endTime: '' }])
                      .map((slot, sIdx, arr) => {
                        const selectedDay = Array.isArray(slot.days) && slot.days.length > 0 ? slot.days[0] : '';
                        return `
                          <div class="cal-cls-slot">
                            <div class="cal-cls-day-row">
                              ${DAY_OPTIONS.map(
                                (dy) => `<button type="button" class="cal-cls-day-chip ${selectedDay === dy.id ? 'is-on' : ''}" data-cal-cls-day="${sIdx}:${dy.id}">${escapeHtml(lang === 'vi' ? dy.vi : dy.en)}</button>`
                              ).join('')}
                            </div>
                            <div class="cal-cls-time-row">
                              <select class="cal-cls-select" data-cal-cls-time="${sIdx}:start">
                                <option value="">Start</option>
                                ${TIME_OPTIONS_AMPM.map((tm) => `<option value="${escapeHtml(tm)}" ${slot.startTime === tm ? 'selected' : ''}>${escapeHtml(tm)}</option>`).join('')}
                              </select>
                              <span class="cal-to-sep">-</span>
                              <select class="cal-cls-select" data-cal-cls-time="${sIdx}:end">
                                <option value="">End</option>
                                ${TIME_OPTIONS_AMPM.map((tm) => `<option value="${escapeHtml(tm)}" ${slot.endTime === tm ? 'selected' : ''}>${escapeHtml(tm)}</option>`).join('')}
                              </select>
                              ${
                                arr.length > 1
                                  ? `<button type="button" class="cal-notif-rm" data-cal-cls-del-slot="${sIdx}" aria-label="${escapeHtml(t('delete'))}">×</button>`
                                  : ''
                              }
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                  <button type="button" class="cal-link-btn" id="cal-cls-add-slot">+ ${escapeHtml(t('clsAddSlot'))}</button>
                </div>

                <div class="cal-cls-grid2">
                  <label class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldLocation'))}</span>
                    <input type="text" id="cal-cls-location" class="cal-chip-input" maxlength="120" value="${escapeHtml(classDraft.location)}" placeholder="Cơ sở Q1 / Online">
                  </label>
                  <label class="cal-cls-field">
                    <span>${escapeHtml(t('clsFieldRoom'))}</span>
                    <input type="text" id="cal-cls-room" class="cal-chip-input" maxlength="80" value="${escapeHtml(classDraft.room)}" placeholder="P.204 / Zoom">
                  </label>
                </div>
              `
              : kind === 'event'
              ? `
                <div class="cal-datetime-row">
                  <input
                    type="date"
                    id="cal-ev-start-date"
                    class="cal-chip-input"
                    value="${escapeHtml(draft.date)}"
                    min="${escapeHtml(minStartDate)}"
                    ${isPastLocked ? 'disabled' : ''}
                  >
                  ${
                    !draft.allDay
                      ? `<input
                          type="time"
                          id="cal-ev-start-time"
                          class="cal-chip-input"
                          value="${escapeHtml(draft.startTime)}"
                          ${isPastLocked ? 'disabled' : ''}
                        >
                        <span class="cal-to-sep">${escapeHtml(t('calToLabel'))}</span>
                        <input
                          type="time"
                          id="cal-ev-end-time"
                          class="cal-chip-input"
                          value="${escapeHtml(draft.endTime)}"
                        >`
                      : ''
                  }
                </div>

                <div class="cal-allday-row">
                  <label class="cal-check-lbl">
                    <input type="checkbox" id="cal-ev-allday" ${draft.allDay ? 'checked' : ''}>
                    <span>${escapeHtml(t('calAllDay'))}</span>
                  </label>
                  ${renderDkDropdown({
                    id: 'cal-ev-repeat',
                    value: draft.repeat || 'none',
                    options: repeatOpts,
                    small: true
                  })}
                </div>

                ${renderRecurrencePanelHtml('event', draft, lang)}

                <div class="cal-field-row">
                  <span class="cal-field-ico">${LOC_SVG}</span>
                  <div class="cal-field-control">
                    <input
                      type="text"
                      id="cal-ev-location"
                      class="cal-text-input"
                      value="${escapeHtml(draft.location)}"
                      placeholder="${escapeHtml(t('calLocationPh'))}"
                      maxlength="160"
                      autocomplete="off"
                    >
                  </div>
                </div>

                <div class="cal-field-row">
                  <span class="cal-field-ico">${BELL_SVG}</span>
                  <div class="cal-field-control">
                    ${draft.notifications
                      .map(
                        (nf, nIdx) => `
                          <div class="cal-notif-row">
                            <span style="font-size:12.5px;font-weight:600;color:var(--ink-secondary);">${escapeHtml(t('calNotifTitle'))}</span>
                            <input
                              type="number"
                              min="1"
                              max="999"
                              class="cal-chip-input cal-notif-num"
                              data-cal-notif-val="${nIdx}"
                              value="${nf.value}"
                            >
                            ${renderDkDropdown({
                              id: `cal-notif-unit-${nIdx}`,
                              value: nf.unit,
                              options: notifUnitOpts,
                              small: true
                            })}
                            ${
                              draft.notifications.length > 1
                                ? `<button type="button" class="cal-notif-rm" data-cal-notif-rm="${nIdx}" aria-label="${escapeHtml(t('delete'))}">×</button>`
                                : ''
                            }
                          </div>
                        `
                      )
                      .join('')}
                    ${
                      draft.notifications.length < 5
                        ? `<button type="button" class="cal-link-btn" data-cal-add-notif>${escapeHtml(t('calAddNotif'))}</button>`
                        : ''
                    }
                  </div>
                </div>

                <div class="cal-field-row">
                  <span class="cal-field-ico">${TAG_SVG}</span>
                  <div class="cal-field-control">
                    <div class="cal-type-row">
                      ${tags
                        .map(
                          (tg) => `
                            <button
                              type="button"
                              class="cal-type-pill ${draft.type === tg.id ? 'is-active' : ''}"
                              data-cal-ev-type="${escapeHtml(tg.id)}"
                            >
                              <span class="cal-type-dot" style="background:${escapeHtml(tg.color)};"></span>
                              <span>${escapeHtml(tg.label)}</span>
                            </button>
                          `
                        )
                        .join('')}
                      <button
                        type="button"
                        class="cal-tag-action-btn"
                        data-cal-tag-edit
                        title="${escapeHtml(t('calTagEdit'))}"
                        aria-label="${escapeHtml(t('calTagEdit'))}"
                      >${EDIT_SVG}</button>
                      <button
                        type="button"
                        class="cal-tag-action-btn"
                        data-cal-tag-new
                        title="${escapeHtml(t('calTagAdd'))}"
                      >${escapeHtml(t('calTagAdd'))}</button>
                    </div>
                    ${renderTagEditorHtml(
                      tagEditor && tagEditor.targetKind === 'event' ? tagEditor : null,
                      tagEditor?.mode === 'edit' && tags.length > 1
                    )}
                  </div>
                </div>
              `
              : `
                <div class="cal-todo-grid">
                  <label class="cal-todo-field">
                    <span>${escapeHtml(t('calStartDate'))}</span>
                    <input
                      type="date"
                      id="cal-td-start-date"
                      class="cal-chip-input"
                      value="${escapeHtml(draft.date)}"
                      min="${escapeHtml(minStartDate)}"
                      ${isPastLocked ? 'disabled' : ''}
                    >
                  </label>
                  <label class="cal-todo-field">
                    <span>${escapeHtml(t('calReminderTimeOpt'))}</span>
                    <input
                      type="time"
                      id="cal-td-time"
                      class="cal-chip-input"
                      value="${escapeHtml(draft.startTime)}"
                      ${isPastLocked ? 'disabled' : ''}
                    >
                  </label>
                  ${
                    draft.repeat === 'none'
                      ? `<label class="cal-todo-field">
                          <span>${escapeHtml(t('calEndDateOpt'))}</span>
                          <input
                            type="date"
                            id="cal-td-end-date"
                            class="cal-chip-input"
                            value="${escapeHtml(draft.endDate || '')}"
                            min="${escapeHtml(draft.date || getTodayIso())}"
                          >
                        </label>`
                      : ''
                  }
                  <div class="cal-todo-field">
                    <span>${escapeHtml(t('quizTodoRepeat'))}</span>
                    ${renderDkDropdown({
                      id: 'cal-td-repeat',
                      value: draft.repeat || 'none',
                      options: repeatOpts,
                      full: true,
                      small: true
                    })}
                  </div>
                </div>

                ${renderRecurrencePanelHtml('todo', draft, lang)}

                <div class="cal-field-row">
                  <span class="cal-field-ico">${TAG_SVG}</span>
                  <div class="cal-field-control">
                    <div class="cal-type-row">
                      ${prioList
                        .map(
                          (pr) => `
                            <button
                              type="button"
                              class="cal-type-pill ${draft.priority === pr.id ? 'is-active' : ''}"
                              data-cal-td-prio="${escapeHtml(pr.id)}"
                            >
                              <span class="cal-type-dot" style="background:${escapeHtml(pr.color)};"></span>
                              <span>${escapeHtml(pr.label)}</span>
                            </button>
                          `
                        )
                        .join('')}
                      <button
                        type="button"
                        class="cal-tag-action-btn"
                        data-cal-prio-edit
                        title="${escapeHtml(t('calTagEdit'))}"
                        aria-label="${escapeHtml(t('calTagEdit'))}"
                      >${EDIT_SVG}</button>
                    </div>
                    ${renderTagEditorHtml(
                      tagEditor && tagEditor.targetKind === 'todo' ? tagEditor : null,
                      false
                    )}
                  </div>
                </div>
              `
          }

          <div class="cal-field-row">
            <span class="cal-field-ico">${DESC_SVG}</span>
            <div class="cal-field-control">
              <textarea
                id="cal-modal-desc"
                class="cal-textarea"
                placeholder="${escapeHtml(t('calDescPh'))}"
                maxlength="1000"
              >${escapeHtml(draft.note)}</textarea>
            </div>
          </div>

          ${error ? `<div class="cf-error">${escapeHtml(error)}</div>` : ''}

          <div class="cal-modal-foot">
            <div>
              ${
                mMode === 'edit'
                  ? `<button type="button" class="ctrl-btn" style="color:#DC2626;" data-cal-modal-delete>${escapeHtml(t('delete'))}</button>`
                  : ''
              }
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ctrl-btn" data-cal-close-modal>${escapeHtml(t('cancel'))}</button>
              <button type="button" class="ctrl-btn is-active" data-cal-modal-save ${classSaving ? 'disabled' : ''}>${escapeHtml(classSaving ? t('saving') : t('save'))}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    bindModalEvents();
    if (focusTarget) {
      modalRootEl.querySelector(focusTarget)?.focus();
    }
  }

  function bindModalEvents() {
    if (!modalState) return;
    const d = modalState.draft;
    const lang = getLang();

    modalRootEl.querySelectorAll('[data-cal-close-modal]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target === el || el.tagName === 'BUTTON') {
          closeModal();
        }
      });
    });

    modalRootEl.querySelectorAll('[data-cal-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (modalState.mode !== 'create') return;
        const rawKind = btn.dataset.calKind;
        const nextKind = rawKind === 'todo' ? 'todo' : rawKind === 'class' ? 'class' : 'event';
        if (nextKind === modalState.kind) return;
        modalState.kind = nextKind;
        modalState.tagEditor = null;
        renderModal();
      });
    });

    modalRootEl.querySelector('#cal-modal-title')?.addEventListener('input', (e) => {
      d.title = e.target.value;
      if (modalState.classDraft) modalState.classDraft.name = e.target.value;
      if (modalState.error && d.title.trim()) {
        modalState.error = '';
        modalRootEl.querySelector('.cf-error')?.remove();
      }
    });

    modalRootEl.querySelector('#cal-modal-desc')?.addEventListener('input', (e) => {
      d.note = e.target.value;
      if (modalState.classDraft) modalState.classDraft.note = e.target.value;
    });

    // Class inputs
    if (modalState.kind === 'class' && modalState.classDraft) {
      const cd = modalState.classDraft;
      modalRootEl.querySelector('#cal-cls-code')?.addEventListener('input', (e) => {
        cd.code = e.target.value;
      });
      modalRootEl.querySelector('#cal-cls-regen-code')?.addEventListener('click', () => {
        cd.code = generateClassShortCode();
        renderModal();
      });
      modalRootEl.querySelector('#cal-cls-level')?.addEventListener('input', (e) => {
        cd.level = e.target.value;
      });
      modalRootEl.querySelector('#cal-cls-teacher')?.addEventListener('input', (e) => {
        cd.teacher = e.target.value;
      });
      modalRootEl.querySelector('#cal-cls-syllabus')?.addEventListener('input', (e) => {
        cd.syllabus = e.target.value;
      });
      modalRootEl.querySelector('#cal-cls-start')?.addEventListener('change', (e) => {
        cd.startDate = e.target.value || '';
      });
      modalRootEl.querySelector('#cal-cls-end')?.addEventListener('change', (e) => {
        cd.endDate = e.target.value || '';
      });
      modalRootEl.querySelector('#cal-cls-location')?.addEventListener('input', (e) => {
        cd.location = e.target.value;
      });
      modalRootEl.querySelector('#cal-cls-room')?.addEventListener('input', (e) => {
        cd.room = e.target.value;
      });
      modalRootEl.querySelectorAll('[data-cal-cls-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [idxStr, dayId] = String(btn.dataset.calClsDay || '').split(':');
          const idx = Number(idxStr);
          if (!cd.timeSlots[idx]) return;
          const curDay = cd.timeSlots[idx].days?.[0] || '';
          cd.timeSlots[idx].days = curDay === dayId ? [] : [dayId];
          renderModal();
        });
      });
      modalRootEl.querySelectorAll('[data-cal-cls-time]').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          const [idxStr, side] = String(sel.dataset.calClsTime || '').split(':');
          const idx = Number(idxStr);
          if (!cd.timeSlots[idx]) return;
          if (side === 'start') cd.timeSlots[idx].startTime = e.target.value || '';
          else cd.timeSlots[idx].endTime = e.target.value || '';
        });
      });
      modalRootEl.querySelector('#cal-cls-add-slot')?.addEventListener('click', () => {
        if (cd.timeSlots.length >= 7) return;
        const prev = cd.timeSlots[cd.timeSlots.length - 1] || {};
        cd.timeSlots.push({ days: [], startTime: prev.startTime || '7:00 PM', endTime: prev.endTime || '9:00 PM' });
        renderModal();
      });
      modalRootEl.querySelectorAll('[data-cal-cls-del-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.calClsDelSlot);
          cd.timeSlots.splice(idx, 1);
          if (cd.timeSlots.length === 0) cd.timeSlots.push({ days: [], startTime: '', endTime: '' });
          renderModal();
        });
      });
    }

    // Event inputs
    modalRootEl.querySelector('#cal-ev-start-date')?.addEventListener('change', (e) => {
      if (modalState.isPastLocked) return;
      d.date = e.target.value || d.date;
      if (d.repeatEndDate && d.repeatEndDate < d.date) d.repeatEndDate = d.date;
      renderModal();
    });
    modalRootEl.querySelector('#cal-ev-start-time')?.addEventListener('change', (e) => {
      if (!modalState.isPastLocked) d.startTime = e.target.value || '09:00';
    });
    modalRootEl.querySelector('#cal-ev-end-time')?.addEventListener('change', (e) => {
      d.endTime = e.target.value || '10:00';
    });
    modalRootEl.querySelector('#cal-ev-allday')?.addEventListener('change', (e) => {
      d.allDay = Boolean(e.target.checked);
      renderModal();
    });
    modalRootEl.querySelector('#cal-ev-location')?.addEventListener('input', (e) => {
      d.location = e.target.value;
    });

    // Notifications
    modalRootEl.querySelectorAll('[data-cal-notif-val]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(inp.dataset.calNotifVal);
        if (d.notifications[idx]) {
          d.notifications[idx].value = Math.max(1, Math.min(999, Number(e.target.value) || 30));
        }
      });
    });

    modalRootEl.querySelectorAll('[data-cal-notif-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.calNotifRm);
        if (d.notifications.length > 1) {
          d.notifications.splice(idx, 1);
          renderModal();
        }
      });
    });

    modalRootEl.querySelector('[data-cal-add-notif]')?.addEventListener('click', () => {
      if (d.notifications.length < 5) {
        d.notifications.push({ value: 15, unit: 'minutes' });
        renderModal();
      }
    });

    // Event Tags & Customizer
    modalRootEl.querySelectorAll('[data-cal-ev-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        d.type = btn.dataset.calEvType || 'study';
        modalState.tagEditor = null;
        renderModal();
      });
    });

    modalRootEl.querySelector('[data-cal-tag-edit]')?.addEventListener('click', () => {
      if (modalState.tagEditor?.open && modalState.tagEditor.mode === 'edit') {
        modalState.tagEditor = null;
        renderModal();
        return;
      }
      const tags = loadCalendarTags(lang);
      const active = tags.find((tg) => tg.id === d.type) || tags[0];
      modalState.tagEditor = {
        open: true,
        mode: 'edit',
        targetKind: 'event',
        id: active.id,
        label: active.label,
        color: active.color
      };
      modalState.focusTarget = '#cal-tag-name-input';
      renderModal();
    });

    modalRootEl.querySelector('[data-cal-tag-new]')?.addEventListener('click', () => {
      modalState.tagEditor = {
        open: true,
        mode: 'create',
        targetKind: 'event',
        id: '',
        label: '',
        color: CALENDAR_COLOR_PRESETS[loadCalendarTags(lang).length % CALENDAR_COLOR_PRESETS.length]
      };
      modalState.focusTarget = '#cal-tag-name-input';
      renderModal();
    });

    // To-Do Priority & Customizer
    modalRootEl.querySelectorAll('[data-cal-td-prio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        d.priority = btn.dataset.calTdPrio || 'medium';
        modalState.tagEditor = null;
        renderModal();
      });
    });

    modalRootEl.querySelector('[data-cal-prio-edit]')?.addEventListener('click', () => {
      if (modalState.tagEditor?.open && modalState.tagEditor.targetKind === 'todo') {
        modalState.tagEditor = null;
        renderModal();
        return;
      }
      const prioMap = loadPriorityMeta(lang);
      const cur = prioMap[d.priority] || prioMap.medium;
      modalState.tagEditor = {
        open: true,
        mode: 'edit',
        targetKind: 'todo',
        id: cur.id,
        label: cur.label,
        color: cur.color
      };
      modalState.focusTarget = '#cal-tag-name-input';
      renderModal();
    });

    // Shared Tag / Priority Editor controls
    modalRootEl.querySelector('#cal-tag-name-input')?.addEventListener('input', (e) => {
      if (modalState.tagEditor) modalState.tagEditor.label = e.target.value;
    });
    modalRootEl.querySelector('#cal-tag-color-input')?.addEventListener('input', (e) => {
      if (modalState.tagEditor) {
        modalState.tagEditor.color = String(e.target.value || '#3B82F6').toUpperCase();
        modalRootEl.querySelectorAll('[data-cal-tag-swatch]').forEach((sw) => {
          sw.classList.toggle('is-active', sw.dataset.calTagSwatch === modalState.tagEditor.color);
        });
      }
    });
    modalRootEl.querySelectorAll('[data-cal-tag-swatch]').forEach((sw) => {
      sw.addEventListener('click', () => {
        if (!modalState.tagEditor) return;
        const hex = sw.dataset.calTagSwatch || '#3B82F6';
        modalState.tagEditor.color = hex;
        const nativeColor = modalRootEl.querySelector('#cal-tag-color-input');
        if (nativeColor) nativeColor.value = hex;
        modalRootEl.querySelectorAll('[data-cal-tag-swatch]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.calTagSwatch === hex);
        });
      });
    });
    modalRootEl.querySelector('[data-cal-tag-cancel]')?.addEventListener('click', () => {
      modalState.tagEditor = null;
      renderModal();
    });
    modalRootEl.querySelector('[data-cal-tag-save]')?.addEventListener('click', () => {
      const te = modalState.tagEditor;
      if (!te) return;
      const cleanLabel = String(te.label || '').trim();
      if (!cleanLabel) {
        modalRootEl.querySelector('#cal-tag-name-input')?.focus();
        return;
      }
      if (te.targetKind === 'todo') {
        updatePriorityMeta(te.id, { label: cleanLabel, color: te.color }, lang);
      } else {
        const res = upsertCalendarTag({ id: te.id, label: cleanLabel, color: te.color }, lang);
        if (res.ok && res.tag) {
          d.type = res.tag.id;
        }
      }
      modalState.tagEditor = null;
      renderModal();
      render();
    });
    modalRootEl.querySelector('[data-cal-tag-delete]')?.addEventListener('click', () => {
      const te = modalState.tagEditor;
      if (!te || te.targetKind !== 'event' || te.mode !== 'edit') return;
      const res = deleteCalendarTag(te.id, lang);
      if (res.ok && res.tags?.length) {
        d.type = res.tags[0].id;
        modalState.tagEditor = null;
        renderModal();
        render();
      }
    });

    // To-Do inputs
    modalRootEl.querySelector('#cal-td-start-date')?.addEventListener('change', (e) => {
      if (modalState.isPastLocked) return;
      d.date = e.target.value || d.date;
      if (d.endDate && d.endDate < d.date) d.endDate = d.date;
      if (d.repeatEndDate && d.repeatEndDate < d.date) d.repeatEndDate = d.date;
      renderModal();
    });
    modalRootEl.querySelector('#cal-td-time')?.addEventListener('change', (e) => {
      if (!modalState.isPastLocked) d.startTime = e.target.value || '';
    });
    modalRootEl.querySelector('#cal-td-end-date')?.addEventListener('change', (e) => {
      const val = e.target.value;
      d.endDate = val && val >= d.date ? val : '';
    });

    // Recurrence inputs (shared between Event & To-do)
    modalRootEl.querySelector('#cal-rec-interval')?.addEventListener('input', (e) => {
      d.repeatInterval = Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 1));
    });
    modalRootEl.querySelectorAll('[data-cal-rec-wd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wd = Number(btn.dataset.calRecWd);
        if (!Number.isInteger(wd)) return;
        const set = new Set(Array.isArray(d.repeatDays) ? d.repeatDays : []);
        if (set.has(wd)) {
          if (set.size > 1) set.delete(wd);
        } else {
          set.add(wd);
        }
        d.repeatDays = Array.from(set).sort((a, b) => a - b);
        btn.classList.toggle('is-active', set.has(wd));
      });
    });
    modalRootEl.querySelectorAll('input[name="cal-rec-end-mode"]').forEach((rad) => {
      rad.addEventListener('change', () => {
        if (!rad.checked) return;
        d.repeatEndMode = rad.value;
        if (d.repeatEndMode === 'until' && !d.repeatEndDate) {
          d.repeatEndDate = shiftIsoDate(d.date, 30);
        }
        if (d.repeatEndMode === 'count' && (!d.repeatCount || d.repeatCount < 1)) {
          d.repeatCount = 13;
        }
        renderModal();
      });
    });
    modalRootEl.querySelector('#cal-rec-end-date')?.addEventListener('change', (e) => {
      const val = e.target.value;
      d.repeatEndDate = val && val >= d.date ? val : d.date;
    });
    modalRootEl.querySelector('#cal-rec-count')?.addEventListener('input', (e) => {
      d.repeatCount = Math.max(1, Math.min(365, parseInt(e.target.value, 10) || 1));
    });

    bindDkDropdowns(modalRootEl, (ddId, val) => {
      if (ddId === 'cal-ev-repeat' || ddId === 'cal-td-repeat') {
        d.repeat = val || 'none';
        if (d.repeat === 'custom' && (!Array.isArray(d.repeatDays) || d.repeatDays.length === 0)) {
          d.repeatDays = [getIsoDayOfWeek(d.date)];
        }
        if (d.repeat !== 'none' && d.repeatEndMode === 'until' && !d.repeatEndDate) {
          d.repeatEndDate = shiftIsoDate(d.date, 30);
        }
        renderModal();
      } else if (ddId === 'cal-rec-unit') {
        d.repeatUnit = val || 'week';
        if (d.repeatUnit === 'week' && (!Array.isArray(d.repeatDays) || d.repeatDays.length === 0)) {
          d.repeatDays = [getIsoDayOfWeek(d.date)];
        }
        renderModal();
      } else if (ddId.startsWith('cal-notif-unit-')) {
        const idx = Number(ddId.replace('cal-notif-unit-', ''));
        if (d.notifications[idx]) d.notifications[idx].unit = val || 'minutes';
      }
    });

    modalRootEl.querySelectorAll('[data-cal-modal-save]').forEach((btn) => {
      btn.addEventListener('click', () => handleSaveModal());
    });

    modalRootEl.querySelector('[data-cal-modal-delete]')?.addEventListener('click', async () => {
      if (modalState.mode !== 'edit' || !window.confirm(t('calConfirmDelete'))) return;
      if (modalState.kind === 'class') {
        try {
          const res = await deleteClassItem(modalState.id);
          syncedClasses = Array.isArray(res.classes) ? res.classes : syncedClasses.filter((c) => c.id !== modalState.id);
          window.dispatchEvent(new CustomEvent(CLASSES_UPDATED_EVENT));
        } catch (err) {
          modalState.error = err?.message || t('serverError');
          renderModal();
          return;
        }
      } else if (modalState.kind === 'event') {
        deleteCalendarEvent(modalState.id, getLang());
      } else {
        deleteCalendarTodo(modalState.id);
      }
      closeModal();
      render();
    });
  }

  function shiftMonth(delta) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    viewYear = next.getFullYear();
    viewMonth = next.getMonth();
    syncStateRef();
    render();
  }

  function jumpToday() {
    const nowIso = getTodayIso();
    const p = parseIsoDate(nowIso);
    selectedDate = nowIso;
    if (p) {
      viewYear = p.year;
      viewMonth = p.monthIndex;
    }
    syncStateRef();
    render();
  }

  function selectDate(isoDate) {
    const p = parseIsoDate(isoDate);
    if (!p) return;
    selectedDate = isoDate;
    viewYear = p.year;
    viewMonth = p.monthIndex;
    syncStateRef();
    render();
  }

  function renderSidePanelHtml(byDateMap, lang) {
    if (!isFull) return '';
    const dayEvents = byDateMap.get(selectedDate) || [];
    const hourGroups = groupItemsByHour(dayEvents);

    return `
      <aside class="cal-side-panel" aria-label="${escapeHtml(t('calScheduled'))}">
        <div class="cal-side-head">
          <div>
            <h2 class="cal-side-title">${escapeHtml(t('calScheduled'))}</h2>
            <span class="cal-side-date">${escapeHtml(formatSelectedDateLabel(selectedDate, lang))}</span>
          </div>
          <div class="cal-side-nav">
            <button type="button" class="cal-circle-btn" data-cal-today title="${escapeHtml(t('calToday'))}" aria-label="${escapeHtml(t('calToday'))}">${TODAY_ICON_SVG}</button>
            <button type="button" class="cal-circle-btn" data-cal-prev-day title="${escapeHtml(t('calPrevDay'))}" aria-label="${escapeHtml(t('calPrevDay'))}">${CHEV_LEFT_SVG}</button>
            <button type="button" class="cal-circle-btn" data-cal-next-day title="${escapeHtml(t('calNextDay'))}" aria-label="${escapeHtml(t('calNextDay'))}">${CHEV_RIGHT_SVG}</button>
          </div>
        </div>

        <div class="cal-timeline">
          ${
            hourGroups.length === 0
              ? `<div class="cal-empty-day">${escapeHtml(t('calEmptyDay'))}</div>`
              : hourGroups
                  .map(
                    (grp) => `
                      <div class="cal-hour-group">
                        <div class="cal-hour-row">
                          <span class="cal-hour-label">${escapeHtml(grp.hourLabel)}</span>
                          <span class="cal-hour-line" aria-hidden="true"></span>
                        </div>
                        ${grp.items
                          .map((ev) => {
                            const tagMeta = resolveTagMeta(ev, lang);
                            const dur = ev.allDay ? t('calAllDay') : formatDurationLabel(ev.startTime, ev.endTime, lang);
                            const rangeText = ev.allDay
                              ? t('calAllDay')
                              : ev.endTime
                                ? `${ev.startTime} - ${ev.endTime}`
                                : ev.startTime;
                            return `
                              <article class="cal-event-card is-clickable" data-cal-edit-id="${escapeHtml(ev.id)}" data-cal-edit-src="${escapeHtml(ev.source)}">
                                <span class="cal-event-topbar" style="background:${escapeHtml(tagMeta.color)};" aria-hidden="true"></span>
                                <div class="cal-card-head">
                                  <h3 class="cal-event-title">${escapeHtml(ev.title)}</h3>
                                  <span class="cal-card-tag">
                                    <span class="cal-type-dot" style="background:${escapeHtml(tagMeta.color)};"></span>
                                    <span>${escapeHtml(tagMeta.label)}</span>
                                  </span>
                                </div>
                                ${ev.location ? `<p class="cal-event-note">${escapeHtml(ev.location)}</p>` : ''}
                                ${ev.note ? `<p class="cal-event-note">${escapeHtml(ev.note)}</p>` : ''}
                                <div class="cal-event-foot">
                                  <span class="cal-event-range">${CLOCK_SVG} ${escapeHtml(rangeText)}</span>
                                  ${dur ? `<span>${escapeHtml(dur)}</span>` : ''}
                                </div>
                              </article>
                            `;
                          })
                          .join('')}
                      </div>
                    `
                  )
                  .join('')
          }
        </div>
      </aside>
    `;
  }

  function render() {
    if (unmounted) return;
    hidePopover();

    const lang = getLang();
    const cells = buildMonthMatrix(viewYear, viewMonth);
    const firstCellIso = cells[0]?.iso || todayIso;
    const lastCellIso = cells[cells.length - 1]?.iso || todayIso;
    const rangeStart = firstCellIso < selectedDate ? firstCellIso : selectedDate;
    const rangeEnd = lastCellIso > selectedDate ? lastCellIso : selectedDate;

    allItems = [...loadCalendarCombinedItems(lang), ...mapClassesToCalendarItems(syncedClasses, lang)];
    const byDateMap = expandItemsByDateMap(allItems, rangeStart, rangeEnd);

    const monthNames = lang === 'en' ? MONTH_NAMES_EN : MONTH_NAMES_VI;
    const weekdays = lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_VI;
    const baseYear = parsedToday.year;
    const yearOptions = Array.from({ length: 7 }, (_, idx) => {
      const y = baseYear - 2 + idx;
      return { value: String(y), label: String(y) };
    });

    const selectedIsPast = isPastDate(selectedDate);

    containerEl.innerHTML = `
      <div class="cal-layout ${isFull ? 'is-full' : 'is-inline'}">
        <section class="cal-board-card" aria-label="${escapeHtml(t('calTitle'))}">
          <div class="cal-toolbar">
            <div class="cal-toolbar-pickers">
              ${renderDkDropdown({
                id: 'cal-month-dd',
                value: String(viewMonth),
                options: monthNames.map((name, idx) => ({ value: String(idx), label: name })),
                small: true
              })}
              ${renderDkDropdown({
                id: 'cal-year-dd',
                value: String(viewYear),
                options: yearOptions,
                small: true
              })}
            </div>

            <div class="cal-toolbar-nav">
              <button
                type="button"
                class="cal-add-btn"
                data-cal-add-new
                ${selectedIsPast ? 'disabled' : ''}
                title="${escapeHtml(selectedIsPast ? t('calPastNoAdd') : t('calAddBtn'))}"
              >${escapeHtml(t('calAddBtn'))}</button>
              <button type="button" class="cal-today-btn" data-cal-today>${escapeHtml(t('calToday'))}</button>
              <button type="button" class="cal-circle-btn" data-cal-prev-month title="${escapeHtml(t('calPrevMonth'))}" aria-label="${escapeHtml(t('calPrevMonth'))}">${CHEV_LEFT_SVG}</button>
              <button type="button" class="cal-circle-btn" data-cal-next-month title="${escapeHtml(t('calNextMonth'))}" aria-label="${escapeHtml(t('calNextMonth'))}">${CHEV_RIGHT_SVG}</button>
              ${
                !isFull && onOpenFullApp
                  ? `<button type="button" class="cal-expand-btn" data-cal-open-full title="${escapeHtml(t('calOpenFull'))}">
                      ${EXPAND_SVG}
                      <span>${escapeHtml(t('calOpenFull'))}</span>
                    </button>`
                  : ''
              }
            </div>
          </div>

          <div class="cal-weekdays" aria-hidden="true">
            ${weekdays.map((wd) => `<div class="cal-weekday-cell">${escapeHtml(wd)}</div>`).join('')}
          </div>

          <div class="cal-month-grid" role="grid" aria-label="${escapeHtml(monthNames[viewMonth])} ${viewYear}">
            ${cells
              .map((cell) => {
                const dayEvents = byDateMap.get(cell.iso) || [];
                const isSelected = cell.iso === selectedDate;
                const shown = dayEvents.slice(0, 3);
                const extra = Math.max(0, dayEvents.length - shown.length);

                return `
                  <div
                    role="button"
                    tabindex="0"
                    class="cal-day-cell ${cell.inCurrentMonth ? '' : 'is-outside'} ${cell.isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}"
                    data-cal-date="${cell.iso}"
                    aria-pressed="${isSelected}"
                  >
                    <div class="cal-day-top">
                      <span class="cal-day-num">${cell.day}</span>
                      ${dayEvents.length > 0 ? '<span class="cal-day-count-dot" aria-hidden="true"></span>' : ''}
                    </div>
                    ${
                      dayEvents.length > 0
                        ? `
                          <div class="cal-cell-items">
                            ${shown
                              .map((ev) => {
                                const tagMeta = resolveTagMeta(ev, lang);
                                return `
                                  <div
                                    class="cal-cell-item ${ev.done ? 'is-done' : ''}"
                                    data-cal-edit-id="${escapeHtml(ev.id)}"
                                    data-cal-edit-src="${escapeHtml(ev.source)}"
                                    title="${escapeHtml(ev.title)}"
                                  >
                                    <span class="cal-cell-bar" style="background:${escapeHtml(tagMeta.color)};"></span>
                                    <span class="cal-cell-text">${escapeHtml(ev.title)}</span>
                                  </div>
                                `;
                              })
                              .join('')}
                            ${extra > 0 ? `<div class="cal-cell-more">+${extra}</div>` : ''}
                          </div>
                        `
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        ${renderSidePanelHtml(byDateMap, lang)}
      </div>
    `;

    bindDkDropdowns(containerEl, (ddId, val) => {
      if (ddId === 'cal-month-dd') {
        const nextM = Number(val);
        if (Number.isInteger(nextM) && nextM >= 0 && nextM <= 11) {
          viewMonth = nextM;
          syncStateRef();
          render();
        }
      } else if (ddId === 'cal-year-dd') {
        const nextY = Number(val);
        if (Number.isInteger(nextY) && nextY >= 1970 && nextY <= 2100) {
          viewYear = nextY;
          syncStateRef();
          render();
        }
      }
    });

    containerEl.querySelector('[data-cal-add-new]')?.addEventListener('click', () => {
      openCreateModal(selectedDate);
    });

    containerEl.querySelectorAll('[data-cal-today]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToday());
    });

    containerEl.querySelector('[data-cal-prev-month]')?.addEventListener('click', () => shiftMonth(-1));
    containerEl.querySelector('[data-cal-next-month]')?.addEventListener('click', () => shiftMonth(1));
    containerEl.querySelector('[data-cal-prev-day]')?.addEventListener('click', () => {
      selectDate(shiftIsoDate(selectedDate, -1));
    });
    containerEl.querySelector('[data-cal-next-day]')?.addEventListener('click', () => {
      selectDate(shiftIsoDate(selectedDate, 1));
    });
    containerEl.querySelector('[data-cal-open-full]')?.addEventListener('click', () => {
      onOpenFullApp?.();
    });

    containerEl.querySelectorAll('[data-cal-edit-id]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = el.dataset.calEditId || '';
        const src = el.dataset.calEditSrc || 'event';
        const target = allItems.find((it) => it.id === id && it.source === src) || allItems.find((it) => it.id === id);
        if (target) openEditModal(target);
      });
    });

    containerEl.querySelectorAll('.cal-day-cell[data-cal-date]').forEach((cellEl) => {
      const iso = cellEl.dataset.calDate || '';
      const dayEvents = byDateMap.get(iso) || [];

      cellEl.addEventListener('click', () => {
        selectDate(iso);
      });

      cellEl.addEventListener('dblclick', () => {
        if (!isPastDate(iso)) openCreateModal(iso);
      });

      cellEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectDate(iso);
        }
      });

      cellEl.addEventListener('mouseenter', () => {
        if (dayEvents.length > 0) {
          showPopoverForCell(cellEl, iso, dayEvents);
        } else {
          hidePopover();
        }
      });

      cellEl.addEventListener('mouseleave', () => {
        hidePopover();
      });
    });
  }

  const handleOutsideDd = (e) => {
    closeDkDropdownsOutside(containerEl, e);
    if (modalState) closeDkDropdownsOutside(modalRootEl, e);
  };
  const handleScroll = () => hidePopover();
  const handleKeydown = (e) => {
    if (modalState && e.key === 'Escape') {
      closeModal();
    }
  };
  const handleExternalUpdate = () => {
    if (!unmounted) render();
  };

  document.addEventListener('click', handleOutsideDd);
  window.addEventListener('scroll', handleScroll, true);
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener(CALENDAR_UPDATED_EVENT, handleExternalUpdate);
  window.addEventListener('dk-todos-updated', handleExternalUpdate);
  window.addEventListener(CLASSES_UPDATED_EVENT, reloadClasses);

  render();
  reloadClasses();

  return function unmountCalendarView() {
    unmounted = true;
    hidePopover();
    popoverEl.remove();
    modalRootEl.remove();
    document.removeEventListener('click', handleOutsideDd);
    window.removeEventListener('scroll', handleScroll, true);
    window.removeEventListener('keydown', handleKeydown);
    window.removeEventListener(CALENDAR_UPDATED_EVENT, handleExternalUpdate);
    window.removeEventListener('dk-todos-updated', handleExternalUpdate);
    window.removeEventListener(CLASSES_UPDATED_EVENT, reloadClasses);
  };
}
