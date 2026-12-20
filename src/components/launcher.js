import { settingsGearSvg } from '../lib/settingsIcon.js';
import { escapeHtml } from '../lib/markdown.js';
import { renderSlideSyntaxGuide } from './slideSyntaxGuide.js';
import { getCustomRootFolders, getPublicDecks, getRootFolderMeta, getSubfolders } from '../lib/decks.js';
import { getAllCourseBooks, fetchAllCourseBooks } from '../lib/books.js';
import { getAllBoards, fetchAllBoards, formatBoardDate } from '../lib/boards.js';
import { getAllNotes, fetchAllNotes, formatNoteDate } from '../lib/notes.js';
import {
  loadTodos,
  addTodo,
  toggleTodo,
  updateTodo,
  deleteTodo,
  isTaskOverdue,
  formatRemindLabel,
  formatRepeatSummary,
  getTodayIsoDate,
  computeRepeatEndDate,
  loadProjects,
  createProject,
  renameProject,
  deleteProject,
  PROJECTS_UPDATED_EVENT
} from '../lib/todos.js';
import {
  renderDkDropdown,
  setDkDropdownValue,
  bindDkDropdowns,
  closeDkDropdownsOutside
} from './dkDropdown.js';
import { mountCalendarView } from './calendar/calendarView.js';
import {
  renderAlertsToggleButton,
  toggleAlertsEnabled,
  ALERTS_UPDATED_EVENT
} from '../lib/notifications.js';
import { getAllQuizzes, getQuizSubfolders, fetchAllQuizzes, formatQuizDate } from '../lib/quizzes.js';
import { VISUAL_RATIOS, getAllVisuals, fetchAllVisuals, formatVisualDate } from '../lib/visuals.js';
import { diagramText, mountDiagramLibrary } from './diagramLibrary.js';
import { getLang, onLangChange, renderLangToggleButton, t, toggleLang } from '../lib/i18n.js';
import { THEMES, applyGrid, applyTheme, getLogoForTheme, getSavedGrid, getSavedTheme, getThemeInfo } from '../lib/themes.js';
import { createDashboardWidgets } from './dashboardWidgets.js';
import { mountApolloStage } from './apolloStage.js';
import { applyCustomAccent, createApolloSettingsHub } from './apolloSettingsHub.js';
import { getApolloSettings } from '../lib/apolloAgentClient.js';
import { mountMailWorkspace } from './mailWorkspace.js';

const ITEMS_PER_PAGE = 8; // 4 columns x 2 rows (4x2)
const PINNED_STORAGE_KEY = 'dk-studio-pinned-folders';
const LAUNCHER_VIEW_STORAGE_KEY = 'dk-studio-launcher-view-v1';
const LEFT_COLLAPSE_STORAGE_KEY = 'dk-left-sidebar-collapsed-v1';
const DEFAULT_PINNED_IDS = ['lesson-decks', 'test-decks', 'course-books', 'notes-boards'];

const FOLDER_ICONS = [
  {
    id: 'folder',
    label: 'Folder',
    svg: '<svg viewBox="0 0 20 20" fill="none"><path d="M2.5 5.4A1.9 1.9 0 0 1 4.4 3.5h3.5l1.6 1.8h6.1a1.9 1.9 0 0 1 1.9 1.9v7.4a1.9 1.9 0 0 1-1.9 1.9H4.4a1.9 1.9 0 0 1-1.9-1.9V5.4Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'book',
    label: 'Book',
    svg: '<svg viewBox="0 0 20 20" fill="none"><path d="M3.5 4.6A2.1 2.1 0 0 1 5.6 2.5h10.9v13.8H5.6a2.1 2.1 0 0 0-2.1 2.1V4.6Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M3.5 16.3A2.1 2.1 0 0 1 5.6 14.2h10.9" stroke="currentColor" stroke-width="1.5"/></svg>'
  },
  {
    id: 'bulb',
    label: 'Bulb',
    svg: '<svg viewBox="0 0 20 20" fill="none"><path d="M7.5 14.8h5M8.2 17.3h3.6M10 2.5a5 5 0 0 0-3.2 8.9c.55.46.92 1.1 1 1.8h4.4c.08-.7.45-1.34 1-1.8A5 5 0 0 0 10 2.5Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'layers',
    label: 'Layers',
    svg: '<svg viewBox="0 0 20 20" fill="none"><polygon points="10,2.8 17.2,6.8 10,10.8 2.8,6.8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/><path d="M2.8 10.6 10 14.6l7.2-4M2.8 14.2 10 18.2l7.2-4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'doc',
    label: 'Document',
    svg: '<svg viewBox="0 0 20 20" fill="none"><rect x="4" y="2.8" width="12" height="14.4" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/><path d="M7 7.5h6M7 10.6h6M7 13.7h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
  },
  {
    id: 'board',
    label: 'Board',
    svg: '<svg viewBox="0 0 20 20" fill="none"><rect x="2.6" y="3.5" width="14.8" height="11" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/><path d="M7 17.2h6M10 14.5v2.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
  },
  {
    id: 'target',
    label: 'Target',
    svg: '<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="10" r="3.6" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="10" r="1.2" fill="currentColor"/></svg>'
  },
  {
    id: 'spark',
    label: 'Spark',
    svg: '<svg viewBox="0 0 20 20" fill="none"><path d="M10 2.5 11.9 8.1 17.5 10l-5.6 1.9L10 17.5l-1.9-5.6L2.5 10l5.6-1.9L10 2.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'pen',
    label: 'Pen',
    svg: '<svg viewBox="0 0 20 20" fill="none"><path d="M13.8 3.2a1.8 1.8 0 0 1 2.5 2.5L6.5 15.5l-3.4.9.9-3.4 9.8-9.8Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'mic',
    label: 'Mic',
    svg: '<svg viewBox="0 0 20 20" fill="none"><rect x="7.5" y="2.8" width="5" height="8.8" rx="2.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45"/><path d="M4.8 9.6a5.2 5.2 0 0 0 10.4 0M10 14.8v2.7M7.2 17.5h5.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/></svg>'
  },
  {
    id: 'chart',
    label: 'Chart',
    svg: '<svg viewBox="0 0 20 20" fill="none"><path d="M4 16V10M8.5 16V6.2M13 16V8.5M17 16H3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  },
  {
    id: 'star',
    label: 'Star',
    svg: '<svg viewBox="0 0 20 20" fill="none"><path d="m10 2.7 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L10 2.7Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'quiz',
    label: 'Quiz',
    svg: '<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="2.6" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45"/><path d="M6.3 7.6 7.8 9l2.6-2.7M11.6 7.8h2.6M6.3 12.6l1.5 1.4 2.6-2.7M11.6 12.8h2.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'visual',
    label: 'Visual',
    svg: '<svg viewBox="0 0 20 20" fill="none"><rect x="2.8" y="3.2" width="14.4" height="13.6" rx="2.4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45"/><circle cx="7.4" cy="8" r="1.4" fill="currentColor"/><path d="M4.2 14.2 8.2 10l2.8 2.7 2.2-2.1 2.6 3.6H4.2Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'check',
    label: 'Tasks',
    svg: '<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.45"/><path d="M6.4 10.2 8.8 12.6 13.8 7.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  }
];

const FOLDER_ICON_BY_ID = Object.fromEntries(FOLDER_ICONS.map((ic) => [ic.id, ic.svg]));

const DASH_SVG = {
  search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7" cy="7" r="4.3"/><path d="M10.3 10.3 13.5 13.5"/></svg>',
  home: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.8 8 2.4l5.5 4.4v6.2a.9.9 0 0 1-.9.9H9.8V9.6H6.2v4.3H3.4a.9.9 0 0 1-.9-.9V6.8Z"/></svg>',
  fileOpen: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.3H4.3a1 1 0 0 0-1 1v9.4a1 1 0 0 0 1 1h7.4a1 1 0 0 0 1-1V5.5L9.5 2.3Z"/><path d="M9.5 2.3v3.2h3.2"/></svg>',
  palette: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.6"/><circle cx="6" cy="6.2" r=".8" fill="currentColor"/><circle cx="9.8" cy="5.8" r=".8" fill="currentColor"/><circle cx="10.4" cy="9" r=".8" fill="currentColor"/><circle cx="6.8" cy="10.3" r=".9" fill="currentColor"/></svg>',
  chevron: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.2 10 8l-4 3.8"/></svg>',
  clock: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9" cy="9" r="6.8"/><path d="M9 5.2v4l2.7 1.6"/></svg>',
  decks: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2.4" y="3.6" width="13.2" height="9.4" rx="1.8"/><path d="M5.2 15h7.6" stroke-linecap="round"/></svg>',
  docs: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 2.5H5a1.3 1.3 0 0 0-1.3 1.3v10.4A1.3 1.3 0 0 0 5 15.5h8a1.3 1.3 0 0 0 1.3-1.3V6.3l-3.8-3.8Z"/><path d="M10.5 2.5v3.8h3.8"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
  classes: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="5.5" r="2.2"/><path d="M2.2 13a3.8 3.8 0 0 1 7.6 0"/><circle cx="11.4" cy="6.2" r="1.7"/><path d="M10.7 13h3.1a2.7 2.7 0 0 0-3-2.7"/></svg>',
  quizzes: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.2" width="11.6" height="11.6" rx="2.2"/><path d="M5 6.2 6.2 7.4 8.3 5.2M9.5 6.3h1.8M5 10.3 6.2 11.5 8.3 9.3M9.5 10.4h1.8"/></svg>',
  pin: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 2.8h5.6l-.8 4.2 2 2.2H4l2-2.2-.8-4.2Z"/><path d="M8 9.2v4.3"/></svg>',
  calendar: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="3.2" width="11.6" height="10.4" rx="1.8"/><path d="M5.2 2v2.4M10.8 2v2.4M2.2 6.6h11.6"/></svg>',
  mail: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3.2" width="12" height="9.6" rx="1.8"/><path d="m2.6 4.4 5.4 4.1 5.4-4.1"/></svg>',
  apollo: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M9 2.2 10.6 6.8 15.2 8.4l-4.6 1.6L9 14.6l-1.6-4.6L2.8 8.4l4.6-1.6L9 2.2Z"/><circle cx="14.2" cy="14" r="1.2" fill="currentColor" stroke="none"/></svg>',
  sidebarToggle: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.6" width="11.6" height="10.8" rx="1.6"/><path d="M6 2.6v10.8"/></svg>',
  settings: settingsGearSvg()
};

function getStableToneIndex(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 4;
}

export function mountLauncher(rootEl, { onOpenDeck, onOpenBook, onOpenLocalPdf, onOpenBoard, onOpenNote, onOpenQuiz, onOpenVisual, onOpenClasses, onOpenCalendar, initialFolder = '', apolloCopilot = null }) {
  document.body.className = 'paper-grid mode-launcher';
  document.title = t('launcherTitle');

  function loadSavedLauncherView() {
    try {
      const raw = JSON.parse(localStorage.getItem(LAUNCHER_VIEW_STORAGE_KEY) || 'null');
      return raw && typeof raw === 'object' ? raw : null;
    } catch {
      return null;
    }
  }

  const savedView = !initialFolder ? loadSavedLauncherView() : null;

  let activeTheme = applyTheme(getSavedTheme('du-kich'));
  let gridOn = applyGrid(getSavedGrid(true));
  let openFolder = initialFolder
    ? initialFolder === 'whiteboards' || initialFolder === 'notes'
      ? 'notes-boards'
      : initialFolder
    : null; // null = AI-First Main Stage
  let leftSidebarCollapsed = (() => {
    try {
      return localStorage.getItem(LEFT_COLLAPSE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  })();
  let openSubfolder = !initialFolder && savedView?.openSubfolder ? savedView.openSubfolder : null;
  let expandedTreeId = !initialFolder && savedView?.expandedTreeId ? savedView.expandedTreeId : null;
  let searchQuery = '';
  let allTabPage = 1;
  let nbFilter = !initialFolder && savedView?.nbFilter ? savedView.nbFilter : 'all'; // 'all' | 'notes' | 'boards'
  let taskFilter = !initialFolder && savedView?.taskFilter ? savedView.taskFilter : 'all'; // 'all' | 'today' | 'upcoming' | 'overdue' | 'done'
  let taskProjectId = !initialFolder && typeof savedView?.taskProjectId === 'string' ? savedView.taskProjectId : ''; // '' = All, '__none__' = Uncategorized, or project id
  let editingTaskId = null;
  let taskProjectModal = null; // null | { mode: 'create' | 'rename', id?: string, title: string }
  let taskProjectError = '';
  let taskRepeatDraft = {
    repeat: 'none',
    repeatDays: [],
    repeatEndMode: 'never',
    repeatEndDate: '',
    repeatCount: 5
  };
  const inlineCalendarState = { viewDate: null, selectedDate: '' };
  let unmountInlineCalendar = null;
  let unmountApolloStage = null;
  let searchPage = 1;
  let mobileSidebarOpen = false;

  let createModalOpen = false;
  let createFolderParentOverride = '';
  let createError = '';
  let createBusy = false;
  let createDeckTarget = null;
  let createDeckError = '';
  let createDeckBusy = false;
  let createNoteOpen = false;
  let createNoteError = '';
  let createNoteBusy = false;
  let createQuizOpen = false;
  let createQuizError = '';
  let createQuizBusy = false;
  let createVisualOpen = false;
  let createVisualError = '';
  let createVisualBusy = false;
  let createBoardOpen = false;
  let createBoardError = '';
  let createBoardBusy = false;
  let uploadingDocs = false;
  let uploadStatusText = '';
  let renameTarget = null;
  let renameError = '';
  let renameBusy = false;

  const folderPages = {
    'slide-decks': 1,
    'lesson-decks': 1,
    'test-decks': 1,
    'course-books': 1,
    'notes-boards': 1,
    tasks: 1,
    quizzes: 1,
    visuals: 1
  };
  const subfolderPages = {};

  function mapDeckItems(decks, kindLabel) {
    return decks.map((deck, idx) => {
      const themeInfo = getThemeInfo(deck.defaultTheme);
      return {
        kind: 'slide',
        id: deck.slug,
        relDir: deck.relDir,
        title: deck.title,
        sub: deck.subtitle || '',
        pill: String(idx + 1).padStart(2, '0'),
        cat: kindLabel,
        badge: `${kindLabel} · ${String(idx + 1).padStart(2, '0')}`,
        meta: `${String(deck.slides.length).padStart(2, '0')} slides`,
        href: `?deck=${encodeURIComponent(deck.slug)}#1`,
        dotA: themeInfo.emphasis,
        dotB: themeInfo.accent
      };
    });
  }

  function buildFolderEntry(id, num, title, sub, kindLabel, isCustom = false, icon = '') {
    const subs = getSubfolders(id).map((sf) => ({
      ...sf,
      items: mapDeckItems(sf.decks, sf.code || kindLabel)
    }));
    const directItems = mapDeckItems(getPublicDecks(id, null), kindLabel);
    if (!folderPages[id]) folderPages[id] = 1;
    return {
      id,
      num,
      title,
      sub,
      icon,
      isCustom,
      unit: subs.length > 0 ? 'nhóm' : 'decks',
      items: directItems,
      subfolders: subs
    };
  }

  function mapCourseBookItems(books) {
    return books.map((book) => {
      const srcFmt = (book.sourceFormat || book.format || 'pdf').toLowerCase();
      const isWord = srcFmt === 'docx';
      const isPpt = srcFmt === 'pptx' || srcFmt === 'ppt';
      const fmtPill = isWord ? 'DOCX' : isPpt ? 'PPTX' : 'PDF';
      return {
        kind: 'pdf',
        id: book.id,
        title: book.title,
        sub: '',
        pill: fmtPill,
        cat: isWord ? 'WORD' : isPpt ? 'SLIDE' : book.level || 'DOCS',
        badge: isWord ? 'DOCX · WORD' : isPpt ? 'PPTX · SLIDE' : `PDF · ${book.level}`,
        meta: book.type,
        href: `?book=${encodeURIComponent(book.id)}#1`,
        dotA: isWord ? '#1D4ED8' : isPpt ? '#C2410C' : '#00338D',
        dotB: isWord ? '#3B82F6' : isPpt ? '#F97316' : '#C60C30',
        isCustomPdf: Boolean(book.isCustom)
      };
    });
  }

  function mapBoardItems(boards) {
    return boards.map((board) => {
      const dateStr = formatBoardDate(board.updatedAt || board.createdAt);
      return {
        kind: 'board',
        id: board.slug,
        title: board.title,
        sub: board.subtitle || '',
        pill: 'BOARD',
        cat: 'CANVAS',
        badge: 'BOARD · CANVAS',
        meta: dateStr || board.subtitle || 'Whiteboard',
        href: `?board=${encodeURIComponent(board.slug)}`,
        dotA: 'var(--tool-folder-accent)',
        dotB: 'var(--accent)',
        isBoard: true
      };
    });
  }

  function mapNoteItems(notes) {
    return notes.map((note) => {
      const dateStr = formatNoteDate(note.updatedAt || note.createdAt);
      const pgCnt = Number(note.pageCount) || 1;
      return {
        kind: 'note',
        id: note.slug,
        title: note.title,
        sub: note.subtitle || '',
        pill: 'NOTE',
        cat: `${pgCnt} A4`,
        badge: `NOTE · ${pgCnt} A4`,
        meta: dateStr ? `${pgCnt} A4 · ${dateStr}` : `${pgCnt} A4`,
        href: `?note=${encodeURIComponent(note.slug)}#1`,
        dotA: '#0EA5E9',
        dotB: '#2563EB',
        isNote: true
      };
    });
  }

  function mapQuizItems(quizzes) {
    return quizzes.map((qz) => {
      const dateStr = formatQuizDate(qz.updatedAt || qz.createdAt);
      const qCnt = Number(qz.questionCount) || 0;
      return {
        kind: 'quiz',
        id: qz.slug,
        title: qz.title,
        sub: qz.subtitle || '',
        pill: 'QUIZ',
        cat: `${qCnt} Qs`,
        badge: `QUIZ · ${qCnt} Qs`,
        meta: dateStr || `${qCnt} Qs`,
        href: `?quiz=${encodeURIComponent(qz.slug)}`,
        dotA: 'var(--brand-emphasis)',
        dotB: 'var(--accent)',
        isQuiz: true
      };
    });
  }

  function saveLauncherView() {
    try {
      sessionStorage.setItem('dk_active_launcher_folder_v1', openFolder || '');
      localStorage.setItem(
        LAUNCHER_VIEW_STORAGE_KEY,
        JSON.stringify({
          openFolder: openFolder || '',
          openSubfolder: openSubfolder || '',
          expandedTreeId: expandedTreeId || '',
          nbFilter: nbFilter || 'all',
          taskFilter: taskFilter || 'all',
          taskProjectId: taskProjectId || ''
        })
      );
      const sp = new URLSearchParams(window.location.search);
      const onLauncher =
        !sp.has('deck') &&
        !sp.has('note') &&
        !sp.has('quiz') &&
        !sp.has('board') &&
        !sp.has('book') &&
        !sp.has('visual') &&
        !sp.has('classes') &&
        !sp.has('app');
      if (onLauncher) {
        const nextUrl =
          openFolder && openFolder !== 'apollo'
            ? `${window.location.pathname}?folder=${encodeURIComponent(openFolder)}`
            : window.location.pathname;
        if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
          window.history.replaceState(null, '', nextUrl);
        }
      }
    } catch {}
  }

  function syncQuizzesFolder(quizzesList = getAllQuizzes(), subfoldersList = getQuizSubfolders(), { validateSubfolder = true } = {}) {
    const qFolder = FOLDERS.find((f) => f.id === 'quizzes');
    if (!qFolder) return false;
    const prevSubKey = JSON.stringify((qFolder.subfolders || []).map((s) => `${s.id}:${s.title}:${s.items?.length || 0}`));
    const safeSubs = Array.isArray(subfoldersList) ? subfoldersList : [];
    const subEntries = safeSubs.map((sf) => ({
      id: sf.id,
      title: sf.title,
      sub: sf.sub || '',
      code: sf.code || sf.id.slice(0, 4).toUpperCase(),
      items: mapQuizItems((quizzesList || []).filter((q) => q.subfolder === sf.id))
    }));
    const subIdSet = new Set(subEntries.map((s) => s.id));
    const directQuizzes = (quizzesList || []).filter((q) => !q.subfolder || !subIdSet.has(q.subfolder));
    qFolder.subfolders = subEntries;
    qFolder.items = mapQuizItems(directQuizzes);
    if (validateSubfolder && openFolder === 'quizzes' && openSubfolder && !subIdSet.has(openSubfolder)) {
      openSubfolder = null;
      saveLauncherView();
    }
    const nextSubKey = JSON.stringify(subEntries.map((s) => `${s.id}:${s.title}:${s.items?.length || 0}`));
    return prevSubKey !== nextSubKey;
  }

  function mapVisualItems(visuals) {
    return visuals.map((vs) => {
      const dateStr = formatVisualDate(vs.updatedAt || vs.createdAt);
      const cCnt = Number(vs.canvasCount) || 0;
      const ratio = vs.ratio || '3:4';
      return {
        kind: 'visual',
        id: vs.slug,
        title: vs.title,
        sub: vs.subtitle || '',
        pill: ratio,
        cat: `${cCnt} PNGs`,
        badge: `${ratio} · ${cCnt} PNGs`,
        meta: dateStr ? `${cCnt} canvases · ${dateStr}` : `${cCnt} canvases`,
        href: `?visual=${encodeURIComponent(vs.slug)}`,
        dotA: '#0284C7',
        dotB: '#2563EB',
        isVisual: true
      };
    });
  }

  function resolveBuiltInMeta(id, fallbackTitle, fallbackSub, fallbackIcon) {
    const meta = getRootFolderMeta(id);
    return {
      title: meta?.title || fallbackTitle,
      sub: meta && meta.sub !== '' ? meta.sub : fallbackSub,
      icon: meta?.icon || fallbackIcon
    };
  }

  const courseBookItems = mapCourseBookItems(getAllCourseBooks());
  let currentBoardItems = mapBoardItems(getAllBoards());
  let currentNoteItems = mapNoteItems(getAllNotes());
  function rebuildNotesBoardsItems() {
    return [...currentNoteItems, ...currentBoardItems];
  }
  const quizItems = mapQuizItems(getAllQuizzes());
  const visualItems = mapVisualItems(getAllVisuals());

  const customFolders = getCustomRootFolders().map((cf, idx) =>
    buildFolderEntry(
      cf.id,
      String(idx + 5).padStart(2, '0'),
      cf.title,
      cf.sub || 'Custom Folder',
      cf.title.slice(0, 6).toUpperCase(),
      true,
      cf.icon || 'folder'
    )
  );

  const mTips = resolveBuiltInMeta('slide-decks', 'Tips Deck', 'Tips & Chia sẻ', 'bulb');
  const mLesson = resolveBuiltInMeta('lesson-decks', 'Lesson Deck', 'Bài học chính quy', 'book');
  const mTest = resolveBuiltInMeta('test-decks', 'Test Deck', 'Bài tập & Reading', 'target');
  const mDocs = resolveBuiltInMeta('course-books', 'Documents', 'PDF · Word · Presentation', 'doc');
  const mNotesBoards = resolveBuiltInMeta('notes-boards', 'Notes & Boards', 'A4 Word Editor · Infinite Canvas', 'pen');
  const mQuizzes = resolveBuiltInMeta('quizzes', 'Quiz', 'MCQ · Matching · Writing', 'quiz');
  const mVisuals = resolveBuiltInMeta('visuals', 'Visual Studio', 'Social Posts · Carousel · PNGs', 'visual');

  const FOLDERS = [
    buildFolderEntry('slide-decks', '01', mTips.title, mTips.sub, 'TIPS', false, mTips.icon),
    buildFolderEntry('lesson-decks', '02', mLesson.title, mLesson.sub, 'LESSON', false, mLesson.icon),
    buildFolderEntry('test-decks', '03', mTest.title, mTest.sub, 'TEST', false, mTest.icon),
    {
      id: 'course-books',
      num: 'Docs',
      title: mDocs.title,
      sub: mDocs.sub,
      icon: mDocs.icon,
      isCustom: false,
      isToolFolder: true,
      pinnedSlot: 'docs',
      unit: 'files',
      items: courseBookItems,
      subfolders: []
    },
    {
      id: 'notes-boards',
      num: 'Notes',
      title: mNotesBoards.title,
      sub: mNotesBoards.sub,
      icon: mNotesBoards.icon,
      isCustom: false,
      isToolFolder: true,
      pinnedSlot: 'notes',
      unit: 'items',
      items: rebuildNotesBoardsItems(),
      subfolders: []
    },
    {
      id: 'tasks',
      num: 'Tasks',
      title: t('tasksFolderTitle'),
      sub: t('tasksFolderSub'),
      icon: 'check',
      isCustom: false,
      isToolFolder: true,
      pinnedSlot: 'whiteboard',
      unit: 'tasks',
      items: [],
      subfolders: []
    },
    {
      id: 'quizzes',
      num: 'Quiz',
      title: mQuizzes.title,
      sub: mQuizzes.sub,
      icon: mQuizzes.icon,
      isCustom: false,
      isToolFolder: true,
      pinnedSlot: 'quizzes',
      unit: 'quizzes',
      items: quizItems,
      subfolders: []
    },
    {
      id: 'visuals',
      num: 'Visual',
      title: mVisuals.title,
      sub: mVisuals.sub,
      icon: mVisuals.icon,
      isCustom: false,
      isToolFolder: true,
      pinnedSlot: 'visuals',
      unit: 'visuals',
      items: visualItems,
      subfolders: []
    },
    {
      id: 'teaching-library',
      num: 'Media',
      title: diagramText('Thư viện học liệu', 'Teaching Library'),
      sub: diagramText('Sơ đồ', 'Diagrams'),
      icon: 'folder',
      isToolFolder: true,
      unit: '',
      items: [],
      subfolders: []
    },
    ...customFolders
  ];

  syncQuizzesFolder(getAllQuizzes(), getQuizSubfolders(), { validateSubfolder: false });

  // Validate restored/initial view target against FOLDERS
  if (openFolder && openFolder !== 'calendar' && openFolder !== 'dashboard' && !FOLDERS.some((f) => f.id === openFolder)) {
    openFolder = null;
    openSubfolder = null;
    expandedTreeId = null;
  } else if (openFolder && openFolder !== 'quizzes' && openSubfolder) {
    const fObj = FOLDERS.find((f) => f.id === openFolder);
    if (!fObj?.subfolders?.some((sf) => sf.id === openSubfolder)) {
      openSubfolder = null;
    }
  }
  if (initialFolder) {
    saveLauncherView();
  }

  function loadPinnedIds() {
    const validIds = new Set(FOLDERS.filter((f) => f.id !== 'tasks').map((f) => f.id));
    try {
      const raw = JSON.parse(localStorage.getItem(PINNED_STORAGE_KEY) || 'null');
      if (Array.isArray(raw)) {
        const mapped = raw.map((id) => (id === 'whiteboards' || id === 'notes' ? 'notes-boards' : id));
        const seen = new Set();
        const cleaned = mapped
          .filter((id) => {
            if (!validIds.has(id) || seen.has(id)) return false;
            seen.add(id);
            return true;
          })
          .slice(0, 4);
        if (cleaned.length > 0 || raw.length === 0) return cleaned;
      }
    } catch {}
    return DEFAULT_PINNED_IDS.filter((id) => validIds.has(id)).slice(0, 4);
  }

  let pinnedIds = loadPinnedIds();

  function savePinnedIds() {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedIds.slice(0, 4)));
    } catch {}
  }

  function togglePinFolder(folderId) {
    const idx = pinnedIds.indexOf(folderId);
    if (idx >= 0) {
      pinnedIds.splice(idx, 1);
    } else {
      if (pinnedIds.length >= 4) {
        window.alert(t('dashPinLimit'));
        return;
      }
      pinnedIds.push(folderId);
    }
    savePinnedIds();
    syncSidebarTreeClasses();
    renderWorkspace();
  }

  function resolveToolFolderDisplay(folder) {
    if (folder.id === 'teaching-library') {
      return { title: diagramText('Thư viện học liệu', 'Teaching Library'), sub: diagramText('Sơ đồ', 'Diagrams'), unit: '' };
    }
    if (folder.id === 'course-books') {
      const meta = getRootFolderMeta('course-books');
      return {
        title: meta?.title || t('docsFolderTitle'),
        sub: meta && meta.sub !== '' ? meta.sub : t('docsFolderSub'),
        unit: t('unitFiles')
      };
    }
    if (folder.id === 'notes-boards') {
      const meta = getRootFolderMeta('notes-boards');
      return {
        title: meta?.title || t('notesBoardsFolderTitle'),
        sub: meta && meta.sub !== '' ? meta.sub : t('notesBoardsFolderSub'),
        unit: t('unitItems')
      };
    }
    if (folder.id === 'tasks') {
      return {
        title: t('tasksFolderTitle'),
        sub: t('tasksFolderSub'),
        unit: t('unitTasks')
      };
    }
    if (folder.id === 'quizzes') {
      const meta = getRootFolderMeta('quizzes');
      return {
        title: meta?.title || t('quizzesFolderTitle'),
        sub: meta && meta.sub !== '' ? meta.sub : t('quizzesFolderSub'),
        unit: folder.subfolders?.length > 0 ? t('unitGroups') : t('unitQuizzes')
      };
    }
    if (folder.id === 'visuals') {
      const meta = getRootFolderMeta('visuals');
      return {
        title: meta?.title || t('visualsFolderTitle'),
        sub: meta && meta.sub !== '' ? meta.sub : t('visualsFolderSub'),
        unit: t('unitVisuals')
      };
    }
    return {
      title: folder.title,
      sub: folder.sub,
      unit: folder.subfolders?.length > 0 ? t('unitGroups') : t('unitDecks')
    };
  }

  function getFolderIconId(folder) {
    if (folder.icon && FOLDER_ICON_BY_ID[folder.icon]) return folder.icon;
    if (folder.id === 'slide-decks') return 'bulb';
    if (folder.id === 'lesson-decks') return 'book';
    if (folder.id === 'test-decks') return 'target';
    if (folder.id === 'course-books') return 'doc';
    if (folder.id === 'notes-boards') return 'pen';
    if (folder.id === 'quizzes') return 'quiz';
    if (folder.id === 'visuals') return 'visual';
    return 'folder';
  }

  function getFolderIconSvg(folder) {
    return FOLDER_ICON_BY_ID[getFolderIconId(folder)] || FOLDER_ICON_BY_ID.folder;
  }

  function getFolderTotalItemsCount(folder) {
    if (folder.id === 'tasks') {
      return loadTodos(getLang()).filter((it) => !it.done).length;
    }
    const direct = folder.items?.length || 0;
    const subTotal = (folder.subfolders || []).reduce((acc, sf) => acc + (sf.items?.length || 0), 0);
    return direct + subTotal;
  }

  function getFolderDecks(folder) {
    const all = [...(folder.items || [])];
    if (Array.isArray(folder.subfolders)) {
      folder.subfolders.forEach((sf) => {
        if (Array.isArray(sf.items)) all.push(...sf.items);
      });
    }
    return all;
  }

  function getAllSlideDecks() {
    const res = [];
    FOLDERS.filter((f) => !f.isToolFolder).forEach((f) => {
      res.push(...getFolderDecks(f));
    });
    return res;
  }

  function getDocsFolder() {
    return FOLDERS.find((f) => f.id === 'course-books') || { items: [] };
  }

  function getNotesBoardsFolder() {
    return FOLDERS.find((f) => f.id === 'notes-boards') || { items: [] };
  }

  function getQuizzesFolder() {
    return FOLDERS.find((f) => f.id === 'quizzes') || { items: [] };
  }

  function getVisualsFolder() {
    return FOLDERS.find((f) => f.id === 'visuals') || { items: [] };
  }

  function getAllUnifiedItems() {
    return [
      ...getAllSlideDecks(),
      ...getNotesBoardsFolder().items,
      ...getFolderDecks(getQuizzesFolder()),
      ...getVisualsFolder().items,
      ...getDocsFolder().items
    ];
  }

  const widgetsCtrl = createDashboardWidgets({
    getFolders: () =>
      FOLDERS.map((f) => {
        const disp = resolveToolFolderDisplay(f);
        const shortMap = {
          'slide-decks': 'Tips',
          'lesson-decks': 'Lesson',
          'test-decks': 'Test',
          'course-books': 'Docs',
          'notes-boards': 'Notes',
          tasks: 'Tasks',
          quizzes: 'Quiz',
          visuals: 'Visual'
        };
        return {
          id: f.id,
          title: disp.title,
          short: shortMap[f.id] || disp.title.slice(0, 6),
          count: getFolderTotalItemsCount(f)
        };
      }),
    getCounts: () => ({
      decks: getAllSlideDecks().length,
      docs: getDocsFolder().items.length,
      boards: currentBoardItems.length,
      notes: currentNoteItems.length,
      quizzes: getFolderDecks(getQuizzesFolder()).length,
      visuals: getVisualsFolder().items.length,
      total: getAllUnifiedItems().length
    }),
    onJumpFolder: (folderId) => jumpToFolder(folderId),
    onOpenTasks: () => jumpToFolder('tasks'),
    onOpenClasses: () => onOpenClasses?.(''),
    getLang
  });

  function getFolderTone(folder) {
    if (folder.id === 'slide-decks') return 'tips';
    if (folder.id === 'lesson-decks') return 'lesson';
    if (folder.id === 'test-decks') return 'test';
    if (folder.id === 'course-books') return 'docs';
    if (folder.id === 'notes-boards') return 'note';
    if (folder.id === 'tasks') return 'board';
    if (folder.id === 'quizzes') return 'quiz';
    if (folder.id === 'visuals') return 'visual';
    return 'custom';
  }

  function renderCard(item) {
    const toneIdx = getStableToneIndex(item.id);
    const pillText = item.pill || item.badge.split('·')[0].trim();
    const catText = item.cat || item.badge.split('·').slice(1).join('·').trim() || '';

    return `
      <a class="lib-card dash-ed-card is-${item.kind} is-tone-${toneIdx}" href="${item.href}" data-item-kind="${item.kind}" data-item-id="${escapeHtml(item.id)}" title="${escapeHtml(item.title)}">
        <div class="dash-ed-top">
          <div class="dash-ed-badges">
            <span class="dash-ed-pill">${escapeHtml(pillText)}</span>
            ${catText ? `<span class="dash-ed-cat">${escapeHtml(catText)}</span>` : ''}
          </div>
          <span class="dash-ed-actions">
            ${
              item.isCustomPdf
                ? `<button type="button" class="lib-card-del" data-delete-ebook="${escapeHtml(item.id)}" data-delete-title="${escapeHtml(item.title)}" title="${escapeHtml(t('delDocTitle'))}">×</button>`
                : item.isBoard
                  ? `<button type="button" class="lib-card-edit" data-rename-kind="board" data-rename-slug="${escapeHtml(item.id)}" data-rename-title="${escapeHtml(item.title)}" data-rename-sub="${escapeHtml(item.sub || '')}" title="${escapeHtml(t('renameBoardTitle'))}">✎</button><button type="button" class="lib-card-del" data-delete-board="${escapeHtml(item.id)}" data-delete-title="${escapeHtml(item.title)}" title="${escapeHtml(t('delBoardTitle'))}">×</button>`
                  : item.isNote
                    ? `<button type="button" class="lib-card-edit" data-rename-kind="note" data-rename-slug="${escapeHtml(item.id)}" data-rename-title="${escapeHtml(item.title)}" data-rename-sub="${escapeHtml(item.sub || '')}" title="${escapeHtml(t('renameNoteTitle'))}">✎</button><button type="button" class="lib-card-del" data-delete-note="${escapeHtml(item.id)}" data-delete-title="${escapeHtml(item.title)}" title="${escapeHtml(t('delNoteTitle'))}">×</button>`
                    : item.isQuiz
                      ? `<button type="button" class="lib-card-edit" data-rename-kind="quiz" data-rename-slug="${escapeHtml(item.id)}" data-rename-title="${escapeHtml(item.title)}" data-rename-sub="${escapeHtml(item.sub || '')}" title="${escapeHtml(t('renameQuizTitle'))}">✎</button><button type="button" class="lib-card-del" data-delete-quiz="${escapeHtml(item.id)}" data-delete-title="${escapeHtml(item.title)}" title="${escapeHtml(t('delQuizTitle'))}">×</button>`
                      : item.isVisual
                        ? `<button type="button" class="lib-card-edit" data-rename-kind="visual" data-rename-slug="${escapeHtml(item.id)}" data-rename-title="${escapeHtml(item.title)}" data-rename-sub="${escapeHtml(item.sub || '')}" title="${escapeHtml(t('renameVisualTitle'))}">✎</button><button type="button" class="lib-card-del" data-delete-visual="${escapeHtml(item.id)}" data-delete-title="${escapeHtml(item.title)}" title="${escapeHtml(t('delVisualTitle'))}">×</button>`
                      : item.kind === 'slide' && item.relDir
                        ? `<button type="button" class="lib-card-edit" data-rename-kind="deck" data-rename-reldir="${escapeHtml(item.relDir)}" data-rename-title="${escapeHtml(item.title)}" title="${escapeHtml(t('renameDeckTitle'))}">✎</button><button type="button" class="lib-card-del" data-delete-deck="${escapeHtml(item.relDir)}" data-delete-title="${escapeHtml(item.title)}" title="${escapeHtml(t('delDeckTitle'))}">×</button>`
                        : ''
            }
          </span>
        </div>
        <h3 class="dash-ed-title">${escapeHtml(item.title)}</h3>
        ${item.sub ? `<p class="dash-ed-desc">${escapeHtml(item.sub)}</p>` : ''}
        <div class="dash-ed-foot">
          <span class="dash-ed-meta">${escapeHtml(item.meta)}</span>
          <span class="dash-ed-dot" style="background: ${item.dotB};" aria-hidden="true"></span>
        </div>
      </a>
    `;
  }

  function renderPinnedFolderTile(folder) {
    const disp = resolveToolFolderDisplay(folder);
    const isActive = openFolder === folder.id;
    const countVal = folder.subfolders?.length > 0 ? folder.subfolders.length : folder.items.length;
    const countLabel = `${String(countVal).padStart(2, '0')} ${disp.unit}`;
    const extraClasses = [
      'is-pinned-shortcut',
      isActive ? 'is-open' : '',
      folder.isToolFolder ? 'is-tool-folder' : '',
      folder.pinnedSlot === 'docs' ? 'is-pinned-docs' : '',
      folder.pinnedSlot === 'whiteboard' ? 'is-pinned-whiteboard' : ''
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <div class="dash-pinned-item">
        <button
          type="button"
          class="lib-folder-tile ${extraClasses}"
          data-pinned-jump="${escapeHtml(folder.id)}"
          title="${escapeHtml(t('openFolderTitle', { name: disp.title }))}"
        >
          <div class="dash-folder-scale-box" aria-hidden="true">
            <div class="lib-folder-3d">
              <div class="folder-work-5"></div>
              <div class="folder-work-4"></div>
              <div class="folder-work-3"></div>
              <div class="folder-work-2"></div>
              <div class="folder-work-1">
                <span class="folder-front-num">${escapeHtml(folder.num)}</span>
              </div>
            </div>
          </div>
          <div class="lib-folder-meta">
            <span class="lib-folder-name">${escapeHtml(disp.title)}</span>
            <span class="lib-folder-sub">${escapeHtml(countLabel)}</span>
          </div>
        </button>
        <button type="button" class="dash-pinned-unpin" data-pin-folder="${escapeHtml(folder.id)}" title="${escapeHtml(t('dashUnpinTitle'))}">×</button>
      </div>
    `;
  }

  function renderPaginatedCards(items, currentPage, pageAttr, titleLabel, emptyText = t('emptyFolder')) {
    const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
    const safePage = Math.max(1, Math.min(totalPages, currentPage));
    const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
    const pageItems = items.slice(startIdx, startIdx + ITEMS_PER_PAGE);

    return {
      safePage,
      totalPages,
      html: `
        ${
          pageItems.length > 0
            ? `<div class="library-grid-4x2">${pageItems.map(renderCard).join('')}</div>`
            : `<div class="lib-empty">${escapeHtml(emptyText)}</div>`
        }

        ${
          totalPages > 1
            ? `<nav class="lib-pagination" aria-label="${escapeHtml(titleLabel)}">
                <span class="lib-page-info">${t('dashPageInfo8', { p: safePage, t: totalPages })}</span>
                <div class="lib-page-btns">
                  <button type="button" class="ctrl-btn" ${pageAttr}="${safePage - 1}" ${safePage <= 1 ? 'disabled style="opacity:0.4;cursor:default;"' : ''}>${escapeHtml(t('prev'))}</button>
                  ${Array.from({ length: totalPages }, (_, i) => i + 1)
                    .map(
                      (p) => `
                    <button type="button" class="ctrl-btn ${p === safePage ? 'is-active' : ''}" ${pageAttr}="${p}">${p}</button>`
                    )
                    .join('')}
                  <button type="button" class="ctrl-btn" ${pageAttr}="${safePage + 1}" ${safePage >= totalPages ? 'disabled style="opacity:0.4;cursor:default;"' : ''}>${escapeHtml(t('next'))}</button>
                </div>
              </nav>`
            : ''
        }
      `
    };
  }

  function renderUnifiedLibrary() {
    const q = searchQuery.trim().toLowerCase();
    const activeFolderObj = FOLDERS.find((f) => f.id === openFolder) || null;
    const pinnedFolders = pinnedIds.map((id) => FOLDERS.find((f) => f.id === id)).filter(Boolean);

    // Actions for the selected folder
    let actionsHtml = '';
    if (!q && activeFolderObj) {
      const disp = resolveToolFolderDisplay(activeFolderObj);
      const activeSub =
        activeFolderObj.subfolders?.length > 0 && openSubfolder
          ? activeFolderObj.subfolders.find((sf) => sf.id === openSubfolder) || null
          : null;
      if (activeFolderObj.id === 'quizzes') {
        if (activeSub) {
          actionsHtml = `
            <button type="button" class="ctrl-btn" data-sidebar-create-quiz title="${escapeHtml(t('newQuizTitle'))}">${escapeHtml(t('newQuiz'))}</button>
            <button type="button" class="ctrl-btn" data-rename-kind="subfolder" data-rename-parent="quizzes" data-rename-subfolder="${escapeHtml(activeSub.id)}" data-rename-title="${escapeHtml(activeSub.title)}" data-rename-sub="${escapeHtml(activeSub.sub || '')}" data-rename-code="${escapeHtml(activeSub.code || '')}">${escapeHtml(t('rename'))}</button>
            <button type="button" class="ctrl-btn ctrl-btn-danger" data-delete-folder="${escapeHtml(activeSub.id)}" data-delete-parent="quizzes" data-delete-title="${escapeHtml(activeSub.title)}">${escapeHtml(t('deleteFolder'))}</button>
          `;
        } else {
          const newSubLbl = getLang() === 'vi' ? '+ Thư mục con' : '+ New Subfolder';
          actionsHtml = `
            <button type="button" class="ctrl-btn" data-sidebar-create-quiz title="${escapeHtml(t('newQuizTitle'))}">${escapeHtml(t('newQuiz'))}</button>
            <button type="button" class="ctrl-btn" data-action="open-create-subfolder" data-create-parent="quizzes">${escapeHtml(newSubLbl)}</button>
            <button type="button" class="ctrl-btn" data-rename-kind="folder" data-rename-folder="quizzes" data-rename-title="${escapeHtml(disp.title)}" data-rename-sub="${escapeHtml(disp.sub)}" data-rename-icon="${escapeHtml(getFolderIconId(activeFolderObj))}">${escapeHtml(t('rename'))}</button>
          `;
        }
      } else if (activeFolderObj.id === 'course-books' || activeFolderObj.id === 'visuals') {
        actionsHtml = `
          <button type="button" class="ctrl-btn" data-rename-kind="folder" data-rename-folder="${escapeHtml(activeFolderObj.id)}" data-rename-title="${escapeHtml(disp.title)}" data-rename-sub="${escapeHtml(disp.sub)}" data-rename-icon="${escapeHtml(getFolderIconId(activeFolderObj))}">${escapeHtml(t('rename'))}</button>
          ${activeFolderObj.id === 'course-books'
            ? `<button type="button" class="ctrl-btn" id="doc-add-button" title="${escapeHtml(t('addDocumentTitle'))}" ${uploadingDocs ? 'disabled' : ''}>${escapeHtml(uploadStatusText || t('addDocument'))}</button>
               <button type="button" class="ctrl-btn" data-open-local-doc title="${escapeHtml(t('openDocumentTitle'))}">${escapeHtml(t('openLocalFile'))}</button>`
            : `<button type="button" class="ctrl-btn" data-create-visual title="${escapeHtml(t('newVisualTitle'))}">${escapeHtml(t('newVisual'))}</button>`}
        `;
      } else if (activeFolderObj.id === 'notes-boards') {
        actionsHtml = `
          <button type="button" class="ctrl-btn" data-sidebar-create-note title="${escapeHtml(t('newNoteTitle'))}">${escapeHtml(t('newNote'))}</button>
          <button type="button" class="ctrl-btn" data-sidebar-create-board title="${escapeHtml(t('newBoardTitle'))}">${escapeHtml(t('newBoard'))}</button>
          <button type="button" class="ctrl-btn" data-rename-kind="folder" data-rename-folder="${escapeHtml(activeFolderObj.id)}" data-rename-title="${escapeHtml(disp.title)}" data-rename-sub="${escapeHtml(disp.sub)}" data-rename-icon="${escapeHtml(getFolderIconId(activeFolderObj))}">${escapeHtml(t('rename'))}</button>
        `;
      } else if (activeSub) {
        actionsHtml = `
          <button type="button" class="ctrl-btn" data-rename-kind="subfolder" data-rename-parent="${escapeHtml(activeFolderObj.id)}" data-rename-subfolder="${escapeHtml(activeSub.id)}" data-rename-title="${escapeHtml(activeSub.title)}" data-rename-sub="${escapeHtml(activeSub.sub || '')}" data-rename-code="${escapeHtml(activeSub.code || '')}">${escapeHtml(t('rename'))}</button>
          <button type="button" class="ctrl-btn ctrl-btn-danger" data-delete-folder="${escapeHtml(activeSub.id)}" data-delete-parent="${escapeHtml(activeFolderObj.id)}" data-delete-title="${escapeHtml(activeSub.title)}">${escapeHtml(t('deleteFolder'))}</button>
        `;
      } else if (activeFolderObj.id !== 'tasks') {
        actionsHtml = `
          <button type="button" class="ctrl-btn" data-rename-kind="folder" data-rename-folder="${escapeHtml(activeFolderObj.id)}" data-rename-title="${escapeHtml(disp.title)}" data-rename-sub="${escapeHtml(disp.sub)}" data-rename-icon="${escapeHtml(getFolderIconId(activeFolderObj))}">${escapeHtml(t('rename'))}</button>
          ${
            activeFolderObj.isCustom
              ? `<button type="button" class="ctrl-btn ctrl-btn-danger" data-delete-folder="${escapeHtml(activeFolderObj.id)}" data-delete-parent="" data-delete-title="${escapeHtml(disp.title)}">${escapeHtml(t('deleteFolder'))}</button>`
              : ''
          }
        `;
      }
    }

    // Compute unified 4x2 items list
    let items = [];
    let currentPage = 1;
    let pageAttr = 'data-all-page';
    let label = t('dashFilterAll');
    let emptyText = t('emptyFolder');

    if (q) {
      items = getAllUnifiedItems().filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.badge.toLowerCase().includes(q) ||
          it.id.toLowerCase().includes(q)
      );
      currentPage = searchPage;
      pageAttr = 'data-search-page';
      label = q;
      emptyText = t('dashSearchEmpty', { q: searchQuery.trim() });
    } else if (openFolder === 'calendar') {
      label = t('calNavTitle');
    } else if (!activeFolderObj) {
      items = getAllUnifiedItems();
      currentPage = allTabPage;
      pageAttr = 'data-all-page';
    } else if (activeFolderObj.subfolders?.length > 0 && openSubfolder) {
      const subObj = activeFolderObj.subfolders.find((sf) => sf.id === openSubfolder);
      items = subObj ? subObj.items : getFolderDecks(activeFolderObj);
      currentPage = subfolderPages[openSubfolder] || 1;
      pageAttr = 'data-subfolder-page';
      label = subObj ? subObj.title : activeFolderObj.title;
    } else if (activeFolderObj.subfolders?.length > 0) {
      items = getFolderDecks(activeFolderObj);
      currentPage = folderPages[activeFolderObj.id] || 1;
      pageAttr = 'data-folder-page';
      label = activeFolderObj.title;
    } else if (activeFolderObj.id === 'notes-boards') {
      const allNb = activeFolderObj.items || [];
      items =
        nbFilter === 'notes'
          ? allNb.filter((it) => it.kind === 'note')
          : nbFilter === 'boards'
            ? allNb.filter((it) => it.kind === 'board')
            : allNb;
      currentPage = folderPages['notes-boards'] || 1;
      pageAttr = 'data-folder-page';
      label = activeFolderObj.title;
      emptyText = t('emptyNotesBoards');
    } else if (activeFolderObj.id !== 'tasks') {
      items = activeFolderObj.items || [];
      currentPage = folderPages[activeFolderObj.id] || 1;
      pageAttr = 'data-folder-page';
      label = activeFolderObj.title;
      if (activeFolderObj.id === 'quizzes') emptyText = t('emptyQuizzes');
      else if (activeFolderObj.id === 'visuals') emptyText = t('emptyVisuals');
    }

    const isInlineCalendar = !q && openFolder === 'calendar';
    const isTasksFolder = !q && activeFolderObj?.id === 'tasks';
    const gridOut =
      isInlineCalendar || isTasksFolder
        ? { html: '' }
        : renderPaginatedCards(items, currentPage, pageAttr, label, emptyText);

    // Subfolder or Notes & Boards filter pill strip
    let subPillsHtml = '';
    if (!q && activeFolderObj && activeFolderObj.id === 'notes-boards') {
      const allNb = activeFolderObj.items || [];
      const nCount = allNb.filter((it) => it.kind === 'note').length;
      const bCount = allNb.filter((it) => it.kind === 'board').length;
      subPillsHtml = `
        <div class="dash-sub-pills-band">
          <button type="button" class="dash-sub-pill ${nbFilter === 'all' ? 'is-active' : ''}" data-nb-filter="all">
            <span>${escapeHtml(t('nbFilterAll'))}</span>
            <span class="dash-sub-pill-cnt">${allNb.length}</span>
          </button>
          <button type="button" class="dash-sub-pill ${nbFilter === 'notes' ? 'is-active' : ''}" data-nb-filter="notes">
            <span>${escapeHtml(t('nbFilterNotes'))}</span>
            <span class="dash-sub-pill-cnt">${nCount}</span>
          </button>
          <button type="button" class="dash-sub-pill ${nbFilter === 'boards' ? 'is-active' : ''}" data-nb-filter="boards">
            <span>${escapeHtml(t('nbFilterBoards'))}</span>
            <span class="dash-sub-pill-cnt">${bCount}</span>
          </button>
        </div>`;
    } else if (!q && activeFolderObj && activeFolderObj.subfolders?.length > 0) {
      subPillsHtml = `<div class="dash-sub-pills-band">
            <button type="button" class="dash-sub-pill ${!openSubfolder ? 'is-active' : ''}" data-sub-pill="">
              <span>${escapeHtml(t('dashSubAll'))}</span>
              <span class="dash-sub-pill-cnt">${getFolderDecks(activeFolderObj).length}</span>
            </button>
            ${activeFolderObj.subfolders
              .map(
                (sf) => `
              <button type="button" class="dash-sub-pill ${openSubfolder === sf.id ? 'is-active' : ''}" data-sub-pill="${escapeHtml(sf.id)}">
                <span>${escapeHtml(sf.title)}</span>
                <span class="dash-sub-pill-cnt">${sf.items.length}</span>
              </button>`
              )
              .join('')}
          </div>`;
    }

    return `
      <section class="dash-nb-wrap" aria-label="${escapeHtml(t('dashBreadcrumbRoot'))}">
        <div class="dash-nb-tabs-bar">
          <div class="dash-nb-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              class="dash-nb-tab ${(openFolder === 'dashboard' || !openFolder) && !q ? 'is-active' : ''}"
              data-nb-tab="dashboard"
              aria-selected="${(openFolder === 'dashboard' || !openFolder) && !q}"
              title="${escapeHtml(t('dashFilterAll'))}"
              style="--tab-z: ${FOLDERS.length + 6};"
            >
              <span class="dash-nb-tab-ico">${FOLDER_ICON_BY_ID.layers}</span>
              <span class="dash-nb-tab-text">${escapeHtml(t('dashFilterAll'))}</span>
            </button>
            <button
              type="button"
              role="tab"
              class="dash-nb-tab ${openFolder === 'calendar' && !q ? 'is-active' : ''}"
              data-nb-tab="calendar"
              aria-selected="${openFolder === 'calendar' && !q}"
              title="${escapeHtml(t('calNavTitle'))}"
              style="--tab-z: ${FOLDERS.length + 5};"
            >
              <span class="dash-nb-tab-ico">${DASH_SVG.calendar}</span>
              <span class="dash-nb-tab-text">${escapeHtml(t('calNavTitle'))}</span>
            </button>
            ${FOLDERS.map((folder, idx) => {
              const disp = resolveToolFolderDisplay(folder);
              const isSel = openFolder === folder.id && !q;
              return `
                <button
                  type="button"
                  role="tab"
                  class="dash-nb-tab ${isSel ? 'is-active' : ''}"
                  data-nb-tab="${escapeHtml(folder.id)}"
                  aria-selected="${isSel}"
                  title="${escapeHtml(disp.title)}"
                  style="--tab-z: ${FOLDERS.length + 4 - idx};"
                >
                  <span class="dash-nb-tab-ico is-tone-${getFolderTone(folder)}">${getFolderIconSvg(folder)}</span>
                  <span class="dash-nb-tab-text">${escapeHtml(disp.title)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="dash-nb-sheet">
          ${
            !q
              ? `<div class="dash-pinned-band">
                  ${
                    pinnedFolders.length > 0
                      ? `<div class="dash-pinned-grid">${pinnedFolders.map(renderPinnedFolderTile).join('')}</div>`
                      : ''
                  }
                </div>`
              : ''
          }
          ${
            !isTasksFolder && (subPillsHtml || actionsHtml.trim())
              ? `<div class="dash-sheet-toolbar">
                  ${subPillsHtml || '<div class="dash-sheet-toolbar-spacer"></div>'}
                  ${actionsHtml.trim() ? `<div class="dash-nb-actions">${actionsHtml}</div>` : ''}
                </div>`
              : ''
          }
          ${
            isInlineCalendar
              ? `<div class="dash-inline-cal-wrap"><div id="dash-inline-calendar-mount"></div></div>`
              : isTasksFolder
                ? renderTasksPlannerBody()
                : gridOut.html
          }
        </div>
      </section>
    `;
  }

  function renderTaskRecurBar(prefix, draft, lang, startIso) {
    if (!draft || !draft.repeat || draft.repeat === 'none') return '';
    const isVi = lang === 'vi';
    const dayLabels = isVi
      ? [
          [1, 'T2'],
          [2, 'T3'],
          [3, 'T4'],
          [4, 'T5'],
          [5, 'T6'],
          [6, 'T7'],
          [0, 'CN']
        ]
      : [
          [1, 'Mon'],
          [2, 'Tue'],
          [3, 'Wed'],
          [4, 'Thu'],
          [5, 'Fri'],
          [6, 'Sat'],
          [0, 'Sun']
        ];
    const selectedDays = Array.isArray(draft.repeatDays) ? draft.repeatDays : [];
    const endMode = draft.repeatEndMode || 'never';
    const countVal = Number(draft.repeatCount) || 5;
    const baseDate = startIso || getTodayIsoDate();
    const previewDate =
      endMode === 'count'
        ? computeRepeatEndDate({
            startDate: baseDate,
            repeat: draft.repeat,
            repeatDays: selectedDays,
            repeatCount: countVal
          })
        : '';

    return `
      <div class="dk-recur-bar" data-recur-scope="${prefix}">
        ${
          draft.repeat === 'custom'
            ? `<div class="dk-recur-group">
                <span class="dk-recur-lbl">${escapeHtml(t('repDaysLabel'))}:</span>
                <div class="dk-recur-days">
                  ${dayLabels
                    .map(
                      ([dNum, dTxt]) => `
                    <button
                      type="button"
                      class="dk-day-chip ${selectedDays.includes(dNum) ? 'is-active' : ''}"
                      data-recur-day="${dNum}"
                    >${escapeHtml(dTxt)}</button>`
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }
        <div class="dk-recur-group">
          <span class="dk-recur-lbl">${escapeHtml(t('repEndLabel'))}:</span>
          <div class="dk-recur-end-seg">
            <button type="button" class="dk-recur-mode-btn ${endMode === 'never' ? 'is-active' : ''}" data-recur-end-mode="never">${escapeHtml(t('repEndNever'))}</button>
            <button type="button" class="dk-recur-mode-btn ${endMode === 'until' ? 'is-active' : ''}" data-recur-end-mode="until">${escapeHtml(t('repEndUntil'))}</button>
            <button type="button" class="dk-recur-mode-btn ${endMode === 'count' ? 'is-active' : ''}" data-recur-end-mode="count">${escapeHtml(t('repEndCount'))}</button>
          </div>
          ${
            endMode === 'until'
              ? `<input type="date" class="dk-recur-date-inp" name="repeatEndDate" value="${escapeHtml(draft.repeatEndDate || baseDate)}">`
              : ''
          }
          ${
            endMode === 'count'
              ? `<span class="dk-recur-count-wrap">
                  <input type="number" class="dk-recur-count-inp" name="repeatCount" min="1" max="365" value="${countVal}">
                  <span class="dk-recur-unit">${escapeHtml(t('repTimesUnit'))}</span>
                  ${previewDate ? `<span class="dk-recur-preview">${escapeHtml(t('repEndsPreview', { date: previewDate }))}</span>` : ''}
                </span>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderTasksPlannerBody() {
    const lang = getLang();
    const allTodos = loadTodos(lang);
    const projects = loadProjects();
    const projMap = new Map(projects.map((p) => [p.id, p]));
    const today = getTodayIsoDate();
    const nowMs = Date.now();

    const matchesProject = (it) => {
      if (!taskProjectId) return true;
      if (taskProjectId === '__none__') return !it.projectId || !projMap.has(it.projectId);
      return it.projectId === taskProjectId;
    };

    const projectTodos = allTodos.filter(matchesProject);
    const overdueCount = projectTodos.filter((it) => isTaskOverdue(it, nowMs)).length;
    const selectedProject = !taskProjectId ? t('projAll')
      : taskProjectId === '__none__' ? t('projNone') : (projMap.get(taskProjectId)?.title || t('projAll'));
    const filterLabel = lang === 'vi' ? 'Lọc theo dự án' : 'Filter by project';

    const visibleTodos = projectTodos.filter((it) => {
      if (taskFilter === 'today') return !it.done && (it.dueDate === today || (it.remindAt && it.remindAt.slice(0, 10) === today));
      if (taskFilter === 'upcoming') return !it.done && it.dueDate && it.dueDate > today;
      if (taskFilter === 'overdue') return isTaskOverdue(it, nowMs);
      if (taskFilter === 'done') return it.done;
      return true;
    });

    const prioOptions = [
      { value: 'high', label: t('prioHigh') },
      { value: 'medium', label: t('prioMedium') },
      { value: 'low', label: t('prioLow') }
    ];
    const repeatOptions = [
      { value: 'none', label: t('repNone') },
      { value: 'daily', label: t('repDaily') },
      { value: 'weekly', label: t('repWeekly') },
      { value: 'custom', label: t('repCustom') }
    ];
    const projectOptions = [
      { value: '', label: t('projNone') },
      ...projects.map((p) => ({ value: p.id, label: p.title }))
    ];

    const addProjDefault = taskProjectId && taskProjectId !== '__none__' ? taskProjectId : '';

    return `
      <div class="dk-tasks-panel">
        <div class="dk-tasks-head">
          <div class="dk-status-tabs" role="group" aria-label="${escapeHtml(t('tasksFolderSub'))}">
            ${[
              ['all', t('taskFilterAll')], ['today', t('taskFilterToday')],
              ['upcoming', t('taskFilterUpcoming')], ['overdue', t('taskFilterOverdue')], ['done', t('taskFilterDone')]
            ].map(([fid, label]) => `
              <button type="button" class="dk-status-tab" aria-pressed="${taskFilter === fid}" data-task-filter="${fid}">
                ${escapeHtml(label)}${fid === 'overdue' && overdueCount ? `<span class="dk-status-count">${overdueCount}</span>` : ''}
              </button>`).join('')}
          </div>
          <details class="dk-project-filter">
            <summary title="${escapeHtml(filterLabel)}" aria-label="${escapeHtml(filterLabel + ': ' + selectedProject)}">
              <span>${escapeHtml(selectedProject)}</span><i aria-hidden="true"></i>
            </summary>
            <div class="dk-project-menu" role="group" aria-label="${escapeHtml(filterLabel)}">
              <div class="dk-project-options">
                ${[['', t('projAll')], ['__none__', t('projNone')], ...projects.map(p => [p.id, p.title])]
                  .map(([id, label]) => `<div class="dk-project-option">
                    <button type="button" class="dk-project-choice" data-task-project="${escapeHtml(id)}" aria-pressed="${taskProjectId === id}" title="${escapeHtml(label)}">
                      <span>${escapeHtml(label)}</span><span aria-hidden="true">${taskProjectId === id ? '&#10003;' : ''}</span>
                    </button>
                    ${id && id !== '__none__' ? `
                      <button type="button" class="dk-project-action" data-rename-project="${escapeHtml(id)}" aria-label="${escapeHtml(t('rename') + ': ' + label)}" title="${escapeHtml(t('rename'))}">&#9998;</button>
                      <button type="button" class="dk-project-action" data-delete-project="${escapeHtml(id)}" aria-label="${escapeHtml(t('delete') + ': ' + label)}" title="${escapeHtml(t('delete'))}">&times;</button>` : ''}
                  </div>`).join('')}
              </div>
              <button type="button" class="dk-project-new" data-new-project>${escapeHtml(t('projNew'))}</button>
            </div>
          </details>
        </div>

        <form class="dk-tasks-form" id="dk-task-add-form">
          <div class="dk-tasks-form-main">
            <input type="text" name="text" class="dk-task-input" placeholder="${escapeHtml(t('taskAddPh'))}" maxlength="160" required autocomplete="off">
            ${renderDkDropdown({ id: 'task-add-prio', name: 'priority', value: 'medium', options: prioOptions })}
            ${renderDkDropdown({ id: 'task-add-proj', name: 'projectId', value: addProjDefault, options: projectOptions })}
            <input type="datetime-local" name="remindAt" class="dk-task-dt" title="${escapeHtml(t('calReminderTimeOpt'))}">
            ${renderDkDropdown({ id: 'task-add-repeat', name: 'repeat', value: taskRepeatDraft.repeat || 'none', options: repeatOptions })}
            <button type="submit" class="ctrl-btn is-active dk-task-submit-btn">${escapeHtml(t('taskAddBtn'))}</button>
          </div>
          <div class="dk-recur-slot" id="dk-task-add-recur-slot">
            ${renderTaskRecurBar('add', taskRepeatDraft, lang, getTodayIsoDate())}
          </div>
        </form>

        <div class="dk-tasks-list">
          ${
            visibleTodos.length === 0
              ? `<div class="dash-empty-box">${escapeHtml(t('taskEmpty'))}</div>`
              : visibleTodos
                  .map((it) => {
                    const isOver = isTaskOverdue(it, nowMs);
                    const isEd = editingTaskId === it.id;
                    if (isEd) {
                      const editDraft = {
                        repeat: it.repeat || 'none',
                        repeatDays: Array.isArray(it.repeatDays) ? [...it.repeatDays] : [],
                        repeatEndMode: it.repeatEndMode || 'never',
                        repeatEndDate: it.repeatEndDate || '',
                        repeatCount: it.repeatCount || 5
                      };
                      return `
                        <form class="dk-task-row is-editing" data-task-edit-form="${escapeHtml(it.id)}">
                          <div class="dk-tasks-form-main">
                            <input type="text" name="text" class="dk-task-input" value="${escapeHtml(it.text)}" maxlength="160" required autocomplete="off">
                            ${renderDkDropdown({ id: `task-ed-prio-${it.id}`, name: 'priority', value: it.priority || 'medium', options: prioOptions })}
                            ${renderDkDropdown({ id: `task-ed-proj-${it.id}`, name: 'projectId', value: it.projectId || '', options: projectOptions })}
                            <input type="datetime-local" name="remindAt" class="dk-task-dt" value="${escapeHtml(it.remindAt || (it.dueDate ? `${it.dueDate}T09:00` : ''))}">
                            ${renderDkDropdown({ id: `task-ed-rep-${it.id}`, name: 'repeat', value: editDraft.repeat, options: repeatOptions })}
                            <button type="submit" class="ctrl-btn is-active dk-task-submit-btn">${escapeHtml(t('taskSave'))}</button>
                            <button type="button" class="ctrl-btn dk-task-cancel-btn" data-task-cancel-edit>${escapeHtml(t('taskCancel'))}</button>
                          </div>
                          <div class="dk-recur-slot" data-edit-recur-slot="${escapeHtml(it.id)}">
                            ${renderTaskRecurBar(`edit-${it.id}`, editDraft, lang, it.dueDate || getTodayIsoDate())}
                          </div>
                        </form>
                      `;
                    }
                    const projObj = it.projectId ? projMap.get(it.projectId) : null;
                    const prioLbl = it.priority === 'high' ? t('prioHigh') : it.priority === 'low' ? t('prioLow') : t('prioMedium');
                    const remLbl = it.remindAt ? formatRemindLabel(it.remindAt, lang) : it.dueDate || '';
                    const repLbl = formatRepeatSummary(it, lang);
                    return `
                      <div class="dk-task-row ${it.done ? 'is-done' : ''} ${isOver ? 'is-overdue' : ''}" data-task-row="${escapeHtml(it.id)}">
                        <button type="button" class="dk-task-check" data-task-toggle="${escapeHtml(it.id)}" aria-label="Toggle">${it.done ? '✓' : ''}</button>
                        <div class="dk-task-main">
                          <div class="dk-task-title">${escapeHtml(it.text)}</div>
                          <div class="dk-task-meta">
                            <span class="dk-task-prio is-${escapeHtml(it.priority || 'medium')}">${escapeHtml(prioLbl)}</span>
                            ${projObj ? `<span class="dk-task-proj-badge">${escapeHtml(projObj.title)}</span>` : ''}
                            ${remLbl ? `<span class="dk-task-chip ${isOver ? 'is-overdue' : ''}">${escapeHtml(remLbl)}</span>` : ''}
                            ${repLbl ? `<span class="dk-task-chip">${escapeHtml(repLbl)}</span>` : ''}
                            ${
                              it.noteSlug
                                ? `<button type="button" class="dk-task-note-link" data-open-note-slug="${escapeHtml(it.noteSlug)}">${escapeHtml(it.noteTitle || it.noteSlug)}</button>`
                                : ''
                            }
                          </div>
                        </div>
                        <div class="dk-task-actions">
                          <button type="button" class="dk-task-edit" data-task-edit="${escapeHtml(it.id)}" title="${escapeHtml(t('taskEdit'))}">✎</button>
                          <button type="button" class="dk-task-del" data-task-del="${escapeHtml(it.id)}" title="${escapeHtml(t('delete'))}">×</button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;
  }

  function renderSectionDShortcuts() {
    return `
      <footer class="dash-sec dash-sec-d lib-shortcuts-ref" aria-label="${escapeHtml(t('shortcutsHead'))}">
        <div class="lib-shortcuts-head">
          <span>${escapeHtml(t('shortcutsHead'))}</span>
          <a class="ctrl-btn" href="/brandsheet.html" target="_blank" rel="noopener">${escapeHtml(t('customiseStyle'))}</a>
        </div>
        <div class="lib-shortcuts-grid">
          <div class="lib-sc-col">
            <div class="lib-sc-group">${escapeHtml(t('scGroupNav'))}</div>
            <div class="lib-sc-row"><kbd>← / →</kbd><span>${escapeHtml(t('scNavArrows'))}</span></div>
            <div class="lib-sc-row"><kbd>Home / End</kbd><span>${escapeHtml(t('scNavHomeEnd'))}</span></div>
            <div class="lib-sc-row"><kbd>+ / − / 0</kbd><span>${escapeHtml(t('scNavZoom'))}</span></div>
            <div class="lib-sc-row"><kbd>G</kbd><span>${escapeHtml(t('scNavGrid'))}</span></div>
            <div class="lib-sc-row"><kbd>E</kbd><span>${escapeHtml(t('scNavEditor'))}</span></div>
            <div class="lib-sc-row"><kbd>F</kbd><span>${escapeHtml(t('scNavFs'))}</span></div>
          </div>

          <div class="lib-sc-col">
            <div class="lib-sc-group">${escapeHtml(t('scGroupTools'))}</div>
            <div class="lib-sc-row"><kbd>V</kbd><span>${escapeHtml(t('scToolHand'))}</span></div>
            <div class="lib-sc-row"><kbd>L</kbd><span>${escapeHtml(t('scToolLaser'))}</span></div>
            <div class="lib-sc-row"><kbd>P</kbd><span>${escapeHtml(t('scToolPen'))}</span></div>
            <div class="lib-sc-row"><kbd>R</kbd><span>${escapeHtml(t('scToolRect'))}</span></div>
            <div class="lib-sc-row"><kbd>T</kbd><span>${escapeHtml(t('scToolText'))}</span></div>
            <div class="lib-sc-row"><kbd>H</kbd><span>${escapeHtml(t('scToolHl'))}</span></div>
            <div class="lib-sc-row"><kbd>S</kbd><span>${escapeHtml(t('scToolSpot'))}</span></div>
          </div>

          <div class="lib-sc-col">
            <div class="lib-sc-group">${escapeHtml(t('scGroupWidgets'))}</div>
            <div class="lib-sc-row"><kbd>N</kbd><span>${escapeHtml(t('scWidNote'))}</span></div>
            <div class="lib-sc-row"><kbd>K</kbd><span>${escapeHtml(t('scWidStem'))}</span></div>
            <div class="lib-sc-row"><kbd>M</kbd><span>${escapeHtml(t('scWidTimer'))}</span></div>
            <div class="lib-sc-row"><kbd>Ctrl + Scroll</kbd><span>${escapeHtml(t('scWidWheel'))}</span></div>
            <div class="lib-sc-row"><kbd>Ctrl + Z</kbd><span>${escapeHtml(t('scWidUndo'))}</span></div>
            <div class="lib-sc-row"><kbd>C</kbd><span>${escapeHtml(t('scWidClear'))}</span></div>
            <div class="lib-sc-row"><kbd>Esc</kbd><span>${escapeHtml(t('scWidEsc'))}</span></div>
          </div>
        </div>
      </footer>
    `;
  }

  function renderBreadcrumb() {
    const bcEl = rootEl.querySelector('#dash-breadcrumb');
    if (!bcEl) return;

    const q = searchQuery.trim();
    const activeFolderObj = FOLDERS.find((f) => f.id === openFolder) || null;
    const activeSub =
      activeFolderObj && openSubfolder
        ? activeFolderObj.subfolders?.find((sf) => sf.id === openSubfolder) || null
        : null;

    if (q) {
      bcEl.innerHTML = `
        <button type="button" class="dash-bc-link" data-bc-home>${escapeHtml(t('dashBreadcrumbRoot'))}</button>
        <span class="dash-bc-sep">›</span>
        <span class="dash-bc-cur">${escapeHtml(q)}</span>
      `;
    } else if (openFolder === 'calendar') {
      bcEl.innerHTML = `
        <button type="button" class="dash-bc-link" data-bc-home>${escapeHtml(t('dashBreadcrumbRoot'))}</button>
        <span class="dash-bc-sep">›</span>
        <span class="dash-bc-cur">${escapeHtml(t('calNavTitle'))}</span>
      `;
    } else if (openFolder === 'mail') {
      bcEl.innerHTML = `
        <button type="button" class="dash-bc-link" data-bc-home>${escapeHtml(t('dashBreadcrumbRoot'))}</button>
        <span class="dash-bc-sep">›</span>
        <span class="dash-bc-cur">Mail</span>
      `;
    } else if (!activeFolderObj) {
      bcEl.innerHTML = `
        <span class="dash-bc-link">${escapeHtml(t('dashBreadcrumbRoot'))}</span>
        <span class="dash-bc-sep">›</span>
        <span class="dash-bc-cur">${escapeHtml(t('dashFilterAll'))}</span>
      `;
    } else {
      const disp = resolveToolFolderDisplay(activeFolderObj);
      bcEl.innerHTML = `
        <button type="button" class="dash-bc-link" data-bc-home>${escapeHtml(t('dashBreadcrumbRoot'))}</button>
        <span class="dash-bc-sep">›</span>
        ${
          activeSub
            ? `<button type="button" class="dash-bc-link" data-bc-folder="${escapeHtml(activeFolderObj.id)}">${escapeHtml(disp.title)}</button>
               <span class="dash-bc-sep">›</span>
               <span class="dash-bc-cur">${escapeHtml(activeSub.code)} · ${escapeHtml(activeSub.title)}</span>`
            : `<span class="dash-bc-cur">${escapeHtml(disp.title)}</span>`
        }
      `;
    }

    bcEl.querySelector('[data-bc-home]')?.addEventListener('click', () => {
      openFolder = 'dashboard';
      openSubfolder = null;
      searchQuery = '';
      const inp = rootEl.querySelector('#dash-search-input');
      if (inp) inp.value = '';
      saveLauncherView();
      syncSidebarTreeClasses();
      renderWorkspace();
    });

    bcEl.querySelector('[data-bc-folder]')?.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.bcFolder;
      openFolder = id;
      openSubfolder = null;
      expandedTreeId = id;
      saveLauncherView();
      syncSidebarTreeClasses();
      renderWorkspace();
    });
  }

  function syncSidebarTreeClasses() {
    const homeBtn = rootEl.querySelector('[data-nav-home]');
    if (homeBtn) {
      homeBtn.classList.toggle('is-active', !openFolder && !searchQuery.trim());
    }
    const dashBtn = rootEl.querySelector('[data-nav-dashboard]');
    if (dashBtn) {
      dashBtn.classList.toggle('is-active', openFolder === 'dashboard' && !searchQuery.trim());
    }
    const calBtn = rootEl.querySelector('[data-nav-calendar]');
    if (calBtn) {
      calBtn.classList.toggle('is-active', openFolder === 'calendar' && !searchQuery.trim());
    }
    const tasksBtn = rootEl.querySelector('[data-nav-tasks]');
    if (tasksBtn) {
      tasksBtn.classList.toggle('is-active', openFolder === 'tasks' && !searchQuery.trim());
    }
    const mailBtn = rootEl.querySelector('[data-nav-mail]');
    if (mailBtn) {
      mailBtn.classList.toggle('is-active', openFolder === 'mail' && !searchQuery.trim());
    }
    const quizNavBtn = rootEl.querySelector('[data-nav-quizzes]');
    if (quizNavBtn) {
      quizNavBtn.classList.toggle('is-active', openFolder === 'quizzes' && !searchQuery.trim());
    }
    const pinnedSet = new Set(pinnedIds);
    rootEl.querySelectorAll('.dash-tree-group').forEach((grp) => {
      const id = grp.dataset.treeGroup;
      const isExpanded = expandedTreeId === id;
      grp.classList.toggle('is-expanded', isExpanded);
      const toggleBtn = grp.querySelector('[data-tree-toggle]');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(isExpanded));

      const row = grp.querySelector('.dash-tree-row');
      if (row) {
        row.classList.toggle('is-active', openFolder === id && !openSubfolder && !searchQuery.trim());
      }
      const pinBtn = grp.querySelector('[data-pin-folder]');
      if (pinBtn) {
        const isPin = pinnedSet.has(id);
        pinBtn.classList.toggle('is-pinned', isPin);
        pinBtn.title = isPin ? t('dashUnpinTitle') : t('dashPinTitle');
      }
      grp.querySelectorAll('[data-tree-sub]').forEach((subBtn) => {
        subBtn.classList.toggle(
          'is-active',
          openFolder === id && openSubfolder === subBtn.dataset.treeSub && !searchQuery.trim()
        );
      });
    });
  }

  function syncSidebarCounts() {
    FOLDERS.forEach((f) => {
      const countEl = rootEl.querySelector(`[data-tree-count="${f.id}"]`);
      if (countEl) countEl.textContent = String(getFolderTotalItemsCount(f));
    });
  }

  const settingsHub = createApolloSettingsHub({
    onSettingsChanged(saved) {
      if (unmounted) return;
      if (saved?.appearance?.theme) {
        activeTheme = applyTheme(saved.appearance.theme);
      }
      if (typeof saved?.appearance?.showGrid === 'boolean') {
        gridOn = saved.appearance.showGrid;
        document.documentElement.setAttribute('data-grid', gridOn ? 'on' : 'off');
      }
      if (saved?.appearance && 'accentColor' in saved.appearance) {
        applyCustomAccent(saved.appearance.accentColor || '');
      }
      render();
    },
    onRestoreSession(sessionId) {
      if (unmounted) return;
      openFolder = null;
      openSubfolder = null;
      searchQuery = '';
      syncSidebarTreeClasses();
      renderWorkspace();
      window.dispatchEvent(new CustomEvent('dk-apollo-restore-session', { detail: { sessionId } }));
    }
  });

  function renderWorkspace() {
    const wsEl = rootEl.querySelector('#dash-workspace');
    if (!wsEl) return;
    try {
      sessionStorage.setItem('dk_active_launcher_folder_v1', openFolder || '');
    } catch {}
    if (typeof unmountInlineCalendar === 'function') {
      unmountInlineCalendar();
      unmountInlineCalendar = null;
    }
    if (typeof unmountApolloStage === 'function') {
      unmountApolloStage();
      unmountApolloStage = null;
    }
    renderBreadcrumb();
    if (!openFolder && !searchQuery.trim()) {
      wsEl.classList.add('is-apollo-stage');
      wsEl.replaceChildren();
      unmountApolloStage = mountApolloStage(wsEl, {
        onOpenDeck,
        onOpenNote,
        onOpenQuiz,
        onOpenClasses,
        onOpenSettingsHub: (tab) => settingsHub.open(tab),
        onOpenDashboard: (targetFolder = 'dashboard') => jumpToFolder(targetFolder || 'dashboard')
      });
      return;
    }
    wsEl.classList.remove('is-apollo-stage');
    if (openFolder === 'mail') {
      wsEl.classList.add('is-mail-stage');
      wsEl.replaceChildren();
      unmountInlineCalendar = mountMailWorkspace(wsEl, {
        onOpenMailSettings: (opts) => settingsHub.open('mail', opts),
        onAskApollo: (promptText) => {
          openFolder = null;
          openSubfolder = null;
          searchQuery = '';
          syncSidebarTreeClasses();
          renderWorkspace();
          window.dispatchEvent(new CustomEvent('dk-apollo-prefill', { detail: { prompt: promptText, send: true } }));
        }
      });
      return;
    }
    wsEl.classList.remove('is-mail-stage');
    if (openFolder === 'teaching-library') {
      wsEl.replaceChildren();
      const section = document.createElement('section');
      wsEl.append(section);
      unmountInlineCalendar = mountDiagramLibrary(section, searchQuery);
      return;
    }
    wsEl.innerHTML = widgetsCtrl.renderSection() + renderUnifiedLibrary() + renderSectionDShortcuts() + renderSlideSyntaxGuide();
    bindWorkspaceEvents();
  }

  function renderIconPickerMarkup(selectedIcon = 'folder') {
    return `
      <div class="cf-field" id="cf-icon-row">
        <span>${escapeHtml(t('dashFieldIcon'))}</span>
        <input type="hidden" name="icon" id="cf-icon-val" value="${escapeHtml(selectedIcon || 'folder')}">
        <div class="cf-icon-grid">
          ${FOLDER_ICONS.map(
            (ic) => `
            <button type="button" class="cf-icon-opt ${selectedIcon === ic.id ? 'is-active' : ''}" data-pick-icon="${ic.id}" title="${ic.label}">
              ${ic.svg}
            </button>`
          ).join('')}
        </div>
      </div>
    `;
  }

  function renderCreateFolderModal() {
    if (!createModalOpen) return '';
    const parentChoices = FOLDERS.filter((f) => !f.isToolFolder || f.id === 'quizzes');
    const defaultParent =
      createFolderParentOverride ||
      (openFolder && (!FOLDERS.find((f) => f.id === openFolder)?.isToolFolder || openFolder === 'quizzes')
        ? openFolder
        : '');
    return `
      <div class="cf-modal-backdrop" data-action="close-create-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-modal-title">
          <div class="cf-modal-head">
            <h3 id="cf-modal-title">${escapeHtml(t('modalCreateFolder'))}</h3>
            <button type="button" class="cf-close-btn" data-action="close-create-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-create-form" class="cf-form">
            <label class="cf-field">
              <span>${escapeHtml(t('fieldLocation'))}</span>
              <select name="parentFolder" id="cf-parent-select">
                <option value="" ${defaultParent === '' ? 'selected' : ''}>${escapeHtml(t('locRoot'))}</option>
                ${parentChoices
                  .map((f) => {
                    const fDisp = resolveToolFolderDisplay(f);
                    return `<option value="${escapeHtml(f.id)}" ${defaultParent === f.id ? 'selected' : ''}>${escapeHtml(t('locInside', { num: f.num, title: fDisp.title }))}</option>`;
                  })
                  .join('')}
              </select>
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldFolderName'))}</span>
              <input type="text" name="title" id="cf-title-input" placeholder="${escapeHtml(t('phFolderName'))}" required maxlength="60" autocomplete="off">
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldSub'))}</span>
              <input type="text" name="sub" id="cf-sub-input" placeholder="${escapeHtml(t('phFolderSub'))}" maxlength="80" autocomplete="off">
            </label>
            ${defaultParent ? '' : renderIconPickerMarkup('folder')}
            <label class="cf-field cf-code-row ${defaultParent ? '' : 'is-hidden'}" id="cf-code-row">
              <span>${escapeHtml(t('fieldCode'))}</span>
              <input type="text" name="code" id="cf-code-input" placeholder="${escapeHtml(t('phCode'))}" maxlength="8" autocomplete="off">
            </label>
            ${createError ? `<div class="cf-error">${escapeHtml(createError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-create-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active" ${createBusy ? 'disabled' : ''}>
                ${escapeHtml(createBusy ? t('creating') : t('btnCreateFolder'))}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderRenameModal() {
    if (!renameTarget) return '';
    const isSub = renameTarget.kind === 'subfolder';
    const isDeck = renameTarget.kind === 'deck';
    const isBoard = renameTarget.kind === 'board';
    const isNote = renameTarget.kind === 'note';
    const isQuiz = renameTarget.kind === 'quiz';
    const isVisual = renameTarget.kind === 'visual';
    const isRootFolder = renameTarget.kind === 'folder';
    const heading = isVisual
      ? t('modalRenameVisual')
      : isQuiz
        ? t('modalRenameQuiz')
      : isNote
        ? t('modalRenameNote')
        : isBoard
          ? t('modalRenameBoard')
          : isDeck
            ? t('modalRenameDeck')
            : isSub
              ? t('modalRenameSub')
              : t('modalRenameFolder');
    return `
      <div class="cf-modal-backdrop" data-action="close-rename-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-rename-title">
          <div class="cf-modal-head">
            <h3 id="cf-rename-title">${escapeHtml(heading)}</h3>
            <button type="button" class="cf-close-btn" data-action="close-rename-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-rename-form" class="cf-form">
            <label class="cf-field">
              <span>${escapeHtml(t('fieldNewTitle'))}</span>
              <input type="text" name="title" id="cf-rename-input" value="${escapeHtml(renameTarget.title || '')}" required maxlength="100" autocomplete="off">
            </label>
            ${
              !isDeck
                ? `<label class="cf-field">
                    <span>${escapeHtml(t('fieldSub'))}</span>
                    <input type="text" name="sub" value="${escapeHtml(renameTarget.sub || '')}" maxlength="80" autocomplete="off">
                  </label>`
                : ''
            }
            ${isRootFolder ? renderIconPickerMarkup(renameTarget.icon || 'folder') : ''}
            ${
              isSub
                ? `<label class="cf-field">
                    <span>${escapeHtml(t('fieldCodeShort'))}</span>
                    <input type="text" name="code" value="${escapeHtml(renameTarget.code || '')}" maxlength="8" autocomplete="off">
                  </label>`
                : ''
            }
            ${renameError ? `<div class="cf-error">${escapeHtml(renameError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-rename-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active" ${renameBusy ? 'disabled' : ''}>
                ${escapeHtml(renameBusy ? t('saving') : t('save'))}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderCreateDeckModal() {
    if (!createDeckTarget) return '';
    const deckFolders = FOLDERS.filter((f) => !f.isToolFolder);
    const folderObj = deckFolders.find((f) => f.id === createDeckTarget.folderId) || deckFolders[0];
    if (!folderObj) return '';
    const hasSubs = Array.isArray(folderObj.subfolders) && folderObj.subfolders.length > 0;
    return `
      <div class="cf-modal-backdrop" data-action="close-create-deck-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-deck-modal-title">
          <div class="cf-modal-head">
            <h3 id="cf-deck-modal-title">${escapeHtml(t('modalCreateDeck'))}</h3>
            <button type="button" class="cf-close-btn" data-action="close-create-deck-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-create-deck-form" class="cf-form">
            <label class="cf-field">
              <span>${escapeHtml(t('fieldFolder'))}</span>
              <select name="folderId" id="cf-deck-folder-select">
                ${deckFolders
                  .map(
                    (f) =>
                      `<option value="${escapeHtml(f.id)}" ${f.id === folderObj.id ? 'selected' : ''}>${escapeHtml(f.num)} · ${escapeHtml(f.title)}</option>`
                  )
                  .join('')}
              </select>
            </label>
            <div id="cf-deck-sub-wrap">
              ${
                hasSubs
                  ? `<label class="cf-field">
                      <span>${escapeHtml(t('fieldSubfolder'))}</span>
                      <select name="subfolderId">
                        ${folderObj.subfolders
                          .map(
                            (sf) =>
                              `<option value="${escapeHtml(sf.id)}" ${sf.id === createDeckTarget.subfolderId ? 'selected' : ''}>${escapeHtml(sf.code)} · ${escapeHtml(sf.title)}</option>`
                          )
                          .join('')}
                      </select>
                    </label>`
                  : ''
              }
            </div>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldDeckTitle'))}</span>
              <input type="text" name="title" id="cf-deck-title-input" placeholder="${escapeHtml(t('phDeckTitle'))}" required maxlength="100" autocomplete="off">
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldDeckSub'))}</span>
              <input type="text" name="subtitle" placeholder="${escapeHtml(t('phDeckSub'))}" maxlength="160" autocomplete="off">
            </label>
            ${createDeckError ? `<div class="cf-error">${escapeHtml(createDeckError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-create-deck-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active" ${createDeckBusy ? 'disabled' : ''}>
                ${escapeHtml(createDeckBusy ? t('creating') : t('btnCreateDeck'))}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderCreateNoteModal() {
    if (!createNoteOpen) return '';
    return `
      <div class="cf-modal-backdrop" data-action="close-create-note-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-note-modal-title">
          <div class="cf-modal-head">
            <h3 id="cf-note-modal-title">${escapeHtml(t('modalCreateNote'))}</h3>
            <button type="button" class="cf-close-btn" data-action="close-create-note-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-create-note-form" class="cf-form">
            <label class="cf-field">
              <span>${escapeHtml(t('fieldNoteTitle'))}</span>
              <input type="text" name="title" id="cf-note-title-input" placeholder="${escapeHtml(t('phNoteTitle'))}" required maxlength="100" autocomplete="off">
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldNoteSub'))}</span>
              <input type="text" name="subtitle" placeholder="${escapeHtml(t('phNoteSub'))}" maxlength="120" autocomplete="off">
            </label>
            ${createNoteError ? `<div class="cf-error">${escapeHtml(createNoteError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-create-note-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active" ${createNoteBusy ? 'disabled' : ''}>
                ${escapeHtml(createNoteBusy ? t('creating') : t('btnCreateNote'))}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderCreateBoardModal() {
    if (!createBoardOpen) return '';
    return `
      <div class="cf-modal-backdrop" data-action="close-create-board-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-board-modal-title">
          <div class="cf-modal-head">
            <h3 id="cf-board-modal-title">${escapeHtml(t('modalCreateBoard'))}</h3>
            <button type="button" class="cf-close-btn" data-action="close-create-board-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-create-board-form" class="cf-form">
            <label class="cf-field">
              <span>${escapeHtml(t('fieldBoardTitle'))}</span>
              <input type="text" name="title" id="cf-board-title-input" placeholder="${escapeHtml(t('phBoardTitle'))}" required maxlength="100" autocomplete="off">
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldBoardSub'))}</span>
              <input type="text" name="subtitle" placeholder="${escapeHtml(t('phBoardSub'))}" maxlength="100" autocomplete="off">
            </label>
            ${createBoardError ? `<div class="cf-error">${escapeHtml(createBoardError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-create-board-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active" ${createBoardBusy ? 'disabled' : ''}>
                ${escapeHtml(createBoardBusy ? t('creating') : t('btnCreateBoard'))}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderCreateQuizModal() {
    if (!createQuizOpen) return '';
    const quizSubs = getQuizzesFolder().subfolders || [];
    const defaultQuizSub = openFolder === 'quizzes' && openSubfolder ? openSubfolder : '';
    return `
      <div class="cf-modal-backdrop" data-action="close-create-quiz-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-quiz-modal-title">
          <div class="cf-modal-head">
            <h3 id="cf-quiz-modal-title">${escapeHtml(t('modalCreateQuiz'))}</h3>
            <button type="button" class="cf-close-btn" data-action="close-create-quiz-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-create-quiz-form" class="cf-form">
            ${
              quizSubs.length > 0
                ? `<label class="cf-field">
                    <span>${escapeHtml(t('fieldSubfolder'))}</span>
                    <select name="subfolder" id="cf-quiz-subfolder-select">
                      <option value="" ${!defaultQuizSub ? 'selected' : ''}>${escapeHtml(getLang() === 'vi' ? 'Quizzes (Thư mục gốc)' : 'Quizzes (Root)')}</option>
                      ${quizSubs
                        .map(
                          (sf) =>
                            `<option value="${escapeHtml(sf.id)}" ${defaultQuizSub === sf.id ? 'selected' : ''}>${escapeHtml(sf.code ? `${sf.code} · ${sf.title}` : sf.title)}</option>`
                        )
                        .join('')}
                    </select>
                  </label>`
                : ''
            }
            <label class="cf-field">
              <span>${escapeHtml(t('fieldQuizTitle'))}</span>
              <input type="text" name="title" id="cf-quiz-title-input" placeholder="${escapeHtml(t('phQuizTitle'))}" required maxlength="100" autocomplete="off">
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldQuizSub'))}</span>
              <input type="text" name="subtitle" placeholder="${escapeHtml(t('phQuizSub'))}" maxlength="160" autocomplete="off">
            </label>
            <label class="cf-field" style="flex-direction:row;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" name="withSample" checked>
              <span>${escapeHtml(t('fieldQuizStarter'))}</span>
            </label>
            ${createQuizError ? `<div class="cf-error">${escapeHtml(createQuizError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-create-quiz-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active" ${createQuizBusy ? 'disabled' : ''}>
                ${escapeHtml(createQuizBusy ? t('creating') : t('btnCreateQuiz'))}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderCreateVisualModal() {
    if (!createVisualOpen) return '';
    return `
      <div class="cf-modal-backdrop" data-action="close-create-visual-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-visual-modal-title">
          <div class="cf-modal-head">
            <h3 id="cf-visual-modal-title">${escapeHtml(t('modalCreateVisual'))}</h3>
            <button type="button" class="cf-close-btn" data-action="close-create-visual-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-create-visual-form" class="cf-form">
            <label class="cf-field">
              <span>${escapeHtml(t('fieldVisualTitle'))}</span>
              <input type="text" name="title" id="cf-visual-title-input" placeholder="${escapeHtml(t('phVisualTitle'))}" required maxlength="100" autocomplete="off">
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldVisualSub'))}</span>
              <input type="text" name="subtitle" placeholder="${escapeHtml(t('phVisualSub'))}" maxlength="160" autocomplete="off">
            </label>
            <label class="cf-field">
              <span>${escapeHtml(t('fieldVisualRatio'))}</span>
              <select name="ratio">
                ${VISUAL_RATIOS.map(
                  (r) => `<option value="${r.id}" ${r.id === '3:4' ? 'selected' : ''}>${escapeHtml(r.label)} (${r.width}x${r.height} - ${escapeHtml(r.desc)})</option>`
                ).join('')}
              </select>
            </label>
            <label class="cf-field" style="flex-direction:row;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" name="withStarter" checked>
              <span>${escapeHtml(t('fieldVisualStarter'))}</span>
            </label>
            ${createVisualError ? `<div class="cf-error">${escapeHtml(createVisualError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-create-visual-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active" ${createVisualBusy ? 'disabled' : ''}>
                ${escapeHtml(createVisualBusy ? t('creating') : t('btnCreateVisual'))}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderTaskProjectModal() {
    if (!taskProjectModal) return '';
    const isRename = taskProjectModal.mode === 'rename';
    const heading = isRename ? t('projModalRename') : t('projModalCreate');
    const submitLabel = isRename ? t('save') : t('projBtnCreate');
    return `
      <div class="cf-modal-backdrop" data-action="close-task-project-modal">
        <div class="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-task-project-title">
          <div class="cf-modal-head">
            <h3 id="cf-task-project-title">${escapeHtml(heading)}</h3>
            <button type="button" class="cf-close-btn" data-action="close-task-project-modal" aria-label="${escapeHtml(t('close'))}">×</button>
          </div>
          <form id="cf-task-project-form" class="cf-form">
            <label class="cf-field">
              <span>${escapeHtml(t('projField'))}</span>
              <input
                type="text"
                name="title"
                id="cf-task-project-input"
                value="${escapeHtml(taskProjectModal.title || '')}"
                placeholder="${escapeHtml(t('projPh'))}"
                required
                maxlength="60"
                autocomplete="off"
              >
            </label>
            ${taskProjectError ? `<div class="cf-error">${escapeHtml(taskProjectError)}</div>` : ''}
            <div class="cf-actions">
              <button type="button" class="ctrl-btn" data-action="close-task-project-modal">${escapeHtml(t('cancel'))}</button>
              <button type="submit" class="ctrl-btn is-active">${escapeHtml(submitLabel)}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderModalsOnly() {
    const slot = rootEl.querySelector('#dash-modals-slot');
    if (!slot) return;
    slot.innerHTML = `
      ${renderCreateFolderModal()}
      ${renderRenameModal()}
      ${renderCreateDeckModal()}
      ${renderCreateNoteModal()}
      ${renderCreateQuizModal()}
      ${renderCreateVisualModal()}
      ${renderCreateBoardModal()}
      ${renderTaskProjectModal()}
    `;
    bindModalEvents();
  }

  function jumpToFolder(id) {
    if (id === 'whiteboards' || id === 'notes') id = 'notes-boards';
    const folderObj = FOLDERS.find((f) => f.id === id);
    const hasSubs = Boolean(folderObj?.subfolders?.length);
    openFolder = id || null;
    openSubfolder = null;
    expandedTreeId = hasSubs ? id : null;
    searchQuery = '';
    const inp = rootEl.querySelector('#dash-search-input');
    if (inp && inp.value) inp.value = '';
    saveLauncherView();
    syncSidebarTreeClasses();
    renderWorkspace();
  }

  function readRecurDraftFromForm(formEl, fallbackDraft) {
    if (!formEl) return { ...fallbackDraft };
    const slot = formEl.querySelector('.dk-recur-bar');
    const hiddenRep = formEl.querySelector('input[name="repeat"]');
    const repeat = hiddenRep ? hiddenRep.value : fallbackDraft.repeat || 'none';
    if (!slot) {
      return {
        ...fallbackDraft,
        repeat
      };
    }
    const days = [...slot.querySelectorAll('[data-recur-day].is-active')]
      .map((b) => parseInt(b.dataset.recurDay, 10))
      .filter((n) => !Number.isNaN(n));
    const activeEndBtn = slot.querySelector('[data-recur-end-mode].is-active');
    const repeatEndMode = activeEndBtn ? activeEndBtn.dataset.recurEndMode : fallbackDraft.repeatEndMode || 'never';
    const endDateInp = slot.querySelector('input[name="repeatEndDate"]');
    const countInp = slot.querySelector('input[name="repeatCount"]');
    return {
      repeat,
      repeatDays: days,
      repeatEndMode,
      repeatEndDate: endDateInp ? endDateInp.value : fallbackDraft.repeatEndDate || '',
      repeatCount: countInp ? Math.max(1, parseInt(countInp.value, 10) || 5) : fallbackDraft.repeatCount || 5
    };
  }

  function wireRecurBarInteractions(slotEl, draftObj, prefix, lang, startIsoGetter) {
    if (!slotEl) return;
    const repaint = () => {
      slotEl.innerHTML = renderTaskRecurBar(prefix, draftObj, lang, startIsoGetter());
      wireRecurBarInteractions(slotEl, draftObj, prefix, lang, startIsoGetter);
    };
    slotEl.querySelectorAll('[data-recur-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dNum = parseInt(btn.dataset.recurDay, 10);
        if (Number.isNaN(dNum)) return;
        const set = new Set(Array.isArray(draftObj.repeatDays) ? draftObj.repeatDays : []);
        if (set.has(dNum)) set.delete(dNum);
        else set.add(dNum);
        draftObj.repeatDays = [...set].sort((a, b) => a - b);
        repaint();
      });
    });
    slotEl.querySelectorAll('[data-recur-end-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftObj.repeatEndMode = btn.dataset.recurEndMode || 'never';
        if (draftObj.repeatEndMode === 'until' && !draftObj.repeatEndDate) {
          draftObj.repeatEndDate = startIsoGetter();
        }
        repaint();
      });
    });
    slotEl.querySelector('input[name="repeatEndDate"]')?.addEventListener('change', (e) => {
      draftObj.repeatEndDate = e.target.value || '';
    });
    slotEl.querySelector('input[name="repeatCount"]')?.addEventListener('input', (e) => {
      draftObj.repeatCount = Math.max(1, Math.min(365, parseInt(e.target.value, 10) || 1));
      const previewEl = slotEl.querySelector('.dk-recur-preview');
      if (previewEl) {
        const nextPreview = computeRepeatEndDate({
          startDate: startIsoGetter(),
          repeat: draftObj.repeat,
          repeatDays: draftObj.repeatDays,
          repeatCount: draftObj.repeatCount
        });
        previewEl.textContent = nextPreview ? t('repEndsPreview', { date: nextPreview }) : '';
      }
    });
  }

  function bindTasksPlannerEvents(wsEl) {
    const lang = getLang();
    const editDrafts = new Map();
    const projectFilter = wsEl.querySelector('.dk-project-filter');
    const projectTrigger = projectFilter?.querySelector('summary');
    projectFilter?.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && projectFilter.open) {
        event.preventDefault();
        event.stopPropagation();
        projectFilter.open = false;
        projectTrigger?.focus();
      }
    });
    projectFilter?.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !projectFilter.contains(event.relatedTarget)) projectFilter.open = false;
    });

    wsEl.querySelectorAll('[data-task-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        taskFilter = btn.dataset.taskFilter || 'all';
        saveLauncherView();
        renderWorkspace();
        wsEl.querySelector('[data-task-filter][aria-pressed="true"]')?.focus({ preventScroll: true });
      });
    });

    wsEl.querySelectorAll('[data-task-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        taskProjectId = btn.dataset.taskProject ?? '';
        saveLauncherView();
        renderWorkspace();
        wsEl.querySelector('.dk-project-filter summary')?.focus({ preventScroll: true });
      });
    });

    wsEl.querySelector('[data-new-project]')?.addEventListener('click', () => {
      if (projectFilter) projectFilter.open = false;
      taskProjectModal = { mode: 'create', title: '' };
      taskProjectError = '';
      renderModalsOnly();
      rootEl.querySelector('#cf-task-project-input')?.focus();
    });

    wsEl.querySelectorAll('[data-rename-project]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = btn.dataset.renameProject;
        const proj = loadProjects().find((p) => p.id === pid);
        if (!proj) return;
        if (projectFilter) projectFilter.open = false;
        taskProjectModal = { mode: 'rename', id: proj.id, title: proj.title };
        taskProjectError = '';
        renderModalsOnly();
        const inp = rootEl.querySelector('#cf-task-project-input');
        if (inp) {
          inp.focus();
          inp.select();
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-project]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = btn.dataset.deleteProject;
        const proj = loadProjects().find((p) => p.id === pid);
        if (!proj) return;
        if (!window.confirm(t('projConfirmDelete', { title: proj.title }))) return;
        deleteProject(pid);
        if (taskProjectId === pid) taskProjectId = '';
        renderWorkspace();
      });
    });

    const addForm = wsEl.querySelector('#dk-task-add-form');
    const addSlot = wsEl.querySelector('#dk-task-add-recur-slot');
    if (addForm && addSlot) {
      wireRecurBarInteractions(addSlot, taskRepeatDraft, 'add', lang, () => {
        const dtVal = addForm.querySelector('input[name="remindAt"]')?.value || '';
        return dtVal ? dtVal.slice(0, 10) : getTodayIsoDate();
      });
      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(addForm);
        const text = String(fd.get('text') || '').trim();
        if (!text) return;
        const remindAt = String(fd.get('remindAt') || '').trim();
        const dueDate = remindAt ? remindAt.slice(0, 10) : '';
        const recur = readRecurDraftFromForm(addForm, taskRepeatDraft);
        addTodo({
          text,
          priority: String(fd.get('priority') || 'medium'),
          projectId: String(fd.get('projectId') || ''),
          dueDate,
          remindAt,
          repeat: recur.repeat,
          repeatDays: recur.repeatDays,
          repeatEndMode: recur.repeatEndMode,
          repeatEndDate: recur.repeatEndDate,
          repeatCount: recur.repeatCount
        });
        taskRepeatDraft = {
          repeat: 'none',
          repeatDays: [],
          repeatEndMode: 'never',
          repeatEndDate: '',
          repeatCount: 5
        };
        syncSidebarCounts();
        renderWorkspace();
      });
    }

    wsEl.querySelectorAll('[data-task-edit-form]').forEach((formEl) => {
      const tid = formEl.dataset.taskEditForm;
      const todoObj = loadTodos(lang).find((it) => it.id === tid);
      const edSlot = formEl.querySelector(`[data-edit-recur-slot="${tid}"]`);
      const draft = {
        repeat: todoObj?.repeat || 'none',
        repeatDays: Array.isArray(todoObj?.repeatDays) ? [...todoObj.repeatDays] : [],
        repeatEndMode: todoObj?.repeatEndMode || 'never',
        repeatEndDate: todoObj?.repeatEndDate || '',
        repeatCount: todoObj?.repeatCount || 5
      };
      editDrafts.set(tid, draft);
      if (edSlot) {
        wireRecurBarInteractions(edSlot, draft, `edit-${tid}`, lang, () => {
          const dtVal = formEl.querySelector('input[name="remindAt"]')?.value || '';
          return dtVal ? dtVal.slice(0, 10) : todoObj?.dueDate || getTodayIsoDate();
        });
      }
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(formEl);
        const text = String(fd.get('text') || '').trim();
        if (!text) return;
        const remindAt = String(fd.get('remindAt') || '').trim();
        const recur = readRecurDraftFromForm(formEl, draft);
        updateTodo(tid, {
          text,
          priority: String(fd.get('priority') || 'medium'),
          projectId: String(fd.get('projectId') || ''),
          remindAt,
          dueDate: remindAt ? remindAt.slice(0, 10) : '',
          repeat: recur.repeat,
          repeatDays: recur.repeatDays,
          repeatEndMode: recur.repeatEndMode,
          repeatEndDate: recur.repeatEndDate,
          repeatCount: recur.repeatCount
        });
        editingTaskId = null;
        syncSidebarCounts();
        renderWorkspace();
      });
    });

    bindDkDropdowns(wsEl, (ddId, val) => {
      if (ddId === 'task-add-repeat' && addSlot && addForm) {
        taskRepeatDraft.repeat = val || 'none';
        const getAddStart = () => {
          const dtVal = addForm.querySelector('input[name="remindAt"]')?.value || '';
          return dtVal ? dtVal.slice(0, 10) : getTodayIsoDate();
        };
        addSlot.innerHTML = renderTaskRecurBar('add', taskRepeatDraft, lang, getAddStart());
        wireRecurBarInteractions(addSlot, taskRepeatDraft, 'add', lang, getAddStart);
      } else if (ddId.startsWith('task-ed-rep-')) {
        const tid = ddId.slice('task-ed-rep-'.length);
        const formEl = wsEl.querySelector(`[data-task-edit-form="${tid}"]`);
        const edSlot = formEl?.querySelector(`[data-edit-recur-slot="${tid}"]`);
        const draft = editDrafts.get(tid);
        if (formEl && edSlot && draft) {
          draft.repeat = val || 'none';
          const getStart = () => {
            const dtVal = formEl.querySelector('input[name="remindAt"]')?.value || '';
            return dtVal ? dtVal.slice(0, 10) : getTodayIsoDate();
          };
          edSlot.innerHTML = renderTaskRecurBar(`edit-${tid}`, draft, lang, getStart());
          wireRecurBarInteractions(edSlot, draft, `edit-${tid}`, lang, getStart);
        }
      }
    });

    wsEl.querySelectorAll('[data-task-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleTodo(btn.dataset.taskToggle);
        syncSidebarCounts();
        renderWorkspace();
      });
    });

    wsEl.querySelectorAll('[data-task-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingTaskId = btn.dataset.taskEdit || null;
        renderWorkspace();
      });
    });

    wsEl.querySelector('[data-task-cancel-edit]')?.addEventListener('click', () => {
      editingTaskId = null;
      renderWorkspace();
    });

    wsEl.querySelectorAll('[data-task-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteTodo(btn.dataset.taskDel);
        if (editingTaskId === btn.dataset.taskDel) editingTaskId = null;
        syncSidebarCounts();
        renderWorkspace();
      });
    });

    wsEl.querySelectorAll('[data-open-note-slug]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.dataset.openNoteSlug;
        if (slug) onOpenNote?.(slug, 1);
      });
    });
  }

  function bindWorkspaceEvents() {
    const wsEl = rootEl.querySelector('#dash-workspace');
    if (!wsEl) return;
    try {
      sessionStorage.setItem('dk_active_launcher_folder_v1', openFolder || '');
    } catch {}

    widgetsCtrl.bind(wsEl);

    wsEl.querySelector('#doc-add-button')?.addEventListener('click', () => {
      rootEl.querySelector('#ebook-add-input')?.click();
    });
    wsEl.querySelector('[data-open-local-doc]')?.addEventListener('click', () => {
      rootEl.querySelector('#local-pdf-input')?.click();
    });
    wsEl.querySelector('[data-create-visual]')?.addEventListener('click', () => {
      createVisualOpen = true;
      createVisualError = '';
      createVisualBusy = false;
      renderModalsOnly();
      rootEl.querySelector('#cf-visual-title-input')?.focus();
    });

    const calMount = wsEl.querySelector('#dash-inline-calendar-mount');
    if (calMount) {
      unmountInlineCalendar = mountCalendarView(calMount, {
        mode: 'inline',
        stateRef: inlineCalendarState,
        onOpenFullApp: () => onOpenCalendar?.()
      });
    }

    wsEl.querySelectorAll('[data-nb-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        nbFilter = btn.dataset.nbFilter || 'all';
        folderPages['notes-boards'] = 1;
        saveLauncherView();
        renderWorkspace();
      });
    });

    wsEl.querySelectorAll('[data-sidebar-create-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        createNoteOpen = true;
        createNoteError = '';
        createNoteBusy = false;
        renderModalsOnly();
        rootEl.querySelector('#cf-note-title-input')?.focus();
      });
    });

    wsEl.querySelectorAll('[data-sidebar-create-board]').forEach((btn) => {
      btn.addEventListener('click', () => {
        createBoardOpen = true;
        createBoardError = '';
        createBoardBusy = false;
        renderModalsOnly();
        rootEl.querySelector('#cf-board-title-input')?.focus();
      });
    });

    wsEl.querySelectorAll('[data-sidebar-create-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        createQuizOpen = true;
        createQuizError = '';
        createQuizBusy = false;
        renderModalsOnly();
        rootEl.querySelector('#cf-quiz-title-input')?.focus();
      });
    });

    wsEl.querySelectorAll('[data-action="open-create-subfolder"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        createFolderParentOverride = btn.dataset.createParent || '';
        createModalOpen = true;
        createError = '';
        createBusy = false;
        renderModalsOnly();
        rootEl.querySelector('#cf-title-input')?.focus();
      });
    });

    bindTasksPlannerEvents(wsEl);

    wsEl.querySelectorAll('[data-widget-jump]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToFolder(btn.dataset.widgetJump));
    });

    wsEl.querySelectorAll('[data-nb-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.nbTab || '';
        jumpToFolder(id || null);
      });
    });

    wsEl.querySelectorAll('[data-pinned-jump]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToFolder(btn.dataset.pinnedJump));
    });

    wsEl.querySelectorAll('[data-pin-folder]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        togglePinFolder(btn.dataset.pinFolder);
      });
    });

    wsEl.querySelectorAll('[data-sub-pill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const subId = btn.dataset.subPill || '';
        openSubfolder = subId || null;
        expandedTreeId = openFolder;
        saveLauncherView();
        syncSidebarTreeClasses();
        renderWorkspace();
      });
    });

    wsEl.querySelectorAll('[data-all-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = parseInt(btn.dataset.allPage, 10);
        if (!Number.isNaN(p) && p >= 1) {
          allTabPage = p;
          renderWorkspace();
        }
      });
    });

    wsEl.querySelectorAll('[data-search-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = parseInt(btn.dataset.searchPage, 10);
        if (!Number.isNaN(p) && p >= 1) {
          searchPage = p;
          renderWorkspace();
        }
      });
    });

    wsEl.querySelectorAll('[data-folder-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!openFolder) return;
        const next = parseInt(btn.dataset.folderPage, 10);
        if (!Number.isNaN(next) && next >= 1) {
          folderPages[openFolder] = next;
          renderWorkspace();
        }
      });
    });

    wsEl.querySelectorAll('[data-subfolder-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!openSubfolder) return;
        const next = parseInt(btn.dataset.subfolderPage, 10);
        if (!Number.isNaN(next) && next >= 1) {
          subfolderPages[openSubfolder] = next;
          renderWorkspace();
        }
      });
    });

    wsEl.querySelectorAll('[data-item-id]').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (link.dataset.itemKind === 'pdf') {
          onOpenBook(link.dataset.itemId, 1);
        } else if (link.dataset.itemKind === 'board') {
          onOpenBoard?.(link.dataset.itemId);
        } else if (link.dataset.itemKind === 'note') {
          onOpenNote?.(link.dataset.itemId, 1);
        } else if (link.dataset.itemKind === 'quiz') {
          onOpenQuiz?.(link.dataset.itemId);
        } else if (link.dataset.itemKind === 'visual') {
          onOpenVisual?.(link.dataset.itemId);
        } else {
          onOpenDeck(link.dataset.itemId, 1);
        }
      });
    });

    wsEl.querySelectorAll('[data-rename-kind]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        renameTarget = {
          kind: btn.dataset.renameKind,
          folderId: btn.dataset.renameFolder || '',
          parentFolder: btn.dataset.renameParent || '',
          subfolderId: btn.dataset.renameSubfolder || '',
          relDir: btn.dataset.renameReldir || '',
          slug: btn.dataset.renameSlug || '',
          title: btn.dataset.renameTitle || '',
          sub: btn.dataset.renameSub || '',
          code: btn.dataset.renameCode || '',
          icon: btn.dataset.renameIcon || 'folder'
        };
        renameError = '';
        renameBusy = false;
        renderModalsOnly();
        const inp = rootEl.querySelector('#cf-rename-input');
        if (inp) {
          inp.focus();
          inp.select();
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-deck]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const relDir = btn.dataset.deleteDeck;
        const title = btn.dataset.deleteTitle || relDir;
        if (!window.confirm(t('confirmDeleteDeck', { title }))) return;
        try {
          const resp = await fetch('/@api/delete-deck', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ relDir })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || 'Error deleting Slide Deck.');
            return;
          }
          window.location.reload();
        } catch {
          window.alert(t('serverError'));
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-board]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const slug = btn.dataset.deleteBoard;
        const title = btn.dataset.deleteTitle || slug;
        if (!window.confirm(t('confirmDeleteBoard', { title }))) return;
        try {
          const resp = await fetch('/@api/boards/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || 'Error deleting Whiteboard.');
            return;
          }
          const freshBoards = await fetchAllBoards();
          if (!unmounted) {
            currentBoardItems = mapBoardItems(freshBoards);
            const nbFolder = FOLDERS.find((f) => f.id === 'notes-boards');
            if (nbFolder) nbFolder.items = rebuildNotesBoardsItems();
            syncSidebarCounts();
            renderWorkspace();
          }
        } catch {
          window.alert(t('serverError'));
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-note]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const slug = btn.dataset.deleteNote;
        const title = btn.dataset.deleteTitle || slug;
        if (!window.confirm(t('confirmDeleteNote', { title }))) return;
        try {
          const resp = await fetch('/@api/notes/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || 'Error deleting Note.');
            return;
          }
          const freshNotes = await fetchAllNotes();
          if (!unmounted) {
            currentNoteItems = mapNoteItems(freshNotes);
            const nbFolder = FOLDERS.find((f) => f.id === 'notes-boards');
            if (nbFolder) nbFolder.items = rebuildNotesBoardsItems();
            syncSidebarCounts();
            renderWorkspace();
          }
        } catch {
          window.alert(t('serverError'));
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-quiz]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const slug = btn.dataset.deleteQuiz;
        const title = btn.dataset.deleteTitle || slug;
        if (!window.confirm(t('confirmDeleteQuiz', { title }))) return;
        try {
          const resp = await fetch('/@api/quizzes/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || 'Error deleting Quiz.');
            return;
          }
          const freshQuizzes = await fetchAllQuizzes();
          if (!unmounted) {
            syncQuizzesFolder(freshQuizzes, getQuizSubfolders(), { validateSubfolder: true });
            syncSidebarCounts();
            syncSidebarTreeClasses();
            renderWorkspace();
          }
        } catch {
          window.alert(t('serverError'));
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-visual]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const slug = btn.dataset.deleteVisual;
        const title = btn.dataset.deleteTitle || slug;
        if (!window.confirm(t('confirmDeleteVisual', { title }))) return;
        try {
          const resp = await fetch('/@api/visuals/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || 'Error deleting Visual set.');
            return;
          }
          const freshVisuals = await fetchAllVisuals();
          if (!unmounted) {
            const vFolder = FOLDERS.find((f) => f.id === 'visuals');
            if (vFolder) vFolder.items = mapVisualItems(freshVisuals);
            syncSidebarCounts();
            renderWorkspace();
          }
        } catch {
          window.alert(t('serverError'));
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-ebook]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.deleteEbook;
        const title = btn.dataset.deleteTitle || id;
        if (!window.confirm(t('confirmDeleteDoc', { title }))) return;
        try {
          const resp = await fetch('/@api/documents/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || 'Error deleting document.');
            return;
          }
          const freshBooks = await fetchAllCourseBooks();
          if (!unmounted) {
            const docsFolder = FOLDERS.find((f) => f.id === 'course-books');
            if (docsFolder) {
              docsFolder.items = mapCourseBookItems(freshBooks);
            }
            syncSidebarCounts();
            renderWorkspace();
          }
        } catch {
          window.alert(t('serverError'));
        }
      });
    });

    wsEl.querySelectorAll('[data-delete-folder]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const folderId = btn.dataset.deleteFolder;
        const parentFolder = btn.dataset.deleteParent || '';
        const title = btn.dataset.deleteTitle || folderId;
        if (!window.confirm(t('confirmDeleteFolder', { title }))) return;
        try {
          const resp = await fetch('/@api/delete-folder', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ folderId, parentFolder })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || 'Error deleting folder.');
            return;
          }
          if (parentFolder === 'quizzes') {
            openFolder = 'quizzes';
            openSubfolder = null;
            saveLauncherView();
            await fetchAllQuizzes();
            if (!unmounted) {
              syncQuizzesFolder(getAllQuizzes(), getQuizSubfolders(), { validateSubfolder: false });
              render();
            }
            return;
          }
          window.location.reload();
        } catch {
          window.alert(t('serverError'));
        }
      });
    });

    wsEl.querySelector('[data-action="open-create-board"]')?.addEventListener('click', () => {
      createBoardOpen = true;
      createBoardError = '';
      createBoardBusy = false;
      renderModalsOnly();
      rootEl.querySelector('#cf-board-title-input')?.focus();
    });

    wsEl.querySelectorAll('[data-create-deck-folder]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const fId = btn.dataset.createDeckFolder || '';
        if (!fId || fId === 'course-books') return;
        createDeckTarget = {
          folderId: fId,
          subfolderId: btn.dataset.createDeckSub || ''
        };
        createDeckError = '';
        createDeckBusy = false;
        renderModalsOnly();
        rootEl.querySelector('#cf-deck-title-input')?.focus();
      });
    });
  }

  function bindModalEvents() {
    rootEl.querySelectorAll('[data-pick-icon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIcon = btn.dataset.pickIcon;
        const hiddenInp = rootEl.querySelector('#cf-icon-val');
        if (hiddenInp) hiddenInp.value = nextIcon;
        rootEl.querySelectorAll('[data-pick-icon]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
      });
    });

    rootEl.querySelectorAll('[data-action="close-rename-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        renameTarget = null;
        renameError = '';
        renameBusy = false;
        renderModalsOnly();
      });
    });

    rootEl.querySelector('#cf-rename-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (renameBusy || !renameTarget) return;
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get('title') || '').trim();
      const sub = String(fd.get('sub') || '').trim();
      const code = String(fd.get('code') || '').trim();
      const icon = fd.has('icon') ? String(fd.get('icon') || '').trim() : undefined;

      if (!title) {
        renameError = t('errEnterTitle');
        renderModalsOnly();
        return;
      }

      renameBusy = true;
      renameError = '';
      renderModalsOnly();

      try {
        const isBoardRename = renameTarget.kind === 'board';
        const isNoteRename = renameTarget.kind === 'note';
        const isQuizRename = renameTarget.kind === 'quiz';
        const isVisualRename = renameTarget.kind === 'visual';
        const endpoint = isVisualRename
          ? '/@api/visuals/rename'
          : isQuizRename
            ? '/@api/quizzes/rename'
            : isNoteRename
              ? '/@api/notes/rename'
              : isBoardRename
                ? '/@api/boards/rename'
                : '/@api/rename-item';
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            isBoardRename || isNoteRename || isQuizRename || isVisualRename
              ? { slug: renameTarget.slug, title, subtitle: sub }
              : {
                  kind: renameTarget.kind,
                  folderId: renameTarget.folderId,
                  parentFolder: renameTarget.parentFolder,
                  subfolderId: renameTarget.subfolderId,
                  relDir: renameTarget.relDir,
                  title,
                  sub,
                  code,
                  ...(icon !== undefined ? { icon } : {})
                }
          )
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) {
          renameBusy = false;
          renameError = data.error || 'Cannot rename (localhost only).';
          renderModalsOnly();
          return;
        }
        renameTarget = null;
        renameBusy = false;
        window.location.reload();
      } catch {
        renameBusy = false;
        renameError = t('serverError');
        renderModalsOnly();
      }
    });

    rootEl.querySelectorAll('[data-action="close-create-note-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        createNoteOpen = false;
        createNoteError = '';
        createNoteBusy = false;
        renderModalsOnly();
      });
    });

    rootEl.querySelector('#cf-create-note-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (createNoteBusy) return;
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get('title') || '').trim();
      const subtitle = String(fd.get('subtitle') || '').trim();
      if (!title) {
        createNoteError = t('errEnterNote');
        renderModalsOnly();
        return;
      }
      createNoteBusy = true;
      createNoteError = '';
      renderModalsOnly();
      try {
        const resp = await fetch('/@api/notes/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, subtitle })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok || !data.slug) {
          createNoteBusy = false;
          createNoteError = data.error || 'Cannot create Note (localhost only).';
          renderModalsOnly();
          return;
        }
        createNoteOpen = false;
        createNoteBusy = false;
        window.location.href = `${window.location.pathname}?note=${encodeURIComponent(data.slug)}#1`;
      } catch {
        createNoteBusy = false;
        createNoteError = t('serverError');
        renderModalsOnly();
      }
    });

    rootEl.querySelectorAll('[data-action="close-create-quiz-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        createQuizOpen = false;
        createQuizError = '';
        createQuizBusy = false;
        renderModalsOnly();
      });
    });

    rootEl.querySelector('#cf-create-quiz-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (createQuizBusy) return;
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get('title') || '').trim();
      const subtitle = String(fd.get('subtitle') || '').trim();
      const subfolder = String(fd.get('subfolder') || '').trim();
      const withSample = fd.get('withSample') !== null;
      if (!title) {
        createQuizError = t('errEnterQuiz');
        renderModalsOnly();
        return;
      }
      createQuizBusy = true;
      createQuizError = '';
      renderModalsOnly();
      try {
        const resp = await fetch('/@api/quizzes/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, subtitle, withSample, subfolder })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok || !data.slug) {
          createQuizBusy = false;
          createQuizError = data.error || 'Cannot create Quiz (localhost only).';
          renderModalsOnly();
          return;
        }
        openFolder = 'quizzes';
        openSubfolder = subfolder || null;
        expandedTreeId = subfolder ? 'quizzes' : expandedTreeId;
        saveLauncherView();
        createQuizOpen = false;
        createQuizBusy = false;
        window.location.href = `${window.location.pathname}?quiz=${encodeURIComponent(data.slug)}`;
      } catch {
        createQuizBusy = false;
        createQuizError = t('serverError');
        renderModalsOnly();
      }
    });

    rootEl.querySelectorAll('[data-action="close-create-visual-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        createVisualOpen = false;
        createVisualError = '';
        createVisualBusy = false;
        renderModalsOnly();
      });
    });

    rootEl.querySelector('#cf-create-visual-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (createVisualBusy) return;
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get('title') || '').trim();
      const subtitle = String(fd.get('subtitle') || '').trim();
      const ratio = String(fd.get('ratio') || '3:4').trim();
      const withStarter = fd.get('withStarter') !== null;
      if (!title) {
        createVisualError = t('errEnterVisual');
        renderModalsOnly();
        return;
      }
      createVisualBusy = true;
      createVisualError = '';
      renderModalsOnly();
      try {
        const resp = await fetch('/@api/visuals/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, subtitle, ratio, withStarter })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok || !data.slug) {
          createVisualBusy = false;
          createVisualError = data.error || 'Cannot create Visual set (localhost only).';
          renderModalsOnly();
          return;
        }
        createVisualOpen = false;
        createVisualBusy = false;
        window.location.href = `${window.location.pathname}?visual=${encodeURIComponent(data.slug)}`;
      } catch {
        createVisualBusy = false;
        createVisualError = t('serverError');
        renderModalsOnly();
      }
    });

    rootEl.querySelectorAll('[data-action="close-create-board-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        createBoardOpen = false;
        createBoardError = '';
        createBoardBusy = false;
        renderModalsOnly();
      });
    });

    rootEl.querySelector('#cf-create-board-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (createBoardBusy) return;
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get('title') || '').trim();
      const subtitle = String(fd.get('subtitle') || '').trim();
      if (!title) {
        createBoardError = t('errEnterBoard');
        renderModalsOnly();
        return;
      }
      createBoardBusy = true;
      createBoardError = '';
      renderModalsOnly();
      try {
        const resp = await fetch('/@api/boards/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, subtitle })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok || !data.slug) {
          createBoardBusy = false;
          createBoardError = data.error || 'Cannot create board (localhost only).';
          renderModalsOnly();
          return;
        }
        createBoardOpen = false;
        createBoardBusy = false;
        window.location.href = `${window.location.pathname}?board=${encodeURIComponent(data.slug)}`;
      } catch {
        createBoardBusy = false;
        createBoardError = t('serverError');
        renderModalsOnly();
      }
    });

    rootEl.querySelectorAll('[data-action="close-create-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        createModalOpen = false;
        createFolderParentOverride = '';
        createError = '';
        createBusy = false;
        renderModalsOnly();
      });
    });

    const parentSelect = rootEl.querySelector('#cf-parent-select');
    const codeRow = rootEl.querySelector('#cf-code-row');
    const iconRow = rootEl.querySelector('#cf-icon-row');
    parentSelect?.addEventListener('change', () => {
      const hasParent = Boolean(parentSelect.value);
      if (codeRow) codeRow.classList.toggle('is-hidden', !hasParent);
      if (iconRow) iconRow.classList.toggle('is-hidden', hasParent);
    });

    rootEl.querySelector('#cf-create-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (createBusy) return;
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get('title') || '').trim();
      const sub = String(fd.get('sub') || '').trim();
      const parentFolder = String(fd.get('parentFolder') || '').trim();
      const code = String(fd.get('code') || '').trim();
      const icon = String(fd.get('icon') || '').trim();

      if (!title) {
        createError = t('errEnterFolder');
        renderModalsOnly();
        return;
      }

      createBusy = true;
      createError = '';
      renderModalsOnly();

      try {
        const resp = await fetch('/@api/create-folder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, sub, parentFolder, code, icon })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) {
          createBusy = false;
          createError = data.error || 'Cannot create folder (localhost only).';
          renderModalsOnly();
          return;
        }
        createModalOpen = false;
        createFolderParentOverride = '';
        createBusy = false;
        if (parentFolder === 'quizzes' && data.id) {
          openFolder = 'quizzes';
          openSubfolder = data.id;
          expandedTreeId = 'quizzes';
          saveLauncherView();
          await fetchAllQuizzes();
          if (!unmounted) {
            syncQuizzesFolder(getAllQuizzes(), getQuizSubfolders(), { validateSubfolder: false });
            render();
          }
          return;
        }
        saveLauncherView();
        window.location.reload();
      } catch {
        createBusy = false;
        createError = t('serverError');
        renderModalsOnly();
      }
    });

    rootEl.querySelectorAll('[data-action="close-create-deck-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        createDeckTarget = null;
        createDeckError = '';
        createDeckBusy = false;
        renderModalsOnly();
      });
    });

    rootEl.querySelector('#cf-deck-folder-select')?.addEventListener('change', (e) => {
      const nextFolderId = e.currentTarget.value;
      const nextFolder = FOLDERS.find((f) => f.id === nextFolderId && !f.isToolFolder);
      const subWrap = rootEl.querySelector('#cf-deck-sub-wrap');
      if (!subWrap) return;
      if (nextFolder?.subfolders?.length > 0) {
        subWrap.innerHTML = `
          <label class="cf-field">
            <span>${escapeHtml(t('fieldSubfolder'))}</span>
            <select name="subfolderId">
              ${nextFolder.subfolders
                .map((sf) => `<option value="${escapeHtml(sf.id)}">${escapeHtml(sf.code)} · ${escapeHtml(sf.title)}</option>`)
                .join('')}
            </select>
          </label>
        `;
      } else {
        subWrap.innerHTML = '';
      }
    });

    rootEl.querySelector('#cf-create-deck-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (createDeckBusy || !createDeckTarget) return;
      const fd = new FormData(e.currentTarget);
      const folderId = String(fd.get('folderId') || createDeckTarget.folderId || 'slide-decks').trim();
      const title = String(fd.get('title') || '').trim();
      const subtitle = String(fd.get('subtitle') || '').trim();
      const subfolderId = String(fd.get('subfolderId') ?? createDeckTarget.subfolderId ?? '').trim();

      if (!title) {
        createDeckError = t('errEnterDeck');
        renderModalsOnly();
        return;
      }

      createDeckBusy = true;
      createDeckError = '';
      renderModalsOnly();

      try {
        const resp = await fetch('/@api/create-deck', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            folderId,
            subfolderId,
            title,
            subtitle
          })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok || !data.slug) {
          createDeckBusy = false;
          createDeckError = data.error || 'Cannot create Slide Deck (localhost only).';
          renderModalsOnly();
          return;
        }
        try {
          sessionStorage.setItem('openEditorOnLoad', data.slug);
        } catch {}
        createDeckTarget = null;
        createDeckBusy = false;
        window.location.href = `${window.location.pathname}?deck=${encodeURIComponent(data.slug)}#1`;
      } catch {
        createDeckBusy = false;
        createDeckError = t('serverError');
        renderModalsOnly();
      }
    });

    rootEl.querySelectorAll('[data-action="close-task-project-modal"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el && !el.classList.contains('cf-close-btn') && el.tagName !== 'BUTTON') return;
        taskProjectModal = null;
        taskProjectError = '';
        renderModalsOnly();
        rootEl.querySelector('.dk-project-filter summary')?.focus({ preventScroll: true });
      });
    });

    rootEl.querySelector('#cf-task-project-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!taskProjectModal) return;
      const fd = new FormData(e.currentTarget);
      const title = String(fd.get('title') || '').trim();
      if (!title) {
        taskProjectError = t('projPh');
        renderModalsOnly();
        return;
      }
      const res =
        taskProjectModal.mode === 'rename'
          ? renameProject(taskProjectModal.id, title)
          : createProject(title);
      if (!res.ok) {
        taskProjectError = res.error || 'Error saving project.';
        renderModalsOnly();
        return;
      }
      if (taskProjectModal.mode === 'create' && res.project?.id) {
        taskProjectId = res.project.id;
        saveLauncherView();
      }
      taskProjectModal = null;
      taskProjectError = '';
      renderModalsOnly();
      renderWorkspace();
    });
  }

  function render() {
    document.title = t('launcherTitle');
    const logoUrl = getLogoForTheme(activeTheme);
    const pinnedSet = new Set(pinnedIds);

    const renderSidebarFolderGroup = (folder) => {
      if (!folder) return '';
      const disp = resolveToolFolderDisplay(folder);
      const hasSubs = Array.isArray(folder.subfolders) && folder.subfolders.length > 0;
      const isExpanded = expandedTreeId === folder.id;
      const isRowActive = openFolder === folder.id && !openSubfolder && !searchQuery.trim();
      const tone = getFolderTone(folder);
      const count = getFolderTotalItemsCount(folder);
      const isPin = pinnedSet.has(folder.id);

      return `
        <div class="dash-tree-group ${isExpanded ? 'is-expanded' : ''}" data-tree-group="${escapeHtml(folder.id)}">
          <div class="dash-tree-row ${isRowActive ? 'is-active' : ''}">
            <button type="button" class="dash-tree-main-btn" data-tree-folder="${escapeHtml(folder.id)}">
              <span class="dash-tree-ico is-tone-${tone}">${getFolderIconSvg(folder)}</span>
              <span class="dash-tree-label">${escapeHtml(disp.title)}</span>
              ${folder.id === 'teaching-library' ? '' : `<span class="dash-tree-count" data-tree-count="${escapeHtml(folder.id)}">${count}</span>`}
            </button>
            ${
              hasSubs
                ? `<button type="button" class="dash-tree-chevron" data-tree-toggle="${escapeHtml(folder.id)}" aria-expanded="${isExpanded}" aria-label="Toggle">${DASH_SVG.chevron}</button>`
                : ''
            }
            <button type="button" class="dash-tree-pin ${isPin ? 'is-pinned' : ''}" data-pin-folder="${escapeHtml(folder.id)}" title="${escapeHtml(isPin ? t('dashUnpinTitle') : t('dashPinTitle'))}">
              ${DASH_SVG.pin}
            </button>
          </div>
          ${
            hasSubs
              ? `<div class="dash-tree-accordion">
                  <div class="dash-tree-accordion-inner">
                    <div class="dash-tree-children">
                      ${folder.subfolders
                        .map((sf) => {
                          const isSubActive =
                            openFolder === folder.id && openSubfolder === sf.id && !searchQuery.trim();
                          return `
                            <button
                              type="button"
                              class="dash-tree-sub ${isSubActive ? 'is-active' : ''}"
                              data-tree-parent="${escapeHtml(folder.id)}"
                              data-tree-sub="${escapeHtml(sf.id)}"
                            >
                              <span class="dash-tree-sub-ico">${FOLDER_ICON_BY_ID.folder}</span>
                              <span class="dash-tree-label">${escapeHtml(sf.title)}</span>
                              <span class="dash-tree-count">${sf.items.length}</span>
                            </button>
                          `;
                        })
                        .join('')}
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
      `;
    };

    rootEl.innerHTML = `
      <div class="dash-shell ${mobileSidebarOpen ? 'is-sidebar-open' : ''} ${leftSidebarCollapsed ? 'is-left-collapsed' : ''}">
        <aside class="dash-sidebar" aria-label="Workspace Navigation">
          <div class="dash-brand-head">
            <img class="dash-brand-logo" src="${logoUrl}" alt="IELTS Du Kích">
            <div class="dash-brand-text">
              <strong class="dash-brand-name">Du Kích Studio</strong>
            </div>
            ${renderAlertsToggleButton({ id: 'launcher-alerts-btn', lang: getLang() })}
            <button type="button" class="dash-collapse-left-btn" data-action="toggle-left-collapse" title="${escapeHtml(getLang() === 'vi' ? 'Thu gọn thanh bên' : 'Collapse sidebar')}" aria-label="Collapse sidebar">
              ${DASH_SVG.sidebarToggle}
            </button>
          </div>

          <div class="dash-search-wrap">
            <span class="dash-search-ico" aria-hidden="true">${DASH_SVG.search}</span>
            <input
              type="search"
              id="dash-search-input"
              class="dash-search-input"
              value="${escapeHtml(searchQuery)}"
              placeholder="${escapeHtml(t('dashSearchPh'))}"
              autocomplete="off"
            >
            <kbd class="dash-search-kbd">Ctrl K</kbd>
          </div>

          <nav class="dash-quick-nav" aria-label="Quick Links">
            <button type="button" class="dash-nav-btn ${!openFolder && !searchQuery.trim() ? 'is-active' : ''}" data-nav-home>
              <span class="dash-nav-ico">${DASH_SVG.apollo}</span>
              <span>Apollo AI</span>
            </button>
            <button type="button" class="dash-nav-btn ${openFolder === 'dashboard' && !searchQuery.trim() ? 'is-active' : ''}" data-nav-dashboard>
              <span class="dash-nav-ico">${DASH_SVG.home}</span>
              <span>Dashboard</span>
            </button>
            <button type="button" class="dash-nav-btn ${openFolder === 'calendar' && !searchQuery.trim() ? 'is-active' : ''}" data-nav-calendar>
              <span class="dash-nav-ico">${DASH_SVG.calendar}</span>
              <span>${escapeHtml(t('calNavTitle'))}</span>
            </button>
            <button type="button" class="dash-nav-btn ${openFolder === 'tasks' && !searchQuery.trim() ? 'is-active' : ''}" data-nav-tasks>
              <span class="dash-nav-ico">${FOLDER_ICON_BY_ID.check}</span>
              <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(t('tasksFolderTitle'))}</span>
              <span class="dash-tree-count" data-tree-count="tasks">${loadTodos(getLang()).filter((it) => !it.done).length}</span>
            </button>
            <button type="button" class="dash-nav-btn ${openFolder === 'mail' && !searchQuery.trim() ? 'is-active' : ''}" data-nav-mail>
              <span class="dash-nav-ico">${DASH_SVG.mail}</span>
              <span>Mail</span>
            </button>
            <button type="button" class="dash-nav-btn" data-nav-classes>
              <span class="dash-nav-ico">${DASH_SVG.classes}</span>
              <span>${escapeHtml(t('clsNavLabel'))}</span>
            </button>
            <button type="button" class="dash-nav-btn ${openFolder === 'quizzes' && !searchQuery.trim() ? 'is-active' : ''}" data-nav-quizzes>
              <span class="dash-nav-ico">${DASH_SVG.quizzes}</span>
              <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(resolveToolFolderDisplay(getQuizzesFolder()).title)}</span>
              <span class="dash-tree-count">${getFolderTotalItemsCount(getQuizzesFolder())}</span>
            </button>
            <button type="button" class="dash-nav-btn" data-sidebar-open-local-doc title="${escapeHtml(t('openDocumentTitle'))}">
              <span class="dash-nav-ico">${DASH_SVG.fileOpen}</span>
              <span>${escapeHtml(t('openDocument').replace(/^\+\s*/, ''))}</span>
            </button>
          </nav>

          <div class="dash-sidebar-creates" aria-label="Quick Create">
            <button type="button" class="dash-create-btn" data-sidebar-create-deck title="${escapeHtml(t('newDeckTitle'))}">
              <span class="dash-create-ico">${DASH_SVG.plus}</span>
              <span>${escapeHtml(t('newDeck').replace(/^\+\s*/, ''))}</span>
            </button>
            <button type="button" class="dash-create-btn" data-sidebar-create-quiz title="${escapeHtml(t('newQuizTitle'))}">
              <span class="dash-create-ico">${DASH_SVG.plus}</span>
              <span>${escapeHtml(t('newQuiz').replace(/^\+\s*/, ''))}</span>
            </button>
          </div>

          <div class="dash-tree-head">
            <span>${escapeHtml(t('dashLibraryHead'))}</span>
            <button type="button" class="dash-tree-add-btn" data-action="open-create-folder" title="${escapeHtml(t('createNewFolderTitle'))}">
              ${DASH_SVG.plus}
            </button>
          </div>

          <div class="dash-tree" role="tree" aria-label="${escapeHtml(t('dashLibraryHead'))}">
            ${FOLDERS.filter((f) => f.id !== 'quizzes' && f.id !== 'tasks').map(renderSidebarFolderGroup).join('')}
          </div>

          <div class="dash-sidebar-foot">
            <button
              type="button"
              class="dash-nav-btn"
              data-action="open-settings-hub"
              title="${escapeHtml(getLang() === 'vi' ? 'Cài đặt AI, màu sắc, bộ nhớ, archive & logs' : 'Settings, appearance, memory, archive & logs')}"
            >
              <span class="dash-nav-ico">${DASH_SVG.settings}</span>
              <span>${escapeHtml(getLang() === 'vi' ? 'Cài đặt (Settings)' : 'Settings')}</span>
            </button>
          </div>
        </aside>

        <div class="dash-backdrop" data-action="close-mobile-sidebar"></div>

        <div class="dash-main-col">
          <button type="button" class="dash-expand-left-fab" data-action="toggle-left-collapse" title="${escapeHtml(getLang() === 'vi' ? 'Mở thanh bên' : 'Expand sidebar')}" aria-label="Expand sidebar">
            ${DASH_SVG.sidebarToggle}
          </button>
          <button type="button" class="dash-menu-btn dash-mobile-menu-fab" data-action="toggle-mobile-sidebar" aria-label="Menu">☰</button>
          <main class="dash-workspace" id="dash-workspace"></main>
        </div>
      </div>
      <div id="dash-modals-slot"></div>
      <input type="file" id="local-pdf-input" accept=".pdf,.docx,.doc,.pptx,.ppt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation" hidden>
      <input type="file" id="ebook-add-input" accept=".pdf,.docx,.doc,.pptx,.ppt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation" multiple hidden>
    `;

    rootEl.querySelector('[data-action="toggle-alerts"]')?.addEventListener('click', async () => {
      await toggleAlertsEnabled(getLang());
    });

    rootEl.querySelector('[data-action="toggle-lang"]')?.addEventListener('click', () => {
      toggleLang();
    });
    rootEl.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTheme = applyTheme(btn.dataset.theme);
        render();
      });
    });

    rootEl.querySelectorAll('[data-action="toggle-left-collapse"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        leftSidebarCollapsed = !leftSidebarCollapsed;
        rootEl.querySelector('.dash-shell')?.classList.toggle('is-left-collapsed', leftSidebarCollapsed);
        try {
          localStorage.setItem(LEFT_COLLAPSE_STORAGE_KEY, leftSidebarCollapsed ? '1' : '0');
        } catch {}
      });
    });

    rootEl.querySelector('[data-action="open-settings-hub"]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      settingsHub.open('ai');
    });

    rootEl.querySelector('[data-action="toggle-mobile-sidebar"]')?.addEventListener('click', () => {
      mobileSidebarOpen = !mobileSidebarOpen;
      rootEl.querySelector('.dash-shell')?.classList.toggle('is-sidebar-open', mobileSidebarOpen);
    });
    rootEl.querySelector('[data-action="close-mobile-sidebar"]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
    });

    rootEl.querySelector('[data-nav-home]')?.addEventListener('click', () => {
      openFolder = null;
      openSubfolder = null;
      searchQuery = '';
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      const inp = rootEl.querySelector('#dash-search-input');
      if (inp) inp.value = '';
      saveLauncherView();
      syncSidebarTreeClasses();
      renderWorkspace();
    });

    rootEl.querySelector('[data-nav-dashboard]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      jumpToFolder('dashboard');
    });

    rootEl.querySelector('[data-nav-calendar]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      jumpToFolder('calendar');
    });

    rootEl.querySelector('[data-nav-tasks]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      jumpToFolder('tasks');
    });

    rootEl.querySelector('[data-nav-mail]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      jumpToFolder('mail');
    });

    rootEl.querySelector('[data-nav-classes]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      onOpenClasses?.('');
    });

    rootEl.querySelector('[data-nav-quizzes]')?.addEventListener('click', () => {
      mobileSidebarOpen = false;
      rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
      jumpToFolder('quizzes');
    });

    const localDocInput = rootEl.querySelector('#local-pdf-input');
    rootEl.querySelector('[data-sidebar-open-local-doc]')?.addEventListener('click', () => {
      localDocInput?.click();
    });
    localDocInput?.addEventListener('change', (e) => {
      const file = e.currentTarget.files?.[0];
      e.currentTarget.value = '';
      if (file) onOpenLocalPdf?.(file);
    });

    rootEl.querySelector('[data-sidebar-create-deck]')?.addEventListener('click', () => {
      const activeDeckFolder = FOLDERS.find((f) => f.id === openFolder && !f.isToolFolder) || FOLDERS.find((f) => f.id === 'slide-decks');
      const defSub =
        activeDeckFolder && openSubfolder && activeDeckFolder.subfolders?.some((sf) => sf.id === openSubfolder)
          ? openSubfolder
          : activeDeckFolder?.subfolders?.[0]?.id || '';
      createDeckTarget = {
        folderId: activeDeckFolder?.id || 'slide-decks',
        subfolderId: defSub
      };
      createDeckError = '';
      createDeckBusy = false;
      renderModalsOnly();
      rootEl.querySelector('#cf-deck-title-input')?.focus();
    });

    rootEl.querySelector('[data-sidebar-create-note]')?.addEventListener('click', () => {
      createNoteOpen = true;
      createNoteError = '';
      createNoteBusy = false;
      renderModalsOnly();
      rootEl.querySelector('#cf-note-title-input')?.focus();
    });

    rootEl.querySelector('[data-sidebar-create-quiz]')?.addEventListener('click', () => {
      createQuizOpen = true;
      createQuizError = '';
      createQuizBusy = false;
      renderModalsOnly();
      rootEl.querySelector('#cf-quiz-title-input')?.focus();
    });

    rootEl.querySelector('[data-sidebar-create-board]')?.addEventListener('click', () => {
      createBoardOpen = true;
      createBoardError = '';
      createBoardBusy = false;
      renderModalsOnly();
      rootEl.querySelector('#cf-board-title-input')?.focus();
    });

    rootEl.querySelector('#ebook-add-input')?.addEventListener('change', async (e) => {
      const inputEl = e.currentTarget;
      const files = Array.from(inputEl.files || []);
      if (files.length === 0 || uploadingDocs) return;
      uploadingDocs = true;
      let addedCount = 0;
      try {
        for (let i = 0; i < files.length; i += 1) {
          const file = files[i];
          const isOffice = /\.(docx|doc|pptx|ppt)$/i.test(file.name);
          const progressSuffix = files.length > 1 ? ` (${i + 1}/${files.length})` : '';
          uploadStatusText = `${isOffice ? t('converting') : t('uploading')}${progressSuffix}...`;
          const addButton = rootEl.querySelector('#doc-add-button');
          if (addButton) {
            addButton.disabled = true;
            addButton.textContent = uploadStatusText;
          }
          const resp = await fetch('/@api/documents/add', {
            method: 'POST',
            headers: {
              'Content-Type': file.type || 'application/octet-stream',
              'X-Doc-Filename': encodeURIComponent(file.name),
              'X-Doc-Title': encodeURIComponent(file.name.replace(/\.(pdf|docx|doc|pptx|ppt)$/i, ''))
            },
            body: file
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            window.alert(data.error || `Cannot add "${file.name}".`);
            break;
          }
          addedCount += 1;
        }
      } catch {
        window.alert(t('serverError'));
      } finally {
        inputEl.value = '';
        const freshBooks = await fetchAllCourseBooks();
        uploadingDocs = false;
        uploadStatusText = '';
        if (!unmounted) {
          const docsFolder = FOLDERS.find((f) => f.id === 'course-books');
          if (docsFolder) {
            docsFolder.items = mapCourseBookItems(freshBooks);
            if (addedCount > 0) {
              folderPages['course-books'] = Math.max(1, Math.ceil(docsFolder.items.length / ITEMS_PER_PAGE));
            }
          }
          syncSidebarCounts();
          renderWorkspace();
        }
      }
    });

    rootEl.querySelector('[data-action="open-create-folder"]')?.addEventListener('click', () => {
      createFolderParentOverride = '';
      createModalOpen = true;
      createError = '';
      createBusy = false;
      renderModalsOnly();
      rootEl.querySelector('#cf-title-input')?.focus();
    });

    rootEl.querySelector('#dash-search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      searchPage = 1;
      syncSidebarTreeClasses();
      renderWorkspace();
    });

    rootEl.querySelectorAll('[data-tree-toggle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.treeToggle;
        expandedTreeId = expandedTreeId === id ? null : id;
        saveLauncherView();
        syncSidebarTreeClasses();
      });
    });

    rootEl.querySelectorAll('[data-tree-folder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.treeFolder;
        const folderObj = FOLDERS.find((f) => f.id === id);
        const hasSubs = Boolean(folderObj?.subfolders?.length);

        if (openFolder === id && !openSubfolder && hasSubs) {
          expandedTreeId = expandedTreeId === id ? null : id;
          saveLauncherView();
          syncSidebarTreeClasses();
          return;
        }

        openFolder = id;
        openSubfolder = null;
        expandedTreeId = hasSubs ? id : null;
        searchQuery = '';
        mobileSidebarOpen = false;
        rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
        const inp = rootEl.querySelector('#dash-search-input');
        if (inp && inp.value) inp.value = '';
        saveLauncherView();
        syncSidebarTreeClasses();
        renderWorkspace();
      });
    });

    rootEl.querySelectorAll('[data-tree-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parentId = btn.dataset.treeParent;
        const subId = btn.dataset.treeSub;
        openFolder = parentId;
        openSubfolder = subId;
        expandedTreeId = parentId;
        searchQuery = '';
        mobileSidebarOpen = false;
        rootEl.querySelector('.dash-shell')?.classList.remove('is-sidebar-open');
        const inp = rootEl.querySelector('#dash-search-input');
        if (inp && inp.value) inp.value = '';
        saveLauncherView();
        syncSidebarTreeClasses();
        renderWorkspace();
      });
    });

    rootEl.querySelectorAll('.dash-sidebar [data-pin-folder]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePinFolder(btn.dataset.pinFolder);
      });
    });

    renderWorkspace();
    renderModalsOnly();
  }

  function handleDashKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const inp = rootEl.querySelector('#dash-search-input');
      if (inp) {
        inp.focus();
        inp.select();
      }
      return;
    }
    if (e.key === 'Escape' && document.activeElement?.id === 'dash-search-input' && searchQuery) {
      e.preventDefault();
      searchQuery = '';
      document.activeElement.value = '';
      syncSidebarTreeClasses();
      renderWorkspace();
    }
  }

  let unmounted = false;
  render();
  apolloCopilot?.setContext({
    kind: 'library',
    label: 'Library',
    getSnapshot: () => ({
      mode: 'library',
      activeFolder: openFolder || 'all',
      activeSubfolder: openSubfolder || null,
      searchQuery: searchQuery.trim()
    }),
    onApplyAction: null
  });
  window.addEventListener('keydown', handleDashKeydown);

  fetchAllBoards().then((freshBoards) => {
    if (unmounted) return;
    currentBoardItems = mapBoardItems(freshBoards);
    const nbFolder = FOLDERS.find((f) => f.id === 'notes-boards');
    if (nbFolder) {
      nbFolder.items = rebuildNotesBoardsItems();
      syncSidebarCounts();
      renderWorkspace();
    }
  });

  fetchAllCourseBooks().then((freshBooks) => {
    if (unmounted) return;
    const docsFolder = FOLDERS.find((f) => f.id === 'course-books');
    if (docsFolder) {
      docsFolder.items = mapCourseBookItems(freshBooks);
      syncSidebarCounts();
      renderWorkspace();
    }
  });

  fetchAllNotes().then((freshNotes) => {
    if (unmounted) return;
    currentNoteItems = mapNoteItems(freshNotes);
    const nbFolder = FOLDERS.find((f) => f.id === 'notes-boards');
    if (nbFolder) {
      nbFolder.items = rebuildNotesBoardsItems();
      syncSidebarCounts();
      renderWorkspace();
    }
  });

  fetchAllQuizzes().then((freshQuizzes) => {
    if (unmounted) return;
    const subChanged = syncQuizzesFolder(freshQuizzes, getQuizSubfolders(), { validateSubfolder: true });
    if (subChanged) {
      render();
    } else {
      syncSidebarCounts();
      syncSidebarTreeClasses();
      renderWorkspace();
    }
  });

  fetchAllVisuals().then((freshVisuals) => {
    if (unmounted) return;
    const visualsFolder = FOLDERS.find((f) => f.id === 'visuals');
    if (visualsFolder) {
      visualsFolder.items = mapVisualItems(freshVisuals);
      syncSidebarCounts();
      renderWorkspace();
    }
  });

  const handleTodosOrProjectsSync = () => {
    if (unmounted) return;
    syncSidebarCounts();
    if (openFolder === 'tasks') renderWorkspace();
  };
  const handleAlertsSync = () => {
    if (unmounted) return;
    const oldBtn = rootEl.querySelector('#launcher-alerts-btn');
    if (oldBtn) {
      const wrap = oldBtn.parentElement;
      oldBtn.outerHTML = renderAlertsToggleButton({ id: 'launcher-alerts-btn', lang: getLang() });
      wrap?.querySelector('#launcher-alerts-btn')?.addEventListener('click', async () => {
        await toggleAlertsEnabled(getLang());
      });
    }
  };
  const handleDocClickForDropdowns = (e) => {
    closeDkDropdownsOutside(rootEl, e);
    const filter = rootEl.querySelector('.dk-project-filter[open]');
    if (filter && !filter.contains(e.target)) filter.open = false;
  };

  window.addEventListener('dk-todos-updated', handleTodosOrProjectsSync);
  window.addEventListener(PROJECTS_UPDATED_EVENT, handleTodosOrProjectsSync);
  window.addEventListener(ALERTS_UPDATED_EVENT, handleAlertsSync);
  document.addEventListener('click', handleDocClickForDropdowns);

  const unsubLang = onLangChange(() => {
    if (!unmounted) render();
  });

  getApolloSettings().then((saved) => {
    if (unmounted || !saved?.appearance) return;
    if (saved.appearance.theme) activeTheme = applyTheme(saved.appearance.theme);
    if (typeof saved.appearance.showGrid === 'boolean') {
      gridOn = saved.appearance.showGrid;
      document.documentElement.setAttribute('data-grid', gridOn ? 'on' : 'off');
    }
    if (saved.appearance.accentColor) applyCustomAccent(saved.appearance.accentColor);
  }).catch(() => {});

  return function unmountLauncher() {
    unmounted = true;
    if (typeof unmountInlineCalendar === 'function') {
      unmountInlineCalendar();
      unmountInlineCalendar = null;
    }
    if (typeof unmountApolloStage === 'function') {
      unmountApolloStage();
      unmountApolloStage = null;
    }
    settingsHub.destroy();
    widgetsCtrl.unmount();
    window.removeEventListener('keydown', handleDashKeydown);
    window.removeEventListener('dk-todos-updated', handleTodosOrProjectsSync);
    window.removeEventListener(PROJECTS_UPDATED_EVENT, handleTodosOrProjectsSync);
    window.removeEventListener(ALERTS_UPDATED_EVENT, handleAlertsSync);
    document.removeEventListener('click', handleDocClickForDropdowns);
    unsubLang();
  };
}
