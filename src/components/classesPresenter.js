import {
  computeBillingUnitAmount,
  computeClassTuitionSummary,
  computeDiscountForStudent,
  computeRefundTotalForClass,
  resolveClassFeeBasis,
  suggestBillingMonths,
  tuitionStatus
} from '../lib/tuition.js';
import { escapeHtml } from '../lib/markdown.js';
import { getLang, onLangChange, renderLangToggleButton, t, toggleLang } from '../lib/i18n.js';
import { THEMES, applyGrid, applyTheme, getSavedGrid, getSavedTheme } from '../lib/themes.js';
import {
  ATTENDANCE_STATUS_OPTIONS,
  DAY_OPTIONS,
  HOMEWORK_STATUS_OPTIONS,
  SCORE_SKILL_PRESETS,
  TIME_OPTIONS_AMPM,
  computeAttendanceHomeworkStats,
  computeClassStatus,
  computeTuitionStats,
  deleteAttendanceItem,
  deleteClassItem,
  deleteDiscountItem,
  deleteRefundItem,
  deleteScoreItem,
  deleteStudentItem,
  deleteTuitionItem,
  fetchClassesData,
  formatCurrencyCompact,
  formatDisplayDate,
  formatTimeSlots,
  parseDisplayDateToIso,
  saveAttendanceBatch,
  saveAttendanceItem,
  saveClassItem,
  saveDiscountItem,
  saveRefundItem,
  saveScoreItem,
  saveScoresBatch,
  saveStudentItem,
  saveTuitionBatch,
  saveTuitionItem,
  toggleDiscountItem,
  updateTuitionStatusItem
} from '../lib/classes.js';

const CLS_SVG = {
  back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8 10 12.5"/></svg>',
  chevronRight: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.8 10.2 8 6 12.2"/></svg>',
  chevronLeft: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.8 5.8 8 10 12.2"/></svg>',
  chevronDown: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6.2 8 10l3.8-3.8"/></svg>',
  chevronUp: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 9.8 8 6l3.8 3.8"/></svg>',
  checkCircle: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.8"/><path d="m5.6 8.1 1.6 1.6 3.3-3.4"/></svg>',
  clipboardCheck: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="2.8" width="9.6" height="11" rx="1.6"/><path d="M6 2.8v-.4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v.4M5.8 8.6l1.5 1.5 3-3"/></svg>',
  wallet: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="3.5" width="11.6" height="9" rx="1.6"/><path d="M2.2 6.5h11.6M10.4 9.5h1.6"/></svg>',
  refresh: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M13 7.8A5 5 0 1 1 11.4 4.2"/><path d="M11.8 2.4v2.4H9.4"/></svg>',
  search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7" cy="7" r="4.3"/><path d="M10.3 10.3 13.5 13.5"/></svg>',
  filter: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 3.4h11.6L9.6 8.3v4.1l-3.2 1.2V8.3L2.2 3.4Z"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
  edit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M11.3 2.7a1.5 1.5 0 0 1 2.1 2.1L5.2 13l-2.7.7.7-2.7 8.1-8.3Z"/></svg>',
  trash: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 4.4h10.4M6 4.4V3h4v1.4M4.4 4.4l.6 8.4a1 1 0 0 0 1 .9h4a1 1 0 0 0 1-.9l.6-8.4"/></svg>',
  unlink: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="5.6"/><path d="M5.4 8h5.2"/></svg>',
  close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  users: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="5.5" r="2.2"/><path d="M2.2 13a3.8 3.8 0 0 1 7.6 0"/><circle cx="11.4" cy="6.2" r="1.7"/><path d="M10.7 13h3.1a2.7 2.7 0 0 0-3-2.7"/></svg>',
  user: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="5.2" r="2.5"/><path d="M3.2 13.4a4.8 4.8 0 0 1 9.6 0"/></svg>',
  clock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"><circle cx="8" cy="8" r="5.6"/><path d="M8 4.8v3.4l2.2 1.3"/></svg>',
  calendar: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="2.4" y="3.2" width="11.2" height="10.4" rx="1.6"/><path d="M5.2 2v2.4M10.8 2v2.4M2.4 6.4h11.2"/></svg>',
  mapPin: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14s4.4-3.7 4.4-7.3a4.4 4.4 0 1 0-8.8 0C3.6 10.3 8 14 8 14Z"/><circle cx="8" cy="6.6" r="1.5"/></svg>',
  book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 3.6A1.6 1.6 0 0 1 4.4 2h8.8v11H4.4a1.6 1.6 0 0 0-1.6 1.6V3.6Z"/><path d="M2.8 13a1.6 1.6 0 0 1 1.6-1.6h8.8"/></svg>',
  score: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13V8.2M8 13V3.2M13 13V5.8"/></svg>',
  apollo: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M9 2.2 10.6 6.8 15.2 8.4l-4.6 1.6L9 14.6l-1.6-4.6L2.8 8.4l4.6-1.6L9 2.2Z"/><circle cx="14.2" cy="14" r="1.2" fill="currentColor" stroke="none"/></svg>'
};

function todayDisplayDate() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function createDefaultScoreDraft(preClassId = '', preStudentId = '') {
  return {
    id: '',
    studentId: preStudentId || '',
    classId: preClassId || '',
    date: todayDisplayDate(),
    subject: SCORE_SKILL_PRESETS[0],
    score: '',
    note: ''
  };
}

function createDefaultBatchDraft(preClassId = '') {
  return {
    classId: preClassId || '',
    date: todayDisplayDate(),
    subject: SCORE_SKILL_PRESETS[0],
    rows: {}
  };
}

function createDefaultClassDraft() {
  return {
    id: '',
    name: '',
    code: '',
    teacher: '',
    level: '',
    syllabus: '',
    location: '',
    room: '',
    startDate: '',
    endDate: '',
    timeSlots: [{ days: [], startTime: '', endTime: '' }],
    feeAmount: '',
    feeBasis: 'month',
    feeCycle: 'monthly',
    totalSessions: '',
    billingMonths: '',
    note: '',
    archived: false
  };
}

function createDefaultStudentDraft(preselectedClassIds = []) {
  return {
    id: '',
    name: '',
    age: '',
    contact: '',
    classIds: Array.isArray(preselectedClassIds) ? [...preselectedClassIds] : [],
    entryLevel: '',
    targetLevel: '',
    note: ''
  };
}

export function mountClassesPresenter(
  rootEl,
  { initialClassId = '', initialTuition = false, onBackToLauncher, onSelectClassUrl, apolloCopilot = null } = {}
) {
  document.body.className = 'paper-grid mode-classes';
  document.title = `${t('clsTitle')} - IELTS Du Kich`;
  let activeTheme = applyTheme(getSavedTheme('du-kich'));
  let gridOn = applyGrid(getSavedGrid(true));

  let classes = [];
  let students = [];
  let scores = [];
  let attendance = [];
  let tuition = [];
  let discounts = [];
  let refunds = [];
  let classDetailSubTab = initialTuition ? 'tuition' : 'students'; // 'students' | 'tuition'
  let tuitionPeriodFilter = '';
  let tuitionFormDraft = { studentId: '', periodLabel: '', amount: '', dueDate: '', status: 'unpaid' };
  let discountFormDraft = {
    unit: 'amount',
    value: '',
    recurrenceMode: 'every_course',
    recurrenceInterval: '1',
    applyAll: true,
    studentIds: [],
    reason: ''
  };
  let refundFormDraft = {
    unit: 'amount',
    value: '',
    sessionsCount: '',
    periodLabel: '',
    refundDate: '',
    applyAll: true,
    studentIds: [],
    reason: ''
  };
  let adjBusy = false;
  let tuitionBusy = false;
  let expandedStudentId = '';
  let inlineLogDraft = { date: todayDisplayDate(), attendance: 'on_time', homework: 'on_time', note: '' };
  let inlineLogBusy = false;
  let attBatchDraft = { classId: '', date: todayDisplayDate(), rows: {} };
  let loading = true;
  let loadError = '';

  let activeTab = 'classes'; // 'classes' | 'students' | 'scores'
  let selectedClassId = String(initialClassId || '').trim();
  let scoreClassFilter = ''; // '' = All classes
  let scoreSkillFilter = ''; // '' = All subjects/skills
  let openDropdownId = '';
  let searchQuery = '';

  // Floating multi-condition Filter popover (inspired by reference UI)
  let filterOpen = false;
  let filterRules = []; // { id, join: 'and'|'or', field, op: 'contains'|'is', value }

  // Mutually exclusive Slide-over Drawer: null | 'class' | 'student' | 'enroll' | 'score'
  let activeDrawer = null;
  let classDraft = createDefaultClassDraft();
  let studentDraft = createDefaultStudentDraft();
  let scoreDrawerMode = 'single'; // 'single' | 'batch'
  let scoreDraft = createDefaultScoreDraft();
  let batchDraft = createDefaultBatchDraft();
  let enrollQuery = '';
  let drawerError = '';
  let drawerBusy = false;

  // In-modal floating pickers (strictly scoped inside dialog, zero native OS popups)
  let openSuggestField = ''; // '' | 'level' | 'syllabus'
  let openCalTarget = ''; // '' | 'start' | 'end'
  let calViewYear = new Date().getFullYear();
  let calViewMonth = new Date().getMonth();
  let openTimeMenuKey = ''; // '' | '<idx>:start' | '<idx>:end'

  let unmounted = false;

  function clearDrawerSubPopups() {
    openSuggestField = '';
    openCalTarget = '';
    openTimeMenuKey = '';
    openDropdownId = '';
  }

  function renderDkDropdownHtml({ id, value = '', options = [], placeholder = 'All', fullWidth = false, compact = false }) {
    const curVal = String(value ?? '');
    const selectedOpt = options.find((opt) => String(opt.value ?? '') === curVal) || options[0] || { value: '', label: placeholder };
    const isOpen = openDropdownId === id;
    const classesList = ['dk-dd'];
    if (isOpen) classesList.push('is-open');
    if (fullWidth) classesList.push('is-full');
    if (compact) classesList.push('is-compact');

    return `
      <div class="${classesList.join(' ')}" data-dk-dd="${escapeHtml(id)}">
        <div class="dk-dd-selected" data-dd-trigger="${escapeHtml(id)}" role="button" tabindex="0" aria-expanded="${isOpen}">
          <span class="dk-dd-selected-txt">${escapeHtml(selectedOpt.label || placeholder)}</span>
          <svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 512 512" class="dk-dd-arrow" aria-hidden="true">
            <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"></path>
          </svg>
        </div>
        <div class="dk-dd-options">
          ${options
            .map((opt, idx) => {
              const optVal = String(opt.value ?? '');
              const inputId = `${id}_opt_${idx}`;
              const checked = optVal === String(selectedOpt.value ?? '');
              return `
                <div class="dk-dd-row">
                  <input
                    id="${escapeHtml(inputId)}"
                    name="dd_${escapeHtml(id)}"
                    type="radio"
                    value="${escapeHtml(optVal)}"
                    ${checked ? 'checked' : ''}
                    data-dd-radio="${escapeHtml(id)}"
                  >
                  <label class="dk-dd-option" for="${escapeHtml(inputId)}" data-txt="${escapeHtml(opt.label)}" data-dd-pick="${escapeHtml(id)}" data-dd-val="${escapeHtml(optVal)}"></label>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function generateRandomShortCode() {
    const usedLower = new Set(classes.map((c) => String(c.code || '').trim().toLowerCase()).filter(Boolean));
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    for (let attempt = 0; attempt < 200; attempt += 1) {
      let code = '';
      for (let i = 0; i < 4; i += 1) {
        code += letters[Math.floor(Math.random() * letters.length)];
      }
      if (!usedLower.has(code)) return code;
    }
    return `cls${Math.floor(Math.random() * 9)}`;
  }

  function getSavedUniqueFieldValues(field) {
    const seen = new Set();
    const out = [];
    for (const c of classes) {
      const val = String(c?.[field] || '').trim();
      if (!val) continue;
      const key = val.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(val);
    }
    return out;
  }

  function makeRuleId() {
    return `flt_${Math.random().toString(36).slice(2, 8)}`;
  }

  function getSelectedClass() {
    if (!selectedClassId) return null;
    return classes.find((c) => c.id === selectedClassId) || null;
  }

  function getFilterFieldOptions() {
    const isVi = getLang() === 'vi';
    if (activeTab === 'scores') {
      return [
        { value: 'student', label: isVi ? 'Học viên' : 'Student' },
        { value: 'class', label: isVi ? 'Lớp' : 'Class' },
        { value: 'subject', label: isVi ? 'Kỹ năng / Môn' : 'Subject / Skill' },
        { value: 'score', label: isVi ? 'Điểm' : 'Score' },
        { value: 'date', label: isVi ? 'Ngày' : 'Date' },
        { value: 'note', label: isVi ? 'Nhận xét' : 'Note' }
      ];
    }
    if (activeTab === 'classes' && !selectedClassId) {
      return [
        { value: 'name', label: isVi ? 'Tên / Mã lớp' : 'Class / Code' },
        { value: 'level', label: 'Level' },
        { value: 'teacher', label: isVi ? 'Giáo viên' : 'Teacher' },
        { value: 'syllabus', label: 'Syllabus' },
        { value: 'location', label: isVi ? 'Địa điểm / Phòng' : 'Location / Room' },
        { value: 'status', label: isVi ? 'Trạng thái' : 'Status' }
      ];
    }
    return [
      { value: 'name', label: isVi ? 'Tên học viên' : 'Student Name' },
      { value: 'contact', label: isVi ? 'Liên hệ' : 'Contact' },
      { value: 'class', label: isVi ? 'Lớp' : 'Class' },
      { value: 'entryLevel', label: 'Entry Level' },
      { value: 'targetLevel', label: 'Target Level' },
      { value: 'note', label: isVi ? 'Ghi chú' : 'Note' }
    ];
  }

  function matchSingleRule(item, rule, kind) {
    const needle = String(rule.value || '').trim().toLowerCase();
    if (!needle) return true;

    let haystack = '';
    if (kind === 'class') {
      if (rule.field === 'name') haystack = `${item.name || ''} ${item.code || ''}`;
      else if (rule.field === 'location') haystack = `${item.location || ''} ${item.room || ''}`;
      else if (rule.field === 'status') haystack = computeClassStatus(item);
      else haystack = String(item[rule.field] || '');
    } else if (kind === 'score') {
      const stu = students.find((s) => s.id === item.studentId);
      const cls = item.classId ? classes.find((c) => c.id === item.classId) : null;
      if (rule.field === 'student') haystack = stu ? `${stu.name || ''} ${stu.contact || ''}` : '';
      else if (rule.field === 'class') haystack = cls ? `${cls.name || ''} ${cls.code || ''}` : '';
      else if (rule.field === 'date') haystack = `${item.date || ''} ${formatDisplayDate(item.date)}`;
      else haystack = String(item[rule.field] || '');
    } else {
      if (rule.field === 'class') {
        const classById = new Map(classes.map((c) => [c.id, c]));
        haystack = (item.classIds || [])
          .map((cid) => classById.get(cid))
          .filter(Boolean)
          .map((c) => `${c.name} ${c.code}`)
          .join(' ');
      } else {
        haystack = String(item[rule.field] || '');
      }
    }

    const hay = haystack.toLowerCase().trim();
    return rule.op === 'is' ? hay === needle : hay.includes(needle);
  }

  function applyFiltersAndSearch(items, kind) {
    const q = searchQuery.trim().toLowerCase();
    const activeRules = filterRules.filter((r) => String(r.value || '').trim().length > 0);
    const classById = kind === 'student' || kind === 'score' ? new Map(classes.map((c) => [c.id, c])) : null;
    const studentById = kind === 'score' ? new Map(students.map((s) => [s.id, s])) : null;

    return items.filter((item) => {
      if (kind === 'score') {
        if (scoreClassFilter && item.classId !== scoreClassFilter) return false;
        if (scoreSkillFilter && String(item.subject || '').toLowerCase() !== scoreSkillFilter.toLowerCase()) return false;
      }

      if (q) {
        let blob = '';
        if (kind === 'class') {
          blob = [
            item.name,
            item.code,
            item.teacher,
            item.level,
            item.syllabus,
            item.location,
            item.room,
            item.note
          ]
            .join(' ')
            .toLowerCase();
        } else if (kind === 'score') {
          const st = studentById?.get(item.studentId);
          const cl = item.classId ? classById?.get(item.classId) : null;
          blob = [
            st?.name || '',
            cl?.name || '',
            cl?.code || '',
            formatDisplayDate(item.date),
            item.subject,
            item.score,
            item.note
          ]
            .join(' ')
            .toLowerCase();
        } else {
          const clsNames = (item.classIds || [])
            .map((cid) => classById.get(cid))
            .filter(Boolean)
            .map((c) => `${c.name} ${c.code}`)
            .join(' ');
          blob = [item.name, item.contact, item.entryLevel, item.targetLevel, item.note, clsNames]
            .join(' ')
            .toLowerCase();
        }
        if (!blob.includes(q)) return false;
      }

      if (activeRules.length === 0) return true;
      let acc = matchSingleRule(item, activeRules[0], kind);
      for (let i = 1; i < activeRules.length; i += 1) {
        const r = activeRules[i];
        const m = matchSingleRule(item, r, kind);
        acc = r.join === 'or' ? acc || m : acc && m;
      }
      return acc;
    });
  }

  function getStatusLabel(statusKey) {
    if (statusKey === 'upcoming') return t('clsStatusUpcoming');
    if (statusKey === 'completed') return t('clsStatusCompleted');
    if (statusKey === 'archived') return t('clsStatusArchived');
    return t('clsStatusActive');
  }

  function syncApolloContext() {
    const selCls = getSelectedClass();
    apolloCopilot?.setContext({
      kind: 'classes',
      label: selCls ? `${selCls.name} (${selCls.code})` : t('clsTitle'),
      getSnapshot: () => ({
        mode: 'classes',
        activeTab,
        selectedClass: selCls
          ? {
              id: selCls.id,
              name: selCls.name,
              code: selCls.code,
              status: computeClassStatus(selCls),
              level: selCls.level,
              syllabus: selCls.syllabus,
              teacher: selCls.teacher,
              location: selCls.location,
              room: selCls.room,
              startDate: formatDisplayDate(selCls.startDate),
              endDate: formatDisplayDate(selCls.endDate),
              schedule: formatTimeSlots(selCls.timeSlots, 'en'),
              note: selCls.note,
              enrolledStudents: students
                .filter((st) => Array.isArray(st.classIds) && st.classIds.includes(selCls.id))
                .map((st) => ({
                  id: st.id,
                  name: st.name,
                  age: st.age || '',
                  contact: st.contact || '',
                  entryLevel: st.entryLevel || '',
                  targetLevel: st.targetLevel || '',
                  note: st.note || ''
                }))
            }
          : null,
        totalClasses: classes.length,
        totalStudents: students.length,
        totalScores: scores.length,
        scoreClassFilter,
        scoreSkillFilter,
        recentScores: scores.slice(0, 25).map((sc) => {
          const st = students.find((s) => s.id === sc.studentId);
          const cl = sc.classId ? classes.find((c) => c.id === sc.classId) : null;
          return {
            studentName: st?.name || sc.studentId,
            classCode: cl?.code || '',
            date: formatDisplayDate(sc.date),
            subject: sc.subject,
            score: sc.score,
            note: sc.note
          };
        })
      }),
      onApplyAction: null
    });
  }

  function closeDrawer() {
    if (!activeDrawer) return;
    activeDrawer = null;
    drawerError = '';
    drawerBusy = false;
    clearDrawerSubPopups();
    renderDrawerOnly();
  }

  function openClassDrawer(cls = null) {
    filterOpen = false;
    clearDrawerSubPopups();
    activeDrawer = 'class'; // Closes student / enroll drawer automatically
    drawerError = '';
    drawerBusy = false;
    if (cls) {
      classDraft = {
        id: cls.id,
        name: cls.name || '',
        code: cls.code || '',
        teacher: cls.teacher || '',
        level: cls.level || '',
        syllabus: cls.syllabus || '',
        location: cls.location || '',
        room: cls.room || '',
        startDate: formatDisplayDate(cls.startDate || ''),
        endDate: formatDisplayDate(cls.endDate || ''),
        timeSlots:
          Array.isArray(cls.timeSlots) && cls.timeSlots.length > 0
            ? cls.timeSlots.map((s) => ({
                days: Array.isArray(s.days) && s.days.length > 0 ? [s.days[0]] : [],
                startTime: s.startTime || '',
                endTime: s.endTime || ''
              }))
            : [{ days: [], startTime: '', endTime: '' }],
        feeAmount: cls.feeAmount ? String(cls.feeAmount) : '',
        feeBasis: resolveClassFeeBasis(cls),
        feeCycle: resolveClassFeeBasis(cls) === 'month' ? 'monthly' : (cls.feeCycle || 'course'),
        totalSessions: cls.totalSessions ? String(cls.totalSessions) : '',
        billingMonths: cls.billingMonths ? String(cls.billingMonths) : '',
        note: cls.note || '',
        archived: Boolean(cls.archived)
      };
    } else {
      classDraft = createDefaultClassDraft();
      classDraft.code = generateRandomShortCode();
    }
    render();
    rootEl.querySelector('#cls-form-name')?.focus();
  }

  function openStudentDrawer(student = null, preselectedClassIds = []) {
    filterOpen = false;
    clearDrawerSubPopups();
    activeDrawer = 'student'; // Closes class / enroll drawer automatically
    drawerError = '';
    drawerBusy = false;
    if (student) {
      studentDraft = {
        id: student.id,
        name: student.name || '',
        age: student.age === '' || student.age == null ? '' : String(student.age),
        contact: student.contact || '',
        classIds: Array.isArray(student.classIds) ? [...student.classIds] : [],
        entryLevel: student.entryLevel || '',
        targetLevel: student.targetLevel || '',
        note: student.note || ''
      };
    } else {
      studentDraft = createDefaultStudentDraft(preselectedClassIds);
    }
    render();
    rootEl.querySelector('#stu-form-name')?.focus();
  }

  function openEnrollDrawer() {
    filterOpen = false;
    activeDrawer = 'enroll';
    enrollQuery = '';
    drawerError = '';
    drawerBusy = false;
    render();
    rootEl.querySelector('#cls-enroll-search')?.focus();
  }

  function seedBatchAttendanceRows(classId, displayDate) {
    const dateIso = parseDisplayDateToIso(displayDate) || '';
    const existingByStu = new Map();
    for (const rec of attendance) {
      if (rec.classId === classId && rec.date === dateIso) {
        existingByStu.set(rec.studentId, rec);
      }
    }
    const rows = {};
    for (const st of students) {
      if (!Array.isArray(st.classIds) || !st.classIds.includes(classId)) continue;
      const ex = existingByStu.get(st.id);
      rows[st.id] = {
        attendance: ex?.attendance || 'on_time',
        homework: ex?.homework || 'on_time',
        note: ex?.note || ''
      };
    }
    return rows;
  }

  function openAttendanceDrawer(cls) {
    if (!cls) return;
    filterOpen = false;
    clearDrawerSubPopups();
    activeDrawer = 'attendance';
    drawerError = '';
    drawerBusy = false;
    const date = todayDisplayDate();
    attBatchDraft = {
      classId: cls.id,
      date,
      rows: seedBatchAttendanceRows(cls.id, date)
    };
    render();
  }

  function attStatusLabel(status) {
    if (status === 'late') return t('clsAttLate');
    if (status === 'absent') return t('clsAttAbsent');
    return t('clsAttOnTime');
  }

  function hwStatusLabel(status) {
    if (status === 'late') return t('clsHwLate');
    if (status === 'unsubmitted') return t('clsHwUnsubmitted');
    return t('clsHwOnTime');
  }

  function statusToneClass(status) {
    if (status === 'on_time') return 'is-ok';
    if (status === 'late') return 'is-warn';
    return 'is-bad';
  }

  function openScoreDrawer(scoreRec = null, { preClassId = '' } = {}) {
    filterOpen = false;
    clearDrawerSubPopups();
    activeDrawer = 'score';
    drawerError = '';
    drawerBusy = false;
    if (scoreRec) {
      scoreDrawerMode = 'single';
      scoreDraft = {
        id: scoreRec.id,
        studentId: scoreRec.studentId || '',
        classId: scoreRec.classId || '',
        date: formatDisplayDate(scoreRec.date) || todayDisplayDate(),
        subject: scoreRec.subject || SCORE_SKILL_PRESETS[0],
        score: scoreRec.score || '',
        note: scoreRec.note || ''
      };
    } else {
      const defCls = preClassId || scoreClassFilter || classes[0]?.id || '';
      const defStuList = defCls ? students.filter((s) => (s.classIds || []).includes(defCls)) : students;
      scoreDrawerMode = 'single';
      scoreDraft = createDefaultScoreDraft(defCls, defStuList[0]?.id || students[0]?.id || '');
      batchDraft = createDefaultBatchDraft(defCls || classes[0]?.id || '');
    }
    render();
    rootEl.querySelector('#scr-form-score')?.focus();
  }

  function renderFilterPopoverHtml() {
    if (!filterOpen) return '';
    const fields = getFilterFieldOptions();
    const rows = filterRules.length > 0 ? filterRules : [];
    return `
      <div class="cls-filter-pop" id="cls-filter-pop" role="dialog" aria-label="${escapeHtml(t('clsFilter'))}">
        <div class="cls-filter-rows">
          ${rows
            .map((rule, idx) => {
              return `
                <div class="cls-filter-row" data-filter-row="${escapeHtml(rule.id)}">
                  ${
                    idx > 0
                      ? renderDkDropdownHtml({
                          id: `flt-join-${rule.id}`,
                          value: rule.join === 'or' ? 'or' : 'and',
                          compact: true,
                          options: [
                            { value: 'and', label: 'and' },
                            { value: 'or', label: 'or' }
                          ]
                        })
                      : ''
                  }
                  ${renderDkDropdownHtml({
                    id: `flt-field-${rule.id}`,
                    value: rule.field,
                    options: fields
                  })}
                  ${renderDkDropdownHtml({
                    id: `flt-op-${rule.id}`,
                    value: rule.op === 'is' ? 'is' : 'contains',
                    compact: true,
                    options: [
                      { value: 'contains', label: t('clsOpContains') },
                      { value: 'is', label: t('clsOpIs') }
                    ]
                  })}
                  <input
                    type="text"
                    class="cls-filter-val"
                    data-flt-val="${escapeHtml(rule.id)}"
                    value="${escapeHtml(rule.value || '')}"
                    placeholder="..."
                  >
                  <button type="button" class="cls-icon-ghost" data-flt-del="${escapeHtml(rule.id)}" aria-label="${escapeHtml(t('delete'))}">
                    ${CLS_SVG.close}
                  </button>
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="cls-filter-foot">
          <button type="button" class="cls-btn-outline cls-btn-sm" id="cls-add-filter-btn">
            ${CLS_SVG.plus}
            <span>${escapeHtml(t('clsAddFilter'))}</span>
          </button>
          ${
            filterRules.length > 0
              ? `<button type="button" class="cls-link-quiet" id="cls-clear-filters-btn">${escapeHtml(t('clsClearFilters'))}</button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderSuggestMenuHtml(fieldName, currentVal) {
    if (openSuggestField !== fieldName) return '';
    const saved = getSavedUniqueFieldValues(fieldName);
    if (saved.length === 0) return '';
    const q = String(currentVal || '').trim().toLowerCase();
    const matches = saved.filter((val) => !q || val.toLowerCase().includes(q)).slice(0, 8);
    if (matches.length === 0) return '';
    return `
      <div class="cls-suggest-menu" role="listbox">
        ${matches
          .map(
            (val) => `
              <button
                type="button"
                class="cls-suggest-opt"
                role="option"
                data-suggest-pick="${escapeHtml(fieldName)}"
                data-suggest-val="${escapeHtml(val)}"
              >${escapeHtml(val)}</button>
            `
          )
          .join('')}
      </div>
    `;
  }

  function renderMiniCalendarHtml(targetKey, currentDisplayVal) {
    if (openCalTarget !== targetKey) return '';
    const isVi = getLang() === 'vi';
    const months = isVi
      ? ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const weekHdrs = isVi ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

    const selectedIso = parseDisplayDateToIso(currentDisplayVal);
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const firstDay = new Date(calViewYear, calViewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push('<span class="cls-cal-gap"></span>');
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const displayStr = `${String(d).padStart(2, '0')}/${String(calViewMonth + 1).padStart(2, '0')}/${calViewYear}`;
      const clsNames = ['cls-cal-day'];
      if (iso === todayIso) clsNames.push('is-today');
      if (iso === selectedIso) clsNames.push('is-selected');
      cells.push(
        `<button type="button" class="${clsNames.join(' ')}" data-cal-pick="${escapeHtml(targetKey)}" data-cal-val="${displayStr}">${d}</button>`
      );
    }

    return `
      <div class="cls-cal-pop" data-cal-pop="${escapeHtml(targetKey)}">
        <div class="cls-cal-head">
          <button type="button" class="cls-icon-ghost" data-cal-nav="-1" aria-label="Prev month">${CLS_SVG.chevronLeft}</button>
          <span class="cls-cal-title">${escapeHtml(`${months[calViewMonth]} ${calViewYear}`)}</span>
          <button type="button" class="cls-icon-ghost" data-cal-nav="1" aria-label="Next month">${CLS_SVG.chevronRight}</button>
        </div>
        <div class="cls-cal-weekdays">
          ${weekHdrs.map((w) => `<span>${w}</span>`).join('')}
        </div>
        <div class="cls-cal-grid">
          ${cells.join('')}
        </div>
      </div>
    `;
  }

  function renderTimeMenuHtml(slotIdx, side, selectedVal) {
    const key = `${slotIdx}:${side}`;
    if (openTimeMenuKey !== key) return '';
    return `
      <div class="cls-time-menu" role="listbox" data-time-menu="${escapeHtml(key)}">
        ${TIME_OPTIONS_AMPM.map((optVal) => {
          const active = selectedVal === optVal;
          return `
            <button
              type="button"
              class="cls-time-opt ${active ? 'is-selected' : ''}"
              role="option"
              aria-selected="${active}"
              data-time-pick="${escapeHtml(key)}"
              data-time-val="${escapeHtml(optVal)}"
            >${escapeHtml(optVal)}</button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderClassDrawerBody() {
    const lang = getLang();
    const isEdit = Boolean(classDraft.id);
    const title = isEdit ? t('clsEditClassTitle') : t('clsCreateClassTitle');
    const slots = classDraft.timeSlots.length > 0 ? classDraft.timeSlots : [{ days: [], startTime: '', endTime: '' }];

    return `
      <div class="cls-drawer-head">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="cls-icon-ghost" data-drawer-close aria-label="${escapeHtml(t('close'))}">
          ${CLS_SVG.close}
        </button>
      </div>
      <form class="cls-drawer-form" id="cls-drawer-form" autocomplete="off">
        <div class="cls-form-group">
          <div class="cls-form-sec-title">${escapeHtml(t('clsSecIdentity'))}</div>
          <div class="cls-form-row-2">
            <label class="cls-field cls-field-grow">
              <span>${escapeHtml(t('clsFieldName'))} *</span>
              <input type="text" id="cls-form-name" name="name" required autocomplete="off" maxlength="120" value="${escapeHtml(classDraft.name)}" placeholder="VD: IELTS Foundation K12">
            </label>
            <div class="cls-field cls-field-code">
              <span>${escapeHtml(t('clsFieldCode'))}</span>
              <div class="cls-code-input-wrap">
                <input type="text" id="cls-form-code" name="code" autocomplete="off" maxlength="24" value="${escapeHtml(classDraft.code)}" placeholder="abcd">
                <button type="button" class="cls-icon-ghost cls-code-regen" id="cls-regen-code-btn" title="Auto generate 4-letter code" aria-label="Generate short code">${CLS_SVG.refresh}</button>
              </div>
            </div>
          </div>
          <div class="cls-form-row-2">
            <div class="cls-field cls-suggest-wrap">
              <label for="cls-form-level">${escapeHtml(t('clsFieldLevel'))}</label>
              <input type="text" id="cls-form-level" name="level" autocomplete="off" maxlength="80" value="${escapeHtml(classDraft.level)}" placeholder="Basic / Foundation...">
              <div id="cls-suggest-slot-level">${renderSuggestMenuHtml('level', classDraft.level)}</div>
            </div>
            <label class="cls-field">
              <span>${escapeHtml(t('clsFieldTeacher'))}</span>
              <input type="text" id="cls-form-teacher" name="teacher" autocomplete="off" maxlength="100" value="${escapeHtml(classDraft.teacher)}" placeholder="Thầy Trung / Ms. Lan">
            </label>
          </div>
          <div class="cls-field cls-suggest-wrap">
            <label for="cls-form-syllabus">${escapeHtml(t('clsFieldSyllabus'))}</label>
            <input type="text" id="cls-form-syllabus" name="syllabus" autocomplete="off" maxlength="160" value="${escapeHtml(classDraft.syllabus)}" placeholder="IELTS Foundation 32 buổi">
            <div id="cls-suggest-slot-syllabus">${renderSuggestMenuHtml('syllabus', classDraft.syllabus)}</div>
          </div>
        </div>

        <div class="cls-form-group">
          <div class="cls-form-sec-title">${escapeHtml(t('clsSecSchedule'))}</div>
          <div class="cls-form-row-2">
            <div class="cls-field cls-date-wrap">
              <label for="cls-form-start">${escapeHtml(t('clsFieldStartDate'))}</label>
              <div class="cls-date-input-box">
                <input type="text" id="cls-form-start" name="startDate" autocomplete="off" maxlength="10" value="${escapeHtml(classDraft.startDate)}" placeholder="dd/mm/yyyy">
                <button type="button" class="cls-date-cal-btn" data-open-cal="start" aria-label="Calendar">${CLS_SVG.calendar}</button>
              </div>
              ${renderMiniCalendarHtml('start', classDraft.startDate)}
            </div>
            <div class="cls-field cls-date-wrap">
              <label for="cls-form-end">${escapeHtml(t('clsFieldEndDate'))}</label>
              <div class="cls-date-input-box">
                <input type="text" id="cls-form-end" name="endDate" autocomplete="off" maxlength="10" value="${escapeHtml(classDraft.endDate)}" placeholder="dd/mm/yyyy">
                <button type="button" class="cls-date-cal-btn" data-open-cal="end" aria-label="Calendar">${CLS_SVG.calendar}</button>
              </div>
              ${renderMiniCalendarHtml('end', classDraft.endDate)}
            </div>
          </div>

          <div class="cls-field">
            <span>${escapeHtml(t('clsFieldTimeSlots'))}</span>
            <div class="cls-slots-list" id="cls-slots-list">
              ${slots
                .map((slot, idx) => {
                  const selectedDay = Array.isArray(slot.days) && slot.days.length > 0 ? slot.days[0] : '';
                  return `
                    <div class="cls-slot-card" data-slot-idx="${idx}">
                      <div class="cls-day-chips">
                        ${DAY_OPTIONS.map((d) => {
                          const on = selectedDay === d.id;
                          return `<button type="button" class="cls-day-chip ${on ? 'is-on' : ''}" data-slot-day="${idx}:${d.id}" aria-pressed="${on}">${escapeHtml(lang === 'vi' ? d.vi : d.en)}</button>`;
                        }).join('')}
                      </div>
                      <div class="cls-slot-times">
                        <div class="cls-time-dd-wrap">
                          <button type="button" class="cls-time-dd-btn ${!slot.startTime ? 'is-empty' : ''}" data-time-trigger="${idx}:start" aria-expanded="${openTimeMenuKey === `${idx}:start`}">
                            <span>${escapeHtml(slot.startTime || 'Start')}</span>
                            <span class="cls-time-chev">${CLS_SVG.chevronDown}</span>
                          </button>
                          ${renderTimeMenuHtml(idx, 'start', slot.startTime)}
                        </div>
                        <span class="cls-time-sep">-</span>
                        <div class="cls-time-dd-wrap">
                          <button type="button" class="cls-time-dd-btn ${!slot.endTime ? 'is-empty' : ''}" data-time-trigger="${idx}:end" aria-expanded="${openTimeMenuKey === `${idx}:end`}">
                            <span>${escapeHtml(slot.endTime || 'End')}</span>
                            <span class="cls-time-chev">${CLS_SVG.chevronDown}</span>
                          </button>
                          ${renderTimeMenuHtml(idx, 'end', slot.endTime)}
                        </div>
                        ${
                          slots.length > 1
                            ? `<button type="button" class="cls-icon-ghost" data-slot-del="${idx}" aria-label="${escapeHtml(t('delete'))}">${CLS_SVG.trash}</button>`
                            : ''
                        }
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
            <button type="button" class="cls-btn-outline cls-btn-sm cls-add-slot-btn" id="cls-add-slot-btn">
              ${CLS_SVG.plus}
              <span>${escapeHtml(t('clsAddSlot'))}</span>
            </button>
          </div>

          <div class="cls-form-row-2">
            <label class="cls-field">
              <span>${escapeHtml(t('clsFieldLocation'))}</span>
              <input type="text" id="cls-form-location" name="location" autocomplete="off" maxlength="120" value="${escapeHtml(classDraft.location)}" placeholder="Cơ sở Q1 / Online">
            </label>
            <label class="cls-field">
              <span>${escapeHtml(t('clsFieldRoom'))}</span>
              <input type="text" id="cls-form-room" name="room" autocomplete="off" maxlength="80" value="${escapeHtml(classDraft.room)}" placeholder="P.204 / Zoom">
            </label>
          </div>

          ${(() => {
            const draftBasis = classDraft.feeBasis === 'course' ? 'course' : 'month';
            const draftCycle = draftBasis === 'month' ? 'monthly' : (classDraft.feeCycle || 'course');
            const showMonths = draftBasis === 'course' && draftCycle === 'monthly';
            const suggestedMonths = suggestBillingMonths(
              parseDisplayDateToIso(classDraft.startDate),
              parseDisplayDateToIso(classDraft.endDate)
            );
            const draftUnit = computeBillingUnitAmount({
              feeAmount: classDraft.feeAmount,
              feeBasis: draftBasis,
              feeCycle: draftCycle,
              totalSessions: classDraft.totalSessions,
              billingMonths: classDraft.billingMonths || suggestedMonths
            });
            return `
              <div class="cls-form-row-2">
                <label class="cls-field">
                  <span>${escapeHtml(t('clsFeeAmount'))}</span>
                  <input type="number" id="cls-form-fee" name="feeAmount" min="0" step="1000" value="${escapeHtml(classDraft.feeAmount)}" placeholder="6000000">
                </label>
                <div class="cls-field">
                  <span>${escapeHtml(t('clsFeeBasis'))}</span>
                  ${renderDkDropdownHtml({
                    id: 'cls-fee-basis-dd',
                    value: draftBasis,
                    options: [
                      { value: 'month', label: t('clsFeeBasisMonth') },
                      { value: 'course', label: t('clsFeeBasisCourse') }
                    ],
                    placeholder: t('clsFeeBasisMonth'),
                    fullWidth: true
                  })}
                </div>
              </div>
              <div class="${showMonths ? 'cls-form-row-3' : 'cls-form-row-2'}">
                <div class="cls-field">
                  <span>${escapeHtml(t('clsFeeCycle'))}</span>
                  ${
                    draftBasis === 'month'
                      ? `<div class="cls-locked-field" title="${escapeHtml(t('clsCycleLockedMonth'))}">${escapeHtml(t('clsCycleLockedMonth'))}</div>`
                      : renderDkDropdownHtml({
                          id: 'cls-fee-cycle-dd',
                          value: draftCycle,
                          options: [
                            { value: 'course', label: t('clsCycleCourse') },
                            { value: 'monthly', label: t('clsCycleMonthly') },
                            { value: 'session', label: t('clsCycleSession') }
                          ],
                          placeholder: t('clsCycleCourse'),
                          fullWidth: true
                        })
                  }
                </div>
                <label class="cls-field">
                  <span>${escapeHtml(t('clsTotalSessions'))}</span>
                  <input type="number" id="cls-form-sessions" name="totalSessions" min="0" max="500" step="1" value="${escapeHtml(classDraft.totalSessions)}" placeholder="${escapeHtml(t('clsTotalSessionsPh'))}">
                </label>
                ${
                  showMonths
                    ? `<label class="cls-field">
                        <span>${escapeHtml(t('clsBillingMonths'))}</span>
                        <input type="number" id="cls-form-months" name="billingMonths" min="1" max="60" step="1" value="${escapeHtml(classDraft.billingMonths || (suggestedMonths ? String(suggestedMonths) : ''))}" placeholder="${escapeHtml(t('clsBillingMonthsPh'))}">
                      </label>`
                    : ''
                }
              </div>
              ${
                Number(classDraft.feeAmount || 0) > 0
                  ? `<div class="cls-fee-preview-line">
                      ${
                        draftUnit.missingField
                          ? `<span><span class="cls-warn-bang" title="${escapeHtml(t(draftUnit.warningKey))}">!</span> ${escapeHtml(t(draftUnit.warningKey))}</span>`
                          : `<span>Per bill (${escapeHtml(draftCycle)})</span><strong class="cls-mono-cell">${escapeHtml(formatCurrencyCompact(draftUnit.billAmount))}</strong>`
                      }
                    </div>`
                  : ''
              }
            `;
          })()}
        </div>

        <div class="cls-form-group">
          <div class="cls-form-sec-title">${escapeHtml(t('clsSecNotes'))}</div>
          <label class="cls-field">
            <textarea id="cls-form-note" name="note" rows="3" maxlength="1500" placeholder="Mục tiêu lớp, nhắc việc giáo viên...">${escapeHtml(classDraft.note)}</textarea>
          </label>
          ${
            isEdit
              ? `<label class="cls-check-line">
                  <input type="checkbox" id="cls-form-archived" ${classDraft.archived ? 'checked' : ''}>
                  <span>${escapeHtml(t('clsFieldArchived'))}</span>
                </label>`
              : ''
          }
        </div>

        ${drawerError ? `<div class="cls-form-error">${escapeHtml(drawerError)}</div>` : ''}

        <div class="cls-drawer-foot">
          <button type="button" class="cls-btn-outline" data-drawer-close>${escapeHtml(t('cancel'))}</button>
          <button type="submit" class="cls-btn-primary" ${drawerBusy ? 'disabled' : ''}>${escapeHtml(t('save'))}</button>
        </div>
      </form>
    `;
  }

  function renderStudentDrawerBody() {
    const isEdit = Boolean(studentDraft.id);
    const title = isEdit ? t('clsEditStudentTitle') : t('clsCreateStudentTitle');
    const selectedSet = new Set(studentDraft.classIds || []);

    return `
      <div class="cls-drawer-head">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="cls-icon-ghost" data-drawer-close aria-label="${escapeHtml(t('close'))}">
          ${CLS_SVG.close}
        </button>
      </div>
      <form class="cls-drawer-form" id="stu-drawer-form" autocomplete="off">
        <div class="cls-form-group">
          <div class="cls-form-sec-title">${escapeHtml(t('clsSecStudentProfile'))}</div>
          <div class="cls-form-row-2">
            <label class="cls-field cls-field-grow">
              <span>${escapeHtml(t('clsStudentName'))} *</span>
              <input type="text" id="stu-form-name" name="name" required autocomplete="off" maxlength="120" value="${escapeHtml(studentDraft.name)}" placeholder="VD: Nguyễn Minh Anh">
            </label>
            <label class="cls-field cls-field-age">
              <span>${escapeHtml(t('clsStudentAge'))}</span>
              <input type="number" id="stu-form-age" name="age" autocomplete="off" min="3" max="99" value="${escapeHtml(studentDraft.age)}" placeholder="19">
            </label>
          </div>
          <label class="cls-field">
            <span>${escapeHtml(t('clsStudentContact'))}</span>
            <input type="text" id="stu-form-contact" name="contact" autocomplete="off" maxlength="160" value="${escapeHtml(studentDraft.contact)}" placeholder="0909... hoặc email@...">
          </label>
          <div class="cls-field">
            <span>${escapeHtml(t('clsStudentClasses'))}</span>
            <div class="cls-class-pick-grid">
              ${
                classes.length > 0
                  ? classes
                      .map((c) => {
                        const active = selectedSet.has(c.id);
                        return `
                          <button type="button" class="cls-class-chip ${active ? 'is-on' : ''}" data-stu-class-toggle="${escapeHtml(c.id)}" aria-pressed="${active}">
                            <span class="cls-code-tag">@${escapeHtml(c.code || 'CLS')}</span>
                            <span class="cls-chip-name">${escapeHtml(c.name)}</span>
                          </button>
                        `;
                      })
                      .join('')
                  : `<span class="cls-muted-note">${escapeHtml(t('clsEmptyClasses'))}</span>`
              }
            </div>
          </div>
        </div>

        <div class="cls-form-group">
          <div class="cls-form-sec-title">${escapeHtml(t('clsSecStudentProgress'))}</div>
          <div class="cls-form-row-2">
            <label class="cls-field">
              <span>${escapeHtml(t('clsStudentEntry'))}</span>
              <input type="text" id="stu-form-entry" name="entryLevel" maxlength="60" value="${escapeHtml(studentDraft.entryLevel)}" placeholder="4.5 / A2">
            </label>
            <label class="cls-field">
              <span>${escapeHtml(t('clsStudentTarget'))}</span>
              <input type="text" id="stu-form-target" name="targetLevel" maxlength="60" value="${escapeHtml(studentDraft.targetLevel)}" placeholder="6.5 / B2">
            </label>
          </div>
          <label class="cls-field">
            <span>${escapeHtml(t('clsFieldNote'))}</span>
            <textarea id="stu-form-note" name="note" rows="3" maxlength="1500" placeholder="Điểm mạnh/yếu, mục tiêu thi, lưu ý riêng...">${escapeHtml(studentDraft.note)}</textarea>
          </label>
        </div>

        ${drawerError ? `<div class="cls-form-error">${escapeHtml(drawerError)}</div>` : ''}

        <div class="cls-drawer-foot">
          <button type="button" class="cls-btn-outline" data-drawer-close>${escapeHtml(t('cancel'))}</button>
          ${
            !isEdit
              ? `<button type="button" class="cls-btn-outline" id="stu-save-next-btn" ${drawerBusy ? 'disabled' : ''}>${escapeHtml(t('clsSaveAndNext'))}</button>`
              : ''
          }
          <button type="submit" class="cls-btn-primary" ${drawerBusy ? 'disabled' : ''}>${escapeHtml(t('save'))}</button>
        </div>
      </form>
    `;
  }

  function renderEnrollDrawerBody() {
    const selCls = getSelectedClass();
    if (!selCls) return '';
    const q = enrollQuery.trim().toLowerCase();
    const candidates = students.filter((st) => {
      const inCls = Array.isArray(st.classIds) && st.classIds.includes(selCls.id);
      if (inCls) return false;
      if (!q) return true;
      return `${st.name} ${st.contact} ${st.entryLevel} ${st.targetLevel}`.toLowerCase().includes(q);
    });

    return `
      <div class="cls-drawer-head">
        <h3>${escapeHtml(t('clsEnrollTitle'))}</h3>
        <button type="button" class="cls-icon-ghost" data-drawer-close aria-label="${escapeHtml(t('close'))}">
          ${CLS_SVG.close}
        </button>
      </div>
      <div class="cls-drawer-form">
        <div class="cls-search-box cls-search-full">
          <span class="cls-search-ico">${CLS_SVG.search}</span>
          <input type="search" id="cls-enroll-search" value="${escapeHtml(enrollQuery)}" placeholder="${escapeHtml(t('clsEnrollSearchPh'))}" autocomplete="off">
        </div>
        <div class="cls-enroll-list">
          ${
            candidates.length > 0
              ? candidates
                  .map(
                    (st) => `
                    <div class="cls-enroll-row">
                      <div class="cls-enroll-info">
                        <strong>${escapeHtml(st.name)}</strong>
                        <span>${escapeHtml([st.contact, st.entryLevel && st.targetLevel ? `${st.entryLevel} -> ${st.targetLevel}` : st.entryLevel || st.targetLevel].filter(Boolean).join(' · ') || '-')}</span>
                      </div>
                      <button type="button" class="cls-btn-outline cls-btn-sm" data-enroll-stu="${escapeHtml(st.id)}" ${drawerBusy ? 'disabled' : ''}>
                        ${CLS_SVG.plus}
                        <span>${escapeHtml(t('clsEnrollBtn'))}</span>
                      </button>
                    </div>
                  `
                  )
                  .join('')
              : `<div class="cls-empty-inline">${escapeHtml(t('clsNoEnrollCandidates'))}</div>`
          }
        </div>
        ${drawerError ? `<div class="cls-form-error">${escapeHtml(drawerError)}</div>` : ''}
      </div>
    `;
  }

  function getSkillFilterOptions() {
    const lang = getLang();
    const seen = new Set();
    const list = [];
    for (const preset of SCORE_SKILL_PRESETS) {
      seen.add(preset.toLowerCase());
      list.push(preset);
    }
    for (const sc of scores) {
      const s = String(sc.subject || '').trim();
      if (!s || seen.has(s.toLowerCase())) continue;
      seen.add(s.toLowerCase());
      list.push(s);
    }
    return [
      { value: '', label: lang === 'vi' ? 'Tất cả kỹ năng' : 'All Skills' },
      ...list.map((s) => ({ value: s, label: s }))
    ];
  }

  function renderScoreDrawerBody() {
    const isEdit = Boolean(scoreDraft.id);
    const title = isEdit ? t('clsEditScoreTitle') : t('clsCreateScoreTitle');
    const skillChips = Array.from(
      new Set([
        ...SCORE_SKILL_PRESETS,
        ...scores.map((s) => String(s.subject || '').trim()).filter(Boolean)
      ])
    ).slice(0, 14);

    if (scoreDrawerMode === 'batch' && !isEdit) {
      const clsOptions = [
        { value: '', label: t('clsPickClass') },
        ...classes.map((c) => ({ value: c.id, label: `${c.name} (@${c.code || 'CLS'})` }))
      ];
      const classStudents = batchDraft.classId
        ? students.filter((st) => Array.isArray(st.classIds) && st.classIds.includes(batchDraft.classId))
        : [];

      return `
        <div class="cls-drawer-head">
          <h3>${escapeHtml(title)}</h3>
          <button type="button" class="cls-icon-ghost" data-drawer-close aria-label="${escapeHtml(t('close'))}">
            ${CLS_SVG.close}
          </button>
        </div>
        <form class="cls-drawer-form" id="scr-batch-form" autocomplete="off">
          <div class="cls-score-mode-tabs">
            <button type="button" class="cls-score-mode-btn" data-score-mode="single">${escapeHtml(t('clsScoreModeSingle'))}</button>
            <button type="button" class="cls-score-mode-btn is-active" data-score-mode="batch">${escapeHtml(t('clsScoreModeBatch'))}</button>
          </div>

          <div class="cls-form-group">
            <div class="cls-field">
              <span>${escapeHtml(t('clsColClass'))} *</span>
              ${renderDkDropdownHtml({
                id: 'scr-batch-class',
                value: batchDraft.classId,
                options: clsOptions,
                placeholder: t('clsPickClass'),
                fullWidth: true
              })}
            </div>

            <div class="cls-form-row-2">
              <div class="cls-field cls-field-grow">
                <span>${escapeHtml(t('clsFieldSkill'))} *</span>
                <input type="text" id="scr-batch-subject" required maxlength="80" value="${escapeHtml(batchDraft.subject)}" placeholder="${escapeHtml(t('clsFieldSkillPh'))}">
              </div>
              <div class="cls-field cls-field-date">
                <span>${escapeHtml(t('clsFieldDate'))}</span>
                <div class="cls-date-wrap">
                  <input type="text" id="scr-batch-date" maxlength="10" value="${escapeHtml(batchDraft.date)}" placeholder="dd/mm/yyyy">
                  <button type="button" class="cls-date-cal-btn" data-open-cal="batch" aria-label="Pick date">${CLS_SVG.calendar}</button>
                  ${renderMiniCalendarHtml('batch', batchDraft.date)}
                </div>
              </div>
            </div>

            <div class="cls-skill-chips">
              ${skillChips
                .map(
                  (sk) =>
                    `<button type="button" class="cls-skill-chip ${batchDraft.subject.toLowerCase() === sk.toLowerCase() ? 'is-active' : ''}" data-pick-skill="${escapeHtml(sk)}">${escapeHtml(sk)}</button>`
                )
                .join('')}
            </div>

            <span class="cls-hint-text" style="font-size:12px;color:var(--ink-secondary);">${escapeHtml(t('clsBatchHint'))}</span>

            <div class="cls-batch-list">
              ${
                !batchDraft.classId
                  ? `<div class="cls-empty-inline">${escapeHtml(t('clsNoClassSelected'))}</div>`
                  : classStudents.length === 0
                    ? `<div class="cls-empty-inline">${escapeHtml(t('clsEmptyClassStudents'))}</div>`
                    : classStudents
                        .map((st) => {
                          const row = batchDraft.rows[st.id] || { score: '', note: '' };
                          return `
                            <div class="cls-batch-row" data-batch-stu="${escapeHtml(st.id)}">
                              <span class="cls-batch-name" title="${escapeHtml(st.name)}">${escapeHtml(st.name)}</span>
                              <input type="text" maxlength="40" data-batch-score="${escapeHtml(st.id)}" value="${escapeHtml(row.score || '')}" placeholder="6.5 / 85%">
                              <input type="text" maxlength="1000" data-batch-note="${escapeHtml(st.id)}" value="${escapeHtml(row.note || '')}" placeholder="${escapeHtml(t('clsColNote'))}...">
                            </div>
                          `;
                        })
                        .join('')
              }
            </div>
          </div>

          ${drawerError ? `<div class="cls-form-error">${escapeHtml(drawerError)}</div>` : ''}

          <div class="cls-drawer-foot">
            <button type="button" class="cls-btn-outline" data-drawer-close>${escapeHtml(t('cancel'))}</button>
            <button type="submit" class="cls-btn-primary" ${drawerBusy ? 'disabled' : ''}>${escapeHtml(t('clsBatchSaveAll'))}</button>
          </div>
        </form>
      `;
    }

    const clsOptions = [
      { value: '', label: getLang() === 'vi' ? 'Không gắn lớp / chung' : 'No specific class' },
      ...classes.map((c) => ({ value: c.id, label: `${c.name} (@${c.code || 'CLS'})` }))
    ];
    const studentPool = scoreDraft.classId
      ? students.filter((st) => Array.isArray(st.classIds) && st.classIds.includes(scoreDraft.classId))
      : students;
    const effectivePool = studentPool.length > 0 ? studentPool : students;
    const stuOptions = [
      { value: '', label: t('clsPickStudent') },
      ...effectivePool.map((st) => ({ value: st.id, label: st.name }))
    ];

    return `
      <div class="cls-drawer-head">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="cls-icon-ghost" data-drawer-close aria-label="${escapeHtml(t('close'))}">
          ${CLS_SVG.close}
        </button>
      </div>
      <form class="cls-drawer-form" id="scr-drawer-form" autocomplete="off">
        ${
          !isEdit
            ? `<div class="cls-score-mode-tabs">
                <button type="button" class="cls-score-mode-btn is-active" data-score-mode="single">${escapeHtml(t('clsScoreModeSingle'))}</button>
                <button type="button" class="cls-score-mode-btn" data-score-mode="batch">${escapeHtml(t('clsScoreModeBatch'))}</button>
              </div>`
            : ''
        }

        <div class="cls-form-group">
          <div class="cls-field">
            <span>${escapeHtml(t('clsFieldClassOpt'))}</span>
            ${renderDkDropdownHtml({
              id: 'scr-single-class',
              value: scoreDraft.classId,
              options: clsOptions,
              placeholder: clsOptions[0].label,
              fullWidth: true
            })}
          </div>

          <div class="cls-field">
            <span>${escapeHtml(t('clsStudentName'))} *</span>
            ${renderDkDropdownHtml({
              id: 'scr-single-student',
              value: scoreDraft.studentId,
              options: stuOptions,
              placeholder: t('clsPickStudent'),
              fullWidth: true
            })}
          </div>

          <div class="cls-form-row-2">
            <label class="cls-field cls-field-grow">
              <span>${escapeHtml(t('clsFieldSkill'))} *</span>
              <input type="text" id="scr-form-subject" required maxlength="80" value="${escapeHtml(scoreDraft.subject)}" placeholder="${escapeHtml(t('clsFieldSkillPh'))}">
            </label>
            <label class="cls-field" style="width:140px;flex-shrink:0;">
              <span>${escapeHtml(t('clsFieldScore'))} *</span>
              <input type="text" id="scr-form-score" required maxlength="40" value="${escapeHtml(scoreDraft.score)}" placeholder="${escapeHtml(t('clsScorePh'))}">
            </label>
          </div>

          <div class="cls-skill-chips">
            ${skillChips
              .map(
                (sk) =>
                  `<button type="button" class="cls-skill-chip ${scoreDraft.subject.toLowerCase() === sk.toLowerCase() ? 'is-active' : ''}" data-pick-skill="${escapeHtml(sk)}">${escapeHtml(sk)}</button>`
              )
              .join('')}
          </div>

          <div class="cls-field cls-field-date">
            <span>${escapeHtml(t('clsFieldDate'))}</span>
            <div class="cls-date-wrap">
              <input type="text" id="scr-form-date" maxlength="10" value="${escapeHtml(scoreDraft.date)}" placeholder="dd/mm/yyyy">
              <button type="button" class="cls-date-cal-btn" data-open-cal="score" aria-label="Pick date">${CLS_SVG.calendar}</button>
              ${renderMiniCalendarHtml('score', scoreDraft.date)}
            </div>
          </div>

          <label class="cls-field">
            <span>${escapeHtml(t('clsColNote'))}</span>
            <textarea id="scr-form-note" rows="3" maxlength="1000" placeholder="Nhận xét chi tiết, lỗi hay gặp, hướng ôn tiếp...">${escapeHtml(scoreDraft.note)}</textarea>
          </label>
        </div>

        ${drawerError ? `<div class="cls-form-error">${escapeHtml(drawerError)}</div>` : ''}

        <div class="cls-drawer-foot">
          <button type="button" class="cls-btn-outline" data-drawer-close>${escapeHtml(t('cancel'))}</button>
          ${
            !isEdit
              ? `<button type="button" class="cls-btn-outline" id="scr-save-next-btn" ${drawerBusy ? 'disabled' : ''}>${escapeHtml(t('clsSaveAndNext'))}</button>`
              : ''
          }
          <button type="submit" class="cls-btn-primary" ${drawerBusy ? 'disabled' : ''}>${escapeHtml(t('save'))}</button>
        </div>
      </form>
    `;
  }

  function renderDrawerOnly() {
    const backdrop = rootEl.querySelector('#cls-drawer-backdrop');
    const panel = rootEl.querySelector('#cls-drawer-panel');
    if (!backdrop || !panel) return;
    if (!activeDrawer) {
      backdrop.hidden = true;
      panel.innerHTML = '';
      return;
    }
    backdrop.hidden = false;
    if (activeDrawer === 'class') panel.innerHTML = renderClassDrawerBody();
    else if (activeDrawer === 'student') panel.innerHTML = renderStudentDrawerBody();
    else if (activeDrawer === 'enroll') panel.innerHTML = renderEnrollDrawerBody();
    else if (activeDrawer === 'score') panel.innerHTML = renderScoreDrawerBody();
    else if (activeDrawer === 'attendance') panel.innerHTML = renderAttendanceDrawerBody();
    bindDrawerEvents();
  }

  function renderAttendanceDrawerBody() {
    const cls = classes.find((c) => c.id === attBatchDraft.classId);
    const enrolled = cls
      ? students.filter((st) => Array.isArray(st.classIds) && st.classIds.includes(cls.id))
      : [];
    return `
      <div class="cls-drawer-head">
        <div>
          <h3>${escapeHtml(t('clsAttDrawerTitle'))}</h3>
          ${cls ? `<p class="cls-drawer-sub">${escapeHtml(cls.name)} (@${escapeHtml(cls.code || 'CLS')})</p>` : ''}
        </div>
        <button type="button" class="cls-icon-ghost" data-drawer-close aria-label="Close">
          ${CLS_SVG.close}
        </button>
      </div>
      <form class="cls-drawer-form" id="cls-att-batch-form">
        <div class="cls-drawer-body">
          <div class="cls-field cls-field-date cls-date-wrap">
            <span>${escapeHtml(t('clsFieldDate'))}</span>
            <div class="cls-date-input-box">
              <input type="text" id="cls-att-batch-date" maxlength="10" value="${escapeHtml(attBatchDraft.date)}" placeholder="dd/mm/yyyy">
              <button type="button" class="cls-date-cal-btn" data-open-cal="att-batch" aria-label="Pick date">${CLS_SVG.calendar}</button>
            </div>
            ${renderMiniCalendarHtml('att-batch', attBatchDraft.date)}
          </div>

          ${
            enrolled.length === 0
              ? `<div class="cls-empty-state">${escapeHtml(t('clsEmptyClassStudents'))}</div>`
              : `<div class="cls-att-batch-list">
                  ${enrolled
                    .map((st) => {
                      const row = attBatchDraft.rows[st.id] || { attendance: 'on_time', homework: 'on_time', note: '' };
                      return `
                        <div class="cls-att-batch-row" data-att-batch-stu="${escapeHtml(st.id)}">
                          <div class="cls-att-batch-head">
                            <strong>${escapeHtml(st.name)}</strong>
                          </div>
                          <div class="cls-att-batch-cols">
                            <div class="cls-att-ctl-grp">
                              <span class="cls-att-ctl-lbl">${escapeHtml(t('clsAttendance'))}</span>
                              <div class="cls-seg-group">
                                ${ATTENDANCE_STATUS_OPTIONS.map(
                                  (opt) =>
                                    `<button type="button" class="cls-seg-btn ${statusToneClass(opt)} ${row.attendance === opt ? 'is-active' : ''}" data-batch-att-stu="${escapeHtml(st.id)}" data-batch-att-val="${opt}">${escapeHtml(attStatusLabel(opt))}</button>`
                                ).join('')}
                              </div>
                            </div>
                            <div class="cls-att-ctl-grp">
                              <span class="cls-att-ctl-lbl">${escapeHtml(t('clsHomework'))}</span>
                              <div class="cls-seg-group">
                                ${HOMEWORK_STATUS_OPTIONS.map(
                                  (opt) =>
                                    `<button type="button" class="cls-seg-btn ${statusToneClass(opt)} ${row.homework === opt ? 'is-active' : ''}" data-batch-hw-stu="${escapeHtml(st.id)}" data-batch-hw-val="${opt}">${escapeHtml(hwStatusLabel(opt))}</button>`
                                ).join('')}
                              </div>
                            </div>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        ${drawerError ? `<div class="cls-form-error">${escapeHtml(drawerError)}</div>` : ''}

        <div class="cls-drawer-foot">
          <button type="button" class="cls-btn-outline" data-drawer-close>${escapeHtml(t('cancel'))}</button>
          <button type="submit" class="cls-btn-primary" ${drawerBusy || enrolled.length === 0 ? 'disabled' : ''}>${escapeHtml(t('save'))}</button>
        </div>
      </form>
    `;
  }

  function renderStudentAccordionHtml(st, classId) {
    const stuRecords = attendance
      .filter((a) => a.classId === classId && a.studentId === st.id)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const stats = computeAttendanceHomeworkStats(stuRecords);
    const attPct = stats.att.rate === null ? '-' : `${stats.att.rate}%`;
    const hwPct = stats.hw.rate === null ? '-' : `${stats.hw.rate}%`;

    return `
      <tr class="cls-acc-row">
        <td colspan="6">
          <div class="cls-acc-panel">
            <div class="cls-acc-summary">
              <div class="cls-acc-stat">
                <span class="cls-acc-stat-ico">${CLS_SVG.checkCircle}</span>
                <span class="cls-acc-stat-lbl">${escapeHtml(t('clsAttendance'))}:</span>
                <strong class="cls-acc-stat-pct">${attPct}</strong>
                <span class="cls-acc-stat-break">
                  <span class="cls-mini-chip is-ok">${escapeHtml(t('clsAttOnTime'))}: ${stats.att.on_time}</span>
                  <span class="cls-mini-chip is-warn">${escapeHtml(t('clsAttLate'))}: ${stats.att.late}</span>
                  <span class="cls-mini-chip is-bad">${escapeHtml(t('clsAttAbsent'))}: ${stats.att.absent}</span>
                </span>
              </div>
              <div class="cls-acc-stat">
                <span class="cls-acc-stat-ico">${CLS_SVG.clipboardCheck}</span>
                <span class="cls-acc-stat-lbl">${escapeHtml(t('clsHomework'))}:</span>
                <strong class="cls-acc-stat-pct">${hwPct}</strong>
                <span class="cls-acc-stat-break">
                  <span class="cls-mini-chip is-ok">${escapeHtml(t('clsHwOnTime'))}: ${stats.hw.on_time}</span>
                  <span class="cls-mini-chip is-warn">${escapeHtml(t('clsHwLate'))}: ${stats.hw.late}</span>
                  <span class="cls-mini-chip is-bad">${escapeHtml(t('clsHwUnsubmitted'))}: ${stats.hw.unsubmitted}</span>
                </span>
              </div>
            </div>

            <div class="cls-acc-quick">
              <input type="text" class="cls-acc-date-inp" id="cls-inline-att-date" maxlength="10" value="${escapeHtml(inlineLogDraft.date)}" placeholder="dd/mm/yyyy" aria-label="${escapeHtml(t('clsFieldDate'))}">
              <div class="cls-acc-quick-grp">
                <span class="cls-att-ctl-lbl">${escapeHtml(t('clsAttendance'))}</span>
                <div class="cls-seg-group">
                  ${ATTENDANCE_STATUS_OPTIONS.map(
                    (opt) =>
                      `<button type="button" class="cls-seg-btn ${statusToneClass(opt)} ${inlineLogDraft.attendance === opt ? 'is-active' : ''}" data-inline-att="${opt}">${escapeHtml(attStatusLabel(opt))}</button>`
                  ).join('')}
                </div>
              </div>
              <div class="cls-acc-quick-grp">
                <span class="cls-att-ctl-lbl">${escapeHtml(t('clsHomework'))}</span>
                <div class="cls-seg-group">
                  ${HOMEWORK_STATUS_OPTIONS.map(
                    (opt) =>
                      `<button type="button" class="cls-seg-btn ${statusToneClass(opt)} ${inlineLogDraft.homework === opt ? 'is-active' : ''}" data-inline-hw="${opt}">${escapeHtml(hwStatusLabel(opt))}</button>`
                  ).join('')}
                </div>
              </div>
              <input type="text" class="cls-acc-note-inp" id="cls-inline-att-note" maxlength="300" value="${escapeHtml(inlineLogDraft.note)}" placeholder="${escapeHtml(t('clsSessionNotePh'))}">
              <button type="button" class="cls-btn-primary cls-btn-sm" data-inline-att-save="${escapeHtml(st.id)}" ${inlineLogBusy ? 'disabled' : ''}>
                ${escapeHtml(t('clsLogSession'))}
              </button>
            </div>

            ${
              stuRecords.length === 0
                ? `<div class="cls-acc-empty">${escapeHtml(t('clsNoAttRecords'))}</div>`
                : `<div class="cls-acc-history">
                    ${stuRecords
                      .slice(0, 20)
                      .map(
                        (rec) => `
                          <div class="cls-acc-hist-item">
                            <span class="cls-acc-hist-date">${escapeHtml(formatDisplayDate(rec.date) || rec.date)}</span>
                            <span class="cls-acc-hist-stat"><span class="cls-acc-hist-k">${escapeHtml(t('clsAttendance'))}:</span> <strong class="cls-acc-hist-v ${statusToneClass(rec.attendance)}">${escapeHtml(attStatusLabel(rec.attendance))}</strong></span>
                            <span class="cls-acc-hist-stat"><span class="cls-acc-hist-k">${escapeHtml(t('clsHomework'))}:</span> <strong class="cls-acc-hist-v ${statusToneClass(rec.homework)}">${escapeHtml(hwStatusLabel(rec.homework))}</strong></span>
                            ${rec.note ? `<span class="cls-acc-hist-note">${escapeHtml(rec.note)}</span>` : '<span class="cls-acc-hist-note"></span>'}
                            <button type="button" class="cls-icon-ghost is-danger" data-del-att="${escapeHtml(rec.id)}" title="${escapeHtml(t('delete'))}" aria-label="${escapeHtml(t('delete'))}">
                              ${CLS_SVG.trash}
                            </button>
                          </div>
                        `
                      )
                      .join('')}
                  </div>`
            }
          </div>
        </td>
      </tr>
    `;
  }

  function renderStudentsTableHtml(list, { insideClassId = '' } = {}) {
    const classById = new Map(classes.map((c) => [c.id, c]));
    if (list.length === 0) {
      const hasCriteria = searchQuery.trim() || filterRules.some((r) => String(r.value || '').trim());
      const emptyMsg = hasCriteria
        ? t('clsNoMatches')
        : insideClassId
          ? t('clsEmptyClassStudents')
          : t('clsEmptyStudents');
      return `<div class="cls-empty-state">${escapeHtml(emptyMsg)}</div>`;
    }

    return `
      <div class="cls-table-wrap">
        <table class="cls-table">
          <thead>
            <tr>
              <th>${escapeHtml(t('clsColStudent'))}</th>
              <th>${escapeHtml(t('clsColContact'))}</th>
              <th>${escapeHtml(t('clsColClasses'))}</th>
              <th>${escapeHtml(t('clsColLevels'))}</th>
              <th>${escapeHtml(t('clsFieldNote'))}</th>
              <th class="cls-col-actions"></th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((st) => {
                const enrolledClasses = (st.classIds || []).map((cid) => classById.get(cid)).filter(Boolean);
                const levelStr =
                  st.entryLevel && st.targetLevel
                    ? `${st.entryLevel} -> ${st.targetLevel}`
                    : st.entryLevel || st.targetLevel || '-';
                const isExpanded = Boolean(insideClassId && expandedStudentId === st.id);
                return `
                  <tr class="cls-row ${insideClassId ? 'is-clickable-acc' : ''} ${isExpanded ? 'is-expanded-parent' : ''}" data-stu-row="${escapeHtml(st.id)}" ${insideClassId ? `data-toggle-stu-acc="${escapeHtml(st.id)}"` : ''}>
                    <td>
                      <div class="cls-cell-main">
                        <span class="cls-row-title">${escapeHtml(st.name)}</span>
                        ${st.age ? `<span class="cls-age-pill">${escapeHtml(String(st.age))}</span>` : ''}
                      </div>
                    </td>
                    <td class="cls-cell-muted">${escapeHtml(st.contact || '-')}</td>
                    <td>
                      <div class="cls-tag-list">
                        ${
                          enrolledClasses.length > 0
                            ? enrolledClasses
                                .map(
                                  (c) =>
                                    `<button type="button" class="cls-code-pill" data-jump-class="${escapeHtml(c.id)}" title="${escapeHtml(c.name)}">@${escapeHtml(c.code || c.name)}</button>`
                                )
                                .join('')
                            : '<span class="cls-cell-muted">-</span>'
                        }
                      </div>
                    </td>
                    <td>
                      ${levelStr === '-' ? '<span class="cls-cell-muted">-</span>' : `<span class="cls-level-pill">${escapeHtml(levelStr)}</span>`}
                    </td>
                    <td class="cls-cell-note" title="${escapeHtml(st.note || '')}">${escapeHtml(st.note || '-')}</td>
                    <td class="cls-col-actions">
                      <div class="cls-row-actions">
                        <button type="button" class="cls-icon-ghost" data-edit-stu="${escapeHtml(st.id)}" title="${escapeHtml(t('clsEditStudent'))}" aria-label="${escapeHtml(t('clsEditStudent'))}">
                          ${CLS_SVG.edit}
                        </button>
                        ${
                          insideClassId
                            ? `<button type="button" class="cls-icon-ghost" data-remove-stu-from="${escapeHtml(st.id)}" title="${escapeHtml(t('clsRemoveFromClass'))}" aria-label="${escapeHtml(t('clsRemoveFromClass'))}">
                                ${CLS_SVG.unlink}
                              </button>`
                            : `<button type="button" class="cls-icon-ghost is-danger" data-del-stu="${escapeHtml(st.id)}" title="${escapeHtml(t('delete'))}" aria-label="${escapeHtml(t('delete'))}">
                                ${CLS_SVG.trash}
                              </button>`
                        }
                      </div>
                    </td>
                  </tr>
                  ${isExpanded ? renderStudentAccordionHtml(st, insideClassId) : ''}
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function formatSlotPills(timeSlots, lang = 'vi') {
    if (!Array.isArray(timeSlots) || timeSlots.length === 0) return [];
    return timeSlots
      .map((slot) => formatTimeSlots([slot], lang))
      .filter(Boolean);
  }

  function renderClassesTableHtml(list) {
    const lang = getLang();
    if (list.length === 0) {
      const hasCriteria = searchQuery.trim() || filterRules.some((r) => String(r.value || '').trim());
      const emptyMsg = hasCriteria ? t('clsNoMatches') : t('clsEmptyClasses');
      return `<div class="cls-empty-state">${escapeHtml(emptyMsg)}</div>`;
    }

    const countByClass = new Map();
    for (const st of students) {
      for (const cid of st.classIds || []) {
        countByClass.set(cid, (countByClass.get(cid) || 0) + 1);
      }
    }

    return `
      <div class="cls-table-wrap">
        <table class="cls-table cls-table-classes">
          <thead>
            <tr>
              <th>${escapeHtml(t('clsColClass'))}</th>
              <th>${escapeHtml(t('clsColCurriculum'))}</th>
              <th>${escapeHtml(t('clsColSchedule'))}</th>
              <th>${escapeHtml(t('clsColPlace'))}</th>
              <th class="cls-col-teacher">${escapeHtml(t('clsColTeacher'))}</th>
              <th class="cls-col-center cls-col-students">${escapeHtml(t('clsColStudents'))}</th>
              <th class="cls-col-center cls-col-status">${escapeHtml(t('clsColStatus'))}</th>
              <th class="cls-col-actions"></th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((cls) => {
                const status = computeClassStatus(cls);
                const slotPills = formatSlotPills(cls.timeSlots, lang);
                const sDate = formatDisplayDate(cls.startDate);
                const eDate = formatDisplayDate(cls.endDate);
                const dates = sDate || eDate ? `${sDate || '?'} -> ${eDate || '?'}` : '';
                const stuCount = countByClass.get(cls.id) || 0;
                return `
                  <tr class="cls-row is-clickable" data-open-class="${escapeHtml(cls.id)}">
                    <td>
                      <div class="cls-cell-stack">
                        <div class="cls-cell-main">
                          <span class="cls-row-title">${escapeHtml(cls.name)}</span>
                          <span class="cls-code-tag">@${escapeHtml(cls.code || 'CLS')}</span>
                        </div>
                        ${cls.note ? `<span class="cls-cell-sub">${escapeHtml(cls.note)}</span>` : ''}
                      </div>
                    </td>
                    <td>
                      <div class="cls-cell-stack">
                        <span>${escapeHtml(cls.level || '-')}</span>
                        ${cls.syllabus ? `<span class="cls-cell-sub">${escapeHtml(cls.syllabus)}</span>` : ''}
                      </div>
                    </td>
                    <td>
                      <div class="cls-cell-stack">
                        ${
                          slotPills.length > 0
                            ? `<div class="cls-sched-list">${slotPills
                                .map((txt) => `<span class="cls-sched-pill">${escapeHtml(txt)}</span>`)
                                .join('')}</div>`
                            : '<span class="cls-cell-muted">-</span>'
                        }
                        ${dates ? `<span class="cls-cell-sub">${escapeHtml(dates)}</span>` : ''}
                      </div>
                    </td>
                    <td>
                      <div class="cls-cell-stack">
                        ${
                          cls.location || cls.room
                            ? `${cls.location ? `<span class="cls-place-main">${escapeHtml(cls.location)}</span>` : ''}
                               ${cls.room ? `<span class="cls-cell-sub">${escapeHtml(cls.room)}</span>` : ''}`
                            : '<span class="cls-cell-muted">-</span>'
                        }
                      </div>
                    </td>
                    <td class="cls-cell-muted cls-col-teacher">${escapeHtml(cls.teacher || '-')}</td>
                    <td class="cls-col-center cls-col-students">
                      <span class="cls-count-pill">${stuCount}</span>
                    </td>
                    <td class="cls-col-center cls-col-status">
                      <span class="cls-status-pill is-${status}">${escapeHtml(getStatusLabel(status))}</span>
                    </td>
                    <td class="cls-col-actions" data-no-row-nav>
                      <div class="cls-row-actions">
                        <button type="button" class="cls-icon-ghost" data-edit-class="${escapeHtml(cls.id)}" title="${escapeHtml(t('clsEditClass'))}" aria-label="${escapeHtml(t('clsEditClass'))}">
                          ${CLS_SVG.edit}
                        </button>
                        <button type="button" class="cls-icon-ghost is-danger" data-del-class="${escapeHtml(cls.id)}" title="${escapeHtml(t('delete'))}" aria-label="${escapeHtml(t('delete'))}">
                          ${CLS_SVG.trash}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function resolveTuitionStudentId(classStudents) {
    if (tuitionFormDraft.studentId === 'all') return 'all';
    if (classStudents.some((st) => st.id === tuitionFormDraft.studentId)) {
      return tuitionFormDraft.studentId;
    }
    return classStudents[0]?.id || '';
  }

  function renderClassTuitionPanelHtml(cls) {
    const classStudents = students.filter((st) => Array.isArray(st.classIds) && st.classIds.includes(cls.id));
    const studentNameById = new Map(classStudents.map((st) => [st.id, st.name]));
    const summary = computeClassTuitionSummary({
      cls,
      classStudents,
      tuition,
      discounts,
      refunds,
      periodFilter: tuitionPeriodFilter
    });

    const list = [...summary.filteredTuition].sort((a, b) =>
      String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''))
    );
    const classDiscountsAll = discounts.filter((d) => d.classId === cls.id);
    const filteredRefunds = [...summary.filteredRefunds].sort((a, b) =>
      String(b.refundDate || b.createdAt || '').localeCompare(String(a.refundDate || a.createdAt || ''))
    );

    const billingUnit = computeBillingUnitAmount(cls);
    const defStuId = resolveTuitionStudentId(classStudents);
    const batch = defStuId === 'all';
    const stuOptions = classStudents.length > 0
      ? [{ value: 'all', label: t('clsTuitionAll') }, ...classStudents.map((st) => ({ value: st.id, label: st.name }))]
      : [{ value: '', label: t('clsEmptyClassStudents') }];
    const tuiStatusOptions = [
      { value: 'unpaid', label: t('clsTuitionUnpaid') },
      { value: 'paid', label: t('clsTuitionPaid') },
      { value: 'overdue', label: t('clsTuitionOverdue') }
    ];
    const periodOptions = [
      { value: '', label: t('clsTuiAllPeriods') },
      ...summary.periods.map((p) => ({ value: p, label: p }))
    ];
    const unitOptions = [
      { value: 'amount', label: t('clsDiscUnitAmount') },
      { value: 'percent', label: t('clsDiscUnitPercent') }
    ];
    const recOptions = [
      { value: 'one_time', label: t('clsRecOneTime') },
      { value: 'every_course', label: t('clsRecEveryCourse') },
      { value: 'every_month', label: t('clsRecEveryMonth') },
      { value: 'every_session', label: t('clsRecEverySession') }
    ];

    const warnBangHtml = (tip = t('clsNeedTotalSessions')) =>
      `<span class="cls-warn-bang" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">!</span>`;

    const tuitionStatusBadge = (st) => {
      if (st === 'paid') return `<span class="cls-att-badge is-ok">${escapeHtml(t('clsTuitionPaid'))}</span>`;
      if (st === 'overdue') return `<span class="cls-att-badge is-bad">${escapeHtml(t('clsTuitionOverdue'))}</span>`;
      return `<span class="cls-att-badge is-warn">${escapeHtml(t('clsTuitionUnpaid'))}</span>`;
    };

    const formatRecurrenceLabel = (d) => {
      const n = Math.max(1, Number(d.recurrenceInterval) || 1);
      if (d.recurrenceMode === 'every_course') return `Every ${n} course`;
      if (d.recurrenceMode === 'every_month') return `Every ${n} month`;
      if (d.recurrenceMode === 'every_session') return `Every ${n} session`;
      return t('clsRecOneTime');
    };

    const formatScopeLabel = (rule) => {
      if (rule.applyAll) return t('clsAllStudentsTag');
      const names = (rule.studentIds || []).map((id) => studentNameById.get(id)).filter(Boolean);
      return names.length > 0 ? names.join(', ') : 'Custom';
    };

    // Live preview for Discount draft
    const discDraftVal = Number(discountFormDraft.value || 0);
    const discPreview = discDraftVal > 0
      ? computeDiscountForStudent({
          discount: {
            unit: discountFormDraft.unit,
            value: discDraftVal,
            recurrenceMode: discountFormDraft.recurrenceMode,
            recurrenceInterval: Number(discountFormDraft.recurrenceInterval || 1)
          },
          baseAmount: Number(cls.feeAmount) || 0,
          totalSessions: Number(cls.totalSessions) || 0,
          feeCycle: cls.feeCycle || 'monthly'
        })
      : null;

    // Live preview for Refund draft
    const refDraftVal = Number(refundFormDraft.value || 0);
    const refPreview = refDraftVal > 0
      ? computeRefundTotalForClass({
          refund: {
            unit: refundFormDraft.unit,
            value: refDraftVal,
            sessionsCount: Number(refundFormDraft.sessionsCount || 0),
            applyAll: refundFormDraft.applyAll,
            studentIds: refundFormDraft.studentIds,
            periodLabel: refundFormDraft.periodLabel || tuitionPeriodFilter
          },
          cls,
          classStudents,
          classTuition: tuition.filter((r) => r.classId === cls.id)
        })
      : null;

    const showDiscInterval = discountFormDraft.recurrenceMode !== 'one_time';
    const discBaseFee = Number(cls.feeAmount) || 0;

    return `
      <div class="cls-tuition-wrap">
        <div class="cls-tui-summary-bar">
          <div class="cls-tui-period-filter">
            ${renderDkDropdownHtml({
              id: 'cls-tui-period-filter-dd',
              value: tuitionPeriodFilter,
              options: periodOptions,
              placeholder: t('clsTuiAllPeriods'),
              fullWidth: true
            })}
          </div>
          <div class="cls-tui-kpi-grid">
            <div class="cls-tui-kpi">
              <div class="cls-tui-kpi-label">
                <span>${escapeHtml(t('clsTuiSumExpected'))}</span>
                ${summary.missingSessions ? warnBangHtml() : ''}
              </div>
              <div class="cls-tui-kpi-val">${escapeHtml(formatCurrencyCompact(summary.expectedTotal))}</div>
              <div class="cls-tui-kpi-sub">${summary.discountTotal > 0 ? `-${escapeHtml(formatCurrencyCompact(summary.discountTotal))} discount` : (cls.totalSessions ? `${cls.totalSessions} sessions` : 'No session count')}</div>
            </div>
            <div class="cls-tui-kpi">
              <div class="cls-tui-kpi-label">${escapeHtml(t('clsTuiSumCollected'))}</div>
              <div class="cls-tui-kpi-val is-ok">${escapeHtml(formatCurrencyCompact(summary.collectedTotal))}</div>
              <div class="cls-tui-kpi-sub">${summary.unpaidTotal > 0 ? `${escapeHtml(formatCurrencyCompact(summary.unpaidTotal))} unpaid` : 'All billed paid'}</div>
            </div>
            <div class="cls-tui-kpi">
              <div class="cls-tui-kpi-label">
                <span>${escapeHtml(t('clsTuiSumRefunded'))}</span>
                ${summary.missingSessions ? warnBangHtml() : ''}
              </div>
              <div class="cls-tui-kpi-val ${summary.refundedTotal > 0 ? 'is-bad' : ''}">${summary.refundedTotal > 0 ? '-' : ''}${escapeHtml(formatCurrencyCompact(summary.refundedTotal))}</div>
              <div class="cls-tui-kpi-sub">${filteredRefunds.length} record(s)</div>
            </div>
            <div class="cls-tui-kpi">
              <div class="cls-tui-kpi-label">${escapeHtml(t('clsTuiSumNet'))}</div>
              <div class="cls-tui-kpi-val ${summary.netRevenue >= 0 ? 'is-ok' : 'is-bad'}">${escapeHtml(formatCurrencyCompact(summary.netRevenue))}</div>
              <div class="cls-tui-kpi-sub">Collected - Refunded</div>
            </div>
          </div>
        </div>

        <form class="cls-tuition-form" id="cls-tuition-form">
          ${renderDkDropdownHtml({
            id: 'cls-tui-student-dd',
            value: defStuId,
            options: stuOptions,
            placeholder: t('clsPickStudent'),
            fullWidth: true
          })}
          <input type="text" id="cls-tui-period" maxlength="80" value="${escapeHtml(tuitionFormDraft.periodLabel)}" placeholder="${escapeHtml(t('clsTuitionPeriodPh'))}" title="${escapeHtml(t('clsTuitionPeriodPh'))}" required>
          <div class="cls-tui-locked-amt ${billingUnit.missingField ? 'is-missing' : ''}" title="${escapeHtml(billingUnit.missingField ? t(billingUnit.warningKey) : t('clsLockedFeeTip'))}">
            <span>${billingUnit.missingField ? '-' : escapeHtml(formatCurrencyCompact(billingUnit.billAmount))}</span>
            ${billingUnit.missingField ? warnBangHtml(t(billingUnit.warningKey)) : ''}
          </div>
          <div class="cls-date-wrap cls-tui-date-wrap">
            <div class="cls-date-input-box">
              <input type="text" id="cls-tui-due" maxlength="10" value="${escapeHtml(tuitionFormDraft.dueDate)}" placeholder="dd/mm/yyyy">
              <button type="button" class="cls-date-cal-btn" data-open-cal="tuition-due" aria-label="Pick date">${CLS_SVG.calendar}</button>
            </div>
            ${renderMiniCalendarHtml('tuition-due', tuitionFormDraft.dueDate)}
          </div>
          ${batch ? '<span class="cls-att-badge is-warn">' + escapeHtml(t('clsTuitionUnpaid')) + '</span>' : renderDkDropdownHtml({
            id: 'cls-tui-status-dd',
            value: tuitionFormDraft.status || 'unpaid',
            options: tuiStatusOptions,
            placeholder: t('clsTuitionUnpaid'),
            fullWidth: true
          })}
          <button type="submit" class="cls-btn-primary cls-btn-sm" ${tuitionBusy || classStudents.length === 0 || Boolean(billingUnit.missingField) ? 'disabled' : ''} title="${billingUnit.missingField ? escapeHtml(t(billingUnit.warningKey)) : ''}">
            ${CLS_SVG.plus}
            <span>${escapeHtml(t(batch ? 'clsBillAll' : 'clsAddTuition'))}</span>
          </button>
        </form>

        <div class="cls-adj-grid">
          <section class="cls-adj-card">
            <div class="cls-adj-head">
              <div class="cls-adj-title">${escapeHtml(t('clsDiscountsTitle'))}</div>
            </div>
            <form class="cls-adj-form" id="cls-discount-form">
              <div class="cls-adj-row ${showDiscInterval ? 'has-interval' : ''}">
                ${renderDkDropdownHtml({
                  id: 'cls-disc-unit-dd',
                  value: discountFormDraft.unit,
                  options: unitOptions,
                  placeholder: '$',
                  fullWidth: true
                })}
                <input type="number" id="cls-disc-val" min="0" step="${discountFormDraft.unit === 'percent' ? '0.5' : '1000'}" value="${escapeHtml(discountFormDraft.value)}" placeholder="${discountFormDraft.unit === 'percent' ? '10' : '200000'}" required>
                ${renderDkDropdownHtml({
                  id: 'cls-disc-rec-dd',
                  value: discountFormDraft.recurrenceMode,
                  options: recOptions,
                  placeholder: t('clsRecEveryCourse'),
                  fullWidth: true
                })}
                ${showDiscInterval ? `<input type="number" id="cls-disc-int" min="1" max="200" step="1" value="${escapeHtml(discountFormDraft.recurrenceInterval)}" placeholder="${escapeHtml(t('clsEveryIntervalPh'))}" title="Every X">` : ''}
              </div>
              <div class="cls-adj-footer">
                <div class="cls-adj-scope">
                  <label class="cls-adj-check">
                    <input type="checkbox" id="cls-disc-all" ${discountFormDraft.applyAll ? 'checked' : ''}>
                    <span>${escapeHtml(t('clsApplyAllStudents'))}</span>
                  </label>
                  ${
                    !discountFormDraft.applyAll && classStudents.length > 0
                      ? `<div class="cls-adj-stu-chips">
                          ${classStudents.map((st) => {
                            const on = discountFormDraft.studentIds.includes(st.id);
                            return `<button type="button" class="cls-adj-stu-chip ${on ? 'is-on' : ''}" data-disc-stu="${escapeHtml(st.id)}">${escapeHtml(st.name)}</button>`;
                          }).join('')}
                        </div>`
                      : ''
                  }
                </div>
                <div class="cls-adj-row-2">
                  <input type="text" id="cls-disc-reason" maxlength="240" value="${escapeHtml(discountFormDraft.reason)}" placeholder="${escapeHtml(t('clsReasonPh'))}">
                  <button type="submit" class="cls-btn-primary cls-btn-sm" ${adjBusy ? 'disabled' : ''}>
                    ${CLS_SVG.plus}
                    <span>${escapeHtml(t('clsAddDiscount'))}</span>
                  </button>
                </div>
              </div>
              ${
                discPreview
                  ? `<div class="cls-adj-preview">
                      ${
                        discPreview.missingSessions
                          ? `<span>${warnBangHtml()} ${escapeHtml(t('clsNeedTotalSessions'))}</span>`
                          : `<span>-${escapeHtml(formatCurrencyCompact(discPreview.amount))} / student</span><strong>${escapeHtml(t('clsNetAfterDisc'))}: ${escapeHtml(formatCurrencyCompact(Math.max(0, discBaseFee - discPreview.amount)))}</strong>`
                      }
                    </div>`
                  : ''
              }
            </form>
            <div class="cls-adj-list">
              ${
                classDiscountsAll.length === 0
                  ? `<div class="cls-adj-item-meta">${escapeHtml(t('clsNoDiscounts'))}</div>`
                  : classDiscountsAll.map((d) => {
                      const calc = computeDiscountForStudent({
                        discount: d,
                        baseAmount: discBaseFee,
                        totalSessions: Number(cls.totalSessions) || 0,
                        feeCycle: cls.feeCycle || 'monthly'
                      });
                      const valLabel = d.unit === 'percent' ? `${d.value}%` : formatCurrencyCompact(d.value);
                      return `
                        <div class="cls-adj-item ${d.active === false ? 'is-paused' : ''}">
                          <div class="cls-adj-item-main">
                            <div class="cls-adj-item-top">
                              <span>-${escapeHtml(valLabel)}</span>
                              <span class="cls-att-badge ${d.active === false ? 'is-warn' : 'is-ok'}">${escapeHtml(formatRecurrenceLabel(d))}</span>
                              ${calc.missingSessions ? warnBangHtml() : `<span class="cls-mono-cell">(${escapeHtml(formatCurrencyCompact(calc.amount))}/st -> ${escapeHtml(formatCurrencyCompact(Math.max(0, discBaseFee - calc.amount)))})</span>`}
                            </div>
                            <div class="cls-adj-item-meta">${escapeHtml(formatScopeLabel(d))}${d.reason ? ` - ${escapeHtml(d.reason)}` : ''}</div>
                          </div>
                          <div class="cls-row-actions">
                            <button type="button" class="cls-see-more-btn" data-disc-toggle="${escapeHtml(d.id)}" data-disc-next="${d.active === false ? '1' : '0'}">
                              <span>${escapeHtml(d.active === false ? t('clsActiveTag') : t('clsPausedTag'))}</span>
                            </button>
                            <button type="button" class="cls-icon-ghost is-danger" data-del-disc="${escapeHtml(d.id)}" title="${escapeHtml(t('delete'))}">
                              ${CLS_SVG.trash}
                            </button>
                          </div>
                        </div>
                      `;
                    }).join('')
              }
            </div>
          </section>

          <section class="cls-adj-card">
            <div class="cls-adj-head">
              <div class="cls-adj-title">${escapeHtml(t('clsRefundsTitle'))}</div>
            </div>
            <form class="cls-adj-form" id="cls-refund-form">
              <div class="cls-adj-row">
                ${renderDkDropdownHtml({
                  id: 'cls-ref-unit-dd',
                  value: refundFormDraft.unit,
                  options: unitOptions,
                  placeholder: '$',
                  fullWidth: true
                })}
                <input type="number" id="cls-ref-val" min="0" step="${refundFormDraft.unit === 'percent' ? '1' : '1000'}" value="${escapeHtml(refundFormDraft.value)}" placeholder="${refundFormDraft.unit === 'percent' ? '100' : '200000'}" required>
                <input type="number" id="cls-ref-sessions" min="0" max="200" step="1" value="${escapeHtml(refundFormDraft.sessionsCount)}" placeholder="${escapeHtml(t('clsRefundSessionsPh'))}">
              </div>
              <div class="cls-adj-row-2">
                <input type="text" id="cls-ref-period" maxlength="80" value="${escapeHtml(refundFormDraft.periodLabel || tuitionPeriodFilter)}" placeholder="${escapeHtml(t('clsRefundPeriodPh'))}" title="${escapeHtml(t('clsRefundPeriodPh'))}">
                <div class="cls-date-wrap cls-ref-date-wrap">
                  <div class="cls-date-input-box">
                    <input type="text" id="cls-ref-date" readonly value="${escapeHtml(refundFormDraft.refundDate)}" placeholder="${escapeHtml(t('clsRefundDatePh'))}" title="${escapeHtml(t('clsRefundDatePh'))}" data-open-cal="refund-date">
                    <button type="button" class="cls-date-cal-btn" data-open-cal="refund-date" aria-label="${escapeHtml(t('clsRefundDatePh'))}">${CLS_SVG.calendar}</button>
                  </div>
                  ${renderMiniCalendarHtml('refund-date', refundFormDraft.refundDate)}
                </div>
              </div>
              <div class="cls-adj-footer">
                <div class="cls-adj-scope">
                  <label class="cls-adj-check">
                    <input type="checkbox" id="cls-ref-all" ${refundFormDraft.applyAll ? 'checked' : ''}>
                    <span>${escapeHtml(t('clsApplyAllStudents'))}</span>
                  </label>
                  ${
                    !refundFormDraft.applyAll && classStudents.length > 0
                      ? `<div class="cls-adj-stu-chips">
                          ${classStudents.map((st) => {
                            const on = refundFormDraft.studentIds.includes(st.id);
                            return `<button type="button" class="cls-adj-stu-chip ${on ? 'is-on' : ''}" data-ref-stu="${escapeHtml(st.id)}">${escapeHtml(st.name)}</button>`;
                          }).join('')}
                        </div>`
                      : ''
                  }
                </div>
                <div class="cls-adj-row-2">
                  <input type="text" id="cls-ref-reason" maxlength="240" value="${escapeHtml(refundFormDraft.reason)}" placeholder="${escapeHtml(t('clsReasonPh'))}">
                  <button type="submit" class="cls-btn-primary cls-btn-sm" ${adjBusy ? 'disabled' : ''}>
                    ${CLS_SVG.plus}
                    <span>${escapeHtml(t('clsAddRefund'))}</span>
                  </button>
                </div>
              </div>
              ${
                refPreview
                  ? `<div class="cls-adj-preview">
                      ${
                        refPreview.missingSessions
                          ? `<span>${warnBangHtml()} ${escapeHtml(t('clsNeedTotalSessions'))}</span>`
                          : `<span>${refPreview.studentCount} student(s)</span><strong>Total refund: -${escapeHtml(formatCurrencyCompact(refPreview.totalAmount))}</strong>`
                      }
                    </div>`
                  : ''
              }
            </form>
            <div class="cls-adj-list">
              ${
                filteredRefunds.length === 0
                  ? `<div class="cls-adj-item-meta">${escapeHtml(t('clsNoRefunds'))}</div>`
                  : filteredRefunds.map((ref) => {
                      const calc = computeRefundTotalForClass({
                        refund: ref,
                        cls,
                        classStudents,
                        classTuition: tuition.filter((r) => r.classId === cls.id)
                      });
                      const valLabel = ref.unit === 'percent' ? `${ref.value}%` : formatCurrencyCompact(ref.value);
                      const sessLabel = ref.sessionsCount > 0 ? ` x ${ref.sessionsCount} session(s)` : '';
                      const dt = formatDisplayDate(ref.refundDate) || ref.refundDate || '-';
                      return `
                        <div class="cls-adj-item">
                          <div class="cls-adj-item-main">
                            <div class="cls-adj-item-top">
                              <span>-${escapeHtml(valLabel)}${escapeHtml(sessLabel)}</span>
                              ${calc.missingSessions ? warnBangHtml() : `<strong class="cls-mono-cell">-${escapeHtml(formatCurrencyCompact(calc.totalAmount))}</strong>`}
                              ${ref.periodLabel ? `<span class="cls-att-badge is-warn">${escapeHtml(ref.periodLabel)}</span>` : ''}
                            </div>
                            <div class="cls-adj-item-meta">${escapeHtml(dt)} - ${escapeHtml(formatScopeLabel(ref))}${ref.reason ? ` - ${escapeHtml(ref.reason)}` : ''}</div>
                          </div>
                          <div class="cls-row-actions">
                            <button type="button" class="cls-icon-ghost is-danger" data-del-ref="${escapeHtml(ref.id)}" title="${escapeHtml(t('delete'))}">
                              ${CLS_SVG.trash}
                            </button>
                          </div>
                        </div>
                      `;
                    }).join('')
              }
            </div>
          </section>
        </div>

        ${
          list.length === 0
            ? `<div class="cls-empty-state">${escapeHtml(t('clsNoTuition'))}</div>`
            : `<div class="cls-table-wrap">
                <table class="cls-table">
                  <thead>
                    <tr>
                      <th>${escapeHtml(t('clsColStudent'))}</th>
                      <th>${escapeHtml(t('clsTuitionPeriod'))}</th>
                      <th>${escapeHtml(t('clsTuitionAmount'))}</th>
                      <th>${escapeHtml(t('clsTuitionDueDate'))}</th>
                      <th>${escapeHtml(t('clsColStatus'))}</th>
                      <th class="cls-col-actions"></th>
                    </tr>
                  </thead>
                  <tbody>
                    ${list
                      .map((item) => {
                        const dateStr = item.status === 'paid'
                          ? (formatDisplayDate(item.paidDate) || item.paidDate || '-')
                          : (formatDisplayDate(item.dueDate) || item.dueDate || '-');
                        const nextStatus = item.status === 'paid' ? 'unpaid' : 'paid';
                        const toggleLabel = item.status === 'paid' ? t('clsUndoPaid') : t('clsMarkPaid');
                        const hasDisc = Number(item.discountAmount || 0) > 0;
                        const baseVal = Number(item.baseAmount || item.amount || 0);
                        return `
                          <tr class="cls-row">
                            <td><span class="cls-row-title">${escapeHtml(item.studentName || '-')}</span></td>
                            <td>${escapeHtml(item.periodLabel || '-')}</td>
                            <td class="cls-mono-cell">
                              ${hasDisc ? `<span class="cls-tui-strike">${escapeHtml(formatCurrencyCompact(baseVal))}</span>` : ''}
                              <strong>${escapeHtml(formatCurrencyCompact(item.amount))}</strong>
                              ${hasDisc ? `<div class="cls-adj-item-meta">-${escapeHtml(formatCurrencyCompact(item.discountAmount))}${item.discountNote ? ` (${escapeHtml(item.discountNote)})` : ''}</div>` : ''}
                            </td>
                            <td class="cls-mono-cell cls-cell-muted">${escapeHtml(dateStr)}</td>
                            <td>${tuitionStatusBadge(tuitionStatus(item))}</td>
                            <td class="cls-col-actions">
                              <div class="cls-row-actions">
                                <button type="button" class="cls-see-more-btn ${item.status === 'paid' ? '' : 'is-open'}" data-tui-toggle="${escapeHtml(item.id)}" data-tui-next="${nextStatus}">
                                  <span>${escapeHtml(toggleLabel)}</span>
                                </button>
                                <button type="button" class="cls-icon-ghost is-danger" data-del-tui="${escapeHtml(item.id)}" title="${escapeHtml(t('delete'))}" aria-label="${escapeHtml(t('delete'))}">
                                  ${CLS_SVG.trash}
                                </button>
                              </div>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  function renderMainTableArea() {
    if (loading) {
      return `<div class="cls-empty-state">Loading...</div>`;
    }
    if (loadError) {
      return `<div class="cls-empty-state is-err">${escapeHtml(loadError)}</div>`;
    }

    const selCls = getSelectedClass();
    if (selCls && activeTab === 'classes') {
      if (classDetailSubTab === 'tuition') {
        return renderClassTuitionPanelHtml(selCls);
      }
      const classStudents = students.filter((st) => Array.isArray(st.classIds) && st.classIds.includes(selCls.id));
      const filtered = applyFiltersAndSearch(classStudents, 'student');
      return renderStudentsTableHtml(filtered, { insideClassId: selCls.id });
    }

    if (activeTab === 'students') {
      const filtered = applyFiltersAndSearch(students, 'student');
      return renderStudentsTableHtml(filtered);
    }

    if (activeTab === 'scores') {
      const filtered = applyFiltersAndSearch(scores, 'score');
      return renderScoresTableHtml(filtered);
    }

    const filtered = applyFiltersAndSearch(classes, 'class');
    return renderClassesTableHtml(filtered);
  }

  function renderScoresTableHtml(list) {
    const classById = new Map(classes.map((c) => [c.id, c]));
    const studentById = new Map(students.map((s) => [s.id, s]));
    if (list.length === 0) {
      const hasCriteria =
        scoreClassFilter ||
        scoreSkillFilter ||
        searchQuery.trim() ||
        filterRules.some((r) => String(r.value || '').trim());
      return `<div class="cls-empty-state">${escapeHtml(hasCriteria ? t('clsNoMatches') : t('clsEmptyScores'))}</div>`;
    }

    return `
      <div class="cls-table-wrap">
        <table class="cls-table">
          <thead>
            <tr>
              <th>${escapeHtml(t('clsColDate'))}</th>
              <th>${escapeHtml(t('clsColStudent'))}</th>
              <th>${escapeHtml(t('clsColClass'))}</th>
              <th>${escapeHtml(t('clsColSkill'))}</th>
              <th>${escapeHtml(t('clsColScore'))}</th>
              <th>${escapeHtml(t('clsColNote'))}</th>
              <th class="cls-col-actions"></th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((sc) => {
                const st = studentById.get(sc.studentId);
                const cls = sc.classId ? classById.get(sc.classId) : null;
                return `
                  <tr class="cls-row" data-score-row="${escapeHtml(sc.id)}">
                    <td class="cls-cell-muted">${escapeHtml(formatDisplayDate(sc.date) || sc.date || '-')}</td>
                    <td>
                      <span class="cls-row-title">${escapeHtml(st?.name || sc.studentId)}</span>
                    </td>
                    <td>
                      ${
                        cls
                          ? `<button type="button" class="cls-code-pill" data-jump-class="${escapeHtml(cls.id)}" title="${escapeHtml(cls.name)}">@${escapeHtml(cls.code || cls.name)}</button>`
                          : '<span class="cls-cell-muted">-</span>'
                      }
                    </td>
                    <td>
                      <span class="cls-skill-pill">${escapeHtml(sc.subject || '-')}</span>
                    </td>
                    <td>
                      <span class="cls-score-pill">${escapeHtml(sc.score || '-')}</span>
                    </td>
                    <td class="cls-cell-note" title="${escapeHtml(sc.note || '')}">${escapeHtml(sc.note || '-')}</td>
                    <td class="cls-col-actions">
                      <div class="cls-row-actions">
                        <button type="button" class="cls-icon-ghost" data-edit-score="${escapeHtml(sc.id)}" title="${escapeHtml(t('clsEditScoreTitle'))}" aria-label="${escapeHtml(t('clsEditScoreTitle'))}">
                          ${CLS_SVG.edit}
                        </button>
                        <button type="button" class="cls-icon-ghost is-danger" data-del-score="${escapeHtml(sc.id)}" title="${escapeHtml(t('delete'))}" aria-label="${escapeHtml(t('delete'))}">
                          ${CLS_SVG.trash}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderClassDetailCardHtml(cls) {
    if (!cls) return '';
    const lang = getLang();
    const status = computeClassStatus(cls);
    const slotPills = formatSlotPills(cls.timeSlots, lang);
    const sDate = formatDisplayDate(cls.startDate);
    const eDate = formatDisplayDate(cls.endDate);
    const dates = sDate || eDate ? `${sDate || '?'} -> ${eDate || '?'}` : '-';
    const enrolledIds = new Set(
      students.filter((s) => Array.isArray(s.classIds) && s.classIds.includes(cls.id)).map((s) => s.id)
    );
    const stuCount = enrolledIds.size;
    const classAttRecords = attendance.filter((a) => a.classId === cls.id && enrolledIds.has(a.studentId));
    const classStats = computeAttendanceHomeworkStats(classAttRecords);
    const attPct = classStats.att.rate === null ? '-' : `${classStats.att.rate}%`;
    const hwPct = classStats.hw.rate === null ? '-' : `${classStats.hw.rate}%`;
    const classTuitionRecords = tuition.filter((tu) => tu.classId === cls.id);
    const tuiStats = computeTuitionStats(classTuitionRecords);
    const tuiVal = tuiStats.totalCount > 0 ? `${tuiStats.paidCount}/${tuiStats.totalCount}` : '-';
    const tuiAmtSub = tuiStats.totalCount > 0
      ? `${formatCurrencyCompact(tuiStats.paidAmount)} / ${formatCurrencyCompact(tuiStats.totalAmount)}`
      : t('clsNoTuition');

    return `
      <section class="cls-detail-card">
        <div class="cls-detail-top">
          <div class="cls-detail-title-row">
            <h2 class="cls-detail-name">${escapeHtml(cls.name)}</h2>
            <span class="cls-code-tag">@${escapeHtml(cls.code || 'CLS')}</span>
            <span class="cls-status-pill is-${status}">${escapeHtml(getStatusLabel(status))}</span>
            <span class="cls-detail-stu-count">${CLS_SVG.users} <span>${stuCount}</span></span>
          </div>
          <div class="cls-detail-actions">
            <button type="button" class="cls-btn-outline" id="cls-detail-att-btn">
              ${CLS_SVG.checkCircle}
              <span>${escapeHtml(t('clsAttHwBtn'))}</span>
            </button>
            <button type="button" class="cls-btn-outline" id="cls-detail-scores-btn">
              ${CLS_SVG.score}
              <span>${escapeHtml(t('clsViewClassScores'))}</span>
            </button>
            <button type="button" class="cls-btn-outline" id="cls-detail-edit-btn">
              ${CLS_SVG.edit}
              <span>${escapeHtml(t('clsEditClass'))}</span>
            </button>
            <button type="button" class="cls-btn-outline" id="cls-detail-enroll-btn">
              ${CLS_SVG.users}
              <span>${escapeHtml(t('clsEnrollExisting'))}</span>
            </button>
          </div>
        </div>
        <div class="cls-meta-grid">
          <div class="cls-meta-item">
            <span class="cls-meta-ico">${CLS_SVG.user}</span>
            <div>
              <div class="cls-meta-lbl">${escapeHtml(t('clsFieldTeacher'))}</div>
              <div class="cls-meta-val">${escapeHtml(cls.teacher || '-')}</div>
            </div>
          </div>
          <div class="cls-meta-item">
            <span class="cls-meta-ico">${CLS_SVG.book}</span>
            <div>
              <div class="cls-meta-lbl">${escapeHtml(t('clsColCurriculum'))}</div>
              <div class="cls-meta-val">${escapeHtml([cls.level, cls.syllabus].filter(Boolean).join(' · ') || '-')}</div>
            </div>
          </div>
          <div class="cls-meta-item">
            <span class="cls-meta-ico">${CLS_SVG.clock}</span>
            <div>
              <div class="cls-meta-lbl">${escapeHtml(t('clsColSchedule'))}</div>
              <div class="cls-meta-val">
                ${
                  slotPills.length > 0
                    ? `<div class="cls-sched-list">${slotPills
                        .map((txt) => `<span class="cls-sched-pill">${escapeHtml(txt)}</span>`)
                        .join('')}</div>`
                    : '-'
                }
              </div>
            </div>
          </div>
          <div class="cls-meta-item">
            <span class="cls-meta-ico">${CLS_SVG.mapPin}</span>
            <div>
              <div class="cls-meta-lbl">${escapeHtml(t('clsColPlace'))}</div>
              <div class="cls-meta-val">
                ${
                  cls.location || cls.room
                    ? `<div class="cls-cell-stack">
                        ${cls.location ? `<span>${escapeHtml(cls.location)}</span>` : ''}
                        ${cls.room ? `<span class="cls-cell-sub">${escapeHtml(cls.room)}</span>` : ''}
                      </div>`
                    : '-'
                }
              </div>
            </div>
          </div>
          <div class="cls-meta-item">
            <span class="cls-meta-ico">${CLS_SVG.calendar}</span>
            <div>
              <div class="cls-meta-lbl">${escapeHtml(`${t('clsFieldStartDate')} - ${t('clsFieldEndDate')}`)}</div>
              <div class="cls-meta-val">${escapeHtml(dates)}</div>
            </div>
          </div>
        </div>
        <div class="cls-stats-strip">
          <div class="cls-stat-card">
            <span class="cls-meta-ico">${CLS_SVG.checkCircle}</span>
            <div class="cls-stat-body">
              <div class="cls-stat-head">
                <span class="cls-meta-lbl">${escapeHtml(t('clsAttRate'))}</span>
                <strong class="cls-stat-val">${attPct}</strong>
              </div>
              <div class="cls-stat-break">
                ${
                  classStats.total > 0
                    ? `${escapeHtml(t('clsAttOnTime'))} ${classStats.att.on_time} · ${escapeHtml(t('clsAttLate'))} ${classStats.att.late} · ${escapeHtml(t('clsAttAbsent'))} ${classStats.att.absent}`
                    : escapeHtml(t('clsNoAttRecords'))
                }
              </div>
            </div>
          </div>
          <div class="cls-stat-card">
            <span class="cls-meta-ico">${CLS_SVG.clipboardCheck}</span>
            <div class="cls-stat-body">
              <div class="cls-stat-head">
                <span class="cls-meta-lbl">${escapeHtml(t('clsHwRate'))}</span>
                <strong class="cls-stat-val">${hwPct}</strong>
              </div>
              <div class="cls-stat-break">
                ${
                  classStats.total > 0
                    ? `${escapeHtml(t('clsHwOnTime'))} ${classStats.hw.on_time} · ${escapeHtml(t('clsHwLate'))} ${classStats.hw.late} · ${escapeHtml(t('clsHwUnsubmitted'))} ${classStats.hw.unsubmitted}`
                    : escapeHtml(t('clsNoAttRecords'))
                }
              </div>
            </div>
          </div>
          <div class="cls-stat-card">
            <span class="cls-meta-ico">${CLS_SVG.wallet}</span>
            <div class="cls-stat-body">
              <div class="cls-stat-head">
                <span class="cls-meta-lbl">${escapeHtml(t('clsTuitionCollected'))}</span>
                <strong class="cls-stat-val">${tuiVal}</strong>
              </div>
              <div class="cls-stat-break">${escapeHtml(tuiAmtSub)}</div>
            </div>
          </div>
        </div>
        ${cls.note ? `<div class="cls-detail-note"><strong>${escapeHtml(t('clsFieldNote'))}:</strong> ${escapeHtml(cls.note)}</div>` : ''}
      </section>
    `;
  }

  function render() {
    if (unmounted) return;
    const selCls = getSelectedClass();
    const activeFilterCount = filterRules.filter((r) => String(r.value || '').trim().length > 0).length;
    const isStudentView = Boolean(selCls && activeTab === 'classes') || activeTab === 'students';
    const isScoresView = activeTab === 'scores';
    const primaryBtnLabel = isScoresView
      ? t('clsAddScore')
      : isStudentView
        ? t('clsAddStudent')
        : t('clsNewClass');
    const searchPh = isScoresView
      ? t('clsSearchScoresPh')
      : isStudentView
        ? t('clsSearchStudentsPh')
        : t('clsSearchClassesPh');

    const scoreClassOptions = [
      { value: '', label: t('clsAllClasses') },
      ...classes.map((c) => ({ value: c.id, label: `${c.name} (@${c.code || 'CLS'})` }))
    ];
    const scoreSkillOptions = getSkillFilterOptions();

    rootEl.innerHTML = `
      <div class="cls-shell">
        <header class="cls-topbar">
          <div class="cls-topbar-left">
            <button type="button" class="cls-btn-outline cls-btn-sm" id="cls-back-lib-btn">
              ${CLS_SVG.back}
              <span>${escapeHtml(t('clsBackToLibrary'))}</span>
            </button>
            <div class="cls-brand-title">
              <h1>${escapeHtml(t('clsTitle'))}</h1>
              <span class="cls-summary-pill">${escapeHtml(t('clsCountSummary', { classes: classes.length, students: students.length }))}</span>
            </div>
          </div>
          <div class="cls-topbar-right">
            <div class="theme-swatch-row note-r-swatches" role="group" aria-label="Theme">
              ${THEMES.map(
                (th) => `
                  <button
                    type="button"
                    class="theme-swatch-btn ${activeTheme === th.id ? 'is-active' : ''}"
                    data-cls-theme="${escapeHtml(th.id)}"
                    style="--sw-accent:${th.accent};--sw-paper:${th.paper};"
                    title="${escapeHtml(th.label)}"
                    aria-label="${escapeHtml(th.label)}"
                  ></button>
                `
              ).join('')}
            </div>
            ${renderLangToggleButton({ id: 'cls-lang-btn' })}
            <button
              type="button"
              class="note-top-apollo apollo-trigger-btn"
              id="cls-apollo-btn"
              title="${escapeHtml(t('apolloTitle'))}"
              aria-label="${escapeHtml(t('apolloFull'))}"
              aria-expanded="${apolloCopilot?.isOpen?.() ? 'true' : 'false'}"
            >
              ${CLS_SVG.apollo}
              <span class="apollo-lbl-full">${escapeHtml(t('apolloFull'))}</span>
              <span class="apollo-lbl-mid">${escapeHtml(t('apolloShort'))}</span>
            </button>
          </div>
        </header>

        <main class="cls-workspace">
          <div class="cls-tabs-row">
            <div class="cls-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="cls-tab ${activeTab === 'classes' ? 'is-active' : ''}"
                data-cls-tab="classes"
                aria-selected="${activeTab === 'classes'}"
              >
                <span>${escapeHtml(t('clsTabClasses'))}</span>
                <span class="cls-tab-count">${classes.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                class="cls-tab ${activeTab === 'students' ? 'is-active' : ''}"
                data-cls-tab="students"
                aria-selected="${activeTab === 'students'}"
              >
                <span>${escapeHtml(t('clsTabStudents'))}</span>
                <span class="cls-tab-count">${students.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                class="cls-tab ${activeTab === 'scores' ? 'is-active' : ''}"
                data-cls-tab="scores"
                aria-selected="${activeTab === 'scores'}"
              >
                <span>${escapeHtml(t('clsTabScores'))}</span>
                <span class="cls-tab-count">${scores.length}</span>
              </button>
            </div>
            ${
              selCls && activeTab === 'classes'
                ? `<nav class="cls-crumb" aria-label="Breadcrumb">
                    <button type="button" class="cls-crumb-link" id="cls-crumb-all">${escapeHtml(t('clsAllClasses'))}</button>
                    <span class="cls-crumb-sep">${CLS_SVG.chevronRight}</span>
                    <span class="cls-crumb-cur">${escapeHtml(selCls.name)}</span>
                  </nav>`
                : ''
            }
          </div>

          ${selCls && activeTab === 'classes' ? renderClassDetailCardHtml(selCls) : ''}

          ${
            selCls && activeTab === 'classes'
              ? (() => {
                  const classStuCount = students.filter((s) => Array.isArray(s.classIds) && s.classIds.includes(selCls.id)).length;
                  const classTuiCount = tuition.filter((tu) => tu.classId === selCls.id).length;
                  return `
                    <div class="cls-subtabs" role="tablist">
                      <button type="button" role="tab" class="cls-subtab-btn ${classDetailSubTab === 'students' ? 'is-active' : ''}" data-cls-subtab="students" aria-selected="${classDetailSubTab === 'students'}">
                        <span>${escapeHtml(t('clsTabStudents'))}</span>
                        <span class="cls-tab-count">${classStuCount}</span>
                      </button>
                      <button type="button" role="tab" class="cls-subtab-btn ${classDetailSubTab === 'tuition' ? 'is-active' : ''}" data-cls-subtab="tuition" aria-selected="${classDetailSubTab === 'tuition'}">
                        <span>${escapeHtml(t('clsTuition'))}</span>
                        <span class="cls-tab-count">${classTuiCount}</span>
                      </button>
                    </div>
                  `;
                })()
              : ''
          }

          ${
            selCls && activeTab === 'classes' && classDetailSubTab === 'tuition'
              ? ''
              : `<div class="cls-toolbar">
            <div class="cls-search-box">
              <span class="cls-search-ico">${CLS_SVG.search}</span>
              <input type="search" id="cls-search-input" value="${escapeHtml(searchQuery)}" placeholder="${escapeHtml(searchPh)}" autocomplete="off">
            </div>

            ${
              isScoresView
                ? `<div class="cls-toolbar-dd-row">
                    ${renderDkDropdownHtml({
                      id: 'score-filter-class',
                      value: scoreClassFilter,
                      options: scoreClassOptions,
                      placeholder: t('clsAllClasses')
                    })}
                    ${renderDkDropdownHtml({
                      id: 'score-filter-skill',
                      value: scoreSkillFilter,
                      options: scoreSkillOptions,
                      placeholder: t('clsAllSkills')
                    })}
                  </div>`
                : ''
            }

            <div class="cls-toolbar-right">
              <div class="cls-filter-anchor">
                <button type="button" class="cls-btn-outline ${activeFilterCount > 0 || filterOpen ? 'is-active' : ''}" id="cls-filter-btn">
                  ${CLS_SVG.filter}
                  <span>${escapeHtml(activeFilterCount > 0 ? `${t('clsFilter')} (${activeFilterCount})` : t('clsFilter'))}</span>
                </button>
                ${renderFilterPopoverHtml()}
              </div>
              <span class="cls-tool-divider" aria-hidden="true"></span>
              ${
                selCls && activeTab === 'classes'
                  ? `<button type="button" class="cls-btn-outline" id="cls-tb-edit-btn">
                      ${CLS_SVG.edit}
                      <span>${escapeHtml(t('edit'))}</span>
                    </button>`
                  : ''
              }
              <button type="button" class="cls-btn-primary" id="cls-primary-add-btn">
                ${CLS_SVG.plus}
                <span>${escapeHtml(primaryBtnLabel)}</span>
              </button>
            </div>
          </div>`
          }

          <div id="cls-table-container">
            ${renderMainTableArea()}
          </div>
        </main>

        <div class="cls-drawer-backdrop" id="cls-drawer-backdrop" ${activeDrawer ? '' : 'hidden'}>
          <aside class="cls-drawer-panel" id="cls-drawer-panel" role="dialog" aria-modal="true"></aside>
        </div>
      </div>
    `;

    syncApolloContext();
    bindWorkspaceEvents();
    if (activeDrawer) {
      const panel = rootEl.querySelector('#cls-drawer-panel');
      if (panel) {
        if (activeDrawer === 'class') panel.innerHTML = renderClassDrawerBody();
        else if (activeDrawer === 'student') panel.innerHTML = renderStudentDrawerBody();
        else if (activeDrawer === 'enroll') panel.innerHTML = renderEnrollDrawerBody();
        else if (activeDrawer === 'score') panel.innerHTML = renderScoreDrawerBody();
        else if (activeDrawer === 'attendance') panel.innerHTML = renderAttendanceDrawerBody();
        bindDrawerEvents();
      }
    }
  }

  function refreshTableOnly() {
    const container = rootEl.querySelector('#cls-table-container');
    if (container) {
      container.innerHTML = renderMainTableArea();
      bindTableEvents();
    }
    const filterBtn = rootEl.querySelector('#cls-filter-btn');
    if (filterBtn) {
      const activeFilterCount = filterRules.filter((r) => String(r.value || '').trim().length > 0).length;
      filterBtn.classList.toggle('is-active', activeFilterCount > 0 || filterOpen);
      const span = filterBtn.querySelector('span');
      if (span) span.textContent = activeFilterCount > 0 ? `${t('clsFilter')} (${activeFilterCount})` : t('clsFilter');
    }
  }

  function bindTableEvents() {
    rootEl.querySelectorAll('[data-open-class]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-no-row-nav]')) return;
        selectedClassId = row.dataset.openClass || '';
        tuitionFormDraft = { studentId: '', periodLabel: '', amount: '', dueDate: '', status: 'unpaid' };
        expandedStudentId = '';
        classDetailSubTab = 'students';
        filterRules = [];
        searchQuery = '';
        closeDrawer();
        onSelectClassUrl?.(selectedClassId);
        render();
      });
    });

    rootEl.querySelectorAll('[data-edit-class]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cls = classes.find((c) => c.id === btn.dataset.editClass);
        if (cls) openClassDrawer(cls);
      });
    });

    rootEl.querySelectorAll('[data-del-class]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const cls = classes.find((c) => c.id === btn.dataset.delClass);
        if (!cls) return;
        if (!window.confirm(t('clsConfirmDeleteClass', { name: cls.name }))) return;
        try {
          const res = await deleteClassItem(cls.id);
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          if (selectedClassId === cls.id) {
            selectedClassId = '';
            onSelectClassUrl?.('');
          }
          render();
        } catch (err) {
          window.alert(err?.message || 'Error');
        }
      });
    });

    rootEl.querySelectorAll('[data-jump-class]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedClassId = btn.dataset.jumpClass || '';
        tuitionFormDraft = { studentId: '', periodLabel: '', amount: '', dueDate: '', status: 'unpaid' };
        expandedStudentId = '';
        classDetailSubTab = 'students';
        activeTab = 'classes';
        filterRules = [];
        searchQuery = '';
        onSelectClassUrl?.(selectedClassId);
        render();
      });
    });

    rootEl.querySelectorAll('[data-edit-stu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = students.find((s) => s.id === btn.dataset.editStu);
        if (st) openStudentDrawer(st);
      });
    });

    rootEl.querySelectorAll('[data-del-stu]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const st = students.find((s) => s.id === btn.dataset.delStu);
        if (!st) return;
        if (!window.confirm(t('clsConfirmDeleteStudent', { name: st.name }))) return;
        try {
          const res = await deleteStudentItem(st.id);
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          render();
        } catch (err) {
          window.alert(err?.message || 'Error');
        }
      });
    });

    rootEl.querySelectorAll('[data-remove-stu-from]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const st = students.find((s) => s.id === btn.dataset.removeStuFrom);
        const selCls = getSelectedClass();
        if (!st || !selCls) return;
        try {
          const res = await saveStudentItem({
            ...st,
            classIds: (st.classIds || []).filter((cid) => cid !== selCls.id)
          });
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          render();
        } catch (err) {
          window.alert(err?.message || 'Error');
        }
      });
    });

    rootEl.querySelectorAll('[data-edit-score]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sc = scores.find((x) => x.id === btn.dataset.editScore);
        if (sc) openScoreDrawer(sc);
      });
    });

    rootEl.querySelectorAll('tr[data-toggle-stu-acc]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select, .dk-dd')) return;
        const sid = row.dataset.toggleStuAcc || '';
        if (!sid) return;
        expandedStudentId = expandedStudentId === sid ? '' : sid;
        inlineLogDraft = { date: todayDisplayDate(), attendance: 'on_time', homework: 'on_time', note: '' };
        refreshTableOnly();
      });
    });

    rootEl.querySelector('#cls-inline-att-date')?.addEventListener('input', (e) => {
      inlineLogDraft.date = e.target.value;
    });
    rootEl.querySelector('#cls-inline-att-note')?.addEventListener('input', (e) => {
      inlineLogDraft.note = e.target.value;
    });

    rootEl.querySelectorAll('[data-inline-att]').forEach((btn) => {
      btn.addEventListener('click', () => {
        inlineLogDraft.attendance = btn.dataset.inlineAtt || 'on_time';
        refreshTableOnly();
      });
    });

    rootEl.querySelectorAll('[data-inline-hw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        inlineLogDraft.homework = btn.dataset.inlineHw || 'on_time';
        refreshTableOnly();
      });
    });

    rootEl.querySelectorAll('[data-inline-att-save]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const selCls = getSelectedClass();
        const studentId = btn.dataset.inlineAttSave || '';
        if (!selCls || !studentId || inlineLogBusy) return;
        const dateRaw = String(rootEl.querySelector('#cls-inline-att-date')?.value || inlineLogDraft.date || '').trim();
        const dateIso = parseDisplayDateToIso(dateRaw);
        if (dateRaw && !dateIso) {
          window.alert(getLang() === 'vi' ? 'Ngày không hợp lệ (dd/mm/yyyy).' : 'Invalid date format (dd/mm/yyyy).');
          return;
        }
        const noteVal = String(rootEl.querySelector('#cls-inline-att-note')?.value || inlineLogDraft.note || '').trim();
        inlineLogBusy = true;
        refreshTableOnly();
        try {
          const res = await saveAttendanceItem({
            classId: selCls.id,
            studentId,
            date: dateIso,
            attendance: inlineLogDraft.attendance,
            homework: inlineLogDraft.homework,
            note: noteVal
          });
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          inlineLogDraft = { date: dateRaw || todayDisplayDate(), attendance: 'on_time', homework: 'on_time', note: '' };
          inlineLogBusy = false;
          render();
        } catch (err) {
          inlineLogBusy = false;
          window.alert(err?.message || 'Cannot save attendance record.');
          refreshTableOnly();
        }
      });
    });

    rootEl.querySelectorAll('[data-del-att]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const attId = btn.dataset.delAtt || '';
        if (!attId) return;
        try {
          const res = await deleteAttendanceItem(attId);
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          render();
        } catch (err) {
          window.alert(err?.message || 'Cannot delete attendance record.');
        }
      });
    });

    const tuitionFormEl = rootEl.querySelector('#cls-tuition-form');
    if (tuitionFormEl) {
      rootEl.querySelector('#cls-tui-period')?.addEventListener('input', (e) => {
        tuitionFormDraft.periodLabel = e.target.value;
      });
      rootEl.querySelector('#cls-tui-amount')?.addEventListener('input', (e) => {
        tuitionFormDraft.amount = e.target.value;
      });
      rootEl.querySelector('#cls-tui-due')?.addEventListener('input', (e) => {
        tuitionFormDraft.dueDate = e.target.value;
      });

      bindDkDropdownsIn(tuitionFormEl, (ddId, val) => {
        if (ddId === 'cls-tui-student-dd') {
          tuitionFormDraft.studentId = val;
          if (val === 'all') tuitionFormDraft.status = 'unpaid';
          refreshTableOnly();
        } else if (ddId === 'cls-tui-status-dd') {
          tuitionFormDraft.status = val || 'unpaid';
          refreshTableOnly();
        }
      });

      tuitionFormEl.querySelectorAll('[data-open-cal="tuition-due"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openCalTarget = openCalTarget === 'tuition-due' ? '' : 'tuition-due';
          if (openCalTarget) {
            const curIso = parseDisplayDateToIso(tuitionFormDraft.dueDate);
            const seed = curIso ? new Date(`${curIso}T00:00:00`) : new Date();
            calViewYear = seed.getFullYear();
            calViewMonth = seed.getMonth();
          }
          refreshTableOnly();
        });
      });

      tuitionFormEl.querySelector('[data-cal-pop]')?.addEventListener('click', (e) => e.stopPropagation());
      tuitionFormEl.querySelectorAll('[data-cal-nav]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const step = Number(btn.dataset.calNav || 0);
          const shifted = new Date(calViewYear, calViewMonth + step, 1);
          calViewYear = shifted.getFullYear();
          calViewMonth = shifted.getMonth();
          refreshTableOnly();
        });
      });
      tuitionFormEl.querySelectorAll('[data-cal-pick="tuition-due"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          tuitionFormDraft.dueDate = btn.dataset.calVal || '';
          openCalTarget = '';
          refreshTableOnly();
        });
      });

      tuitionFormEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const selCls = getSelectedClass();
        if (!selCls || tuitionBusy) return;
        const classStudents = students.filter((st) => Array.isArray(st.classIds) && st.classIds.includes(selCls.id));
        const studentId = resolveTuitionStudentId(classStudents);
        const periodLabel = String(rootEl.querySelector('#cls-tui-period')?.value || tuitionFormDraft.periodLabel || '').trim();
        const billingUnit = computeBillingUnitAmount(selCls);
        if (billingUnit.missingField || billingUnit.billAmount <= 0) {
          window.alert(t(billingUnit.warningKey || 'clsNeedTotalFee'));
          return;
        }
        const amount = billingUnit.billAmount;
        const dueRaw = String(rootEl.querySelector('#cls-tui-due')?.value || tuitionFormDraft.dueDate || '').trim();
        const dueIso = parseDisplayDateToIso(dueRaw);
        if (dueRaw && !dueIso) {
          window.alert(getLang() === 'vi' ? 'Ngày không hợp lệ (dd/mm/yyyy).' : 'Invalid date format (dd/mm/yyyy).');
          return;
        }
        const status = tuitionFormDraft.status || 'unpaid';
        tuitionBusy = true;
        refreshTableOnly();
        try {
          const payload = { classId: selCls.id, periodLabel, amount, dueDate: dueIso };
          const res = studentId === 'all'
            ? await saveTuitionBatch(payload)
            : await saveTuitionItem({ ...payload, studentId, status });
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          if (studentId === 'all') {
            window.alert(t('clsBatchResult', { created: res.created, skipped: res.skipped }));
          }
          tuitionFormDraft = { studentId, periodLabel: '', amount: '', dueDate: '', status: 'unpaid' };
          openCalTarget = '';
          tuitionBusy = false;
          render();
        } catch (err) {
          tuitionBusy = false;
          window.alert(err?.message || 'Cannot save tuition record.');
          refreshTableOnly();
        }
      });
    }

    rootEl.querySelectorAll('[data-tui-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.tuiToggle || '';
        const nextStatus = btn.dataset.tuiNext || 'paid';
        if (!id) return;
        try {
          const res = await updateTuitionStatusItem(id, nextStatus);
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          render();
        } catch (err) {
          window.alert(err?.message || 'Cannot update tuition status.');
        }
      });
    });

    rootEl.querySelectorAll('[data-del-tui]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delTui || '';
        if (!id) return;
        try {
          const res = await deleteTuitionItem(id);
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          if (Array.isArray(res.discounts)) discounts = res.discounts;
          if (Array.isArray(res.refunds)) refunds = res.refunds;
          render();
        } catch (err) {
          window.alert(err?.message || 'Cannot delete tuition record.');
        }
      });
    });

    const periodFilterWrap = rootEl.querySelector('.cls-tui-period-filter');
    if (periodFilterWrap) {
      bindDkDropdownsIn(periodFilterWrap, (ddId, val) => {
        if (ddId === 'cls-tui-period-filter-dd') {
          tuitionPeriodFilter = val || '';
          refreshTableOnly();
        }
      });
    }

    const discountFormEl = rootEl.querySelector('#cls-discount-form');
    if (discountFormEl) {
      bindDkDropdownsIn(discountFormEl, (ddId, val) => {
        if (ddId === 'cls-disc-unit-dd') {
          discountFormDraft.unit = val === 'percent' ? 'percent' : 'amount';
          refreshTableOnly();
        } else if (ddId === 'cls-disc-rec-dd') {
          discountFormDraft.recurrenceMode = val || 'every_course';
          refreshTableOnly();
        }
      });
      discountFormEl.querySelector('#cls-disc-val')?.addEventListener('input', (e) => {
        discountFormDraft.value = e.target.value;
      });
      discountFormEl.querySelector('#cls-disc-val')?.addEventListener('change', () => refreshTableOnly());
      discountFormEl.querySelector('#cls-disc-int')?.addEventListener('input', (e) => {
        discountFormDraft.recurrenceInterval = e.target.value;
      });
      discountFormEl.querySelector('#cls-disc-int')?.addEventListener('change', () => refreshTableOnly());
      discountFormEl.querySelector('#cls-disc-reason')?.addEventListener('input', (e) => {
        discountFormDraft.reason = e.target.value;
      });
      discountFormEl.querySelector('#cls-disc-all')?.addEventListener('change', (e) => {
        discountFormDraft.applyAll = Boolean(e.target.checked);
        refreshTableOnly();
      });
      discountFormEl.querySelectorAll('[data-disc-stu]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const sid = chip.dataset.discStu || '';
          if (!sid) return;
          const set = new Set(discountFormDraft.studentIds);
          if (set.has(sid)) set.delete(sid);
          else set.add(sid);
          discountFormDraft.studentIds = Array.from(set);
          refreshTableOnly();
        });
      });
      discountFormEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const selCls = getSelectedClass();
        if (!selCls || adjBusy) return;
        const value = Number(discountFormEl.querySelector('#cls-disc-val')?.value || discountFormDraft.value || 0);
        const interval = Number(discountFormEl.querySelector('#cls-disc-int')?.value || discountFormDraft.recurrenceInterval || 1);
        const reason = String(discountFormEl.querySelector('#cls-disc-reason')?.value || discountFormDraft.reason || '').trim();
        adjBusy = true;
        refreshTableOnly();
        try {
          const res = await saveDiscountItem({
            classId: selCls.id,
            unit: discountFormDraft.unit,
            value,
            recurrenceMode: discountFormDraft.recurrenceMode,
            recurrenceInterval: interval,
            applyAll: discountFormDraft.applyAll,
            studentIds: discountFormDraft.studentIds,
            reason
          });
          if (Array.isArray(res.discounts)) discounts = res.discounts;
          if (Array.isArray(res.refunds)) refunds = res.refunds;
          discountFormDraft = {
            unit: 'amount',
            value: '',
            recurrenceMode: 'every_course',
            recurrenceInterval: '1',
            applyAll: true,
            studentIds: [],
            reason: ''
          };
          adjBusy = false;
          render();
        } catch (err) {
          adjBusy = false;
          window.alert(err?.message || 'Cannot save discount.');
          refreshTableOnly();
        }
      });
    }

    rootEl.querySelectorAll('[data-disc-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.discToggle || '';
        const nextActive = btn.dataset.discNext === '1';
        if (!id) return;
        try {
          const res = await toggleDiscountItem(id, nextActive);
          if (Array.isArray(res.discounts)) discounts = res.discounts;
          render();
        } catch (err) {
          window.alert(err?.message || 'Cannot update discount.');
        }
      });
    });

    rootEl.querySelectorAll('[data-del-disc]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delDisc || '';
        if (!id) return;
        try {
          const res = await deleteDiscountItem(id);
          if (Array.isArray(res.discounts)) discounts = res.discounts;
          render();
        } catch (err) {
          window.alert(err?.message || 'Cannot delete discount.');
        }
      });
    });

    const refundFormEl = rootEl.querySelector('#cls-refund-form');
    if (refundFormEl) {
      bindDkDropdownsIn(refundFormEl, (ddId, val) => {
        if (ddId === 'cls-ref-unit-dd') {
          refundFormDraft.unit = val === 'percent' ? 'percent' : 'amount';
          refreshTableOnly();
        }
      });
      refundFormEl.querySelector('#cls-ref-val')?.addEventListener('input', (e) => {
        refundFormDraft.value = e.target.value;
      });
      refundFormEl.querySelector('#cls-ref-val')?.addEventListener('change', () => refreshTableOnly());
      refundFormEl.querySelector('#cls-ref-sessions')?.addEventListener('input', (e) => {
        refundFormDraft.sessionsCount = e.target.value;
      });
      refundFormEl.querySelector('#cls-ref-sessions')?.addEventListener('change', () => refreshTableOnly());
      refundFormEl.querySelector('#cls-ref-period')?.addEventListener('input', (e) => {
        refundFormDraft.periodLabel = e.target.value;
      });
      refundFormEl.querySelectorAll('[data-open-cal="refund-date"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openCalTarget = openCalTarget === 'refund-date' ? '' : 'refund-date';
          if (openCalTarget) {
            const curIso = parseDisplayDateToIso(refundFormDraft.refundDate);
            const seed = curIso ? new Date(`${curIso}T00:00:00`) : new Date();
            calViewYear = seed.getFullYear();
            calViewMonth = seed.getMonth();
          }
          refreshTableOnly();
        });
      });
      refundFormEl.querySelector('[data-cal-pop]')?.addEventListener('click', (e) => e.stopPropagation());
      refundFormEl.querySelectorAll('[data-cal-nav]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const step = Number(btn.dataset.calNav || 0);
          const shifted = new Date(calViewYear, calViewMonth + step, 1);
          calViewYear = shifted.getFullYear();
          calViewMonth = shifted.getMonth();
          refreshTableOnly();
        });
      });
      refundFormEl.querySelectorAll('[data-cal-pick="refund-date"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          refundFormDraft.refundDate = btn.dataset.calVal || '';
          openCalTarget = '';
          refreshTableOnly();
        });
      });
      refundFormEl.querySelector('#cls-ref-reason')?.addEventListener('input', (e) => {
        refundFormDraft.reason = e.target.value;
      });
      refundFormEl.querySelector('#cls-ref-all')?.addEventListener('change', (e) => {
        refundFormDraft.applyAll = Boolean(e.target.checked);
        refreshTableOnly();
      });
      refundFormEl.querySelectorAll('[data-ref-stu]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const sid = chip.dataset.refStu || '';
          if (!sid) return;
          const set = new Set(refundFormDraft.studentIds);
          if (set.has(sid)) set.delete(sid);
          else set.add(sid);
          refundFormDraft.studentIds = Array.from(set);
          refreshTableOnly();
        });
      });
      refundFormEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const selCls = getSelectedClass();
        if (!selCls || adjBusy) return;
        const value = Number(refundFormEl.querySelector('#cls-ref-val')?.value || refundFormDraft.value || 0);
        const sessionsCount = Number(refundFormEl.querySelector('#cls-ref-sessions')?.value || refundFormDraft.sessionsCount || 0);
        const periodLabel = String(refundFormEl.querySelector('#cls-ref-period')?.value || refundFormDraft.periodLabel || '').trim();
        const dateRaw = String(refundFormEl.querySelector('#cls-ref-date')?.value || refundFormDraft.refundDate || '').trim();
        const refundDate = parseDisplayDateToIso(dateRaw);
        if (dateRaw && !refundDate) {
          window.alert(getLang() === 'vi' ? 'Ngày không hợp lệ (dd/mm/yyyy).' : 'Invalid date format (dd/mm/yyyy).');
          return;
        }
        const reason = String(refundFormEl.querySelector('#cls-ref-reason')?.value || refundFormDraft.reason || '').trim();
        adjBusy = true;
        refreshTableOnly();
        try {
          const res = await saveRefundItem({
            classId: selCls.id,
            unit: refundFormDraft.unit,
            value,
            sessionsCount,
            periodLabel,
            refundDate,
            applyAll: refundFormDraft.applyAll,
            studentIds: refundFormDraft.studentIds,
            reason
          });
          if (Array.isArray(res.refunds)) refunds = res.refunds;
          refundFormDraft = {
            unit: 'amount',
            value: '',
            sessionsCount: '',
            periodLabel: tuitionPeriodFilter,
            refundDate: '',
            applyAll: true,
            studentIds: [],
            reason: ''
          };
          adjBusy = false;
          render();
        } catch (err) {
          adjBusy = false;
          window.alert(err?.message || 'Cannot save refund.');
          refreshTableOnly();
        }
      });
    }

    rootEl.querySelectorAll('[data-del-ref]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delRef || '';
        if (!id) return;
        try {
          const res = await deleteRefundItem(id);
          if (Array.isArray(res.refunds)) refunds = res.refunds;
          render();
        } catch (err) {
          window.alert(err?.message || 'Cannot delete refund.');
        }
      });
    });

    rootEl.querySelectorAll('[data-del-score]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sc = scores.find((x) => x.id === btn.dataset.delScore);
        if (!sc) return;
        const st = students.find((s) => s.id === sc.studentId);
        const msg = t('clsConfirmDeleteScore', {
          subject: sc.subject || '',
          score: sc.score || '',
          student: st?.name || sc.studentId
        });
        if (!window.confirm(msg)) return;
        try {
          const res = await deleteScoreItem(sc.id);
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          render();
        } catch (err) {
          window.alert(err?.message || 'Error');
        }
      });
    });
  }

  function bindDkDropdownsIn(scopeEl, onPick) {
    if (!scopeEl) return;
    scopeEl.querySelectorAll('[data-dd-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const ddId = trigger.dataset.ddTrigger;
        const wrap = trigger.closest('.dk-dd');
        const nextOpen = openDropdownId === ddId ? '' : ddId;
        openDropdownId = nextOpen;
        rootEl.querySelectorAll('.dk-dd').forEach((el) => {
          const isMatch = el.dataset.dkDd === nextOpen;
          el.classList.toggle('is-open', isMatch);
          el.querySelector('[data-dd-trigger]')?.setAttribute('aria-expanded', String(isMatch));
        });
        if (!wrap) return;
      });
    });

    scopeEl.querySelectorAll('[data-dd-pick]').forEach((lbl) => {
      lbl.addEventListener('click', (e) => {
        e.stopPropagation();
        const ddId = lbl.dataset.ddPick;
        const val = lbl.dataset.ddVal ?? '';
        openDropdownId = '';
        onPick?.(ddId, val);
      });
    });
  }

  function bindFilterEvents() {
    rootEl.querySelector('#cls-filter-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      filterOpen = !filterOpen;
      if (filterOpen && filterRules.length === 0) {
        const defaultField = getFilterFieldOptions()[0]?.value || 'name';
        filterRules = [{ id: makeRuleId(), join: 'and', field: defaultField, op: 'contains', value: '' }];
      }
      render();
      rootEl.querySelector('.cls-filter-val')?.focus();
    });

    const popEl = rootEl.querySelector('#cls-filter-pop');
    popEl?.addEventListener('click', (e) => e.stopPropagation());

    rootEl.querySelector('#cls-add-filter-btn')?.addEventListener('click', () => {
      const defaultField = getFilterFieldOptions()[0]?.value || 'name';
      filterRules.push({ id: makeRuleId(), join: 'and', field: defaultField, op: 'contains', value: '' });
      render();
      const vals = rootEl.querySelectorAll('.cls-filter-val');
      vals[vals.length - 1]?.focus();
    });

    rootEl.querySelector('#cls-clear-filters-btn')?.addEventListener('click', () => {
      filterRules = [];
      filterOpen = false;
      render();
    });

    bindDkDropdownsIn(popEl, (ddId, val) => {
      if (ddId.startsWith('flt-join-')) {
        const rid = ddId.slice('flt-join-'.length);
        const r = filterRules.find((x) => x.id === rid);
        if (r) {
          r.join = val === 'or' ? 'or' : 'and';
          render();
        }
      } else if (ddId.startsWith('flt-field-')) {
        const rid = ddId.slice('flt-field-'.length);
        const r = filterRules.find((x) => x.id === rid);
        if (r) {
          r.field = val;
          render();
        }
      } else if (ddId.startsWith('flt-op-')) {
        const rid = ddId.slice('flt-op-'.length);
        const r = filterRules.find((x) => x.id === rid);
        if (r) {
          r.op = val === 'is' ? 'is' : 'contains';
          render();
        }
      }
    });

    rootEl.querySelectorAll('[data-flt-val]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const r = filterRules.find((x) => x.id === inp.dataset.fltVal);
        if (r) {
          r.value = inp.value;
          refreshTableOnly();
        }
      });
    });

    rootEl.querySelectorAll('[data-flt-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterRules = filterRules.filter((x) => x.id !== btn.dataset.fltDel);
        render();
      });
    });
  }

  function collectScoreFormIntoDraft() {
    if (scoreDrawerMode === 'batch' && !scoreDraft.id) {
      const subEl = rootEl.querySelector('#scr-batch-subject');
      const dateEl = rootEl.querySelector('#scr-batch-date');
      if (subEl) batchDraft.subject = subEl.value;
      if (dateEl) batchDraft.date = dateEl.value;
      rootEl.querySelectorAll('[data-batch-stu]').forEach((rowEl) => {
        const sid = rowEl.dataset.batchStu;
        const scVal = rowEl.querySelector(`[data-batch-score="${sid}"]`)?.value || '';
        const ntVal = rowEl.querySelector(`[data-batch-note="${sid}"]`)?.value || '';
        batchDraft.rows[sid] = { score: scVal, note: ntVal };
      });
      return;
    }
    const subEl = rootEl.querySelector('#scr-form-subject');
    const scrEl = rootEl.querySelector('#scr-form-score');
    const dateEl = rootEl.querySelector('#scr-form-date');
    const noteEl = rootEl.querySelector('#scr-form-note');
    if (subEl) scoreDraft.subject = subEl.value;
    if (scrEl) scoreDraft.score = scrEl.value;
    if (dateEl) scoreDraft.date = dateEl.value;
    if (noteEl) scoreDraft.note = noteEl.value;
  }

  async function submitScoreSingleForm({ addAnother = false } = {}) {
    collectScoreFormIntoDraft();
    const form = rootEl.querySelector('#scr-drawer-form');
    if (form && !form.reportValidity()) return;
    if (!scoreDraft.studentId) {
      drawerError = t('clsPickStudent');
      renderDrawerOnly();
      return;
    }
    const dateRaw = String(scoreDraft.date || '').trim();
    const dateIso = parseDisplayDateToIso(dateRaw);
    if (dateRaw && !dateIso) {
      drawerError = getLang() === 'vi' ? 'Ngày không hợp lệ (dd/mm/yyyy).' : 'Invalid date format (dd/mm/yyyy).';
      renderDrawerOnly();
      return;
    }
    drawerBusy = true;
    drawerError = '';
    renderDrawerOnly();
    try {
      const keepCls = scoreDraft.classId;
      const keepDate = scoreDraft.date;
      const keepSubj = scoreDraft.subject;
      const res = await saveScoreItem({
        ...scoreDraft,
        date: dateIso
      });
      classes = res.classes;
      students = res.students;
      if (Array.isArray(res.scores)) scores = res.scores;
      if (Array.isArray(res.attendance)) attendance = res.attendance;
      if (Array.isArray(res.tuition)) tuition = res.tuition;
      if (addAnother) {
        scoreDraft = createDefaultScoreDraft(keepCls, '');
        scoreDraft.date = keepDate;
        scoreDraft.subject = keepSubj;
        drawerBusy = false;
        render();
        rootEl.querySelector('#scr-form-score')?.focus();
      } else {
        activeDrawer = null;
        drawerBusy = false;
        render();
      }
    } catch (err) {
      drawerBusy = false;
      drawerError = err?.message || 'Cannot save score record.';
      renderDrawerOnly();
    }
  }

  function collectClassFormIntoDraft() {
    classDraft.name = rootEl.querySelector('#cls-form-name')?.value || '';
    classDraft.code = rootEl.querySelector('#cls-form-code')?.value || '';
    classDraft.level = rootEl.querySelector('#cls-form-level')?.value || '';
    classDraft.teacher = rootEl.querySelector('#cls-form-teacher')?.value || '';
    classDraft.syllabus = rootEl.querySelector('#cls-form-syllabus')?.value || '';
    classDraft.startDate = rootEl.querySelector('#cls-form-start')?.value || '';
    classDraft.endDate = rootEl.querySelector('#cls-form-end')?.value || '';
    classDraft.location = rootEl.querySelector('#cls-form-location')?.value || '';
    classDraft.room = rootEl.querySelector('#cls-form-room')?.value || '';
    const feeEl = rootEl.querySelector('#cls-form-fee');
    if (feeEl) classDraft.feeAmount = feeEl.value || '';
    const sessEl = rootEl.querySelector('#cls-form-sessions');
    if (sessEl) classDraft.totalSessions = sessEl.value || '';
    const monthsEl = rootEl.querySelector('#cls-form-months');
    if (monthsEl) classDraft.billingMonths = monthsEl.value || '';
    classDraft.note = rootEl.querySelector('#cls-form-note')?.value || '';
    const archEl = rootEl.querySelector('#cls-form-archived');
    if (archEl) classDraft.archived = Boolean(archEl.checked);
  }

  function collectStudentFormIntoDraft() {
    studentDraft.name = rootEl.querySelector('#stu-form-name')?.value || '';
    studentDraft.age = rootEl.querySelector('#stu-form-age')?.value || '';
    studentDraft.contact = rootEl.querySelector('#stu-form-contact')?.value || '';
    studentDraft.entryLevel = rootEl.querySelector('#stu-form-entry')?.value || '';
    studentDraft.targetLevel = rootEl.querySelector('#stu-form-target')?.value || '';
    studentDraft.note = rootEl.querySelector('#stu-form-note')?.value || '';
  }

  async function submitStudentForm({ addAnother = false } = {}) {
    collectStudentFormIntoDraft();
    const form = rootEl.querySelector('#stu-drawer-form');
    if (form && !form.reportValidity()) return;
    drawerBusy = true;
    drawerError = '';
    renderDrawerOnly();
    try {
      const keepClasses = [...(studentDraft.classIds || [])];
      const res = await saveStudentItem(studentDraft);
      classes = res.classes;
      students = res.students;
      if (addAnother) {
        studentDraft = createDefaultStudentDraft(keepClasses);
        drawerBusy = false;
        render();
        rootEl.querySelector('#stu-form-name')?.focus();
      } else {
        activeDrawer = null;
        drawerBusy = false;
        render();
      }
    } catch (err) {
      drawerBusy = false;
      drawerError = err?.message || 'Cannot save student.';
      renderDrawerOnly();
    }
  }

  function bindDrawerEvents() {
    rootEl.querySelectorAll('[data-drawer-close]').forEach((btn) => {
      btn.addEventListener('click', closeDrawer);
    });

    rootEl.querySelector('#cls-drawer-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'cls-drawer-backdrop') closeDrawer();
    });

    if (activeDrawer === 'class') {
      const bindSuggestPicks = (fieldName) => {
        const slotEl = rootEl.querySelector(`#cls-suggest-slot-${fieldName}`);
        if (!slotEl) return;
        slotEl.querySelectorAll('[data-suggest-pick]').forEach((optBtn) => {
          optBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            const val = optBtn.dataset.suggestVal || '';
            const targetInp = rootEl.querySelector(`#cls-form-${fieldName}`);
            if (targetInp) {
              targetInp.value = val;
              classDraft[fieldName] = val;
            }
            openSuggestField = '';
            slotEl.innerHTML = '';
          });
        });
      };

      const refreshSuggestSlot = (fieldName) => {
        const slotEl = rootEl.querySelector(`#cls-suggest-slot-${fieldName}`);
        if (!slotEl) return;
        const inp = rootEl.querySelector(`#cls-form-${fieldName}`);
        const curVal = inp?.value || '';
        slotEl.innerHTML = renderSuggestMenuHtml(fieldName, curVal);
        bindSuggestPicks(fieldName);
      };

      ['level', 'syllabus'].forEach((fieldName) => {
        const inp = rootEl.querySelector(`#cls-form-${fieldName}`);
        if (!inp) return;
        inp.addEventListener('focus', () => {
          openCalTarget = '';
          openTimeMenuKey = '';
          openSuggestField = fieldName;
          refreshSuggestSlot(fieldName);
        });
        inp.addEventListener('input', () => {
          classDraft[fieldName] = inp.value;
          openSuggestField = fieldName;
          refreshSuggestSlot(fieldName);
        });
        inp.addEventListener('blur', () => {
          setTimeout(() => {
            if (openSuggestField === fieldName) {
              openSuggestField = '';
              refreshSuggestSlot(fieldName);
            }
          }, 120);
        });
        bindSuggestPicks(fieldName);
      });

      rootEl.querySelector('#cls-regen-code-btn')?.addEventListener('click', () => {
        collectClassFormIntoDraft();
        classDraft.code = generateRandomShortCode();
        renderDrawerOnly();
      });

      const formatTypedDateInput = (inp, e) => {
        if (e.inputType && e.inputType.startsWith('delete')) return;
        const digits = inp.value.replace(/\D/g, '').slice(0, 8);
        if (digits.length >= 5) {
          inp.value = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        } else if (digits.length >= 3) {
          inp.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        }
      };

      rootEl.querySelector('#cls-form-start')?.addEventListener('input', (e) => formatTypedDateInput(e.target, e));
      rootEl.querySelector('#cls-form-end')?.addEventListener('input', (e) => formatTypedDateInput(e.target, e));

      bindDkDropdownsIn(rootEl.querySelector('#cls-drawer-panel'), (ddId, val) => {
        if (ddId === 'cls-fee-basis-dd') {
          collectClassFormIntoDraft();
          classDraft.feeBasis = val === 'course' ? 'course' : 'month';
          classDraft.feeCycle = classDraft.feeBasis === 'month' ? 'monthly' : (classDraft.feeCycle || 'course');
          renderDrawerOnly();
        } else if (ddId === 'cls-fee-cycle-dd') {
          collectClassFormIntoDraft();
          classDraft.feeCycle = val || 'course';
          renderDrawerOnly();
        }
      });

      rootEl.querySelectorAll('[data-open-cal]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectClassFormIntoDraft();
          openSuggestField = '';
          openTimeMenuKey = '';
          const targetKey = btn.dataset.openCal;
          if (openCalTarget === targetKey) {
            openCalTarget = '';
          } else {
            openCalTarget = targetKey;
            const curIso = parseDisplayDateToIso(targetKey === 'start' ? classDraft.startDate : classDraft.endDate);
            const seed = curIso ? new Date(`${curIso}T00:00:00`) : new Date();
            calViewYear = seed.getFullYear();
            calViewMonth = seed.getMonth();
          }
          renderDrawerOnly();
        });
      });

      rootEl.querySelector('[data-cal-pop]')?.addEventListener('click', (e) => e.stopPropagation());

      rootEl.querySelectorAll('[data-cal-nav]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectClassFormIntoDraft();
          const step = Number(btn.dataset.calNav || 0);
          const shifted = new Date(calViewYear, calViewMonth + step, 1);
          calViewYear = shifted.getFullYear();
          calViewMonth = shifted.getMonth();
          renderDrawerOnly();
        });
      });

      rootEl.querySelectorAll('[data-cal-pick]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectClassFormIntoDraft();
          const targetKey = btn.dataset.calPick;
          const val = btn.dataset.calVal || '';
          if (targetKey === 'start') classDraft.startDate = val;
          else if (targetKey === 'end') classDraft.endDate = val;
          openCalTarget = '';
          renderDrawerOnly();
        });
      });

      rootEl.querySelectorAll('[data-slot-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          collectClassFormIntoDraft();
          clearDrawerSubPopups();
          const [idxStr, dayId] = btn.dataset.slotDay.split(':');
          const idx = Number(idxStr);
          const slot = classDraft.timeSlots[idx];
          if (!slot) return;
          const isAlreadyOn = Array.isArray(slot.days) && slot.days[0] === dayId;
          slot.days = isAlreadyOn ? [] : [dayId];
          renderDrawerOnly();
        });
      });

      rootEl.querySelectorAll('[data-time-trigger]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectClassFormIntoDraft();
          openSuggestField = '';
          openCalTarget = '';
          const key = btn.dataset.timeTrigger;
          openTimeMenuKey = openTimeMenuKey === key ? '' : key;
          renderDrawerOnly();
          if (openTimeMenuKey) {
            const menu = rootEl.querySelector(`[data-time-menu="${openTimeMenuKey}"]`);
            const chosen = menu?.querySelector('.is-selected') || menu?.querySelector('[data-time-val="3:00 PM"]');
            chosen?.scrollIntoView({ block: 'center' });
          }
        });
      });

      rootEl.querySelectorAll('[data-time-pick]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectClassFormIntoDraft();
          const [idxStr, side] = btn.dataset.timePick.split(':');
          const idx = Number(idxStr);
          const val = btn.dataset.timeVal || '';
          if (classDraft.timeSlots[idx]) {
            if (side === 'start') classDraft.timeSlots[idx].startTime = val;
            else classDraft.timeSlots[idx].endTime = val;
          }
          openTimeMenuKey = '';
          renderDrawerOnly();
        });
      });

      rootEl.querySelector('#cls-drawer-panel')?.addEventListener('click', (e) => {
        if (!e.target.closest('.cls-time-dd-wrap') && !e.target.closest('.cls-date-wrap') && !e.target.closest('.dk-dd')) {
          if (openTimeMenuKey || openCalTarget || openDropdownId) {
            collectClassFormIntoDraft();
            openTimeMenuKey = '';
            openCalTarget = '';
            openDropdownId = '';
            renderDrawerOnly();
          }
        }
      });

      rootEl.querySelector('#cls-add-slot-btn')?.addEventListener('click', () => {
        collectClassFormIntoDraft();
        clearDrawerSubPopups();
        if (classDraft.timeSlots.length < 7) {
          const prev = classDraft.timeSlots[classDraft.timeSlots.length - 1] || {};
          classDraft.timeSlots.push({
            days: [],
            startTime: prev.startTime || '',
            endTime: prev.endTime || ''
          });
          renderDrawerOnly();
        }
      });

      rootEl.querySelectorAll('[data-slot-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          collectClassFormIntoDraft();
          clearDrawerSubPopups();
          const idx = Number(btn.dataset.slotDel);
          classDraft.timeSlots.splice(idx, 1);
          if (classDraft.timeSlots.length === 0) {
            classDraft.timeSlots.push({ days: [], startTime: '', endTime: '' });
          }
          renderDrawerOnly();
        });
      });

      rootEl.querySelector('#cls-drawer-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        collectClassFormIntoDraft();
        clearDrawerSubPopups();
        const startRaw = String(classDraft.startDate || '').trim();
        const endRaw = String(classDraft.endDate || '').trim();
        const startIso = parseDisplayDateToIso(startRaw);
        const endIso = parseDisplayDateToIso(endRaw);
        if ((startRaw && !startIso) || (endRaw && !endIso)) {
          drawerError =
            getLang() === 'vi'
              ? 'Ngày học không hợp lệ (cần đúng định dạng dd/mm/yyyy).'
              : 'Invalid date format (please use dd/mm/yyyy).';
          renderDrawerOnly();
          return;
        }
        drawerBusy = true;
        drawerError = '';
        renderDrawerOnly();
        try {
          const res = await saveClassItem({
            ...classDraft,
            startDate: startIso,
            endDate: endIso
          });
          classes = res.classes;
          students = res.students;
          activeDrawer = null;
          drawerBusy = false;
          render();
        } catch (err) {
          drawerBusy = false;
          drawerError = err?.message || 'Cannot save class.';
          renderDrawerOnly();
        }
      });
    } else if (activeDrawer === 'student') {
      rootEl.querySelectorAll('[data-stu-class-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          collectStudentFormIntoDraft();
          const cid = btn.dataset.stuClassToggle;
          const set = new Set(studentDraft.classIds || []);
          if (set.has(cid)) set.delete(cid);
          else set.add(cid);
          studentDraft.classIds = Array.from(set);
          renderDrawerOnly();
        });
      });

      rootEl.querySelector('#stu-save-next-btn')?.addEventListener('click', () => {
        submitStudentForm({ addAnother: true });
      });

      rootEl.querySelector('#stu-drawer-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        submitStudentForm({ addAnother: false });
      });
    } else if (activeDrawer === 'enroll') {
      rootEl.querySelector('#cls-enroll-search')?.addEventListener('input', (e) => {
        enrollQuery = e.target.value;
        renderDrawerOnly();
        const inp = rootEl.querySelector('#cls-enroll-search');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(enrollQuery.length, enrollQuery.length);
        }
      });

      rootEl.querySelectorAll('[data-enroll-stu]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const st = students.find((s) => s.id === btn.dataset.enrollStu);
          const selCls = getSelectedClass();
          if (!st || !selCls) return;
          drawerBusy = true;
          renderDrawerOnly();
          try {
            const nextIds = Array.from(new Set([...(st.classIds || []), selCls.id]));
            const res = await saveStudentItem({ ...st, classIds: nextIds });
            classes = res.classes;
            students = res.students;
            drawerBusy = false;
            render();
          } catch (err) {
            drawerBusy = false;
            drawerError = err?.message || 'Cannot enroll student.';
            renderDrawerOnly();
          }
        });
      });
    } else if (activeDrawer === 'score') {
      const panelEl = rootEl.querySelector('#cls-drawer-panel');
      bindDkDropdownsIn(panelEl, (ddId, val) => {
        collectScoreFormIntoDraft();
        if (ddId === 'scr-single-class') {
          scoreDraft.classId = val;
          const pool = val ? students.filter((s) => (s.classIds || []).includes(val)) : students;
          if (!pool.some((s) => s.id === scoreDraft.studentId)) {
            scoreDraft.studentId = pool[0]?.id || '';
          }
          renderDrawerOnly();
        } else if (ddId === 'scr-single-student') {
          scoreDraft.studentId = val;
          renderDrawerOnly();
        } else if (ddId === 'scr-batch-class') {
          batchDraft.classId = val;
          renderDrawerOnly();
        }
      });

      rootEl.querySelectorAll('[data-score-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          collectScoreFormIntoDraft();
          clearDrawerSubPopups();
          scoreDrawerMode = btn.dataset.scoreMode === 'batch' ? 'batch' : 'single';
          renderDrawerOnly();
        });
      });

      rootEl.querySelectorAll('[data-pick-skill]').forEach((chip) => {
        chip.addEventListener('click', () => {
          collectScoreFormIntoDraft();
          const sk = chip.dataset.pickSkill || '';
          if (scoreDrawerMode === 'batch' && !scoreDraft.id) {
            batchDraft.subject = sk;
          } else {
            scoreDraft.subject = sk;
          }
          renderDrawerOnly();
        });
      });

      const formatTypedDateInput = (inp, e) => {
        if (e.inputType && e.inputType.startsWith('delete')) return;
        const digits = inp.value.replace(/\D/g, '').slice(0, 8);
        if (digits.length >= 5) {
          inp.value = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        } else if (digits.length >= 3) {
          inp.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        }
      };

      rootEl.querySelector('#scr-form-date')?.addEventListener('input', (e) => formatTypedDateInput(e.target, e));
      rootEl.querySelector('#scr-batch-date')?.addEventListener('input', (e) => formatTypedDateInput(e.target, e));

      rootEl.querySelectorAll('[data-open-cal]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectScoreFormIntoDraft();
          openDropdownId = '';
          const targetKey = btn.dataset.openCal;
          if (openCalTarget === targetKey) {
            openCalTarget = '';
          } else {
            openCalTarget = targetKey;
            const rawVal = targetKey === 'batch' ? batchDraft.date : scoreDraft.date;
            const curIso = parseDisplayDateToIso(rawVal);
            const seed = curIso ? new Date(`${curIso}T00:00:00`) : new Date();
            calViewYear = seed.getFullYear();
            calViewMonth = seed.getMonth();
          }
          renderDrawerOnly();
        });
      });

      rootEl.querySelector('[data-cal-pop]')?.addEventListener('click', (e) => e.stopPropagation());

      rootEl.querySelectorAll('[data-cal-nav]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectScoreFormIntoDraft();
          const step = Number(btn.dataset.calNav || 0);
          const shifted = new Date(calViewYear, calViewMonth + step, 1);
          calViewYear = shifted.getFullYear();
          calViewMonth = shifted.getMonth();
          renderDrawerOnly();
        });
      });

      rootEl.querySelectorAll('[data-cal-pick]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectScoreFormIntoDraft();
          const targetKey = btn.dataset.calPick;
          const val = btn.dataset.calVal || '';
          if (targetKey === 'batch') batchDraft.date = val;
          else scoreDraft.date = val;
          openCalTarget = '';
          renderDrawerOnly();
        });
      });

      rootEl.querySelector('#scr-save-next-btn')?.addEventListener('click', () => {
        submitScoreSingleForm({ addAnother: true });
      });

      rootEl.querySelector('#scr-drawer-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        submitScoreSingleForm({ addAnother: false });
      });

      rootEl.querySelector('#scr-batch-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        collectScoreFormIntoDraft();
        if (!batchDraft.classId) {
          drawerError = t('clsPickClass');
          renderDrawerOnly();
          return;
        }
        const dateRaw = String(batchDraft.date || '').trim();
        const dateIso = parseDisplayDateToIso(dateRaw);
        if (dateRaw && !dateIso) {
          drawerError = getLang() === 'vi' ? 'Ngày không hợp lệ (dd/mm/yyyy).' : 'Invalid date format (dd/mm/yyyy).';
          renderDrawerOnly();
          return;
        }
        const classStudents = students.filter((st) => Array.isArray(st.classIds) && st.classIds.includes(batchDraft.classId));
        const entries = classStudents
          .map((st) => {
            const row = batchDraft.rows[st.id] || {};
            return {
              studentId: st.id,
              score: String(row.score || '').trim(),
              note: String(row.note || '').trim()
            };
          })
          .filter((ent) => ent.score.length > 0);
        if (entries.length === 0) {
          drawerError = t('clsBatchHint');
          renderDrawerOnly();
          return;
        }
        drawerBusy = true;
        drawerError = '';
        renderDrawerOnly();
        try {
          const res = await saveScoresBatch({
            classId: batchDraft.classId,
            date: dateIso,
            subject: batchDraft.subject,
            entries
          });
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          activeDrawer = null;
          drawerBusy = false;
          render();
        } catch (err) {
          drawerBusy = false;
          drawerError = err?.message || 'Cannot save class scores.';
          renderDrawerOnly();
        }
      });
    } else if (activeDrawer === 'attendance') {
      const dateInp = rootEl.querySelector('#cls-att-batch-date');
      dateInp?.addEventListener('input', (e) => {
        const inp = e.target;
        if (!e.inputType || !e.inputType.startsWith('delete')) {
          const digits = inp.value.replace(/\D/g, '').slice(0, 8);
          if (digits.length >= 5) {
            inp.value = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
          } else if (digits.length >= 3) {
            inp.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
          }
        }
        attBatchDraft.date = inp.value;
        if (parseDisplayDateToIso(inp.value)) {
          attBatchDraft.rows = seedBatchAttendanceRows(attBatchDraft.classId, inp.value);
        }
      });

      rootEl.querySelectorAll('[data-open-cal="att-batch"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openCalTarget = openCalTarget === 'att-batch' ? '' : 'att-batch';
          if (openCalTarget) {
            const curIso = parseDisplayDateToIso(attBatchDraft.date);
            const seed = curIso ? new Date(`${curIso}T00:00:00`) : new Date();
            calViewYear = seed.getFullYear();
            calViewMonth = seed.getMonth();
          }
          renderDrawerOnly();
        });
      });
      rootEl.querySelector('[data-cal-pop]')?.addEventListener('click', (e) => e.stopPropagation());
      rootEl.querySelectorAll('[data-cal-nav]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const step = Number(btn.dataset.calNav || 0);
          const shifted = new Date(calViewYear, calViewMonth + step, 1);
          calViewYear = shifted.getFullYear();
          calViewMonth = shifted.getMonth();
          renderDrawerOnly();
        });
      });
      rootEl.querySelectorAll('[data-cal-pick="att-batch"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const val = btn.dataset.calVal || '';
          attBatchDraft.date = val;
          attBatchDraft.rows = seedBatchAttendanceRows(attBatchDraft.classId, val);
          openCalTarget = '';
          renderDrawerOnly();
        });
      });

      rootEl.querySelectorAll('[data-batch-att-stu]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.batchAttStu;
          const val = btn.dataset.batchAttVal || 'on_time';
          if (!attBatchDraft.rows[sid]) attBatchDraft.rows[sid] = { attendance: 'on_time', homework: 'on_time', note: '' };
          attBatchDraft.rows[sid].attendance = val;
          renderDrawerOnly();
        });
      });

      rootEl.querySelectorAll('[data-batch-hw-stu]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.batchHwStu;
          const val = btn.dataset.batchHwVal || 'on_time';
          if (!attBatchDraft.rows[sid]) attBatchDraft.rows[sid] = { attendance: 'on_time', homework: 'on_time', note: '' };
          attBatchDraft.rows[sid].homework = val;
          renderDrawerOnly();
        });
      });

      rootEl.querySelector('#cls-att-batch-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const dateRaw = String(attBatchDraft.date || '').trim();
        const dateIso = parseDisplayDateToIso(dateRaw);
        if (dateRaw && !dateIso) {
          drawerError = getLang() === 'vi' ? 'Ngày không hợp lệ (dd/mm/yyyy).' : 'Invalid date format (dd/mm/yyyy).';
          renderDrawerOnly();
          return;
        }
        const entries = Object.entries(attBatchDraft.rows).map(([studentId, row]) => ({
          studentId,
          attendance: row.attendance || 'on_time',
          homework: row.homework || 'on_time',
          note: row.note || ''
        }));
        drawerBusy = true;
        drawerError = '';
        renderDrawerOnly();
        try {
          const res = await saveAttendanceBatch({
            classId: attBatchDraft.classId,
            date: dateIso,
            entries
          });
          classes = res.classes;
          students = res.students;
          if (Array.isArray(res.scores)) scores = res.scores;
          if (Array.isArray(res.attendance)) attendance = res.attendance;
          if (Array.isArray(res.tuition)) tuition = res.tuition;
          activeDrawer = null;
          drawerBusy = false;
          render();
        } catch (err) {
          drawerBusy = false;
          drawerError = err?.message || 'Cannot save attendance batch.';
          renderDrawerOnly();
        }
      });
    }
  }

  function bindWorkspaceEvents() {
    rootEl.querySelector('#cls-back-lib-btn')?.addEventListener('click', () => {
      onBackToLauncher?.();
    });

    rootEl.querySelectorAll('[data-cls-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTheme = applyTheme(btn.dataset.clsTheme);
        render();
      });
    });

    rootEl.querySelector('#cls-lang-btn')?.addEventListener('click', () => {
      toggleLang();
    });

    rootEl.querySelector('#cls-apollo-btn')?.addEventListener('click', () => {
      apolloCopilot?.toggle();
    });

    rootEl.querySelectorAll('[data-cls-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.dataset.clsTab;
        if (!nextTab || (nextTab === activeTab && !selectedClassId)) return;
        activeTab = nextTab;
        selectedClassId = '';
        expandedStudentId = '';
        classDetailSubTab = 'students';
        filterRules = [];
        filterOpen = false;
        searchQuery = '';
        onSelectClassUrl?.('');
        render();
      });
    });

    rootEl.querySelectorAll('[data-cls-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sub = btn.dataset.clsSubtab === 'tuition' ? 'tuition' : 'students';
        if (sub === classDetailSubTab) return;
        classDetailSubTab = sub;
        render();
      });
    });

    rootEl.querySelector('#cls-crumb-all')?.addEventListener('click', () => {
      selectedClassId = '';
      expandedStudentId = '';
      classDetailSubTab = 'students';
      filterRules = [];
      filterOpen = false;
      searchQuery = '';
      onSelectClassUrl?.('');
      render();
    });

    rootEl.querySelector('#cls-search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      refreshTableOnly();
    });

    const selCls = getSelectedClass();
    rootEl.querySelector('#cls-detail-att-btn')?.addEventListener('click', () => {
      if (selCls) openAttendanceDrawer(selCls);
    });
    rootEl.querySelector('#cls-detail-scores-btn')?.addEventListener('click', () => {
      if (!selCls) return;
      activeTab = 'scores';
      scoreClassFilter = selCls.id;
      selectedClassId = '';
      filterRules = [];
      filterOpen = false;
      searchQuery = '';
      onSelectClassUrl?.('');
      render();
    });
    rootEl.querySelector('#cls-detail-edit-btn')?.addEventListener('click', () => {
      if (selCls) openClassDrawer(selCls);
    });
    rootEl.querySelector('#cls-tb-edit-btn')?.addEventListener('click', () => {
      if (selCls) openClassDrawer(selCls);
    });
    rootEl.querySelector('#cls-detail-enroll-btn')?.addEventListener('click', () => {
      if (selCls) openEnrollDrawer();
    });

    rootEl.querySelector('#cls-primary-add-btn')?.addEventListener('click', () => {
      if (activeTab === 'scores') {
        openScoreDrawer(null, { preClassId: scoreClassFilter });
      } else if (selCls && activeTab === 'classes') {
        openStudentDrawer(null, [selCls.id]);
      } else if (activeTab === 'students') {
        openStudentDrawer(null, []);
      } else {
        openClassDrawer(null);
      }
    });

    bindDkDropdownsIn(rootEl.querySelector('.cls-toolbar-dd-row'), (ddId, val) => {
      if (ddId === 'score-filter-class') {
        scoreClassFilter = val;
        render();
      } else if (ddId === 'score-filter-skill') {
        scoreSkillFilter = val;
        render();
      }
    });

    bindFilterEvents();
    bindTableEvents();
  }

  function handleDocClick() {
    let changed = false;
    if (filterOpen) {
      filterOpen = false;
      changed = true;
    }
    if (!activeDrawer && (openCalTarget === 'tuition-due' || openCalTarget === 'refund-date')) {
      openCalTarget = '';
      changed = true;
    }
    if (openDropdownId) {
      openDropdownId = '';
      rootEl.querySelectorAll('.dk-dd.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('[data-dd-trigger]')?.setAttribute('aria-expanded', 'false');
      });
    }
    if (changed) render();
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      if (openDropdownId) {
        e.preventDefault();
        openDropdownId = '';
        rootEl.querySelectorAll('.dk-dd.is-open').forEach((el) => {
          el.classList.remove('is-open');
          el.querySelector('[data-dd-trigger]')?.setAttribute('aria-expanded', 'false');
        });
      } else if (openTimeMenuKey || openCalTarget || openSuggestField) {
        e.preventDefault();
        if (!activeDrawer) {
          openCalTarget = '';
          refreshTableOnly();
          return;
        }
        if (activeDrawer === 'score') collectScoreFormIntoDraft();
        else if (activeDrawer === 'class') collectClassFormIntoDraft();
        clearDrawerSubPopups();
        renderDrawerOnly();
      } else if (activeDrawer) {
        e.preventDefault();
        closeDrawer();
      } else if (filterOpen) {
        e.preventDefault();
        filterOpen = false;
        render();
      }
    }
  }

  function handleClassesUpdated(e) {
    if (unmounted || !e?.detail) return;
    if (Array.isArray(e.detail.classes)) classes = e.detail.classes;
    if (Array.isArray(e.detail.students)) students = e.detail.students;
    if (Array.isArray(e.detail.scores)) scores = e.detail.scores;
    if (Array.isArray(e.detail.attendance)) attendance = e.detail.attendance;
    if (Array.isArray(e.detail.tuition)) tuition = e.detail.tuition;
    loading = false;
    loadError = '';
    render();
  }

  document.addEventListener('click', handleDocClick);
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('dk-classes-updated', handleClassesUpdated);
  const unsubLang = onLangChange(() => {
    if (!unmounted) render();
  });

  render();
  fetchClassesData()
    .then((data) => {
      if (unmounted) return;
      classes = data.classes;
      students = data.students;
      scores = Array.isArray(data.scores) ? data.scores : [];
      attendance = Array.isArray(data.attendance) ? data.attendance : [];
      tuition = Array.isArray(data.tuition) ? data.tuition : [];
      discounts = Array.isArray(data.discounts) ? data.discounts : [];
      refunds = Array.isArray(data.refunds) ? data.refunds : [];
      loading = false;
      render();
    })
    .catch((err) => {
      if (unmounted) return;
      loading = false;
      loadError = err?.message || 'Cannot load classes.';
      render();
    });

  return function unmountClassesPresenter() {
    unmounted = true;
    document.removeEventListener('click', handleDocClick);
    window.removeEventListener('keydown', handleKeydown);
    window.removeEventListener('dk-classes-updated', handleClassesUpdated);
    unsubLang();
  };
}
