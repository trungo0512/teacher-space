import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, BubbleMenu, useEditor } from '@tiptap/react';
import { EditorState, TextSelection } from '@tiptap/pm/state';
import { t, onLangChange, getLang } from '../lib/i18n.js';
import { sanitizeMergedHtml, sanitizeKeepSourceHtml, plainTextToHtml } from '../lib/notePaste.js';
import { THEMES, applyGrid, applyTheme, getSavedGrid, getSavedTheme } from '../lib/themes.js';
import { createEmptyNotePage } from '../lib/notes.js';
import { exportNoteToPdf, exportNoteToPngBatch } from '../lib/noteExport.js';
import { parseDocxFileToNotePages } from '../lib/docxImport.js';
import { getVisualLineRangeAtY, isInLeftSelectionGutter } from '../lib/noteLineSelection.js';
import { createNoteExtensions, extractPageSummary, renderNotePageHtml, sanitizeNoteDoc } from './noteExtensions.jsx';
import { diagramText, openDiagramLibrary } from './diagramLibrary.js';

const A4_BASE_W = 794;
const A4_BASE_H = 1123;

const STUDIO_FONTS = {
  inter: { key: 'inter', label: 'Inter', css: "'Inter', var(--font-sans)" },
  playfair: { key: 'playfair', label: 'Playfair Display', css: "'Playfair Display', var(--font-serif)" },
  loubag: { key: 'loubag', label: 'Loubag', css: "'Loubag', 'League Spartan', sans-serif" },
  circularStd: { key: 'circularStd', label: 'Circular Std', css: "'Circular Std', 'Plus Jakarta Sans', sans-serif" },
  sfPro: { key: 'sfPro', label: 'SF Pro', css: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
  plusJakarta: { key: 'plusJakarta', label: 'Plus Jakarta Sans', css: "'Plus Jakarta Sans', sans-serif" },
  montserrat: { key: 'montserrat', label: 'Montserrat', css: "'Montserrat', sans-serif" },
  manrope: { key: 'manrope', label: 'Manrope', css: "'Manrope', sans-serif" },
  dmSans: { key: 'dmSans', label: 'DM Sans', css: "'DM Sans', sans-serif" },
  quicksand: { key: 'quicksand', label: 'Quicksand', css: "'Quicksand', sans-serif" },
  lora: { key: 'lora', label: 'Lora', css: "'Lora', Georgia, serif" },
  libreBaskerville: { key: 'libreBaskerville', label: 'Libre Baskerville', css: "'Libre Baskerville', Georgia, serif" },
  dmSerif: { key: 'dmSerif', label: 'DM Serif Display', css: "'DM Serif Display', Georgia, serif" },
  oswald: { key: 'oswald', label: 'Oswald', css: "'Oswald', sans-serif" },
  leagueSpartan: { key: 'leagueSpartan', label: 'League Spartan', css: "'League Spartan', sans-serif" },
  caveat: { key: 'caveat', label: 'Caveat', css: "'Caveat', cursive" },
  dancingScript: { key: 'dancingScript', label: 'Dancing Script', css: "'Dancing Script', cursive" }
};

const NOTE_SVG = {
  back: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 3.5 5.5 8l4.5 4.5" />
    </svg>
  ),
  chevronDown: (
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 4.5 3 3 3-3" />
    </svg>
  ),
  focus: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.5 2.5H3.2a.7.7 0 0 0-.7.7v2.3M10.5 2.5h2.3a.7.7 0 0 1 .7.7v2.3M5.5 13.5H3.2a.7.7 0 0 1-.7-.7v-2.3M10.5 13.5h2.3a.7.7 0 0 0 .7-.7v-2.3" />
      <rect x="5" y="5" width="6" height="6" rx="1" />
    </svg>
  ),
  apollo: (
    <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M9 2.2 10.6 6.8 15.2 8.4l-4.6 1.6L9 14.6l-1.6-4.6L2.8 8.4l4.6-1.6L9 2.2Z" />
      <circle cx="14.2" cy="14" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  ),
  plusCircle: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="5.8" />
      <path d="M8 5.4v5.2M5.4 8h5.2" />
    </svg>
  ),
  sliders: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 3.5h7M8 3.5v9" />
    </svg>
  ),
  bold: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 3.2h4.2a2.4 2.4 0 0 1 0 4.8H4.5V3.2Zm0 4.8h4.7a2.5 2.5 0 0 1 0 5H4.5V8Z" />
    </svg>
  ),
  italic: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.8 3.2h4.6M4.6 12.8h4.6M9.4 3.2 6.6 12.8" />
    </svg>
  ),
  strike: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5.2c0-1.2-1.2-2-2.9-2-1.7 0-2.8.8-2.8 2 0 .9.6 1.5 1.9 1.9M5 10.9c.2 1.2 1.4 2 3.1 2 1.8 0 3-.8 3-2.1 0-.7-.4-1.2-1.1-1.6M2.8 8h10.4" />
    </svg>
  ),
  underline: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 3.2v4.6a3.5 3.5 0 0 0 7 0V3.2M3.5 13.2h9" />
    </svg>
  ),
  link: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.6 10.2H4.8a2.2 2.2 0 1 1 0-4.4h1.8m2.8 0h1.8a2.2 2.2 0 1 1 0 4.4H9.4M5.8 8h4.4" />
    </svg>
  ),
  bulletList: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round">
      <circle cx="3.2" cy="4.2" r=".8" fill="currentColor" stroke="none" />
      <circle cx="3.2" cy="8" r=".8" fill="currentColor" stroke="none" />
      <circle cx="3.2" cy="11.8" r=".8" fill="currentColor" stroke="none" />
      <path d="M6.2 4.2h7M6.2 8h7M6.2 11.8h7" />
    </svg>
  ),
  orderedList: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.6 3.5h1.2v3M2.4 9.5c.3-.5 1.4-.5 1.5.3 0 .8-1.5 1.3-1.5 2.1h1.6M6.5 4.5h6.8M6.5 8h6.8M6.5 11.5h6.8" />
    </svg>
  ),
  taskList: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.2" y="3" width="3.5" height="3.5" rx=".9" />
      <path d="m2.9 11.2 1 1 1.9-2M7.6 4.7h5.8M7.6 11.2h5.8" />
    </svg>
  ),
  quote: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round">
      <path d="M3 4v8M6.5 4.8h6.5M6.5 8h5M6.5 11.2h6.5" />
    </svg>
  ),
  codeBlock: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2.8" width="12" height="10.4" rx="2" />
      <path d="m6.2 6.2-1.8 1.8 1.8 1.8M9.8 6.2l1.8 1.8-1.8 1.8" />
    </svg>
  ),
  table: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.2" y="2.8" width="11.6" height="10.4" rx="1.6" />
      <path d="M2.2 6.3h11.6M2.2 9.7h11.6M6.1 6.3v6.9M10 6.3v6.9" />
    </svg>
  ),
  image: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.2" y="2.8" width="11.6" height="10.4" rx="1.8" />
      <circle cx="5.6" cy="6" r="1" />
      <path d="m3.3 12 3.4-3.3 2.3 2.1 2-2 2.4 3.2" />
    </svg>
  ),
  math: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.2 4V3.2H4.2L8.4 8l-4.2 4.8h8V12" />
    </svg>
  ),
  undo: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.6 5.2 2.3 7.5l2.3 2.3" />
      <path d="M2.5 7.5h6.7a3.6 3.6 0 0 1 0 7.2H7" />
    </svg>
  ),
  redo: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11.4 5.2 13.7 7.5l-2.3 2.3" />
      <path d="M13.5 7.5H6.8a3.6 3.6 0 0 0 0 7.2H9" />
    </svg>
  ),
  clear: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6.5 3.3 6.2 6.2-3 3H5.1L2.7 10l3.8-6.7Z" />
      <path d="M8.8 12.5h4.6" />
    </svg>
  ),
  highlight: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9.6 3.2 3.2 3.2-5.4 5.4-3.4.6.6-3.4 5-5.8Z" />
      <path d="M3 13.5h10" />
    </svg>
  ),
  textPara: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 3.6h9M8 3.6v9.2" />
    </svg>
  ),
  h1: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.8 4v8M7.8 4v8M2.8 8h5M11.3 6.2 12.8 5v7" />
    </svg>
  ),
  h2: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.4 4v8M7.2 4v8M2.4 8h4.8M10.2 6.6a1.7 1.7 0 0 1 3.3.5c0 1.4-3.3 2.7-3.3 4.4h3.5" />
    </svg>
  ),
  toggleChevron: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.2" y="3.2" width="11.6" height="9.6" rx="2" />
      <path d="m6 6.8 3.2 1.2L6 9.2" />
    </svg>
  ),
  alignLeft: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round">
      <path d="M2.5 4h11M2.5 6.8h7.5M2.5 9.6h11M2.5 12.4h7.5" />
    </svg>
  ),
  alignCenter: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round">
      <path d="M2.5 4h11M4.3 6.8h7.4M2.5 9.6h11M4.3 12.4h7.4" />
    </svg>
  ),
  alignRight: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round">
      <path d="M2.5 4h11M6 6.8h7.5M2.5 9.6h11M6 12.4h7.5" />
    </svg>
  ),
  alignJustify: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round">
      <path d="M2.5 4h11M2.5 6.8h11M2.5 9.6h11M2.5 12.4h11" />
    </svg>
  ),
  calloutBox: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.2" y="3" width="11.6" height="10" rx="2" />
      <path d="M8 7v3.4M8 5.2h.01" />
    </svg>
  ),
  present: (
    <svg viewBox="0 0 16 16" fill="currentColor">
      <path d="M4.5 3.4a.7.7 0 0 1 1-.6l7.5 4.6a.7.7 0 0 1 0 1.2l-7.5 4.6a.7.7 0 0 1-1-.6V3.4Z" />
    </svg>
  ),
  exportDoc: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.4v7.2M5.2 6.8 8 9.6l2.8-2.8" />
      <path d="M2.8 11.4v1.4a1 1 0 0 0 1 1h8.4a1 1 0 0 0 1-1v-1.4" />
    </svg>
  )
};

const COLOR_ROW_TEXT = [
  { label: 'Default', value: '' },
  { label: 'Slate', value: '#475569' },
  { label: 'Violet', value: '#6366F1' },
  { label: 'Blue', value: '#2563EB' },
  { label: 'Green', value: '#059669' },
  { label: 'Amber', value: '#D97706' },
  { label: 'Red', value: '#DC2626' }
];

const TABLE_CELL_FILLS = [
  { label: 'No Fill', val: null },
  { label: 'Soft Gray', val: '#F1F5F9' },
  { label: 'Soft Blue', val: '#DBEAFE' },
  { label: 'Soft Green', val: '#DCFCE7' },
  { label: 'Soft Yellow', val: '#FEF9C3' },
  { label: 'Soft Red', val: '#FEE2E2' },
  { label: 'Soft Purple', val: '#EDE9FE' },
  { label: 'Royal Blue', val: '#2563EB' },
  { label: 'Dark Slate', val: '#1E293B' }
];

const COLOR_ROW_PASTEL_BG = [
  { label: 'None', value: '' },
  { label: 'Lavender', value: '#EDE9FE' },
  { label: 'Sky', value: '#E0F2FE' },
  { label: 'Mint', value: '#D1FAE5' },
  { label: 'Rose', value: '#FFE4E6' },
  { label: 'Peach', value: '#FFEDD5' },
  { label: 'Butter', value: '#FEF3C7' }
];

const COLOR_ROW_STRONG_BG = [
  { label: 'Ink', value: '#1E293B' },
  { label: 'Indigo', value: '#6366F1' },
  { label: 'Cobalt', value: '#2563EB' },
  { label: 'Emerald', value: '#047857' },
  { label: 'Crimson', value: '#C60C30' },
  { label: 'Tangerine', value: '#EA580C' },
  { label: 'Gold', value: '#EAB308' }
];

const FONT_SIZE_OPTIONS = ['12px', '13px', '14px', '15px', '16px', '18px', '20px', '24px', '28px'];

function createPageId() {
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function NoteEditorApp({
  slug,
  initialMeta,
  initialDoc,
  initialMode = 'edit',
  initialPage = 1,
  onBackToLauncher,
  onControllerBind,
  apolloCopilot = null
}) {
  const [mode, setMode] = useState(initialMode === 'present' ? 'present' : 'edit');
  const [title, setTitle] = useState(initialMeta?.title || slug);
  const [subtitle] = useState(initialMeta?.subtitle || '');
  const [updatedAt, setUpdatedAt] = useState(initialMeta?.updatedAt || initialMeta?.createdAt || '');
  const [docFont, setDocFont] = useState(() => (initialDoc?.fontFamily === 'playfair' ? 'playfair' : 'inter'));
  const [pages, setPages] = useState(() =>
    Array.isArray(initialDoc?.pages) && initialDoc.pages.length > 0
      ? initialDoc.pages.map((p) => ({ ...p, content: sanitizeNoteDoc(p.content) }))
      : [createEmptyNotePage('p-1', initialMeta?.title || '')]
  );
  const [activePageIdx, setActivePageIdx] = useState(() =>
    Math.max(0, Math.min((initialDoc?.pages?.length || 1) - 1, initialPage - 1))
  );
  const [focusMode, setFocusMode] = useState(false);
  const [canvasZoom, setCanvasZoom] = useState(100);
  const [leftTab, setLeftTab] = useState('outline'); // 'outline' | 'pages'
  const [rightTab, setRightTab] = useState('insert'); // 'insert' | 'format'
  const [lineSpacing, setLineSpacing] = useState('normal'); // 'compact' | 'normal' | 'relaxed'
  const [saveState, setSaveState] = useState('saved'); // 'saved' | 'saving' | 'unsaved' | 'error'
  const [activeTheme, setActiveTheme] = useState(() => applyTheme(getSavedTheme('du-kich')));
  const [gridOn, setGridOn] = useState(() => applyGrid(getSavedGrid(true)));
  const [presentZoom, setPresentZoom] = useState(1.0);
  const [presentFitScale, setPresentFitScale] = useState(0.75);
  const [presentSheetH, setPresentSheetH] = useState(A4_BASE_H);
  const [gridViewOpen, setGridViewOpen] = useState(false);
  const [hoverTableCell, setHoverTableCell] = useState({ r: 0, c: 0 });
  const [overflowMap, setOverflowMap] = useState({});
  const [railTip, setRailTip] = useState(null); // { text, top, right } on narrow icon-rail hover
  const [openMenu, setOpenMenu] = useState(null); // null | { kind: 'font' | 'style' | 'size', top, left, minWidth }
  const [customLeftW, setCustomLeftW] = useState(null);
  const [customRightW, setCustomRightW] = useState(null);
  const [resizingSide, setResizingSide] = useState(null); // null | 'left' | 'right'
  const [marginHover, setMarginHover] = useState(false);
  const [pasteMenu, setPasteMenu] = useState(null);
  const [renamingPageId, setRenamingPageId] = useState(null);
  const [renamingPageVal, setRenamingPageVal] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState(''); // '' | 'pdf' | 'png' | 'docx'
  const [exportLabel, setExportLabel] = useState('');
  const [, setLangTick] = useState(0);
  const [, setToolbarTick] = useState(0);

  const extensions = useMemo(() => createNoteExtensions({ placeholder: t('notePlaceholder') }), []);
  const editorRef = useRef(null);
  const pasteGraceUntilRef = useRef(0);
  const handlePasteRef = useRef(null);
  const handleKeyDownRef = useRef(null);
  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  const activeIdxRef = useRef(activePageIdx);
  activeIdxRef.current = activePageIdx;
  const titleRef = useRef(title);
  titleRef.current = title;
  const docFontRef = useRef(docFont);
  docFontRef.current = docFont;
  const pageSummariesRef = useRef([]);
  const syncingEditorRef = useRef(false);
  const pageUndoStackRef = useRef([]);
  const saveTimerRef = useRef(null);
  const dirtyRef = useRef(false);
  const marginDragRef = useRef(false);
  const marginCleanupRef = useRef(null);

  const fileInputRef = useRef(null);
  const docxInputRef = useRef(null);
  const exportWrapRef = useRef(null);
  const stageEditRef = useRef(null);
  const activeSheetRef = useRef(null);
  const leftPaneRef = useRef(null);
  const rightPaneRef = useRef(null);
  const presentStageRef = useRef(null);
  const presentScrollRef = useRef(null);
  const presentPagesWrapRef = useRef(null);
  const presentSheetRef = useRef(null);
  const presentFooterSlotRef = useRef(null);

  useEffect(() => onLangChange(() => setLangTick((n) => n + 1)), []);

  const isManualIconRail = customRightW !== null && customRightW < 96;

  const showRailTip = useCallback(
    (text, e) => {
      if (typeof window === 'undefined' || !text) return;
      if (window.innerWidth > 920 && !isManualIconRail) return;
      const rect = e.currentTarget.getBoundingClientRect();
      setRailTip({
        text,
        top: rect.top + rect.height / 2,
        right: window.innerWidth - rect.left + 8
      });
    },
    [isManualIconRail]
  );

  const hideRailTip = useCallback(() => setRailTip(null), []);

  const toggleToolbarMenu = useCallback((kind, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setOpenMenu((prev) => {
      if (prev && prev.kind === kind) return null;
      const desiredW = kind === 'font' ? 176 : kind === 'style' ? 128 : 78;
      const maxLeft = typeof window !== 'undefined' ? window.innerWidth - desiredW - 10 : rect.left;
      return {
        kind,
        top: rect.bottom + 6,
        left: Math.max(8, Math.min(maxLeft, rect.left)),
        minWidth: Math.max(rect.width, desiredW)
      };
    });
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onMouseDown = (e) => {
      if (e.target?.closest?.('.note-tb-popover, .note-tb-dd-btn')) return;
      setOpenMenu(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const closeMenu = () => setOpenMenu(null);
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', closeMenu);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', closeMenu);
    };
  }, [openMenu]);

  useEffect(() => {
    if (!pasteMenu) return;
    const onMouseDown = (e) => {
      if (e.target?.closest?.('.note-paste-pill')) return;
      setPasteMenu(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setPasteMenu(null);
    };
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [pasteMenu]);

  useEffect(() => {
    const stageEl = stageEditRef.current;
    if (!stageEl || mode !== 'edit') return undefined;
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 10 : -10;
      setCanvasZoom((prev) => Math.max(50, Math.min(200, Math.round((prev + step) / 10) * 10)));
    };
    stageEl.addEventListener('wheel', onWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', onWheel);
  }, [mode]);

  const startPaneResize = useCallback(
    (side, e) => {
      if (focusMode || e.button !== 0) return;
      e.preventDefault();
      setOpenMenu(null);
      setRailTip(null);
      const startX = e.clientX;
      const el = side === 'left' ? leftPaneRef.current : rightPaneRef.current;
      const startW = el ? el.getBoundingClientRect().width : side === 'left' ? 218 : 236;
      setResizingSide(side);

      const onMove = (mv) => {
        const dx = mv.clientX - startX;
        if (side === 'left') {
          const next = Math.max(132, Math.min(340, Math.round(startW + dx)));
          setCustomLeftW(next);
        } else {
          const next = Math.max(58, Math.min(340, Math.round(startW - dx)));
          setCustomRightW(next);
        }
      };

      const onUp = () => {
        setResizingSide(null);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [focusMode]
  );

  const persistNote = useCallback(
    async (explicitPages = null, explicitTitle = null, explicitFont = null) => {
      const nextPages = explicitPages || pagesRef.current;
      const nextTitle = (explicitTitle ?? titleRef.current).trim() || slug;
      const nextFont = explicitFont ?? docFontRef.current;
      setSaveState('saving');
      try {
        const resp = await fetch('/@api/notes/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug,
            title: nextTitle,
            subtitle,
            doc: {
              version: 1,
              pageStyle: 'a4',
              fontFamily: nextFont,
              pages: nextPages
            }
          })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) {
          setSaveState('error');
          return false;
        }
        dirtyRef.current = false;
        if (data.updatedAt) setUpdatedAt(data.updatedAt);
        setSaveState('saved');
        return true;
      } catch {
        setSaveState('error');
        return false;
      }
    },
    [slug, subtitle]
  );

  const scheduleSave = useCallback(
    (nextPages = null, nextTitle = null, nextFont = null) => {
      dirtyRef.current = true;
      setSaveState('unsaved');
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        persistNote(nextPages, nextTitle, nextFont);
      }, 750);
    },
    [persistNote]
  );

  const uploadAndInsertImage = useCallback(
    async (file, targetEditor, diagramOptions) => {
      if (!file || !targetEditor) return;
      const mime = String(file.type || '').toLowerCase();
      if (mime !== 'image/png' && mime !== 'image/jpeg' && mime !== 'image/webp') {
        window.alert('Chỉ hỗ trợ ảnh PNG, JPG, WEBP.');
        return;
      }
      try {
        const resp = await fetch('/@api/notes/upload-image', {
          method: 'POST',
          headers: {
            'Content-Type': file.type || 'application/octet-stream',
            'X-Note-Slug': encodeURIComponent(slug),
            'X-Image-Filename': encodeURIComponent(file.name || 'pasted-image.png')
          },
          body: file,
          signal: diagramOptions?.signal
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.ok && data.url) {
          if (diagramOptions) {
            diagramOptions.assertCurrent();
            return targetEditor.chain().insertContentAt(diagramOptions.position, {
              type: 'image', attrs: { src: data.url, alt: diagramOptions.title }
            }).run();
          }
          return targetEditor.chain().focus().setImage({ src: data.url }).run();
        }
      } catch (error) {
        if (diagramOptions) throw error;
      }
      if (diagramOptions) return false;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          targetEditor.chain().focus().setImage({ src: reader.result }).run();
        }
      };
      reader.readAsDataURL(file);
    },
    [slug]
  );

  const editor = useEditor({
    extensions,
    content: pages[activePageIdx]?.content || { type: 'doc', content: [{ type: 'paragraph' }] },
    editorProps: {
      attributes: {
        class: 'dk-note-prosemirror'
      },
      handleKeyDown: (view, event) => (handleKeyDownRef.current ? handleKeyDownRef.current(view, event) : false),
      handlePaste: (view, event) => (handlePasteRef.current ? handlePasteRef.current(view, event) : false)
    },
    onUpdate: ({ editor: ed }) => {
      if (syncingEditorRef.current) return;
      if (Date.now() > pasteGraceUntilRef.current) {
        setPasteMenu((prev) => (prev ? null : prev));
      }
      const json = ed.getJSON();
      const idx = activeIdxRef.current;
      setPages((prev) => {
        if (!prev[idx]) return prev;
        const next = prev.map((p, i) => (i === idx ? { ...p, content: json } : p));
        pagesRef.current = next;
        scheduleSave(next, null, null);
        return next;
      });
    },
    onSelectionUpdate: () => setToolbarTick((n) => n + 1),
    onTransaction: ({ transaction }) => {
      if (transaction.storedMarksSet || transaction.selectionSet) {
        setToolbarTick((n) => n + 1);
      }
    }
  });
  editorRef.current = editor;

  handlePasteRef.current = (view, event) => {
    const items = Array.from(event.clipboardData?.items || []);
    const allowedMimes = new Set(['image/png', 'image/jpeg', 'image/webp']);
    const rawHtml = event.clipboardData?.getData('text/html') || '';
    const rawText = event.clipboardData?.getData('text/plain') || '';
    const imgItem = items.find((it) => it.type && allowedMimes.has(it.type.toLowerCase()));
    if (imgItem && !rawHtml.trim() && !rawText.trim()) {
      const file = imgItem.getAsFile();
      if (!file) return false;
      event.preventDefault();
      uploadAndInsertImage(file, editorRef.current);
      return true;
    }
    if (!rawHtml) return false;
    const ed = editorRef.current;
    if (!ed) return false;
    event.preventDefault();
    const merged = sanitizeMergedHtml(rawHtml) || plainTextToHtml(rawText);
    pasteGraceUntilRef.current = Date.now() + 600;
    if (typeof view?.pasteHTML === 'function') {
      view.pasteHTML(merged);
    } else {
      ed.chain().focus().insertContent(merged).run();
    }
    setPasteMenu({ mode: 'merge', rawHtml, rawText });
    return true;
  };

  const handlePasteModeSwitch = useCallback(
    (nextMode) => {
      const ed = editorRef.current;
      if (!pasteMenu || pasteMenu.mode === nextMode || !ed) return;
      const content =
        nextMode === 'source'
          ? sanitizeKeepSourceHtml(pasteMenu.rawHtml) || plainTextToHtml(pasteMenu.rawText)
          : nextMode === 'text'
            ? plainTextToHtml(pasteMenu.rawText)
            : sanitizeMergedHtml(pasteMenu.rawHtml) || plainTextToHtml(pasteMenu.rawText);
      pasteGraceUntilRef.current = Date.now() + 600;
      ed.commands.undo();
      ed.commands.focus();
      if (nextMode === 'text' && typeof ed.view?.pasteText === 'function') {
        ed.view.pasteText(pasteMenu.rawText || '');
      } else if (typeof ed.view?.pasteHTML === 'function') {
        ed.view.pasteHTML(content);
      } else {
        ed.chain().focus().insertContent(content).run();
      }
      setPasteMenu((prev) => (prev ? { ...prev, mode: nextMode } : null));
    },
    [pasteMenu]
  );

  useEffect(() => {
    if (mode !== 'edit' || !activeSheetRef.current) return;
    const el = activeSheetRef.current;
    const measure = () => {
      const pageId = pagesRef.current[activeIdxRef.current]?.id;
      if (!pageId) return;
      const isOver = el.scrollHeight > A4_BASE_H + 14;
      setOverflowMap((prev) => (prev[pageId] === isOver ? prev : { ...prev, [pageId]: isOver }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode, activePageIdx, pages]);

  const scrollToPageTop = useCallback((pageIdx, { smooth = true } = {}) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const stage = stageEditRef.current;
        if (!stage) return;
        const unit = stage.querySelector(`.note-a4-unit[data-page-idx="${pageIdx}"]`);
        if (!unit) return;
        const stageRect = stage.getBoundingClientRect();
        const unitRect = unit.getBoundingClientRect();
        const targetTop = Math.max(0, stage.scrollTop + (unitRect.top - stageRect.top) - 18);
        stage.scrollTo({ top: targetTop, behavior: smooth ? 'smooth' : 'auto' });
      });
    });
  }, []);

  const loadPageIntoEditor = useCallback((ed, pageContent, focusAt = '') => {
    if (!ed || ed.isDestroyed) return;
    const clean = sanitizeNoteDoc(pageContent);
    syncingEditorRef.current = true;
    try {
      const nextDoc = ed.state.schema.nodeFromJSON(clean);
      const nextState = EditorState.create({
        schema: ed.state.schema,
        doc: nextDoc,
        plugins: ed.state.plugins
      });
      ed.view.updateState(nextState);
    } catch {
      ed.commands.setContent(clean, false);
    } finally {
      syncingEditorRef.current = false;
    }
    if (focusAt === 'start') {
      requestAnimationFrame(() => ed.commands.focus('start'));
      setTimeout(() => ed.commands.focus('start'), 50);
    } else if (focusAt === 'end') {
      requestAnimationFrame(() => ed.commands.focus('end'));
      setTimeout(() => ed.commands.focus('end'), 50);
    }
  }, []);

  const pushPageUndoSnapshot = useCallback((pagesList, idx) => {
    try {
      const cloned = JSON.parse(JSON.stringify(pagesList || pagesRef.current));
      pageUndoStackRef.current.push({ pages: cloned, activeIdx: idx });
      if (pageUndoStackRef.current.length > 20) {
        pageUndoStackRef.current.shift();
      }
    } catch {}
  }, []);

  const undoLastPageOperation = useCallback(() => {
    const snap = pageUndoStackRef.current.pop();
    const ed = editorRef.current;
    if (!snap || !Array.isArray(snap.pages) || snap.pages.length === 0) return false;
    const safeIdx = Math.max(0, Math.min(snap.pages.length - 1, Number(snap.activeIdx) || 0));
    pagesRef.current = snap.pages;
    setPages(snap.pages);
    activeIdxRef.current = safeIdx;
    setActivePageIdx(safeIdx);
    if (ed && snap.pages[safeIdx]) {
      loadPageIntoEditor(ed, snap.pages[safeIdx].content, 'end');
    }
    scrollToPageTop(safeIdx, { smooth: true });
    scheduleSave(snap.pages, null, null);
    return true;
  }, [loadPageIntoEditor, scheduleSave, scrollToPageTop]);

  const switchToPage = useCallback(
    (nextIdx, { scrollToTop = false } = {}) => {
      const safeIdx = Math.max(0, Math.min(pagesRef.current.length - 1, nextIdx));
      if (safeIdx === activeIdxRef.current && editor) {
        if (scrollToTop) scrollToPageTop(safeIdx);
        return;
      }

      let updatedPages = pagesRef.current;
      if (editor && mode === 'edit') {
        const currentJson = editor.getJSON();
        const curIdx = activeIdxRef.current;
        if (updatedPages[curIdx]) {
          updatedPages = updatedPages.map((p, i) => (i === curIdx ? { ...p, content: currentJson } : p));
          pagesRef.current = updatedPages;
          setPages(updatedPages);
        }
      }

      activeIdxRef.current = safeIdx;
      setActivePageIdx(safeIdx);
      if (editor && updatedPages[safeIdx]) {
        loadPageIntoEditor(editor, updatedPages[safeIdx].content, scrollToTop ? 'start' : '');
      }

      if (scrollToTop) {
        scrollToPageTop(safeIdx);
      }

      if (typeof window !== 'undefined') {
        const hash = `#${safeIdx + 1}`;
        if (window.location.hash !== hash) {
          window.history.replaceState(null, '', `${window.location.pathname}?note=${encodeURIComponent(slug)}${hash}`);
        }
      }
    },
    [editor, loadPageIntoEditor, mode, slug, scrollToPageTop]
  );

  const enterPresentMode = useCallback(() => {
    if (editor) {
      const currentJson = editor.getJSON();
      const idx = activeIdxRef.current;
      const nextPages = pagesRef.current.map((p, i) => (i === idx ? { ...p, content: currentJson } : p));
      pagesRef.current = nextPages;
      setPages(nextPages);
      clearTimeout(saveTimerRef.current);
      persistNote(nextPages, null, null);
    }
    setGridViewOpen(false);
    setRailTip(null);
    setMode('present');
  }, [editor, persistNote]);

  const enterEditMode = useCallback(() => {
    setGridViewOpen(false);
    setMode('edit');
  }, []);

  const addA4Page = useCallback(
    (afterIdx = pagesRef.current.length - 1) => {
      const basePages =
        editor && mode === 'edit'
          ? pagesRef.current.map((p, i) => (i === activeIdxRef.current ? { ...p, content: editor.getJSON() } : p))
          : pagesRef.current;
      pushPageUndoSnapshot(basePages, activeIdxRef.current);
      const newPage = createEmptyNotePage(createPageId(), '');
      const insertPos = Math.max(0, Math.min(basePages.length, afterIdx + 1));
      const next = [...basePages.slice(0, insertPos), newPage, ...basePages.slice(insertPos)];
      pagesRef.current = next;
      setPages(next);
      activeIdxRef.current = insertPos;
      setActivePageIdx(insertPos);
      if (editor) {
        loadPageIntoEditor(editor, newPage.content, 'start');
      }
      scrollToPageTop(insertPos, { smooth: true });
      scheduleSave(next, null, null);
    },
    [editor, loadPageIntoEditor, mode, pushPageUndoSnapshot, scheduleSave, scrollToPageTop]
  );

  handleKeyDownRef.current = (view, event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      const ed = editorRef.current;
      if (!ed || !view?.state) {
        addA4Page(activeIdxRef.current);
        return true;
      }

      const curIdx = activeIdxRef.current;
      const livePages = pagesRef.current.map((p, i) => (i === curIdx ? { ...p, content: ed.getJSON() } : p));
      pushPageUndoSnapshot(livePages, curIdx);

      const pos = view.state.selection.from;
      const docSize = view.state.doc.content.size;
      const isBlankPara = (n) =>
        n?.type === 'paragraph' && (!Array.isArray(n.content) || n.content.length === 0);

      let beforeJson;
      let afterJson;
      if (pos <= 1) {
        beforeJson = sanitizeNoteDoc({ type: 'doc', content: [{ type: 'paragraph' }] });
        afterJson = sanitizeNoteDoc(ed.getJSON());
      } else if (pos >= docSize - 1) {
        beforeJson = sanitizeNoteDoc(ed.getJSON());
        afterJson = sanitizeNoteDoc({ type: 'doc', content: [{ type: 'paragraph' }] });
      } else {
        const beforeSlice = view.state.doc.cut(0, pos).toJSON();
        const afterSlice = view.state.doc.cut(pos, docSize).toJSON();
        const beforeBlocks = Array.isArray(beforeSlice?.content) ? [...beforeSlice.content] : [];
        const afterBlocks = Array.isArray(afterSlice?.content) ? [...afterSlice.content] : [];
        if (beforeBlocks.length > 1 && isBlankPara(beforeBlocks[beforeBlocks.length - 1])) {
          beforeBlocks.pop();
        }
        if (afterBlocks.length > 1 && isBlankPara(afterBlocks[0])) {
          afterBlocks.shift();
        }
        beforeJson = sanitizeNoteDoc({ type: 'doc', content: beforeBlocks });
        afterJson = sanitizeNoteDoc({ type: 'doc', content: afterBlocks });
      }

      const newPage = { id: createPageId(), content: afterJson };
      const insertPos = curIdx + 1;
      const nextPages = [
        ...livePages.slice(0, insertPos).map((p, i) => (i === curIdx ? { ...p, content: beforeJson } : p)),
        newPage,
        ...livePages.slice(insertPos)
      ];

      pagesRef.current = nextPages;
      setPages(nextPages);
      activeIdxRef.current = insertPos;
      setActivePageIdx(insertPos);
      loadPageIntoEditor(ed, afterJson, 'start');
      scrollToPageTop(insertPos, { smooth: true });
      scheduleSave(nextPages, null, null);
      return true;
    }

    if (
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      !event.altKey &&
      event.key.toLowerCase() === 'z'
    ) {
      const ed = editorRef.current;
      if (ed && !ed.can().undo() && pageUndoStackRef.current.length > 0) {
        event.preventDefault();
        undoLastPageOperation();
        return true;
      }
    }

    if (
      event.key === 'Backspace' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.shiftKey &&
      activeIdxRef.current > 0
    ) {
      const sel = view?.state?.selection;
      const $from = sel?.$from;
      const atDocStart =
        sel?.empty &&
        $from &&
        $from.parentOffset === 0 &&
        $from.index(0) === 0 &&
        ($from.depth <= 1 ||
          ($from.depth === 2 && $from.index(1) === 0) ||
          ($from.depth === 3 && $from.index(1) === 0 && $from.index(2) === 0));
      if (!atDocStart) return false;

      event.preventDefault();
      const ed = editorRef.current;
      const curIdx = activeIdxRef.current;
      const prevIdx = curIdx - 1;
      const allPages = pagesRef.current;
      if (!ed || !allPages[prevIdx] || !allPages[curIdx]) return true;

      const curJson = sanitizeNoteDoc(ed.getJSON());
      const liveSnapshot = allPages.map((p, i) => (i === curIdx ? { ...p, content: curJson } : p));
      pushPageUndoSnapshot(liveSnapshot, curIdx);

      const isBlankPara = (n) =>
        n?.type === 'paragraph' && (!Array.isArray(n.content) || n.content.length === 0);

      const curBlocks = [...(curJson.content || [])];
      const prevJson = sanitizeNoteDoc(allPages[prevIdx].content);
      const prevBlocks = [...(prevJson.content || [])];

      while (prevBlocks.length > 1 && isBlankPara(prevBlocks[prevBlocks.length - 1])) {
        prevBlocks.pop();
      }
      while (curBlocks.length > 0 && isBlankPara(curBlocks[0])) {
        curBlocks.shift();
      }

      if (curBlocks.length === 0) {
        const nextPages = allPages
          .map((p, i) => (i === prevIdx ? { ...p, content: sanitizeNoteDoc({ type: 'doc', content: prevBlocks }) } : p))
          .filter((_, i) => i !== curIdx);
        pagesRef.current = nextPages;
        setPages(nextPages);
        activeIdxRef.current = prevIdx;
        setActivePageIdx(prevIdx);
        loadPageIntoEditor(ed, nextPages[prevIdx].content, 'end');
        scheduleSave(nextPages, null, null);
        return true;
      }

      const firstBlk = curBlocks[0];
      let pulledBlk = firstBlk;
      if ((firstBlk.type === 'bulletList' || firstBlk.type === 'orderedList') && Array.isArray(firstBlk.content) && firstBlk.content.length > 1) {
        pulledBlk = { type: firstBlk.type, ...(firstBlk.attrs ? { attrs: firstBlk.attrs } : {}), content: [firstBlk.content[0]] };
        curBlocks[0] = { ...firstBlk, content: firstBlk.content.slice(1) };
      } else {
        curBlocks.shift();
      }

      const lastPrev = prevBlocks[prevBlocks.length - 1];
      if (
        lastPrev &&
        (lastPrev.type === 'bulletList' || lastPrev.type === 'orderedList') &&
        lastPrev.type === pulledBlk.type &&
        Array.isArray(pulledBlk.content)
      ) {
        prevBlocks[prevBlocks.length - 1] = {
          ...lastPrev,
          content: [...(lastPrev.content || []), ...pulledBlk.content]
        };
      } else {
        prevBlocks.push(pulledBlk);
      }

      const updatedPrevContent = sanitizeNoteDoc({ type: 'doc', content: prevBlocks });
      let nextPages;
      if (curBlocks.length === 0) {
        nextPages = allPages
          .map((p, i) => (i === prevIdx ? { ...p, content: updatedPrevContent } : p))
          .filter((_, i) => i !== curIdx);
      } else {
        const updatedCurContent = sanitizeNoteDoc({ type: 'doc', content: curBlocks });
        nextPages = allPages.map((p, i) =>
          i === prevIdx ? { ...p, content: updatedPrevContent } : i === curIdx ? { ...p, content: updatedCurContent } : p
        );
      }

      pagesRef.current = nextPages;
      setPages(nextPages);
      activeIdxRef.current = prevIdx;
      setActivePageIdx(prevIdx);
      loadPageIntoEditor(ed, updatedPrevContent, 'end');
      scheduleSave(nextPages, null, null);
      return true;
    }

    return false;
  };

  const commitPageRename = useCallback(
    (pageIdx, nextVal) => {
      const clean = String(nextVal || '').trim();
      setPages((prev) => {
        if (!prev[pageIdx]) return prev;
        const next = prev.map((p, i) => (i === pageIdx ? { ...p, title: clean } : p));
        pagesRef.current = next;
        scheduleSave(next, null, null);
        return next;
      });
      setRenamingPageId(null);
    },
    [scheduleSave]
  );

  const deleteA4Page = useCallback(
    (idx) => {
      if (pagesRef.current.length <= 1) return;
      pushPageUndoSnapshot(pagesRef.current, activeIdxRef.current);
      const next = pagesRef.current.filter((_, i) => i !== idx);
      const nextIdx = Math.max(
        0,
        Math.min(next.length - 1, idx >= activeIdxRef.current ? Math.max(0, activeIdxRef.current - 1) : activeIdxRef.current)
      );
      pagesRef.current = next;
      setPages(next);
      activeIdxRef.current = nextIdx;
      setActivePageIdx(nextIdx);
      if (editor && next[nextIdx]) {
        loadPageIntoEditor(editor, next[nextIdx].content, '');
      }
      scheduleSave(next, null, null);
    },
    [editor, loadPageIntoEditor, pushPageUndoSnapshot, scheduleSave]
  );

  const recomputePresentScale = useCallback(() => {
    const scrollEl = presentScrollRef.current;
    if (!scrollEl) return;
    const rect = scrollEl.getBoundingClientRect();
    const availH = Math.max(240, rect.height - 28);
    const availW = Math.max(240, rect.width - 36);
    const fit = Math.min(availH / A4_BASE_H, availW / A4_BASE_W);
    setPresentFitScale(Math.max(0.28, fit));
  }, []);

  useEffect(() => {
    recomputePresentScale();
    window.addEventListener('resize', recomputePresentScale);
    return () => window.removeEventListener('resize', recomputePresentScale);
  }, [recomputePresentScale, mode]);

  const pageHtmlList = useMemo(() => pages.map((p) => renderNotePageHtml(p.content, extensions)), [pages, extensions]);

  useEffect(() => {
    if (mode !== 'present') return undefined;
    const measure = () => {
      const el = presentSheetRef.current;
      if (!el) return;
      const nextH = Math.max(A4_BASE_H, Math.ceil(el.scrollHeight || A4_BASE_H));
      setPresentSheetH((prev) => (prev === nextH ? prev : nextH));
    };
    const rafId = requestAnimationFrame(measure);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && presentSheetRef.current) {
      ro = new ResizeObserver(measure);
      ro.observe(presentSheetRef.current);
    }
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [mode, activePageIdx, pageHtmlList, docFont, lineSpacing]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        clearTimeout(saveTimerRef.current);
        persistNote();
      } else if (e.key === 'Escape') {
        setExportMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [persistNote]);

  useEffect(() => {
    onControllerBind?.({
      mode,
      activePageIdx,
      totalPages: pages.length,
      pageId: pages[activePageIdx]?.id || 'p-1',
      title,
      activeTheme,
      gridOn,
      presentZoom,
      gridViewOpen,
      setMode: (nextM) => (nextM === 'present' ? enterPresentMode() : enterEditMode()),
      goToPage: (pNum) => switchToPage(pNum - 1),
      setTheme: (id) => {
        const next = applyTheme(id);
        setActiveTheme(next);
        return next;
      },
      toggleGrid: () => {
        const next = applyGrid(!gridOn);
        setGridOn(next);
        return next;
      },
      setZoom: (z) => setPresentZoom(Math.max(0.6, Math.min(2.5, Math.round(z * 100) / 100))),
      setGridViewOpen: (open) => setGridViewOpen(Boolean(open)),
      refs: {
        stageEl: presentStageRef.current,
        scrollArea: presentScrollRef.current,
        pagesWrap: presentPagesWrapRef.current,
        sheetEl: presentSheetRef.current,
        footerSlot: presentFooterSlotRef.current
      }
    });
  }, [
    onControllerBind,
    mode,
    activePageIdx,
    pages,
    title,
    activeTheme,
    gridOn,
    presentZoom,
    gridViewOpen,
    enterPresentMode,
    enterEditMode,
    switchToPage
  ]);

  useEffect(() => {
    document.body.className =
      mode === 'present' ? 'paper-grid mode-presenter mode-note is-present' : 'paper-grid mode-presenter mode-note is-edit';
    document.title = mode === 'present' ? `Pg. ${activePageIdx + 1}/${pages.length} - ${title}` : `${title} - Word Note`;
  }, [mode, activePageIdx, pages.length, title]);

  const pageSummaries = useMemo(
    () =>
      pages.map((p, idx) => {
        const info = extractPageSummary(p.content);
        const customTitle = String(p.title || '').trim();
        return {
          idx,
          id: p.id,
          customTitle,
          preview: customTitle || info.preview || `${t('notePageLabel')} ${idx + 1}`,
          headings: info.headings
        };
      }),
    [pages]
  );
  pageSummariesRef.current = pageSummaries;

  useEffect(() => () => marginCleanupRef.current?.(), []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('apollo-dock-sync'));
    }
  }, [customLeftW, focusMode]);

  const getDiagramTarget = useCallback(() => {
    if (!editor || editor.isDestroyed || !editor.isEditable) return undefined;
    const pageId = pagesRef.current[activeIdxRef.current]?.id;
    const doc = editor.state.doc;
    const position = editor.state.selection.to;
    return {
      label: diagramText('Trang ghi chú hiện tại', 'Current note page'),
      async insert(file, title, signal) {
        const assertCurrent = () => {
          if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
          if (editor.isDestroyed || !editor.isEditable ||
              pageId !== pagesRef.current[activeIdxRef.current]?.id || editor.state.doc !== doc) {
            throw new Error(diagramText('Trang đã thay đổi. Mở thư viện từ trang đích rồi thử lại.', 'The page changed. Reopen the library from the target page and try again.'));
          }
        };
        assertCurrent();
        const inserted = await uploadAndInsertImage(file, editor, { signal, position, title, assertCurrent });
        if (!inserted) throw new Error(diagramText('Chưa chèn được ảnh vào ghi chú.', 'Could not insert the image into the note.'));
      }
    };
  }, [editor, uploadAndInsertImage]);

  useEffect(() => {
    if (!apolloCopilot) return;
    apolloCopilot.setContext({
      kind: 'note',
      label: `Note · Pg ${activePageIdx + 1}/${pages.length}`,
      getDiagramTarget,
      getDiagramSource: () => {
        if (!editor || editor.isDestroyed) return '';
        const { from, to, empty } = editor.state.selection;
        return (empty ? editor.getText() : editor.state.doc.textBetween(from, to, '\n')).slice(0, 5000);
      },
      getSnapshot: () => {
        const hasSelection = Boolean(editor && !editor.state.selection.empty);
        let selectedText = '';
        if (hasSelection) {
          selectedText = editor.state.doc
            .textBetween(editor.state.selection.from, editor.state.selection.to, '\n')
            .slice(0, 4000);
        }
        const cursorBlockText = editor?.state?.selection?.$from?.parent?.textContent?.slice(0, 1000) || '';
        const currentPageText = editor ? editor.getText().slice(0, 8000) : '';
        return {
          mode: 'note',
          title: titleRef.current || slug,
          activePage: activePageIdx + 1,
          totalPages: pagesRef.current.length,
          isEmptyPage: currentPageText.trim().length === 0,
          hasSelection,
          selectedText,
          cursorBlockText,
          currentPageText,
          pagesOutline: pageSummariesRef.current.map((pg) => ({
            page: pg.idx + 1,
            preview: pg.preview,
            headings: pg.headings
          }))
        };
      },
      onApplyAction: (action) => {
        if (!editor || !action) return false;
        const { selection, doc } = editor.state;
        const { $from } = selection;

        if (action.type === 'insert_note_blocks') {
          if (action.mode === 'append') {
            return editor.chain().focus().insertContentAt(doc.content.size, action.nodes).run();
          }
          if (
            selection.empty &&
            $from.depth >= 1 &&
            $from.parent.isTextblock &&
            $from.parent.content.size > 0 &&
            $from.parentOffset === $from.parent.content.size
          ) {
            return editor.chain().focus().insertContentAt($from.after(1), action.nodes).run();
          }
          return editor.chain().focus().insertContent(action.nodes).run();
        }

        if (action.type === 'replace_selection_note') {
          if (!selection.empty) {
            return editor.chain().focus().insertContent(action.nodes).run();
          }
          if ($from.depth >= 1) {
            return editor
              .chain()
              .focus()
              .insertContentAt({ from: $from.before(1), to: $from.after(1) }, action.nodes)
              .run();
          }
          return editor.chain().focus().insertContent(action.nodes).run();
        }

        if (action.type === 'replace_page_note') {
          return editor
            .chain()
            .focus()
            .insertContentAt({ from: 0, to: doc.content.size }, action.nodes)
            .run();
        }

        return false;
      }
    });
  }, [apolloCopilot, editor, slug, activePageIdx, pages.length, getDiagramTarget]);

  const currentHeadingVal = editor?.isActive('docTitle')
    ? 'title'
    : editor?.isActive('heading', { level: 1 })
      ? 'h1'
      : editor?.isActive('heading', { level: 2 })
        ? 'h2'
        : editor?.isActive('heading', { level: 3 })
          ? 'h3'
          : 'p';

  const activeTextStyle = (() => {
    if (!editor) return {};
    const stored = editor.state.storedMarks;
    if (stored && stored.length > 0) {
      const ts = stored.find((m) => m.type.name === 'textStyle');
      if (ts) return ts.attrs || {};
    }
    return editor.getAttributes('textStyle') || {};
  })();

  const currentFontSize = activeTextStyle.fontSize || '15px';
  const selFontRaw = String(activeTextStyle.fontFamily || '');
  const activeFontKey = (() => {
    if (!selFontRaw) return docFont;
    const primaryFont = selFontRaw.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
    const exactOrPrimary = Object.values(STUDIO_FONTS).find((f) => {
      const fPrimary = f.css.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
      return (
        selFontRaw === f.css ||
        primaryFont === fPrimary ||
        primaryFont === f.label.toLowerCase() ||
        (f.key === 'sfPro' && (primaryFont.includes('sf pro') || primaryFont === '-apple-system'))
      );
    });
    if (exactOrPrimary) return exactOrPrimary.key;
    if (selFontRaw.includes('Playfair') || selFontRaw.includes('serif')) return 'playfair';
    if (selFontRaw.includes('Inter') || selFontRaw.includes('sans')) return 'inter';
    return docFont;
  })();

  const isInTable = Boolean(editor?.isActive('table'));

  const handleTitleInput = (e) => {
    const val = e.target.value;
    setTitle(val);
    titleRef.current = val;
    scheduleSave(null, val, null);
  };

  const handleFontChange = (nextKey) => {
    const chosen = STUDIO_FONTS[nextKey] || STUDIO_FONTS.inter;
    if (!editor) return;
    editor.chain().focus().setFontFamily(chosen.css).run();
    setToolbarTick((n) => n + 1);
  };

  const handleSheetMouseMove = useCallback(
    (e, isActive) => {
      if (!isActive || !editor || marginDragRef.current) return;
      const inGutter = isInLeftSelectionGutter(e.currentTarget, editor.view.dom, e.clientX, e.clientY);
      setMarginHover((prev) => (prev === inGutter ? prev : inGutter));
    },
    [editor]
  );

  const handleSheetMouseLeave = useCallback(() => {
    if (!marginDragRef.current) {
      setMarginHover(false);
    }
  }, []);

  const handleSheetMouseDown = useCallback(
    (e, isActive) => {
      if (!isActive || !editor || e.button !== 0) return;
      const sheetEl = e.currentTarget;
      if (!isInLeftSelectionGutter(sheetEl, editor.view.dom, e.clientX, e.clientY)) return;

      e.preventDefault();
      const hit = getVisualLineRangeAtY(editor, e.clientY);
      if (!hit) return;

      const applyDocRange = (anchorPos, headPos) => {
        const maxPos = editor.state.doc.content.size;
        const safeAnchor = Math.max(0, Math.min(maxPos, anchorPos));
        const safeHead = Math.max(0, Math.min(maxPos, headPos));
        const tr = editor.state.tr.setSelection(TextSelection.create(editor.state.doc, safeAnchor, safeHead));
        editor.view.dispatch(tr);
        editor.view.focus();
      };

      if (e.detail >= 3) {
        applyDocRange(0, editor.state.doc.content.size);
        return;
      }

      if (e.shiftKey && e.detail === 1) {
        const prevAnchor = editor.state.selection.anchor;
        if (hit.from >= prevAnchor) {
          applyDocRange(prevAnchor, hit.to);
        } else {
          applyDocRange(prevAnchor, hit.from);
        }
        return;
      }

      const blockMode = e.detail === 2;
      const anchorRange = blockMode
        ? { from: hit.blockFrom, to: hit.blockTo }
        : { from: hit.from, to: hit.to };

      applyDocRange(anchorRange.from, anchorRange.to);

      marginCleanupRef.current?.();
      marginDragRef.current = true;

      const onMove = (mv) => {
        const stageEl = stageEditRef.current;
        if (stageEl) {
          const sr = stageEl.getBoundingClientRect();
          if (mv.clientY < sr.top + 48) {
            stageEl.scrollTop -= Math.max(8, Math.round((sr.top + 48 - mv.clientY) * 0.45));
          } else if (mv.clientY > sr.bottom - 48) {
            stageEl.scrollTop += Math.max(8, Math.round((mv.clientY - (sr.bottom - 48)) * 0.45));
          }
        }

        const cur = getVisualLineRangeAtY(editor, mv.clientY);
        if (!cur) return;
        const curFrom = blockMode ? cur.blockFrom : cur.from;
        const curTo = blockMode ? cur.blockTo : cur.to;

        if (curFrom >= anchorRange.from) {
          applyDocRange(anchorRange.from, Math.max(anchorRange.to, curTo));
        } else {
          applyDocRange(Math.max(anchorRange.to, curTo), curFrom);
        }
      };

      const cleanup = (endEvt = null) => {
        marginDragRef.current = false;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        marginCleanupRef.current = null;
        if (endEvt && activeSheetRef.current && editor?.view?.dom) {
          setMarginHover(
            isInLeftSelectionGutter(activeSheetRef.current, editor.view.dom, endEvt.clientX, endEvt.clientY)
          );
        } else {
          setMarginHover(false);
        }
      };

      const onUp = (upEvt) => cleanup(upEvt);

      marginCleanupRef.current = () => cleanup(null);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [editor]
  );

  const applyHeadingChange = (val) => {
    if (!editor) return;
    const ch = editor.chain().focus();
    if (val === 'title') ch.setDocTitle().run();
    else if (val === 'h1') ch.setHeading({ level: 1 }).run();
    else if (val === 'h2') ch.setHeading({ level: 2 }).run();
    else if (val === 'h3') ch.setHeading({ level: 3 }).run();
    else ch.setParagraph().run();
  };

  useEffect(() => {
    if (!exportMenuOpen) return undefined;
    const onDocClick = (e) => {
      if (exportWrapRef.current && !exportWrapRef.current.contains(e.target)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [exportMenuOpen]);

  const flushLatestPagesForExport = useCallback(() => {
    const ed = editorRef.current;
    const curIdx = activeIdxRef.current;
    let list = pagesRef.current;
    if (ed && list[curIdx]) {
      const json = sanitizeNoteDoc(ed.getJSON());
      list = list.map((p, i) => (i === curIdx ? { ...p, content: json } : p));
      pagesRef.current = list;
      setPages(list);
    }
    return list;
  }, []);

  const handleExportPdf = useCallback(async () => {
    if (exportBusy) return;
    setExportMenuOpen(false);
    setExportBusy('pdf');
    setExportLabel(getLang() === 'vi' ? 'Đang xuất PDF...' : 'Exporting PDF...');
    try {
      const currentPages = flushLatestPagesForExport();
      const fontCss = (STUDIO_FONTS[docFontRef.current] || STUDIO_FONTS.inter).css;
      await exportNoteToPdf({
        title: titleRef.current || slug,
        pages: currentPages,
        fontFamilyCss: fontCss,
        extensions
      });
    } catch (err) {
      window.alert(err?.message || (getLang() === 'vi' ? 'Không xuất được PDF.' : 'PDF export failed.'));
    } finally {
      setExportBusy('');
      setExportLabel('');
    }
  }, [exportBusy, extensions, flushLatestPagesForExport, slug]);

  const handleExportPngBatch = useCallback(async () => {
    if (exportBusy) return;
    setExportMenuOpen(false);
    setExportBusy('png');
    setExportLabel(getLang() === 'vi' ? 'Đang xuất PNG...' : 'Exporting PNG...');
    try {
      const currentPages = flushLatestPagesForExport();
      const fontCss = (STUDIO_FONTS[docFontRef.current] || STUDIO_FONTS.inter).css;
      await exportNoteToPngBatch({
        title: titleRef.current || slug,
        pages: currentPages,
        fontFamilyCss: fontCss,
        extensions,
        onProgress: (cur, total) => {
          setExportLabel(`PNG ${cur}/${total}...`);
        }
      });
    } catch (err) {
      window.alert(err?.message || (getLang() === 'vi' ? 'Không xuất được PNG.' : 'PNG export failed.'));
    } finally {
      setExportBusy('');
      setExportLabel('');
    }
  }, [exportBusy, extensions, flushLatestPagesForExport, slug]);

  const handleImportDocxFile = useCallback(
    async (e) => {
      const file = e.target?.files?.[0];
      if (e.target) e.target.value = '';
      if (!file || exportBusy) return;
      setExportMenuOpen(false);

      const isViLang = getLang() === 'vi';
      const hasExisting =
        pagesRef.current.length > 1 ||
        String(editorRef.current?.getText?.() || '').trim().length > 20;
      if (
        hasExisting &&
        !window.confirm(
          isViLang
            ? `Nhập nội dung từ "${file.name}" sẽ thay thế các trang hiện tại của ghi chú này. Tiếp tục?`
            : `Importing "${file.name}" will replace the current pages of this note. Continue?`
        )
      ) {
        return;
      }

      setExportBusy('docx');
      setExportLabel(isViLang ? 'Đang đọc .docx...' : 'Importing .docx...');
      try {
        const imported = await parseDocxFileToNotePages(file);
        const importedPages = imported.pages.map((p) => ({
          ...p,
          content: sanitizeNoteDoc(p.content)
        }));
        const nextTitle =
          !titleRef.current.trim() || /^(untitled|new note|ghi chú mới)$/i.test(titleRef.current.trim())
            ? imported.title
            : titleRef.current;

        clearTimeout(saveTimerRef.current);
        pagesRef.current = importedPages;
        setPages(importedPages);
        activeIdxRef.current = 0;
        setActivePageIdx(0);
        if (nextTitle !== titleRef.current) {
          titleRef.current = nextTitle;
          setTitle(nextTitle);
        }
        if (editorRef.current && importedPages[0]) {
          pageUndoStackRef.current = [];
          loadPageIntoEditor(editorRef.current, importedPages[0].content, 'start');
        }
        await persistNote(importedPages, nextTitle, docFontRef.current);
      } catch (err) {
        window.alert(
          err?.message || (isViLang ? 'Không thể đọc file .docx này.' : 'Cannot import .docx file.')
        );
      } finally {
        setExportBusy('');
        setExportLabel('');
      }
    },
    [exportBusy, persistNote]
  );

  const stepFontSize = (delta) => {
    if (!editor) return;
    const curNum = parseInt(currentFontSize, 10) || 15;
    const nextNum = Math.max(11, Math.min(36, curNum + delta));
    editor.chain().focus().setFontSize(`${nextNum}px`).run();
  };

  const promptInsertLink = () => {
    if (!editor) return;
    const prev = editor.getAttributes('link')?.href || '';
    const url = window.prompt('Enter link URL (leave blank to remove):', prev);
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    const href = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    editor.chain().focus().setLink({ href }).run();
  };

  const promptInsertMath = () => {
    if (!editor) return;
    const latex = window.prompt('Enter LaTeX formula (e.g. \\frac{a}{b} = c^2):', '\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}');
    if (latex && latex.trim()) {
      editor.chain().focus().insertMathInline(latex.trim()).run();
    }
  };

  const presentScale = presentFitScale * presentZoom;
  const presentWrapW = Math.max(100, Math.floor(A4_BASE_W * presentScale));
  const presentWrapH = Math.max(140, Math.floor(Math.max(A4_BASE_H, presentSheetH) * presentScale));

  return (
    <div
      className={`note-shell paper-grid ${mode === 'present' ? 'is-present' : 'is-edit'} ${
        focusMode ? 'is-focus-view' : ''
      } ${resizingSide ? 'is-resizing' : ''} is-spacing-${lineSpacing} ${
        docFont === 'playfair' ? 'is-font-playfair' : ''
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file && editor) uploadAndInsertImage(file, editor);
        }}
      />

      {/* ROW 1: COMPACT TOPBAR (Back + Title + Page Meta + Save + Theme + Present) */}
      <header className="note-topbar" aria-label="Document Bar">
        <div className="note-topbar-left">
          <button
            type="button"
            className="note-top-ico"
            onClick={() => {
              clearTimeout(saveTimerRef.current);
              persistNote().finally(() => onBackToLauncher?.());
            }}
            title={t('backDecksTitle')}
          >
            {NOTE_SVG.back}
          </button>
          <input
            type="text"
            className="note-title-input"
            value={title}
            onChange={handleTitleInput}
            maxLength={100}
            aria-label="Note Title"
          />
          <span className="note-top-meta">
            {pages.length} {t('notePageLabel')}
            {updatedAt ? ` · ${updatedAt}` : ''}
          </span>
          <span className={`note-save-pill is-${saveState}`}>
            {saveState === 'saving'
              ? t('saving')
              : saveState === 'unsaved'
                ? t('unsaved')
                : saveState === 'error'
                  ? t('saveError')
                  : t('saved')}
          </span>
        </div>

        <div className="note-topbar-right">
          <div className="theme-swatch-row note-r-swatches" role="group" aria-label="Theme">
            {THEMES.map((th) => (
              <button
                key={th.id}
                type="button"
                className={`theme-swatch-btn ${activeTheme === th.id ? 'is-active' : ''}`}
                style={{ '--sw-accent': th.accent, '--sw-paper': th.paper }}
                title={th.label}
                onClick={() => setActiveTheme(applyTheme(th.id))}
              />
            ))}
          </div>
          <button
            type="button"
            className="note-top-apollo apollo-trigger-btn"
            onClick={() => apolloCopilot?.toggle()}
            title={t('apolloTitle')}
            aria-label={t('apolloFull')}
            aria-expanded={Boolean(apolloCopilot?.isOpen?.())}
          >
            {NOTE_SVG.apollo}
            <span className="apollo-lbl-full">{t('apolloFull')}</span>
            <span className="apollo-lbl-mid">{t('apolloShort')}</span>
          </button>
          <div className="note-export-wrap" ref={exportWrapRef}>
            <button
              type="button"
              className={`note-export-btn ${exportMenuOpen ? 'is-open' : ''}`}
              disabled={Boolean(exportBusy)}
              onClick={() => setExportMenuOpen((v) => !v)}
              title={getLang() === 'vi' ? 'Xuất PDF / PNG hoặc mở file .docx' : 'Export PDF / PNG or Import .docx'}
            >
              {NOTE_SVG.exportDoc}
              <span>{exportBusy ? exportLabel : getLang() === 'vi' ? 'Xuất / Mở' : 'Export'}</span>
              {NOTE_SVG.chevronDown}
            </button>
            {exportMenuOpen ? (
              <div className="note-export-menu" role="menu">
                <button type="button" className="note-export-item" role="menuitem" onClick={handleExportPdf}>
                  <strong>{getLang() === 'vi' ? 'Xuất PDF (Chuẩn in nền trắng)' : 'Export PDF (Paper Light A4)'}</strong>
                  <small>{getLang() === 'vi' ? 'Giữ nguyên bố cục A4, font chữ, bảng & hình ảnh' : 'Vector A4 layout ready to print & share'}</small>
                </button>
                <button type="button" className="note-export-item" role="menuitem" onClick={handleExportPngBatch}>
                  <strong>{getLang() === 'vi' ? 'Xuất ảnh PNG (Batch theo từng trang)' : 'Export PNG Batch (Page 1 - Title)'}</strong>
                  <small>{pages.length > 1 ? (getLang() === 'vi' ? `Đóng gói ZIP ${pages.length} trang độ nét cao` : `ZIP bundle of ${pages.length} HD PNG pages`) : (getLang() === 'vi' ? 'Tải ảnh PNG độ nét cao 2x' : 'High-res 2x PNG page image')}</small>
                </button>
                <div className="note-export-sep" />
                <button
                  type="button"
                  className="note-export-item"
                  role="menuitem"
                  onClick={() => {
                    setExportMenuOpen(false);
                    docxInputRef.current?.click();
                  }}
                >
                  <strong>{getLang() === 'vi' ? 'Mở file Word (.docx) để sửa' : 'Import .docx to Edit'}</strong>
                  <small>{getLang() === 'vi' ? 'Giữ tiêu đề, in đậm/nghiêng, bảng & ảnh nhúng' : 'Preserves headings, marks, lists, tables & images'}</small>
                </button>
              </div>
            ) : null}
            <input
              ref={docxInputRef}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              hidden
              onChange={handleImportDocxFile}
            />
          </div>
          <button type="button" className="note-present-cta" onClick={enterPresentMode}>
            {NOTE_SVG.present}
            <span>{t('notePresentMode')}</span>
          </button>
        </div>
      </header>

      {/* EDITOR 3-COLUMN WORKSPACE */}
      <div className="note-edit-workspace">
        {/* LEFT OUTLINE & PAGES PANE (Seamless floating column + drag-to-resize) */}
        <aside
          ref={leftPaneRef}
          className={`note-left-pane ${focusMode ? 'is-collapsed' : 'is-open'}`}
          style={customLeftW !== null && !focusMode ? { width: `${customLeftW}px` } : undefined}
          aria-label="Document Outline"
        >
          <div className="note-left-head">
            <div className="note-seg-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                className={`note-seg-tab ${leftTab === 'outline' ? 'is-active' : ''}`}
                onClick={() => setLeftTab('outline')}
              >
                {t('noteOutline')}
              </button>
              <button
                type="button"
                role="tab"
                className={`note-seg-tab ${leftTab === 'pages' ? 'is-active' : ''}`}
                onClick={() => setLeftTab('pages')}
              >
                {t('notePagesTab')}
              </button>
            </div>
          </div>

          <div className="note-left-scroll">
            {leftTab === 'outline' ? (
              <div className="note-outline-list">
                {pageSummaries.map((pg) => (
                  <div key={pg.id} className="note-outline-group">
                    {renamingPageId === pg.id ? (
                      <div className={`note-outline-pg is-editing ${pg.idx === activePageIdx ? 'is-active' : ''}`}>
                        <span className="note-outline-pg-num">{String(pg.idx + 1).padStart(2, '0')}</span>
                        <input
                          type="text"
                          className="note-outline-pg-input"
                          autoFocus
                          value={renamingPageVal}
                          onChange={(e) => setRenamingPageVal(e.target.value)}
                          onBlur={() => commitPageRename(pg.idx, renamingPageVal)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              commitPageRename(pg.idx, renamingPageVal);
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              setRenamingPageId(null);
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={`note-outline-pg ${pg.idx === activePageIdx ? 'is-active' : ''}`}
                        title={
                          pg.idx === activePageIdx
                            ? getLang() === 'vi'
                              ? 'Click để đổi tên trang'
                              : 'Click to rename page'
                            : getLang() === 'vi'
                              ? 'Chuyển trang (Double-click để đổi tên)'
                              : 'Switch page (Double-click to rename)'
                        }
                        onClick={() => {
                          if (pg.idx === activePageIdx) {
                            scrollToPageTop(pg.idx);
                            setRenamingPageId(pg.id);
                            setRenamingPageVal(pg.customTitle || pg.preview);
                          } else {
                            switchToPage(pg.idx, { scrollToTop: true });
                          }
                        }}
                        onDoubleClick={() => {
                          switchToPage(pg.idx, { scrollToTop: true });
                          setRenamingPageId(pg.id);
                          setRenamingPageVal(pg.customTitle || pg.preview);
                        }}
                      >
                        <span className="note-outline-pg-num">{String(pg.idx + 1).padStart(2, '0')}</span>
                        <span className="note-outline-pg-txt">{pg.preview}</span>
                      </button>
                    )}
                    {pg.headings.map((h, hIdx) => (
                      <button
                        key={`${pg.id}-h-${hIdx}`}
                        type="button"
                        className={`note-outline-h is-lvl-${h.level}`}
                        onClick={() => switchToPage(pg.idx, { scrollToTop: true })}
                      >
                        {h.text}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="note-pages-list">
                {pageSummaries.map((pg) => (
                  <div key={pg.id} className={`note-page-nav-row ${pg.idx === activePageIdx ? 'is-active' : ''}`}>
                    <button type="button" className="note-page-nav-btn" onClick={() => switchToPage(pg.idx, { scrollToTop: true })}>
                      <span className="note-page-nav-num">Page {String(pg.idx + 1).padStart(2, '0')}</span>
                      <span className="note-page-nav-txt">{pg.preview}</span>
                    </button>
                    {pages.length > 1 ? (
                      <button
                        type="button"
                        className="note-page-del-btn"
                        onClick={() => deleteA4Page(pg.idx)}
                        title={t('delete')}
                      >
                        ×
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="note-left-foot">
            <button type="button" className="note-add-page-btn" onClick={() => addA4Page(pages.length - 1)}>
              {t('noteAddPage')}
            </button>
            <div className="note-left-apollo-wrap">
              <button
                type="button"
                className="note-left-apollo-btn apollo-trigger-btn"
                onClick={() => apolloCopilot?.toggle()}
                title={t('apolloTitle')}
                aria-label={t('apolloFull')}
                aria-expanded={Boolean(apolloCopilot?.isOpen?.())}
              >
                {NOTE_SVG.apollo}
                <span className="apollo-lbl-full">{t('apolloFull')}</span>
                <span className="apollo-lbl-mid">{t('apolloShort')}</span>
                <span className="apollo-trigger-dot" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>

        <div
          className={`note-pane-resizer is-left ${focusMode ? 'is-hidden' : ''}`}
          onMouseDown={(e) => startPaneResize('left', e)}
          onDoubleClick={() => setCustomLeftW(null)}
          title="Drag to resize Outline (Double-click to reset)"
        />

        {/* CENTER COLUMN: HORIZONTAL TOOLBAR + A4 CANVAS */}
        <div className="note-center-col">
          <div className="note-toolbar-dock" role="toolbar" aria-label="Formatting Toolbar">
            <div className="note-toolbar-pill" onMouseDown={(e) => e.preventDefault()} onScroll={() => openMenu && setOpenMenu(null)}>
              <button
                type="button"
                className={`note-tb-dd-btn is-font ${openMenu?.kind === 'font' ? 'is-open' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => toggleToolbarMenu('font', e)}
                title="Font Family"
                aria-expanded={openMenu?.kind === 'font'}
              >
                <span className="note-tb-dd-lbl">{STUDIO_FONTS[activeFontKey]?.label || 'Inter'}</span>
                <span className="note-tb-chev" aria-hidden="true">
                  {NOTE_SVG.chevronDown}
                </span>
              </button>

              <button
                type="button"
                className={`note-tb-dd-btn is-style ${openMenu?.kind === 'style' ? 'is-open' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => toggleToolbarMenu('style', e)}
                title="Heading Style"
                aria-expanded={openMenu?.kind === 'style'}
              >
                <span className="note-tb-dd-lbl">
                  {currentHeadingVal === 'title'
                    ? 'Title'
                    : currentHeadingVal === 'h1'
                      ? 'H1'
                      : currentHeadingVal === 'h2'
                        ? 'H2'
                        : currentHeadingVal === 'h3'
                          ? 'H3'
                          : 'Body'}
                </span>
                <span className="note-tb-chev" aria-hidden="true">
                  {NOTE_SVG.chevronDown}
                </span>
              </button>

              <button
                type="button"
                className={`note-tb-dd-btn is-size ${openMenu?.kind === 'size' ? 'is-open' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => toggleToolbarMenu('size', e)}
                title="Font Size"
                aria-expanded={openMenu?.kind === 'size'}
              >
                <span className="note-tb-dd-lbl">{String(currentFontSize).replace('px', '')}</span>
                <span className="note-tb-chev" aria-hidden="true">
                  {NOTE_SVG.chevronDown}
                </span>
              </button>

              <span className="note-tb-sep" />

              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('bold') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBold().run()}
                title="Bold (Ctrl+B)"
              >
                {NOTE_SVG.bold}
              </button>
              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('italic') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                title="Italic (Ctrl+I)"
              >
                {NOTE_SVG.italic}
              </button>
              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('strike') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleStrike().run()}
                title="Strikethrough"
              >
                {NOTE_SVG.strike}
              </button>
              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('underline') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                title="Underline (Ctrl+U)"
              >
                {NOTE_SVG.underline}
              </button>
              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('link') ? 'is-active' : ''}`}
                onClick={promptInsertLink}
                title="Insert Link"
              >
                {NOTE_SVG.link}
              </button>

              <span className="note-tb-sep" />

              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('bulletList') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                title="Bullet List"
              >
                {NOTE_SVG.bulletList}
              </button>
              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('orderedList') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                title="Numbered List"
              >
                {NOTE_SVG.orderedList}
              </button>
              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('taskList') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleTaskList().run()}
                title="Checklist"
              >
                {NOTE_SVG.taskList}
              </button>

              <span className="note-tb-sep" />

              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('blockquote') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                title="Quote"
              >
                {NOTE_SVG.quote}
              </button>
              <button
                type="button"
                className={`note-tb-btn ${editor?.isActive('codeBlock') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
                title="Code Block"
              >
                {NOTE_SVG.codeBlock}
              </button>
              <button
                type="button"
                className="note-tb-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Insert Image"
              >
                {NOTE_SVG.image}
              </button>
              <button
                type="button"
                className="note-tb-btn note-diagram-library-btn"
                onClick={() => openDiagramLibrary({ target: getDiagramTarget(), pick: true })}
              >
                {diagramText('Chèn từ thư viện', 'Insert from library')}
              </button>
              <button
                type="button"
                className="note-tb-btn"
                onClick={promptInsertMath}
                title={t('noteInsertFormula')}
              >
                {NOTE_SVG.math}
              </button>

              <span className="note-tb-sep" />

              <button
                type="button"
                className="note-tb-btn"
                disabled={!editor?.can().undo() && pageUndoStackRef.current.length === 0}
                onClick={() => {
                  if (editor?.can().undo()) editor.chain().focus().undo().run();
                  else undoLastPageOperation();
                }}
                title="Undo (Ctrl+Z)"
              >
                {NOTE_SVG.undo}
              </button>
              <button
                type="button"
                className="note-tb-btn"
                disabled={!editor?.can().redo()}
                onClick={() => editor?.chain().focus().redo().run()}
                title="Redo (Ctrl+Y)"
              >
                {NOTE_SVG.redo}
              </button>

              <span className="note-tb-sep" />

              <button
                type="button"
                className={`note-tb-btn note-tb-focus ${focusMode ? 'is-active' : ''}`}
                onClick={() => {
                  setRailTip(null);
                  setFocusMode((v) => !v);
                }}
                title={t('noteFocusView')}
                aria-label={t('noteFocusView')}
              >
                {NOTE_SVG.focus}
                <span className="note-tb-focus-label">{t('noteFocusView')}</span>
              </button>

              <span className="note-tb-sep" />

              <div className="note-tb-zoom" role="group" aria-label="Page Zoom">
                <button
                  type="button"
                  className="note-tb-zoom-btn"
                  disabled={canvasZoom <= 50}
                  onClick={() => setCanvasZoom((z) => Math.max(50, Math.min(200, z - 10)))}
                  title="Zoom out (Ctrl + Wheel)"
                  aria-label="Zoom out"
                >
                  −
                </button>
                <button
                  type="button"
                  className="note-tb-zoom-val"
                  onClick={() => setCanvasZoom(100)}
                  title="Reset zoom (100%)"
                  aria-label="Reset zoom"
                >
                  {canvasZoom}%
                </button>
                <button
                  type="button"
                  className="note-tb-zoom-btn"
                  disabled={canvasZoom >= 200}
                  onClick={() => setCanvasZoom((z) => Math.max(50, Math.min(200, z + 10)))}
                  title="Zoom in (Ctrl + Wheel)"
                  aria-label="Zoom in"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {isInTable && mode === 'edit' ? (
            <div
              className="note-table-bar"
              role="toolbar"
              aria-label="Table Cell Controls"
              onMouseDown={(e) => e.preventDefault()}
            >
              <div className="note-table-bar-group" title="Cell Background">
                {TABLE_CELL_FILLS.map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    className={`note-tb-fill-sw ${f.val === null ? 'is-none' : ''}`}
                    style={f.val ? { background: f.val } : undefined}
                    onClick={() => editor?.chain().focus().setCellAttribute('backgroundColor', f.val).run()}
                    title={f.val === null ? 'Clear Cell Fill' : `Cell Fill: ${f.label}`}
                    aria-label={f.label}
                  />
                ))}
              </div>
              <span className="note-tbar-sep" />
              <div className="note-table-bar-group">
                <button
                  type="button"
                  className={`note-tbar-btn ${editor?.isActive({ textAlign: 'left' }) ? 'is-active' : ''}`}
                  onClick={() => editor?.chain().focus().setTextAlign('left').run()}
                  title="Align Left"
                >
                  {NOTE_SVG.alignLeft}
                </button>
                <button
                  type="button"
                  className={`note-tbar-btn ${editor?.isActive({ textAlign: 'center' }) ? 'is-active' : ''}`}
                  onClick={() => editor?.chain().focus().setTextAlign('center').run()}
                  title="Align Center"
                >
                  {NOTE_SVG.alignCenter}
                </button>
                <button
                  type="button"
                  className={`note-tbar-btn ${editor?.isActive({ textAlign: 'right' }) ? 'is-active' : ''}`}
                  onClick={() => editor?.chain().focus().setTextAlign('right').run()}
                  title="Align Right"
                >
                  {NOTE_SVG.alignRight}
                </button>
              </div>
              <span className="note-tbar-sep" />
              <div className="note-table-bar-group" title="Vertical Align">
                <button
                  type="button"
                  className="note-tbar-btn"
                  onClick={() => editor?.chain().focus().setCellAttribute('verticalAlign', 'top').run()}
                  title="Align Top"
                >
                  Top
                </button>
                <button
                  type="button"
                  className="note-tbar-btn"
                  onClick={() => editor?.chain().focus().setCellAttribute('verticalAlign', 'middle').run()}
                  title="Align Middle"
                >
                  Mid
                </button>
                <button
                  type="button"
                  className="note-tbar-btn"
                  onClick={() => editor?.chain().focus().setCellAttribute('verticalAlign', 'bottom').run()}
                  title="Align Bottom"
                >
                  Bot
                </button>
              </div>
              <span className="note-tbar-sep" />
              <div className="note-table-bar-group">
                <button type="button" className="note-tbar-btn" onClick={() => editor?.chain().focus().mergeCells().run()} title="Merge Selected Cells">
                  Merge
                </button>
                <button type="button" className="note-tbar-btn" onClick={() => editor?.chain().focus().splitCell().run()} title="Split Cell">
                  Split
                </button>
                <button type="button" className="note-tbar-btn" onClick={() => editor?.chain().focus().toggleHeaderRow().run()} title="Toggle Header Row">
                  Header
                </button>
              </div>
              <span className="note-tbar-sep" />
              <div className="note-table-bar-group">
                <button type="button" className="note-tbar-btn" onClick={() => editor?.chain().focus().addRowAfter().run()} title="Add Row">
                  +Row
                </button>
                <button type="button" className="note-tbar-btn" onClick={() => editor?.chain().focus().deleteRow().run()} title="Delete Row">
                  -Row
                </button>
                <button type="button" className="note-tbar-btn" onClick={() => editor?.chain().focus().addColumnAfter().run()} title="Add Column">
                  +Col
                </button>
                <button type="button" className="note-tbar-btn" onClick={() => editor?.chain().focus().deleteColumn().run()} title="Delete Column">
                  -Col
                </button>
                <button type="button" className="note-tbar-btn is-danger" onClick={() => editor?.chain().focus().deleteTable().run()} title="Delete Table">
                  Del
                </button>
              </div>
            </div>
          ) : null}

          <main
            ref={stageEditRef}
            className={`note-stage-edit ${canvasZoom > 100 ? 'is-zoomed' : ''}`}
            aria-label="A4 Document Pages"
          >
          {editor ? (
            <BubbleMenu editor={editor} tippyOptions={{ duration: 120 }} className="note-bubble-menu">
              <button
                type="button"
                className={`note-bm-btn ${editor.isActive('highlight') ? 'is-active' : ''}`}
                onClick={() => editor.chain().focus().toggleHighlight({ color: '#FEF08A' }).run()}
                title="Highlight"
              >
                {NOTE_SVG.highlight}
              </button>
              <button
                type="button"
                className={`note-bm-btn ${editor.isActive('bold') ? 'is-active' : ''}`}
                onClick={() => editor.chain().focus().toggleBold().run()}
                title="Bold"
              >
                {NOTE_SVG.bold}
              </button>
              <button
                type="button"
                className={`note-bm-btn ${editor.isActive('italic') ? 'is-active' : ''}`}
                onClick={() => editor.chain().focus().toggleItalic().run()}
                title="Italic"
              >
                {NOTE_SVG.italic}
              </button>
              <button
                type="button"
                className={`note-bm-btn ${editor.isActive('underline') ? 'is-active' : ''}`}
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                title="Underline"
              >
                {NOTE_SVG.underline}
              </button>
              <button
                type="button"
                className={`note-bm-btn ${editor.isActive('strike') ? 'is-active' : ''}`}
                onClick={() => editor.chain().focus().toggleStrike().run()}
                title="Strikethrough"
              >
                {NOTE_SVG.strike}
              </button>
              <button
                type="button"
                className={`note-bm-btn ${editor.isActive('link') ? 'is-active' : ''}`}
                onClick={promptInsertLink}
                title="Link"
              >
                {NOTE_SVG.link}
              </button>
            </BubbleMenu>
          ) : null}

          <div
            className="note-a4-stack"
            style={canvasZoom !== 100 ? { zoom: canvasZoom / 100 } : undefined}
          >
            {pages.map((pg, idx) => {
              const isActive = idx === activePageIdx;
              const isOver = Boolean(overflowMap[pg.id]);
              return (
                <div key={pg.id} data-page-idx={idx} className={`note-a4-unit ${isActive ? 'is-active' : ''}`}>
                  <div className="note-a4-chipbar">
                    <span className="note-a4-chip">
                      Page {idx + 1}/{pages.length}
                    </span>
                    {isOver ? (
                      <button type="button" className="note-a4-over-pill" onClick={() => addA4Page(idx)}>
                        + Split to new A4 page
                      </button>
                    ) : null}
                  </div>
                  <div
                    ref={isActive ? activeSheetRef : undefined}
                    className={`note-a4-sheet ${isActive ? 'is-active-sheet' : 'is-preview-sheet'} ${
                      isActive && marginHover ? 'is-margin-hover' : ''
                    }`}
                    onMouseMove={(e) => handleSheetMouseMove(e, isActive)}
                    onMouseLeave={handleSheetMouseLeave}
                    onMouseDown={(e) => handleSheetMouseDown(e, isActive)}
                    onClick={() => {
                      if (!isActive) switchToPage(idx);
                    }}
                  >
                    {isActive ? (
                      <EditorContent editor={editor} className="note-editor-mount" />
                    ) : (
                      <div
                        className="dk-note-prosemirror is-static-preview"
                        dangerouslySetInnerHTML={{ __html: pageHtmlList[idx] || '<p></p>' }}
                      />
                    )}
                  </div>
                </div>
              );
            })}

            <button type="button" className="note-a4-append-btn" onClick={() => addA4Page(pages.length - 1)}>
              {t('noteAddPage')}
            </button>
          </div>
        </main>
        </div>

        <div
          className={`note-pane-resizer is-right ${focusMode ? 'is-hidden' : ''}`}
          onMouseDown={(e) => startPaneResize('right', e)}
          onDoubleClick={() => setCustomRightW(null)}
          title="Drag to resize Vertical Toolbar (Double-click to reset)"
        />

        {/* RIGHT VERTICAL TOOLBAR (Seamless floating column + drag-to-resize) */}
        <aside
          ref={rightPaneRef}
          className={`note-right-pane ${focusMode ? 'is-collapsed' : 'is-open'} ${isManualIconRail ? 'is-icon-rail' : ''}`}
          style={customRightW !== null && !focusMode ? { width: `${customRightW}px` } : undefined}
          aria-label="Vertical Toolbar"
          onMouseLeave={hideRailTip}
        >
          <div className="note-ins-head">
            <div className="note-seg-tabs is-inspector" role="tablist">
              <button
                type="button"
                role="tab"
                className={`note-seg-tab ${rightTab === 'insert' ? 'is-active' : ''}`}
                onClick={() => setRightTab('insert')}
                onMouseEnter={(e) => showRailTip(t('noteInsertTab'), e)}
                onMouseLeave={hideRailTip}
              >
                <span className="note-seg-ico">{NOTE_SVG.plusCircle}</span>
                <span className="note-seg-lbl">{t('noteInsertTab')}</span>
              </button>
              <button
                type="button"
                role="tab"
                className={`note-seg-tab ${rightTab === 'format' ? 'is-active' : ''}`}
                onClick={() => setRightTab('format')}
                onMouseEnter={(e) => showRailTip(t('noteFormatTab'), e)}
                onMouseLeave={hideRailTip}
              >
                <span className="note-seg-ico">{NOTE_SVG.sliders}</span>
                <span className="note-seg-lbl">{t('noteFormatTab')}</span>
              </button>
            </div>
          </div>

          <div className="note-right-scroll" onScroll={hideRailTip}>
            {rightTab === 'insert' ? (
              <div className="note-ins-body">
                <div className="note-ins-label">BLOCKS</div>
                <div className="note-ins-list">
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => editor?.chain().focus().setParagraph().run()}
                    onMouseEnter={(e) => showRailTip('Text Paragraph', e)}
                    onMouseLeave={hideRailTip}
                    title="Text Paragraph"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.textPara}</span>
                    <span className="note-ins-lbl">Text Paragraph</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => editor?.chain().focus().setHeading({ level: 1 }).run()}
                    onMouseEnter={(e) => showRailTip('Heading 1', e)}
                    onMouseLeave={hideRailTip}
                    title="Heading 1"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.h1}</span>
                    <span className="note-ins-lbl">Heading 1</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => editor?.chain().focus().setHeading({ level: 2 }).run()}
                    onMouseEnter={(e) => showRailTip('Heading 2', e)}
                    onMouseLeave={hideRailTip}
                    title="Heading 2"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.h2}</span>
                    <span className="note-ins-lbl">Heading 2</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => editor?.chain().focus().insertToggleBlock('Click to reveal answer').run()}
                    onMouseEnter={(e) => showRailTip('Toggle / Answer', e)}
                    onMouseLeave={hideRailTip}
                    title="Toggle / Answer"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.toggleChevron}</span>
                    <span className="note-ins-lbl">Toggle / Answer</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => editor?.chain().focus().toggleTaskList().run()}
                    onMouseEnter={(e) => showRailTip('Checklist', e)}
                    onMouseLeave={hideRailTip}
                    title="Checklist"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.taskList}</span>
                    <span className="note-ins-lbl">Checklist</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                    onMouseEnter={(e) => showRailTip('Quote', e)}
                    onMouseLeave={hideRailTip}
                    title="Quote"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.quote}</span>
                    <span className="note-ins-lbl">Quote</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
                    onMouseEnter={(e) => showRailTip('Code Block', e)}
                    onMouseLeave={hideRailTip}
                    title="Code Block"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.codeBlock}</span>
                    <span className="note-ins-lbl">Code Block</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={() => fileInputRef.current?.click()}
                    onMouseEnter={(e) => showRailTip('Insert Image (Ctrl+V)', e)}
                    onMouseLeave={hideRailTip}
                    title="Insert Image (Ctrl+V)"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.image}</span>
                    <span className="note-ins-lbl">Image (or Ctrl+V)</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item"
                    onClick={promptInsertMath}
                    onMouseEnter={(e) => showRailTip(t('noteInsertFormula'), e)}
                    onMouseLeave={hideRailTip}
                    title={t('noteInsertFormula')}
                  >
                    <span className="note-ins-ico">{NOTE_SVG.math}</span>
                    <span className="note-ins-lbl">{t('noteInsertFormula')}</span>
                  </button>
                  <button
                    type="button"
                    className="note-ins-item note-table-compact-btn"
                    onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
                    onMouseEnter={(e) => showRailTip('Insert Table (3x3)', e)}
                    onMouseLeave={hideRailTip}
                    title="Insert Table (3x3)"
                  >
                    <span className="note-ins-ico">{NOTE_SVG.table}</span>
                    <span className="note-ins-lbl">Insert Table</span>
                  </button>
                </div>

                <div className="note-ins-label">CALLOUT BOX</div>
                <div className="note-callout-grid">
                  <button
                    type="button"
                    className="note-callout-chip is-info"
                    onClick={() => editor?.chain().focus().setCallout('info').run()}
                    onMouseEnter={(e) => showRailTip('Callout: Note', e)}
                    onMouseLeave={hideRailTip}
                    title="Callout: Note"
                  >
                    <span className="note-callout-dot" />
                    <span className="note-ins-lbl">Note</span>
                  </button>
                  <button
                    type="button"
                    className="note-callout-chip is-tip"
                    onClick={() => editor?.chain().focus().setCallout('tip').run()}
                    onMouseEnter={(e) => showRailTip('Callout: IELTS Tip', e)}
                    onMouseLeave={hideRailTip}
                    title="Callout: IELTS Tip"
                  >
                    <span className="note-callout-dot" />
                    <span className="note-ins-lbl">IELTS Tip</span>
                  </button>
                  <button
                    type="button"
                    className="note-callout-chip is-vocab"
                    onClick={() => editor?.chain().focus().setCallout('vocab').run()}
                    onMouseEnter={(e) => showRailTip('Callout: Vocab', e)}
                    onMouseLeave={hideRailTip}
                    title="Callout: Vocab"
                  >
                    <span className="note-callout-dot" />
                    <span className="note-ins-lbl">Vocab</span>
                  </button>
                  <button
                    type="button"
                    className="note-callout-chip is-warning"
                    onClick={() => editor?.chain().focus().setCallout('warning').run()}
                    onMouseEnter={(e) => showRailTip('Callout: Alert', e)}
                    onMouseLeave={hideRailTip}
                    title="Callout: Alert"
                  >
                    <span className="note-callout-dot" />
                    <span className="note-ins-lbl">Alert</span>
                  </button>
                </div>

                <div className="note-ins-label">INSERT LINE</div>
                <div className="note-line-grid">
                  <button
                    type="button"
                    className="note-line-card"
                    onClick={() => editor?.chain().focus().setStyledDivider('dotted').run()}
                    onMouseEnter={(e) => showRailTip('Dotted Line', e)}
                    onMouseLeave={hideRailTip}
                    title="Dotted Line"
                  >
                    <span className="note-line-sample is-dotted" />
                  </button>
                  <button
                    type="button"
                    className="note-line-card"
                    onClick={() => editor?.chain().focus().setStyledDivider('dashed').run()}
                    onMouseEnter={(e) => showRailTip('Dashed Line', e)}
                    onMouseLeave={hideRailTip}
                    title="Dashed Line"
                  >
                    <span className="note-line-sample is-dashed" />
                  </button>
                  <button
                    type="button"
                    className="note-line-card"
                    onClick={() => editor?.chain().focus().setStyledDivider('solid').run()}
                    onMouseEnter={(e) => showRailTip('Solid Line', e)}
                    onMouseLeave={hideRailTip}
                    title="Solid Line"
                  >
                    <span className="note-line-sample is-solid" />
                  </button>
                  <button
                    type="button"
                    className="note-line-card"
                    onClick={() => editor?.chain().focus().setStyledDivider('thick').run()}
                    onMouseEnter={(e) => showRailTip('Thick Line', e)}
                    onMouseLeave={hideRailTip}
                    title="Thick Line"
                  >
                    <span className="note-line-sample is-thick" />
                  </button>
                </div>

                <div className="note-ins-label">
                  INSERT TABLE {hoverTableCell.r > 0 ? `(${hoverTableCell.r} x ${hoverTableCell.c})` : ''}
                </div>
                <div className="note-table-grid" onMouseLeave={() => setHoverTableCell({ r: 0, c: 0 })}>
                  {Array.from({ length: 6 }, (_, rIdx) =>
                    Array.from({ length: 6 }, (__, cIdx) => {
                      const r = rIdx + 1;
                      const c = cIdx + 1;
                      const isLit = r <= hoverTableCell.r && c <= hoverTableCell.c;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          className={`note-table-cell-pick ${isLit ? 'is-lit' : ''}`}
                          onMouseEnter={() => setHoverTableCell({ r, c })}
                          onClick={() => editor?.chain().focus().insertTable({ rows: r, cols: c, withHeaderRow: true }).run()}
                          aria-label={`Insert ${r} by ${c} table`}
                        />
                      );
                    })
                  )}
                </div>

                {isInTable ? (
                  <div className="note-table-ops">
                    <button type="button" className="note-op-btn" onClick={() => editor?.chain().focus().addRowAfter().run()}>
                      + Row
                    </button>
                    <button type="button" className="note-op-btn" onClick={() => editor?.chain().focus().addColumnAfter().run()}>
                      + Col
                    </button>
                    <button type="button" className="note-op-btn is-danger" onClick={() => editor?.chain().focus().deleteTable().run()}>
                      Del Table
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="note-fmt-body">
                <div className="note-fmt-pill-row">
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive('bold') ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().toggleBold().run()}
                    onMouseEnter={(e) => showRailTip('Bold', e)}
                    onMouseLeave={hideRailTip}
                    title="Bold"
                  >
                    {NOTE_SVG.bold}
                  </button>
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive('italic') ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                    onMouseEnter={(e) => showRailTip('Italic', e)}
                    onMouseLeave={hideRailTip}
                    title="Italic"
                  >
                    {NOTE_SVG.italic}
                  </button>
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive('underline') ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().toggleUnderline().run()}
                    onMouseEnter={(e) => showRailTip('Underline', e)}
                    onMouseLeave={hideRailTip}
                    title="Underline"
                  >
                    {NOTE_SVG.underline}
                  </button>
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive('strike') ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().toggleStrike().run()}
                    onMouseEnter={(e) => showRailTip('Strikethrough', e)}
                    onMouseLeave={hideRailTip}
                    title="Strikethrough"
                  >
                    {NOTE_SVG.strike}
                  </button>
                </div>

                <div className="note-fmt-pill-row">
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive({ textAlign: 'left' }) ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().setTextAlign('left').run()}
                    onMouseEnter={(e) => showRailTip('Align Left', e)}
                    onMouseLeave={hideRailTip}
                    title="Align Left"
                  >
                    {NOTE_SVG.alignLeft}
                  </button>
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive({ textAlign: 'center' }) ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().setTextAlign('center').run()}
                    onMouseEnter={(e) => showRailTip('Align Center', e)}
                    onMouseLeave={hideRailTip}
                    title="Align Center"
                  >
                    {NOTE_SVG.alignCenter}
                  </button>
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive({ textAlign: 'right' }) ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().setTextAlign('right').run()}
                    onMouseEnter={(e) => showRailTip('Align Right', e)}
                    onMouseLeave={hideRailTip}
                    title="Align Right"
                  >
                    {NOTE_SVG.alignRight}
                  </button>
                  <button
                    type="button"
                    className={`note-fmt-pill ${editor?.isActive({ textAlign: 'justify' }) ? 'is-active' : ''}`}
                    onClick={() => editor?.chain().focus().setTextAlign('justify').run()}
                    onMouseEnter={(e) => showRailTip('Justify', e)}
                    onMouseLeave={hideRailTip}
                    title="Justify"
                  >
                    {NOTE_SVG.alignJustify}
                  </button>
                </div>

                <div className="note-color-box">
                  <div className="note-color-row">
                    {COLOR_ROW_TEXT.map((sw) => (
                      <button
                        key={`t-${sw.label}`}
                        type="button"
                        className="note-swatch-a"
                        style={{ color: sw.value || 'var(--ink-primary)' }}
                        title={`Text: ${sw.label}`}
                        onMouseEnter={(e) => showRailTip(`Text: ${sw.label}`, e)}
                        onMouseLeave={hideRailTip}
                        onClick={() =>
                          sw.value
                            ? editor?.chain().focus().setColor(sw.value).run()
                            : editor?.chain().focus().unsetColor().run()
                        }
                      >
                        A
                      </button>
                    ))}
                  </div>
                  <div className="note-color-row">
                    {COLOR_ROW_PASTEL_BG.map((sw) => (
                      <button
                        key={`p-${sw.label}`}
                        type="button"
                        className="note-swatch-a is-tint"
                        style={{ background: sw.value || 'transparent', color: '#1E293B' }}
                        title={`Highlight: ${sw.label}`}
                        onMouseEnter={(e) => showRailTip(`Highlight: ${sw.label}`, e)}
                        onMouseLeave={hideRailTip}
                        onClick={() =>
                          sw.value
                            ? editor?.chain().focus().setHighlight({ color: sw.value }).run()
                            : editor?.chain().focus().unsetHighlight().run()
                        }
                      >
                        A
                      </button>
                    ))}
                  </div>
                  <div className="note-color-row">
                    {COLOR_ROW_STRONG_BG.map((sw) => (
                      <button
                        key={`s-${sw.label}`}
                        type="button"
                        className="note-swatch-a is-solid"
                        style={{ background: sw.value, color: '#FFFFFF' }}
                        title={`Badge: ${sw.label}`}
                        onMouseEnter={(e) => showRailTip(`Badge: ${sw.label}`, e)}
                        onMouseLeave={hideRailTip}
                        onClick={() => editor?.chain().focus().setHighlight({ color: sw.value }).setColor('#FFFFFF').run()}
                      >
                        A
                      </button>
                    ))}
                  </div>
                </div>

                <div className="note-fmt-kv-row">
                  <span>Font Size</span>
                  <div className="note-stepper">
                    <button type="button" onClick={() => stepFontSize(-1)}>
                      -
                    </button>
                    <span>{currentFontSize}</span>
                    <button type="button" onClick={() => stepFontSize(1)}>
                      +
                    </button>
                  </div>
                </div>

                <div className="note-fmt-kv-row">
                  <span>Spacing</span>
                  <div className="note-seg-mini">
                    {['compact', 'normal', 'relaxed'].map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        className={lineSpacing === sp ? 'is-active' : ''}
                        onClick={() => setLineSpacing(sp)}
                      >
                        {sp === 'compact' ? '1.2' : sp === 'normal' ? '1.5' : '1.8'}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="note-clear-fmt-btn"
                  onClick={() => editor?.chain().focus().unsetAllMarks().run()}
                  onMouseEnter={(e) => showRailTip(t('noteClearFmt'), e)}
                  onMouseLeave={hideRailTip}
                  title={t('noteClearFmt')}
                >
                  {NOTE_SVG.clear}
                  <span className="note-ins-lbl">{t('noteClearFmt')}</span>
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Custom Unclipped Toolbar Dropdown Popover (Immune to browser resize select glitches) */}
      {openMenu ? (
        <div
          className="note-tb-popover"
          style={{ top: `${openMenu.top}px`, left: `${openMenu.left}px`, minWidth: `${openMenu.minWidth}px` }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {openMenu.kind === 'font'
            ? Object.values(STUDIO_FONTS).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`note-tb-pop-item ${activeFontKey === f.key ? 'is-active' : ''}`}
                  style={{ fontFamily: f.css }}
                  onClick={() => {
                    handleFontChange(f.key);
                    setOpenMenu(null);
                  }}
                >
                  <span>{f.label}</span>
                  {activeFontKey === f.key ? <span className="note-tb-pop-chk">✓</span> : null}
                </button>
              ))
            : openMenu.kind === 'style'
              ? [
                  { val: 'title', label: 'Title' },
                  { val: 'p', label: 'Body Text' },
                  { val: 'h1', label: 'Heading 1' },
                  { val: 'h2', label: 'Heading 2' },
                  { val: 'h3', label: 'Heading 3' }
                ].map((st) => (
                  <button
                    key={st.val}
                    type="button"
                    className={`note-tb-pop-item is-${st.val} ${currentHeadingVal === st.val ? 'is-active' : ''}`}
                    onClick={() => {
                      applyHeadingChange(st.val);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{st.label}</span>
                    {currentHeadingVal === st.val ? <span className="note-tb-pop-chk">✓</span> : null}
                  </button>
                ))
              : FONT_SIZE_OPTIONS.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`note-tb-pop-item is-mono ${currentFontSize === sz ? 'is-active' : ''}`}
                    onClick={() => {
                      editor?.chain().focus().setFontSize(sz).run();
                      setOpenMenu(null);
                    }}
                  >
                    <span>{sz.replace('px', ' px')}</span>
                    {currentFontSize === sz ? <span className="note-tb-pop-chk">✓</span> : null}
                  </button>
                ))}
        </div>
      ) : null}

      {/* Unclipped Floating Hover Label when Vertical Toolbar is in Icon Rail Mode (<=920px or resized narrow) */}
      {railTip ? (
        <div
          className="note-rail-tooltip"
          style={{ top: `${railTip.top}px`, right: `${railTip.right}px` }}
          role="tooltip"
        >
          {railTip.text}
        </div>
      ) : null}

      {pasteMenu && mode === 'edit' ? (
        <div
          className="note-paste-pill"
          role="toolbar"
          aria-label="Paste Options"
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            type="button"
            className={`note-paste-btn ${pasteMenu.mode === 'merge' ? 'is-active' : ''}`}
            onClick={() => handlePasteModeSwitch('merge')}
          >
            {getLang() === 'vi' ? 'Gộp định dạng' : 'Merge'}
          </button>
          <button
            type="button"
            className={`note-paste-btn ${pasteMenu.mode === 'source' ? 'is-active' : ''}`}
            onClick={() => handlePasteModeSwitch('source')}
          >
            {getLang() === 'vi' ? 'Giữ gốc' : 'Keep Source'}
          </button>
          <button
            type="button"
            className={`note-paste-btn ${pasteMenu.mode === 'text' ? 'is-active' : ''}`}
            onClick={() => handlePasteModeSwitch('text')}
          >
            {getLang() === 'vi' ? 'Chỉ chữ' : 'Text Only'}
          </button>
          <button
            type="button"
            className="note-paste-close"
            onClick={() => setPasteMenu(null)}
            aria-label="Dismiss Paste Options"
          >
            &times;
          </button>
        </div>
      ) : null}

      {/* PRESENT MODE STAGE */}
      <div className="note-present-stage" id="note-present-stage" ref={presentStageRef}>
        <div className="note-present-scroll" id="note-present-scroll" ref={presentScrollRef}>
          <div
            className="note-present-pages-wrap"
            id="note-present-pages-wrap"
            ref={presentPagesWrapRef}
            style={{ width: `${presentWrapW}px`, height: `${presentWrapH}px` }}
          >
            <div
              className="note-present-a4-frame"
              ref={presentSheetRef}
              style={{
                width: `${A4_BASE_W}px`,
                minHeight: `${A4_BASE_H}px`,
                transform: `scale(${presentScale})`
              }}
            >
              <div
                className="dk-note-prosemirror is-present-render"
                dangerouslySetInnerHTML={{ __html: pageHtmlList[activePageIdx] || '<p></p>' }}
              />
            </div>
          </div>
        </div>

        <div className={`pdf-grid-overlay ${gridViewOpen ? 'is-open' : ''}`} id="note-grid-overlay">
          <div className="pdf-grid-6" id="note-grid-6">
            {pageSummaries.map((pg, idx) => (
              <button
                key={`g-${pg.id}`}
                type="button"
                className={`pdf-thumb-card ${idx === activePageIdx ? 'is-current' : ''}`}
                onClick={() => {
                  setGridViewOpen(false);
                  switchToPage(idx);
                }}
              >
                <div className="pdf-thumb-slot note-grid-thumb-slot">
                  <div className="note-grid-thumb-mini">{pg.preview}</div>
                </div>
                <div className="pdf-thumb-num">
                  {t('notePageLabel')} {String(idx + 1).padStart(2, '0')}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PRESENT MODE FOOTER SLOT */}
      <div className="note-present-footer-slot" ref={presentFooterSlotRef} />
    </div>
  );
}
