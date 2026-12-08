import { toBlob } from 'html-to-image';
import { getLang, t } from '../lib/i18n.js';
import {
  VISUAL_ACCENTS,
  VISUAL_TEXT_COLORS,
  VISUAL_BG_OVERLAY_COLORS,
  VISUAL_BG_IMAGES,
  VISUAL_BG_IMAGE_BY_ID,
  resolveVisualBgImageUrl,
  VISUAL_CANVAS_COLORS,
  VISUAL_FONT_PAIRS,
  VISUAL_FONT_PAIR_BY_ID,
  VISUAL_RATIOS,
  VISUAL_RATIO_BY_ID,
  VISUAL_SURFACES,
  VISUAL_TEMPLATES,
  VISUAL_TEMPLATE_BY_ID,
  VISUAL_TEMPLATE_GROUPS,
  createDefaultCanvasData,
  createEmptyCanvas,
  isCanvasDataModified,
  loadVisualSet,
  saveVisualSet
} from '../lib/visuals.js';
import { renderVisualArtboardHtml, renderVisualTemplateThumb } from './visualTemplates.js';

const TONE_COLOR_MAP = {
  red: '#DC2626',
  amber: '#D97706',
  purple: '#7C3AED',
  blue: '#2563EB',
  green: '#059669',
  peach: '#EA580C',
  pink: '#DB2777'
};

const VS_SVG = {
  back: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>`,
  chevronDown: `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 4.5 3 3 3-3"/></svg>`,
  fontPair: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 13 8 3l4.8 10"/><path d="M4.8 9.8h6.4"/></svg>`,
  tabEdit: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 2.5a1.4 1.4 0 0 1 2 2L5.8 12.2l-3 .7.7-3 8-7.4Z"/></svg>`,
  tabTemplates: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="9" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="2.2" y="9" width="4.8" height="4.8" rx="1"/><rect x="9" y="9" width="4.8" height="4.8" rx="1"/></svg>`,
  moveLeft: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 8H3.5m0 0 3.5-3.5M3.5 8 7 11.5"/></svg>`,
  moveRight: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"/></svg>`,
  duplicate: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>`,
  trash: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6 4.5V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M11.8 4.5l-.6 8.1a1.2 1.2 0 0 1-1.2 1.1H6a1.2 1.2 0 0 1-1.2-1.1l-.6-8.1"/></svg>`,
  plus: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>`,
  sidebar: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M10 2.5v11"/></svg>`,
  save: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 13.5h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1H10l3.5 3.5v6.5a1 1 0 0 1-1 1Z"/><path d="M5.2 2.5v3.2h4.6V2.5M5.2 13.5V9.2h5.6v4.3"/></svg>`,
  download: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.8m0 0-2.8-2.8M8 10.3l2.8-2.8M2.8 12.8h10.4"/></svg>`,
  exportAll: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="4.2" width="8.6" height="8.6" rx="1.6"/><path d="M5.2 2.2h7a1.6 1.6 0 0 1 1.6 1.6v7"/></svg>`,
  overlay: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.2 5.6 3.1L8 8.4 2.4 5.3 8 2.2Z"/><path d="m2.4 8.3 5.6 3.1 5.6-3.1"/><path d="m2.4 11.1 5.6 3.1 5.6-3.1"/></svg>`
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function htmlClipboardToVisualMarkup(html, isSingleLine = false) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(html || ''), 'text/html');

  const leadingStars = (s) => (s.match(/^\*+/) || [''])[0].length;
  const trailingStars = (s) => (s.match(/\*+$/) || [''])[0].length;

  function walk(node, inPre = false) {
    if (!node) return '';
    if (node.nodeType === 3) {
      const txt = node.nodeValue || '';
      return inPre ? txt : txt.replace(/[\t\r\n ]+/g, ' ');
    }
    if (node.nodeType !== 1) return '';

    const tag = node.tagName.toLowerCase();
    if (tag === 'style' || tag === 'script' || tag === 'meta' || tag === 'link' || tag === 'title') {
      return '';
    }
    if (tag === 'br') {
      return isSingleLine ? ' ' : '\n';
    }

    const nextPre = inPre || tag === 'pre';
    let inner = '';
    for (const child of node.childNodes) {
      inner += walk(child, nextPre);
    }

    if (tag === 'li') {
      const cleaned = inner.replace(/[ \t]*\n[ \t]*/g, ' ').trim();
      if (!cleaned) return '';
      return isSingleLine ? `${cleaned}; ` : `* ${cleaned}\n`;
    }

    if (tag === 'ul' || tag === 'ol') {
      const trimmed = inner.trim();
      if (!trimmed) return '';
      return isSingleLine ? trimmed.replace(/;\s*$/, '') + ' ' : `${trimmed}\n\n`;
    }

    if (tag === 'pre') {
      const cleaned = inner.trim();
      if (!cleaned) return '';
      return isSingleLine ? `\`${cleaned.replace(/\s+/g, ' ')}\`` : `${cleaned}\n\n`;
    }

    const isBlock =
      tag === 'p' ||
      tag === 'div' ||
      tag === 'blockquote' ||
      tag === 'section' ||
      tag === 'article' ||
      tag === 'tr' ||
      /^h[1-6]$/.test(tag);

    const st = node.style;
    const fw = String(st?.fontWeight || '').toLowerCase().trim();
    const fs = String(st?.fontStyle || '').toLowerCase().trim();
    const td = String(st?.textDecorationLine || st?.textDecoration || '').toLowerCase();

    const isExplicitNormalWeight =
      fw === 'normal' || (fw !== '' && !Number.isNaN(Number(fw)) && Number(fw) < 600);
    const isBold =
      ((tag === 'b' || tag === 'strong') && !isExplicitNormalWeight) ||
      fw === 'bold' ||
      fw === 'bolder' ||
      (fw !== '' && Number(fw) >= 600);
    const isItalic =
      ((tag === 'i' || tag === 'em') && fs !== 'normal') || fs === 'italic' || fs === 'oblique';
    const isUnderline = (tag === 'u' && !td.includes('none')) || td.includes('underline');
    const isCode = tag === 'code' || tag === 'kbd';

    if (isCode || isUnderline || isItalic || isBold) {
      const lead = (inner.match(/^\s*/) || [''])[0];
      const trail = (inner.match(/\s*$/) || [''])[0];
      let core = inner.slice(lead.length, inner.length - trail.length);
      if (core) {
        if (isCode && !core.startsWith('`')) core = `\`${core.replace(/`/g, '')}\``;
        if (isUnderline && !(core.startsWith('<u>') && core.endsWith('</u>'))) core = `<u>${core}</u>`;
        if (isItalic && !(leadingStars(core) % 2 === 1 && trailingStars(core) % 2 === 1)) {
          core = `*${core}*`;
        }
        if (isBold && !(leadingStars(core) >= 2 && trailingStars(core) >= 2)) {
          core = `**${core}**`;
        }
        inner = `${lead}${core}${trail}`;
      }
    }

    if (isBlock) {
      const trimmed = inner.trim();
      if (!trimmed) return '';
      return isSingleLine ? `${trimmed} ` : `${trimmed}\n\n`;
    }

    return inner;
  }

  let out = walk(doc.body, false).replace(/[\u2013\u2014]/g, '-');
  if (isSingleLine) {
    out = out.replace(/[\r\n\t ]+/g, ' ').replace(/;\s*$/, '').trim();
  } else {
    out = out
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n[ \t]+/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  return out;
}

function hasSemanticHtmlFormatting(html) {
  const raw = String(html || '');
  if (!raw) return false;
  if (/<(strong|i|em|u|code|kbd|li)\b/i.test(raw)) return true;
  if (/<b\b(?![^>]*font-weight\s*:\s*normal)/i.test(raw)) return true;
  if (/font-weight\s*:\s*(bold|bolder|[6-9]\d\d)|font-style\s*:\s*(italic|oblique)|text-decoration[^;"]*underline/i.test(raw)) {
    return true;
  }
  return false;
}

function detectActiveFormats(el) {
  const empty = { bold: false, italic: false, underline: false };
  if (!el || typeof el.selectionStart !== 'number') return empty;
  const val = String(el.value || '');
  const start = el.selectionStart;
  const end = el.selectionEnd;
  const before = val.slice(0, start);
  const selected = val.slice(start, end);
  const after = val.slice(end);

  const countTrailStars = (s) => (s.match(/\*+$/) || [''])[0].length;
  const countLeadStars = (s) => (s.match(/^\*+/) || [''])[0].length;

  const bStars = countTrailStars(before);
  const aStars = countLeadStars(after);
  const sLeadStars = countLeadStars(selected);
  const sTrailStars = countTrailStars(selected);

  const outerBold = bStars >= 2 && aStars >= 2;
  const innerBold =
    selected.length >= 4 && sLeadStars >= 2 && sTrailStars >= 2 && !selected.slice(2, -2).includes('**');
  const outerItalic = bStars % 2 === 1 && aStars % 2 === 1;
  const innerItalic =
    selected.length >= 2 &&
    sLeadStars % 2 === 1 &&
    sTrailStars % 2 === 1 &&
    !selected.slice(1, -1).includes('\n');
  const outerUnderline = before.endsWith('<u>') && after.startsWith('</u>');
  const innerUnderline =
    selected.startsWith('<u>') &&
    selected.endsWith('</u>') &&
    selected.length >= 7 &&
    !selected.slice(3, -4).includes('</u>');

  return {
    bold: outerBold || innerBold,
    italic: outerItalic || innerItalic,
    underline: outerUnderline || innerUnderline
  };
}

function applyInlineFormat(el, kind) {
  if (!el || typeof el.selectionStart !== 'number') return;
  const val = String(el.value || '');
  const scrollTop = el.scrollTop;
  const start = el.selectionStart;
  const end = el.selectionEnd;
  const before = val.slice(0, start);
  const selected = val.slice(start, end);
  const after = val.slice(end);

  const countTrailStars = (s) => (s.match(/\*+$/) || [''])[0].length;
  const countLeadStars = (s) => (s.match(/^\*+/) || [''])[0].length;

  let nextVal = val;
  let nextStart = start;
  let nextEnd = end;

  if (kind === 'underline') {
    if (before.endsWith('<u>') && after.startsWith('</u>')) {
      nextVal = before.slice(0, -3) + selected + after.slice(4);
      nextStart = start - 3;
      nextEnd = end - 3;
    } else if (
      selected.startsWith('<u>') &&
      selected.endsWith('</u>') &&
      selected.length >= 7 &&
      !selected.slice(3, -4).includes('</u>')
    ) {
      const inner = selected.slice(3, -4);
      nextVal = before + inner + after;
      nextStart = start;
      nextEnd = start + inner.length;
    } else {
      nextVal = `${before}<u>${selected}</u>${after}`;
      nextStart = start === end ? start + 3 : start;
      nextEnd = start === end ? start + 3 : end + 7;
    }
  } else if (kind === 'bold') {
    const bStars = countTrailStars(before);
    const aStars = countLeadStars(after);
    const sLead = countLeadStars(selected);
    const sTrail = countTrailStars(selected);

    if (bStars >= 2 && aStars >= 2) {
      nextVal = before.slice(0, -2) + selected + after.slice(2);
      nextStart = start - 2;
      nextEnd = end - 2;
    } else if (selected.length >= 4 && sLead >= 2 && sTrail >= 2 && !selected.slice(2, -2).includes('**')) {
      const inner = selected.slice(2, -2);
      nextVal = before + inner + after;
      nextStart = start;
      nextEnd = start + inner.length;
    } else {
      nextVal = `${before}**${selected}**${after}`;
      nextStart = start === end ? start + 2 : start;
      nextEnd = start === end ? start + 2 : end + 4;
    }
  } else if (kind === 'italic') {
    const bStars = countTrailStars(before);
    const aStars = countLeadStars(after);
    const sLead = countLeadStars(selected);
    const sTrail = countTrailStars(selected);

    if (bStars % 2 === 1 && aStars % 2 === 1) {
      nextVal = before.slice(0, -1) + selected + after.slice(1);
      nextStart = start - 1;
      nextEnd = end - 1;
    } else if (selected.length >= 2 && sLead % 2 === 1 && sTrail % 2 === 1 && !selected.slice(1, -1).includes('\n')) {
      const inner = selected.slice(1, -1);
      nextVal = before + inner + after;
      nextStart = start;
      nextEnd = start + inner.length;
    } else {
      nextVal = `${before}*${selected}*${after}`;
      nextStart = start === end ? start + 1 : start;
      nextEnd = start === end ? start + 1 : end + 2;
    }
  }

  el.value = nextVal;
  el.scrollTop = scrollTop;
  el.focus();
  el.setSelectionRange(nextStart, nextEnd);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function hexToHsv(hex) {
  const clean = String(hex || '#2563EB').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 220, s: 80, v: 90 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

function hsvToHex(h, s, v) {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const vv = Math.max(0, Math.min(100, v)) / 100;
  const c = vv * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vv - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function getCanvasSnippet(canvas) {
  const d = canvas?.data || {};
  switch (canvas?.template) {
    case 'editorial-cover':
      return String(d.headline || 'Editorial Cover').replace(/\[\/?box\]|\*/g, '');
    case 'note-cover':
      return String(d.headline || 'Notes Cover').replace(/\[\/?pill\]/g, '');
    case 'notif-cover':
      return d.headline || d.notifTitle || 'Notification Cover';
    case 'ui-digest':
      return d.headerTitle || d.greeting || 'UI Digest';
    case 'ticket-stack':
      return d.items?.[0]?.title || 'Ticket Stack';
    case 'qa-sticky':
      return d.questionTitle || d.answerTitle || 'Q&A Sticky Card';
    case 'pinned-roadmap':
      return d.steps?.[0]?.title || 'Pinned Roadmap';
    case 'note-body':
      return String(d.body || 'Notes Story').split('\n')[0].replace(/\*\*/g, '');
    case 'compare-dodont':
      return String(d.title || "Do's & Don'ts").split('\n')[0];
    case 'compare-split':
      return String(d.topBoxTitle || 'Split Contrast').replace(/\n/g, ' ');
    case 'compare-myth':
      return String(d.title || 'Myth or Truth?').split('\n')[0];
    case 'chat-bubbles':
      return d.messages?.[0]?.text || d.title || 'Chat Dialogue';
    case 'fanned-bookmark':
      return String(d.title || 'Bookmark Card').replace(/\n/g, ' ');
    case 'social-bento':
      return d.paragraphs?.[0] || d.authorName || 'Social Bento';
    case 'testimonial-stack':
      return d.authorName || d.headingTop || 'Client Testimonial';
    case 'testimonial-card':
      return d.authorName || d.heading || 'Guest Testimonial';
    case 'testimonial-echo':
      return d.cardTitle || d.echoText || 'Echo Quote';
    case 'activity-feed':
      return d.title || 'Activity Feed';
    case 'calendar-pins':
      return `${d.hookLine1 || ''} ${d.hookLine2 || ''}`.trim() || 'Calendar Pins';
    case 'event-list':
      return d.headerTitle || 'Event List';
    case 'closing-outro':
      return String(d.headline || 'Sky Outro CTA').replace(/\n/g, ' ');
    default:
      return 'Canvas';
  }
}

export function mountVisualPresenter(rootEl, slug, { onBackToLauncher } = {}) {
  const lang = getLang();
  let destroyed = false;
  let visual = null;
  let activeIndex = 0;
  let editorOpen = true;
  let rightTab = 'edit'; // 'edit' | 'templates'
  let pickerOpen = false;
  let pendingTemplateSwitch = null; // { fromId, toId }
  let openDropdown = null; // { kind, path, dtype, triggerEl, minWidth }
  let openColorPicker = null; // { kind: 'bg' | 'accent' | 'text', triggerEl, h, s, v }
  let openBgPathPopover = false;
  let openBgOverlayPopover = false;
  let dirty = false;
  let saving = false;
  let exporting = false;
  let exportProgress = '';
  let autosaveTimer = null;
  let toastTimer = null;
  let resizeObserver = null;
  let fmtBarEl = null;
  let fmtActiveEl = null;

  function ensureFmtBar() {
    if (fmtBarEl && document.body.contains(fmtBarEl)) return fmtBarEl;
    const bar = document.createElement('div');
    bar.className = 'vs-fmt-bar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', lang === 'vi' ? 'Định dạng văn bản' : 'Text formatting');
    bar.innerHTML = `
      <button type="button" class="vs-fmt-btn" data-fmt="bold" title="${lang === 'vi' ? 'In đậm (Ctrl+B)' : 'Bold (Ctrl+B)'}" aria-label="Bold"><strong>B</strong></button>
      <button type="button" class="vs-fmt-btn" data-fmt="italic" title="${lang === 'vi' ? 'In nghiêng (Ctrl+I)' : 'Italic (Ctrl+I)'}" aria-label="Italic"><em>I</em></button>
      <button type="button" class="vs-fmt-btn" data-fmt="underline" title="${lang === 'vi' ? 'Gạch chân (Ctrl+U)' : 'Underline (Ctrl+U)'}" aria-label="Underline"><u>U</u></button>
    `;
    bar.addEventListener('mousedown', (e) => {
      e.preventDefault();
    });
    bar.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('[data-fmt]');
      if (!btn || !fmtActiveEl) return;
      applyInlineFormat(fmtActiveEl, btn.dataset.fmt);
      syncFmtBar(fmtActiveEl);
    });
    document.body.appendChild(bar);
    fmtBarEl = bar;
    return bar;
  }

  function hideFmtBar() {
    fmtActiveEl = null;
    if (fmtBarEl) fmtBarEl.classList.remove('is-visible');
  }

  function syncFmtBar(el) {
    if (!el || destroyed || !document.body.contains(el)) {
      hideFmtBar();
      return;
    }
    const selLen = Math.abs((el.selectionEnd ?? 0) - (el.selectionStart ?? 0));
    if (selLen === 0) {
      hideFmtBar();
      return;
    }
    const bar = ensureFmtBar();
    fmtActiveEl = el;
    const active = detectActiveFormats(el);
    bar.querySelector('[data-fmt="bold"]')?.classList.toggle('is-active', active.bold);
    bar.querySelector('[data-fmt="italic"]')?.classList.toggle('is-active', active.italic);
    bar.querySelector('[data-fmt="underline"]')?.classList.toggle('is-active', active.underline);

    bar.classList.add('is-visible');
    const rect = el.getBoundingClientRect();
    const barW = bar.offsetWidth || 104;
    const barH = bar.offsetHeight || 34;
    let top = rect.top - barH - 8;
    if (top < 10) top = rect.bottom + 8;
    const left = Math.max(8, Math.min(window.innerWidth - barW - 8, rect.left + Math.max(0, (rect.width - barW) / 2)));
    bar.style.top = `${Math.round(top)}px`;
    bar.style.left = `${Math.round(left)}px`;
  }

  function isRichEditableField(el) {
    if (!el || el.dataset?.path === 'authorAvatar') return false;
    const tag = (el.tagName || '').toLowerCase();
    if (tag === 'textarea') return true;
    if (tag === 'input') {
      const t = (el.type || 'text').toLowerCase();
      return t === 'text' || t === 'search';
    }
    return false;
  }

  const CUSTOM_BG_PATHS_KEY = 'dk_visual_custom_bgs_v1';
  const inFlightBgProbes = new Set();
  const verifiedBgProbeCache = new Map();

  function stripSurroundingQuotes(raw) {
    let s = String(raw || '').trim();
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
      s = s.slice(1, -1).trim();
    }
    return s;
  }

  function getBgBaseName(raw) {
    const cleaned = String(raw || '').trim().split('?')[0].split('#')[0];
    const parts = cleaned.split(/[\\/]/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : cleaned;
  }

  function loadCustomBgPaths() {
    try {
      const raw = localStorage.getItem(CUSTOM_BG_PATHS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr
        .map((item) => {
          if (typeof item === 'string') {
            const val = stripSurroundingQuotes(item);
            return val ? { value: val, label: getBgBaseName(val) } : null;
          }
          if (item && typeof item.value === 'string') {
            const val = stripSurroundingQuotes(item.value);
            return val ? { value: val, label: String(item.label || '').trim() || getBgBaseName(val) } : null;
          }
          return null;
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveCustomBgPaths(list) {
    try {
      localStorage.setItem(CUSTOM_BG_PATHS_KEY, JSON.stringify((list || []).slice(0, 24)));
    } catch {
      // ignore storage quota errors
    }
  }

  function getBgLabelFromRaw(rawVal) {
    const val = String(rawVal || '').trim();
    if (!val) return lang === 'vi' ? 'Không' : 'None';
    const preset = VISUAL_BG_IMAGE_BY_ID[val];
    if (preset) return lang === 'vi' ? preset.labelVi : preset.labelEn;
    const saved = loadCustomBgPaths().find((item) => item.value === val);
    if (saved?.label) return saved.label;
    return getBgBaseName(val) || (lang === 'vi' ? 'Ảnh tùy chỉnh' : 'Custom background');
  }

  function verifyActiveBgImage(canvas, { force = false } = {}) {
    if (!canvas || destroyed) return;
    const raw = String(canvas.bgImage || '').trim();
    if (!raw || VISUAL_BG_IMAGE_BY_ID[raw]) return;

    const resolved = resolveVisualBgImageUrl(raw);
    if (!resolved) {
      canvas.bgImage = '';
      markDirty();
      render();
      showToast(lang === 'vi' ? 'Đường dẫn ảnh không hợp lệ, đã chuyển Background về Không.' : 'Invalid background path; reset to None.');
      return;
    }

    const cachedTs = verifiedBgProbeCache.get(raw);
    if (!force && cachedTs && Date.now() - cachedTs < 2500) return;
    if (inFlightBgProbes.has(raw) && !force) return;

    inFlightBgProbes.add(raw);
    const targetCanvasId = canvas.id;
    const img = new Image();
    img.onload = () => {
      inFlightBgProbes.delete(raw);
      verifiedBgProbeCache.set(raw, Date.now());
    };
    img.onerror = () => {
      inFlightBgProbes.delete(raw);
      verifiedBgProbeCache.delete(raw);
      if (destroyed) return;
      if (String(canvas.bgImage || '').trim() === raw) {
        canvas.bgImage = '';
        markDirty();
        if (getActiveCanvas()?.id === targetCanvasId) {
          render();
        }
        showToast(lang === 'vi' ? 'Không tìm thấy ảnh theo đường dẫn, Background tự động về Không.' : 'Background image missing at path; auto-reset to None.');
      }
    };
    img.src = resolved;
  }

  document.body.className = 'paper-grid mode-presenter mode-visual';
  rootEl.innerHTML = `<div class="vs-shell paper-grid"><div style="margin:auto;font-size:15px;color:var(--ink-secondary);">${esc(t('visualLoading'))}</div></div>`;

  function showToast(msg) {
    let el = rootEl.querySelector('#vs-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vs-toast';
      el.className = 'vs-toast';
      rootEl.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el) el.style.display = 'none';
    }, 3200);
  }

  function updateSaveIndicator() {
    const pill = rootEl.querySelector('#vs-save-pill');
    if (!pill) return;
    if (saving) {
      pill.textContent = lang === 'vi' ? 'Đang lưu...' : 'Saving...';
      pill.className = 'vs-save-pill is-saving';
    } else if (dirty) {
      pill.textContent = lang === 'vi' ? 'Chưa lưu' : 'Unsaved';
      pill.className = 'vs-save-pill is-dirty';
    } else {
      pill.textContent = lang === 'vi' ? 'Đã lưu' : 'Saved';
      pill.className = 'vs-save-pill';
    }
  }

  async function persistNow({ silent = false } = {}) {
    if (!visual || saving) return;
    clearTimeout(autosaveTimer);
    saving = true;
    updateSaveIndicator();
    try {
      const res = await saveVisualSet(slug, visual);
      if (destroyed) return;
      if (res?.visual) {
        visual = res.visual;
      }
      dirty = false;
      if (!silent) showToast(lang === 'vi' ? 'Đã lưu bộ Visual Studio.' : 'Visual set saved.');
    } catch (err) {
      if (!silent) showToast(err?.message || 'Save failed.');
    } finally {
      saving = false;
      if (!destroyed) updateSaveIndicator();
    }
  }

  function markDirty() {
    dirty = true;
    updateSaveIndicator();
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      persistNow({ silent: true });
    }, 1200);
  }

  function getActiveCanvas() {
    if (!visual || !Array.isArray(visual.canvases) || visual.canvases.length === 0) return null;
    if (activeIndex < 0) activeIndex = 0;
    if (activeIndex >= visual.canvases.length) activeIndex = visual.canvases.length - 1;
    return visual.canvases[activeIndex];
  }

  function updateStageScale() {
    const stage = rootEl.querySelector('#vs-stage');
    const viewport = rootEl.querySelector('#vs-stage-viewport');
    const scaler = rootEl.querySelector('#vs-stage-scaler');
    if (!stage || !viewport || !scaler || !visual) return;
    const ratio = VISUAL_RATIO_BY_ID[visual.ratio] || VISUAL_RATIO_BY_ID['3:4'];
    const availW = Math.max(220, stage.clientWidth - 136);
    const availH = Math.max(220, stage.clientHeight - 104);
    const scale = Math.min(availW / ratio.width, availH / ratio.height, 1);
    viewport.style.width = `${Math.round(ratio.width * scale)}px`;
    viewport.style.height = `${Math.round(ratio.height * scale)}px`;
    scaler.style.width = `${ratio.width}px`;
    scaler.style.height = `${ratio.height}px`;
    scaler.style.transform = `scale(${scale})`;
  }

  function renderArtboardOnly() {
    const scaler = rootEl.querySelector('#vs-stage-scaler');
    const canvas = getActiveCanvas();
    if (!scaler || !canvas || !visual) return;
    scaler.innerHTML = renderVisualArtboardHtml(canvas, visual);
    updateStageScale();
    const activeProgStep = rootEl.querySelector(`.vs-prog-step[data-idx="${activeIndex}"]`);
    if (activeProgStep) {
      const num = String(activeIndex + 1).padStart(2, '0');
      activeProgStep.setAttribute('data-tooltip', `${num} · ${getCanvasSnippet(canvas)}`);
    }
  }

  function renderDropdownTrigger({ id = '', kind, path = '', dtype = '', label, dotColor = '', iconHtml = '', block = false, title = '', disabled = false }) {
    const isOpen = !disabled && Boolean(openDropdown && openDropdown.kind === kind && openDropdown.path === path);
    return `
      <button
        type="button"
        ${id ? `id="${esc(id)}"` : ''}
        class="vs-dd-btn ${block ? 'is-block' : ''} ${isOpen ? 'is-open' : ''} ${disabled ? 'is-locked' : ''}"
        data-dd-kind="${esc(kind)}"
        ${path ? `data-dd-path="${esc(path)}"` : ''}
        ${dtype ? `data-dd-type="${esc(dtype)}"` : ''}
        ${title ? `title="${esc(title)}"` : ''}
        ${disabled ? 'disabled aria-disabled="true"' : ''}
        aria-haspopup="listbox"
        aria-expanded="${isOpen ? 'true' : 'false'}"
      >
        <span class="vs-dd-val">
          ${iconHtml ? `<span class="vs-dd-ico">${iconHtml}</span>` : ''}
          ${dotColor ? `<span class="vs-dd-dot" style="background:${esc(dotColor)};"></span>` : ''}
          <span class="vs-dd-lbl">${esc(label)}</span>
        </span>
        <span class="vs-dd-chev">${VS_SVG.chevronDown}</span>
      </button>
    `;
  }

  function getByPath(obj, pathStr) {
    if (!pathStr) return undefined;
    const parts = pathStr.split('.');
    let cur = obj;
    for (const k of parts) {
      if (cur == null) return undefined;
      cur = cur[k];
    }
    return cur;
  }

  function setByPath(obj, pathStr, val) {
    const parts = pathStr.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] == null) return;
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = val;
  }

  function buildDropdownConfig(triggerEl) {
    const kind = triggerEl.dataset.ddKind;
    const path = triggerEl.dataset.ddPath || '';
    const dtype = triggerEl.dataset.ddType || '';
    const canvas = getActiveCanvas();

    if (kind === 'set-ratio') {
      return {
        kind,
        path,
        dtype,
        minWidth: 230,
        currentValue: visual?.ratio || '3:4',
        options: VISUAL_RATIOS.map((r) => ({
          value: r.id,
          label: r.label,
          sub: `${r.width}x${r.height}`
        }))
      };
    }

    if (kind === 'set-font-pair') {
      return {
        kind,
        path,
        dtype,
        minWidth: 276,
        currentValue: visual?.fontPair || 'editorial-classic',
        options: VISUAL_FONT_PAIRS.map((fp) => ({
          value: fp.id,
          label: fp.label,
          displayLabel: fp.displayLabel,
          bodyLabel: fp.bodyLabel,
          displayCss: fp.displayCss,
          bodyCss: fp.bodyCss,
          vnSupported: fp.vnSupported,
          isFontPair: true
        }))
      };
    }

    if (kind === 'canvas-template') {
      return {
        kind,
        path,
        dtype,
        minWidth: 274,
        currentValue: canvas?.template || 'editorial-cover',
        groups: VISUAL_TEMPLATE_GROUPS.map((grp) => ({
          id: grp.id,
          label: lang === 'vi' ? grp.labelVi : grp.labelEn,
          options: VISUAL_TEMPLATES.filter((tm) => tm.group === grp.id).map((tm) => ({
            value: tm.id,
            label: lang === 'vi' ? tm.nameVi : tm.nameEn,
            badge: tm.badge
          }))
        }))
      };
    }

    if (kind === 'canvas-surface') {
      const rawPattern = canvas?.surfaceOverride || visual?.surface || 'ivory';
      const activePattern = rawPattern === 'soft-bento' || rawPattern === 'pastel-tint' ? 'ivory' : rawPattern;
      return {
        kind,
        path,
        dtype,
        minWidth: 210,
        currentValue: activePattern,
        options: VISUAL_SURFACES.map((s) => ({
          value: s.id,
          label: lang === 'vi' ? s.labelVi : s.labelEn,
          dot: s.previewBg
        }))
      };
    }

    if (kind === 'chat-side') {
      const curVal = getByPath(canvas?.data, path) === 'right' ? 'right' : 'left';
      return {
        kind,
        path,
        dtype: '',
        minWidth: 164,
        currentValue: curVal,
        options: [
          { value: 'left', label: 'Left (Incoming)' },
          { value: 'right', label: 'Right (Outgoing)' }
        ]
      };
    }

    if (kind === 'featured-index') {
      const items = Array.isArray(canvas?.data?.items) ? canvas.data.items : [];
      return {
        kind,
        path,
        dtype: 'number',
        minWidth: 156,
        currentValue: String(Number(canvas?.data?.featuredIndex ?? -1)),
        options: [
          { value: '-1', label: 'None' },
          ...items.map((_, i) => ({ value: String(i), label: `Card ${i + 1}` }))
        ]
      };
    }

    if (kind === 'view-mode') {
      return {
        kind,
        path,
        dtype,
        minWidth: 132,
        currentValue: canvas?.data?.viewMode === 'Day' ? 'Day' : 'Week',
        options: [
          { value: 'Week', label: 'Week' },
          { value: 'Day', label: 'Day' }
        ]
      };
    }

    if (kind === 'rating-select') {
      const curVal = String(Math.max(1, Math.min(5, Math.round(Number(getByPath(canvas?.data, path) ?? 5)))));
      return {
        kind,
        path,
        dtype: 'number',
        minWidth: 140,
        currentValue: curVal,
        options: [5, 4, 3, 2, 1].map((n) => ({
          value: String(n),
          label: `${n} ${n === 1 ? 'Star' : 'Stars'}`
        }))
      };
    }

    if (kind === 'tone-select') {
      const tones = String(triggerEl.dataset.ddTones || 'blue,red,amber,green,purple')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const curVal = String(getByPath(canvas?.data, path) || tones[0] || 'blue');
      return {
        kind,
        path,
        dtype,
        minWidth: 146,
        currentValue: curVal,
        options: tones.map((tone) => ({
          value: tone,
          label: tone,
          dot: TONE_COLOR_MAP[tone] || '#64748B'
        }))
      };
    }

    return null;
  }

  function closeDropdown() {
    if (!openDropdown) return;
    openDropdown = null;
    rootEl.querySelectorAll('.vs-dd-btn.is-open').forEach((el) => {
      el.classList.remove('is-open');
      el.setAttribute('aria-expanded', 'false');
    });
    const host = rootEl.querySelector('#vs-dd-popover-host');
    if (host) host.innerHTML = '';
  }

  function closeColorPicker() {
    if (!openColorPicker) return;
    openColorPicker = null;
    rootEl.querySelectorAll('.vs-color-add-btn.is-open').forEach((el) => el.classList.remove('is-open'));
    const host = rootEl.querySelector('#vs-dd-popover-host');
    if (host) host.innerHTML = '';
  }

  function closeBgPathPopover() {
    if (!openBgPathPopover) return;
    openBgPathPopover = false;
    rootEl.querySelectorAll('.vs-bg-add-btn.is-open').forEach((el) => el.classList.remove('is-open'));
    const host = rootEl.querySelector('#vs-dd-popover-host');
    if (host) host.innerHTML = '';
  }

  function closeBgOverlayPopover() {
    if (!openBgOverlayPopover) return;
    openBgOverlayPopover = false;
    rootEl.querySelectorAll('.vs-bg-overlay-btn.is-open').forEach((el) => el.classList.remove('is-open'));
    const host = rootEl.querySelector('#vs-dd-popover-host');
    if (host) host.innerHTML = '';
  }

  function openCustomBgPathPopover(triggerEl) {
    if (openBgPathPopover) {
      closeBgPathPopover();
      return;
    }
    closeDropdown();
    closeColorPicker();
    closeBgOverlayPopover();
    closeBgPathPopover();

    const host = rootEl.querySelector('#vs-dd-popover-host');
    if (!host || !triggerEl) return;
    openBgPathPopover = true;
    triggerEl.classList.add('is-open');

    const renderPopoverBody = () => {
      const savedList = loadCustomBgPaths();
      const canvas = getActiveCanvas();
      const activeRaw = String(canvas?.bgImage || '').trim();
      host.innerHTML = `
        <div class="vs-color-popover vs-bg-path-popover" role="dialog" aria-label="Custom Background Path" style="visibility:hidden;">
          <form class="vs-bg-path-form" id="vs-bg-path-form">
            <label class="vs-label" for="vs-bg-path-input">${lang === 'vi' ? 'Đường dẫn ảnh hoặc URL' : 'Image Path or URL'}</label>
            <input
              type="text"
              class="vs-input"
              id="vs-bg-path-input"
              placeholder="${lang === 'vi' ? 'D:\\folder\\anh.jpg hoặc https://...' : 'D:\\folder\\bg.jpg or https://...'}"
              autocomplete="off"
            />
            <input
              type="text"
              class="vs-input"
              id="vs-bg-label-input"
              placeholder="${lang === 'vi' ? 'Tên hiển thị (tùy chọn)' : 'Display name (optional)'}"
              autocomplete="off"
            />
            <div class="vs-hint" id="vs-bg-path-msg">${lang === 'vi' ? 'Ảnh đọc trực tiếp theo đường dẫn, không copy vào project. Mất ảnh sẽ tự về Không.' : 'Linked by path without copying into project. Missing files auto-reset to None.'}</div>
            <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:2px;">
              <button type="button" class="vs-mini-btn" id="vs-bg-path-cancel">${lang === 'vi' ? 'Đóng' : 'Close'}</button>
              <button type="submit" class="vs-mini-btn is-primary" id="vs-bg-path-apply">${lang === 'vi' ? 'Áp dụng' : 'Apply'}</button>
            </div>
          </form>
          ${
            savedList.length
              ? `
            <div class="vs-bg-path-saved">
              ${savedList
                .map(
                  (item, idx) => `
                <div class="vs-bg-path-item">
                  <button type="button" class="vs-bg-path-pick ${activeRaw === item.value ? 'is-active' : ''}" data-bg-saved-pick="${idx}" title="${esc(item.value)}">${esc(item.label || item.value)}</button>
                  <button type="button" class="vs-mini-btn" data-bg-saved-del="${idx}" title="${lang === 'vi' ? 'Xóa khỏi danh sách' : 'Remove'}" aria-label="Remove">x</button>
                </div>
              `
                )
                .join('')}
            </div>
          `
              : ''
          }
        </div>
      `;

      const popEl = host.firstElementChild;
      if (!popEl) return;
      const rect = triggerEl.getBoundingClientRect();
      const popW = popEl.offsetWidth || 272;
      const popH = popEl.offsetHeight || 220;
      let top = rect.bottom + 8;
      if (top + popH > window.innerHeight - 10 && rect.top - 8 - popH > 10) {
        top = rect.top - popH - 8;
      } else if (top + popH > window.innerHeight - 10) {
        top = Math.max(10, window.innerHeight - popH - 10);
      }
      const left = Math.max(8, Math.min(window.innerWidth - popW - 8, rect.right - popW));
      popEl.style.top = `${Math.round(top)}px`;
      popEl.style.left = `${Math.round(left)}px`;
      popEl.style.visibility = 'visible';

      const pathInput = popEl.querySelector('#vs-bg-path-input');
      const labelInput = popEl.querySelector('#vs-bg-label-input');
      const msgEl = popEl.querySelector('#vs-bg-path-msg');
      const applyBtn = popEl.querySelector('#vs-bg-path-apply');
      pathInput?.focus();

      popEl.querySelector('#vs-bg-path-cancel')?.addEventListener('click', () => closeBgPathPopover());

      popEl.querySelector('#vs-bg-path-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const rawPath = stripSurroundingQuotes(pathInput?.value);
        const customLabel = String(labelInput?.value || '').trim();
        const resolved = resolveVisualBgImageUrl(rawPath);
        if (!rawPath || !resolved) {
          if (msgEl) {
            msgEl.textContent =
              lang === 'vi'
                ? 'Đường dẫn không hợp lệ. Nhập đường dẫn tuyệt đối (D:\\...) hoặc URL http(s)://...'
                : 'Invalid path. Enter an absolute local file path or http(s):// image URL.';
            msgEl.style.color = '#DC2626';
          }
          return;
        }

        if (applyBtn) applyBtn.disabled = true;
        if (msgEl) {
          msgEl.textContent = lang === 'vi' ? 'Đang kiểm tra ảnh...' : 'Checking image...';
          msgEl.style.color = '';
        }

        const probe = new Image();
        probe.onload = () => {
          if (destroyed) return;
          verifiedBgProbeCache.set(rawPath, Date.now());
          const nextEntry = { value: rawPath, label: customLabel || getBgBaseName(rawPath) };
          const nextList = [nextEntry, ...loadCustomBgPaths().filter((it) => it.value !== rawPath)].slice(0, 24);
          saveCustomBgPaths(nextList);
          const curCanvas = getActiveCanvas();
          if (curCanvas) {
            curCanvas.bgImage = rawPath;
          }
          closeBgPathPopover();
          markDirty();
          render();
        };
        probe.onerror = () => {
          if (destroyed) return;
          if (applyBtn) applyBtn.disabled = false;
          const curCanvas = getActiveCanvas();
          if (curCanvas && String(curCanvas.bgImage || '').trim() === rawPath) {
            curCanvas.bgImage = '';
            markDirty();
            render();
          }
          if (msgEl) {
            msgEl.textContent =
              lang === 'vi'
                ? 'Không tìm thấy ảnh tại đường dẫn này. Background giữ ở Không.'
                : 'Image not found at this path. Background stays on None.';
            msgEl.style.color = '#DC2626';
          }
          showToast(lang === 'vi' ? 'Không tìm thấy ảnh từ đường dẫn đã nhập.' : 'Image not found at entered path.');
        };
        probe.src = resolved;
      });

      popEl.querySelectorAll('[data-bg-saved-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.bgSavedPick);
          const item = loadCustomBgPaths()[idx];
          const curCanvas = getActiveCanvas();
          if (!item || !curCanvas) return;
          curCanvas.bgImage = item.value;
          closeBgPathPopover();
          markDirty();
          render();
          verifyActiveBgImage(curCanvas, { force: true });
        });
      });

      popEl.querySelectorAll('[data-bg-saved-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.bgSavedDel);
          const current = loadCustomBgPaths();
          const removed = current[idx];
          const next = current.filter((_, i) => i !== idx);
          saveCustomBgPaths(next);
          const curCanvas = getActiveCanvas();
          if (removed && curCanvas && String(curCanvas.bgImage || '').trim() === removed.value) {
            curCanvas.bgImage = '';
            closeBgPathPopover();
            markDirty();
            render();
            return;
          }
          renderPopoverBody();
          renderArtboardOnly();
        });
      });
    };

    renderPopoverBody();
  }

  function openBgOverlayPopoverFn(triggerEl) {
    if (openBgOverlayPopover) {
      closeBgOverlayPopover();
      return;
    }
    closeDropdown();
    closeColorPicker();
    closeBgPathPopover();
    closeBgOverlayPopover();

    const host = rootEl.querySelector('#vs-dd-popover-host');
    const canvas = getActiveCanvas();
    if (!host || !triggerEl || !canvas) return;

    openBgOverlayPopover = true;
    triggerEl.classList.add('is-open');

    const curEnabled = Boolean(canvas.bgOverlayEnabled);
    const curColor = /^#[0-9a-fA-F]{6}$/.test(String(canvas.bgOverlayColor || '').trim())
      ? String(canvas.bgOverlayColor).trim().toUpperCase()
      : '#0F172A';
    const rawOp = Number(canvas.bgOverlayOpacity);
    const curOpacity = Number.isFinite(rawOp) ? Math.max(0, Math.min(85, Math.round(rawOp))) : 38;

    host.innerHTML = `
      <div class="vs-color-popover vs-bg-overlay-popover" role="dialog" aria-label="Background Color Overlay" style="visibility:hidden;">
        <div class="vs-bg-ov-head">
          <label class="vs-bg-ov-toggle">
            <input type="checkbox" id="vs-bg-ov-enable" ${curEnabled ? 'checked' : ''} />
            <span>${lang === 'vi' ? 'Bật lớp phủ màu nền' : 'Enable Background Tint'}</span>
          </label>
        </div>
        <div class="vs-color-grid">
          ${VISUAL_BG_OVERLAY_COLORS.map(
            (ov) => `
            <button
              type="button"
              class="vs-color-swatch ${curColor === ov.color.toUpperCase() ? 'is-active' : ''}"
              data-bg-ov-color="${ov.color}"
              style="background:${ov.color};"
              title="${esc(ov.label)}"
              aria-label="${esc(ov.label)}"
            ></button>
          `
          ).join('')}
        </div>
        <div class="vs-cp-hex-row">
          <span class="vs-cp-preview" id="vs-bg-ov-preview" style="background:${esc(curColor)};"></span>
          <span class="vs-cp-hex-lbl">HEX</span>
          <input type="text" class="vs-input vs-cp-hex-input" id="vs-bg-ov-hex" value="${esc(curColor)}" maxlength="7" aria-label="Overlay Hex Color" />
        </div>
        <div class="vs-bg-ov-range-row">
          <div class="vs-bg-ov-range-head">
            <span>${lang === 'vi' ? 'Độ đậm lớp phủ' : 'Overlay Opacity'}</span>
            <span id="vs-bg-ov-pct">${curOpacity}%</span>
          </div>
          <input type="range" class="vs-bg-ov-range" id="vs-bg-ov-range" min="0" max="85" step="1" value="${curOpacity}" aria-label="Overlay Opacity" />
        </div>
      </div>
    `;

    const popEl = host.firstElementChild;
    if (!popEl) return;
    const rect = triggerEl.getBoundingClientRect();
    const popW = popEl.offsetWidth || 248;
    const popH = popEl.offsetHeight || 195;
    let top = rect.bottom + 8;
    if (top + popH > window.innerHeight - 10 && rect.top - 8 - popH > 10) {
      top = rect.top - popH - 8;
    } else if (top + popH > window.innerHeight - 10) {
      top = Math.max(10, window.innerHeight - popH - 10);
    }
    const left = Math.max(8, Math.min(window.innerWidth - popW - 8, rect.right - popW));
    popEl.style.top = `${Math.round(top)}px`;
    popEl.style.left = `${Math.round(left)}px`;
    popEl.style.visibility = 'visible';

    const enableEl = popEl.querySelector('#vs-bg-ov-enable');
    const previewEl = popEl.querySelector('#vs-bg-ov-preview');
    const hexEl = popEl.querySelector('#vs-bg-ov-hex');
    const rangeEl = popEl.querySelector('#vs-bg-ov-range');
    const pctEl = popEl.querySelector('#vs-bg-ov-pct');

    const syncOverlay = ({ syncHex = true } = {}) => {
      const c = getActiveCanvas();
      if (!c) return;
      const btn = rootEl.querySelector('#vs-bg-overlay-btn');
      if (btn) btn.classList.toggle('is-on', Boolean(c.bgOverlayEnabled));
      const colorUpper = String(c.bgOverlayColor || '#0F172A').toUpperCase();
      if (previewEl) previewEl.style.background = colorUpper;
      if (syncHex && hexEl) hexEl.value = colorUpper;
      popEl.querySelectorAll('[data-bg-ov-color]').forEach((sw) => {
        sw.classList.toggle('is-active', (sw.dataset.bgOvColor || '').toUpperCase() === colorUpper);
      });
      markDirty();
      renderArtboardOnly();
    };

    enableEl?.addEventListener('change', () => {
      const c = getActiveCanvas();
      if (!c) return;
      c.bgOverlayEnabled = Boolean(enableEl.checked);
      if (c.bgOverlayEnabled && !c.bgOverlayColor) c.bgOverlayColor = '#0F172A';
      if (c.bgOverlayEnabled && !Number.isFinite(Number(c.bgOverlayOpacity))) c.bgOverlayOpacity = 38;
      syncOverlay();
    });

    popEl.querySelectorAll('[data-bg-ov-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = getActiveCanvas();
        if (!c) return;
        c.bgOverlayColor = String(btn.dataset.bgOvColor || '#0F172A').toUpperCase();
        c.bgOverlayEnabled = true;
        if (enableEl) enableEl.checked = true;
        syncOverlay();
      });
    });

    hexEl?.addEventListener('input', (e) => {
      let raw = String(e.target.value || '').trim();
      if (raw && !raw.startsWith('#')) raw = `#${raw}`;
      if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
        const c = getActiveCanvas();
        if (!c) return;
        c.bgOverlayColor = raw.toUpperCase();
        c.bgOverlayEnabled = true;
        if (enableEl) enableEl.checked = true;
        syncOverlay({ syncHex: false });
      }
    });

    rangeEl?.addEventListener('input', () => {
      const c = getActiveCanvas();
      if (!c) return;
      const val = Math.max(0, Math.min(85, Math.round(Number(rangeEl.value) || 0)));
      c.bgOverlayOpacity = val;
      if (pctEl) pctEl.textContent = `${val}%`;
      if (!c.bgOverlayEnabled && val > 0) {
        c.bgOverlayEnabled = true;
        if (enableEl) enableEl.checked = true;
      }
      syncOverlay({ syncHex: false });
    });
  }

  function applyColorValue(kind, val, { syncHexInput = true } = {}) {
    const canvas = getActiveCanvas();
    if (!canvas) return;
    const raw = String(val || '').trim();
    const normalized = raw.startsWith('#') ? raw.toUpperCase() : raw;
    if (kind === 'bg') {
      canvas.bgColor = normalized;
      rootEl.querySelectorAll('[data-canvas-bg]').forEach((sw) => {
        const swVal = String(sw.dataset.canvasBg || '');
        const cmp = swVal.startsWith('#') ? swVal.toUpperCase() : swVal;
        sw.classList.toggle('is-active', cmp === normalized);
      });
    } else if (kind === 'text') {
      canvas.textColor = normalized;
      rootEl.querySelectorAll('[data-canvas-text]').forEach((sw) => {
        sw.classList.toggle('is-active', (sw.dataset.canvasText || '').toUpperCase() === normalized);
      });
    } else {
      canvas.accentOverride = normalized;
      rootEl.querySelectorAll('[data-canvas-accent]').forEach((sw) => {
        sw.classList.toggle('is-active', (sw.dataset.canvasAccent || '').toUpperCase() === normalized);
      });
    }
    const previewEl = rootEl.querySelector('#vs-cp-preview');
    if (previewEl && normalized.startsWith('#')) previewEl.style.background = normalized;
    if (syncHexInput) {
      const hexInput = rootEl.querySelector('#vs-cp-hex-input');
      if (hexInput && normalized.startsWith('#')) hexInput.value = normalized;
    }
    markDirty();
    renderArtboardOnly();
  }

  function openCustomColorPicker(kind, triggerEl) {
    if (openColorPicker && openColorPicker.kind === kind) {
      closeColorPicker();
      return;
    }
    closeDropdown();
    closeColorPicker();
    closeBgPathPopover();
    closeBgOverlayPopover();

    const canvas = getActiveCanvas();
    const tmplMeta = VISUAL_TEMPLATE_BY_ID[canvas?.template];
    const rawBg = String(canvas?.bgColor || '').trim();
    const initialBgHex = /^#[0-9a-fA-F]{6}$/.test(rawBg)
      ? rawBg.toUpperCase()
      : rawBg.startsWith('grad-')
        ? '#2563EB'
        : tmplMeta?.defaultBg
          ? '#4E96EA'
          : '#F6F5F1';
    const initialHex = (
      kind === 'bg'
        ? initialBgHex
        : kind === 'text'
          ? canvas?.textColor || '#18181B'
          : canvas?.accentOverride || tmplMeta?.defaultAccent || visual?.accent || '#2563EB'
    ).toUpperCase();
    const hsv = hexToHsv(initialHex);
    openColorPicker = { kind, triggerEl, ...hsv };
    triggerEl.classList.add('is-open');

    const host = rootEl.querySelector('#vs-dd-popover-host');
    if (!host) return;
    const rect = triggerEl.getBoundingClientRect();

    host.innerHTML = `
      <div class="vs-color-popover" role="dialog" aria-label="Hex Color Picker" style="visibility:hidden;">
        <div class="vs-cp-sv" id="vs-cp-sv" style="background-color:hsl(${Math.round(hsv.h)}, 100%, 50%);">
          <div class="vs-cp-sv-dot" id="vs-cp-sv-dot" style="left:${hsv.s}%;top:${100 - hsv.v}%;"></div>
        </div>
        <div class="vs-cp-hue" id="vs-cp-hue">
          <div class="vs-cp-hue-thumb" id="vs-cp-hue-thumb" style="left:${(hsv.h / 360) * 100}%;"></div>
        </div>
        <div class="vs-cp-hex-row">
          <span class="vs-cp-preview" id="vs-cp-preview" style="background:${esc(initialHex)};"></span>
          <span class="vs-cp-hex-lbl">HEX</span>
          <input type="text" class="vs-input vs-cp-hex-input" id="vs-cp-hex-input" value="${esc(initialHex)}" maxlength="7" aria-label="Hex Color Code" />
        </div>
      </div>
    `;

    const popEl = host.firstElementChild;
    if (!popEl) return;
    const popW = popEl.offsetWidth || 224;
    const popH = popEl.offsetHeight || 220;
    let top = rect.bottom + 8;
    if (top + popH > window.innerHeight - 10 && rect.top - 8 - popH > 10) {
      top = rect.top - popH - 8;
    } else if (top + popH > window.innerHeight - 10) {
      top = Math.max(10, window.innerHeight - popH - 10);
    }
    const left = Math.max(8, Math.min(window.innerWidth - popW - 8, rect.right - popW));
    popEl.style.top = `${Math.round(top)}px`;
    popEl.style.left = `${Math.round(left)}px`;
    popEl.style.visibility = 'visible';

    const svEl = popEl.querySelector('#vs-cp-sv');
    const svDot = popEl.querySelector('#vs-cp-sv-dot');
    const hueEl = popEl.querySelector('#vs-cp-hue');
    const hueThumb = popEl.querySelector('#vs-cp-hue-thumb');
    const hexInput = popEl.querySelector('#vs-cp-hex-input');

    const syncPickerVisuals = ({ syncHex = true } = {}) => {
      if (!openColorPicker) return;
      const hex = hsvToHex(openColorPicker.h, openColorPicker.s, openColorPicker.v);
      if (svEl) svEl.style.backgroundColor = `hsl(${Math.round(openColorPicker.h)}, 100%, 50%)`;
      if (svDot) {
        svDot.style.left = `${openColorPicker.s}%`;
        svDot.style.top = `${100 - openColorPicker.v}%`;
      }
      if (hueThumb) hueThumb.style.left = `${(openColorPicker.h / 360) * 100}%`;
      applyColorValue(kind, hex, { syncHexInput: syncHex });
    };

    const bindDrag = (el, onPos) => {
      if (!el) return;
      const updateFromEvent = (e) => {
        const r = el.getBoundingClientRect();
        const rx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
        const ry = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
        onPos(rx, ry);
      };
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.setPointerCapture?.(e.pointerId);
        updateFromEvent(e);
        const onMove = (ev) => updateFromEvent(ev);
        const onUp = () => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
          el.removeEventListener('pointercancel', onUp);
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);
      });
    };

    bindDrag(svEl, (rx, ry) => {
      if (!openColorPicker) return;
      openColorPicker.s = rx * 100;
      openColorPicker.v = (1 - ry) * 100;
      syncPickerVisuals();
    });

    bindDrag(hueEl, (rx) => {
      if (!openColorPicker) return;
      openColorPicker.h = rx * 360;
      syncPickerVisuals();
    });

    hexInput?.addEventListener('input', (e) => {
      let raw = String(e.target.value || '').trim();
      if (raw && !raw.startsWith('#')) raw = `#${raw}`;
      if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
        const nextHsv = hexToHsv(raw);
        if (openColorPicker) {
          openColorPicker.h = nextHsv.h;
          openColorPicker.s = nextHsv.s;
          openColorPicker.v = nextHsv.v;
        }
        syncPickerVisuals({ syncHex: false });
      }
    });
  }

  function applyDropdownSelection(cfg, val, optLabel, optDot) {
    const canvas = getActiveCanvas();

    if (cfg.kind === 'set-ratio') {
      if (visual && visual.ratio !== val) {
        visual.ratio = val;
        markDirty();
      }
      closeDropdown();
      render();
      return;
    }

    if (cfg.kind === 'set-font-pair') {
      if (visual) {
        visual.fontPair = val;
        markDirty();
      }
      closeDropdown();
      const btn = rootEl.querySelector('#vs-set-font-pair');
      if (btn) {
        const lblEl = btn.querySelector('.vs-dd-lbl');
        if (lblEl) lblEl.textContent = optLabel;
      }
      renderArtboardOnly();
      return;
    }

    if (cfg.kind === 'canvas-template') {
      closeDropdown();
      if (!canvas || val === canvas.template) return;
      if (isCanvasDataModified(canvas)) {
        pendingTemplateSwitch = { fromId: canvas.template, toId: val };
        render();
        return;
      }
      canvas.template = val;
      canvas.data = createDefaultCanvasData(val);
      markDirty();
      render();
      return;
    }

    if (cfg.kind === 'canvas-surface') {
      if (!canvas) return;
      canvas.surfaceOverride = val;
      markDirty();
      closeDropdown();
      const btn = rootEl.querySelector('#vs-canvas-surface');
      if (btn) {
        const lblEl = btn.querySelector('.vs-dd-lbl');
        const valWrap = btn.querySelector('.vs-dd-val');
        if (lblEl) lblEl.textContent = optLabel;
        if (valWrap) {
          let dotEl = valWrap.querySelector('.vs-dd-dot');
          if (optDot) {
            if (!dotEl) {
              dotEl = document.createElement('span');
              dotEl.className = 'vs-dd-dot';
              valWrap.insertBefore(dotEl, lblEl);
            }
            dotEl.style.background = optDot;
          } else if (dotEl) {
            dotEl.remove();
          }
        }
      }
      renderArtboardOnly();
      return;
    }

    if (cfg.kind === 'set-font-pair') {
      if (visual) {
        visual.fontPair = val;
        markDirty();
      }
      closeDropdown();
      const btn = rootEl.querySelector('#vs-set-font-pair');
      if (btn) {
        const lblEl = btn.querySelector('.vs-dd-lbl');
        if (lblEl) lblEl.textContent = optLabel;
      }
      renderArtboardOnly();
      return;
    }

    if (cfg.path && canvas) {
      const nextVal = cfg.dtype === 'number' ? Number(val) : val;
      setByPath(canvas.data, cfg.path, nextVal);
      markDirty();
      const triggerEl = cfg.triggerEl;
      closeDropdown();
      if (triggerEl) {
        const lblEl = triggerEl.querySelector('.vs-dd-lbl');
        const dotEl = triggerEl.querySelector('.vs-dd-dot');
        if (lblEl) lblEl.textContent = optLabel;
        if (dotEl && optDot) dotEl.style.background = optDot;
      }
      renderArtboardOnly();
    }
  }

  function openDropdownFromTrigger(triggerEl) {
    const kind = triggerEl.dataset.ddKind;
    const path = triggerEl.dataset.ddPath || '';
    if (openDropdown && openDropdown.kind === kind && openDropdown.path === path) {
      closeDropdown();
      return;
    }

    if (kind === 'canvas-surface') {
      const activeCanvas = getActiveCanvas();
      if (String(activeCanvas?.bgImage || '').trim()) return;
    }

    const cfg = buildDropdownConfig(triggerEl);
    if (!cfg) return;
    closeColorPicker();
    closeDropdown();

    const host = rootEl.querySelector('#vs-dd-popover-host');
    if (!host) return;

    const rect = triggerEl.getBoundingClientRect();
    const minW = Math.max(rect.width, cfg.minWidth || 160);
    openDropdown = { ...cfg, triggerEl, minWidth: minW };

    triggerEl.classList.add('is-open');
    triggerEl.setAttribute('aria-expanded', 'true');

    const renderOptBtn = (opt) => {
      if (opt.isFontPair) {
        return `
          <button
            type="button"
            class="vs-dd-pop-item vs-dd-font-item ${String(cfg.currentValue) === String(opt.value) ? 'is-active' : ''}"
            data-dd-opt="${esc(opt.value)}"
          >
            <span class="vs-dd-font-meta">
              <span class="vs-dd-font-title-row">
                <span class="vs-dd-font-title" style="font-family:${esc(opt.displayCss)};">${esc(opt.label)}</span>
                ${!opt.vnSupported ? '<span class="vs-dd-novn-tag">(no VN)</span>' : ''}
              </span>
              <span class="vs-dd-font-sub" style="font-family:${esc(opt.bodyCss)};">${esc(opt.displayLabel)} + ${esc(opt.bodyLabel)}</span>
            </span>
            ${String(cfg.currentValue) === String(opt.value) ? '<span class="vs-dd-pop-chk">&#10003;</span>' : ''}
          </button>
        `;
      }
      return `
        <button
          type="button"
          class="vs-dd-pop-item ${String(cfg.currentValue) === String(opt.value) ? 'is-active' : ''}"
          data-dd-opt="${esc(opt.value)}"
        >
          <span class="vs-dd-pop-main">
            ${opt.dot ? `<span class="vs-dd-dot" style="background:${esc(opt.dot)};"></span>` : ''}
            <span class="vs-dd-pop-label">${esc(opt.label)}</span>
            ${opt.sub ? `<span class="vs-dd-pop-sub">${esc(opt.sub)}</span>` : ''}
            ${opt.badge ? `<span class="vs-dd-pop-badge">${esc(opt.badge)}</span>` : ''}
          </span>
          ${String(cfg.currentValue) === String(opt.value) ? '<span class="vs-dd-pop-chk">&#10003;</span>' : ''}
        </button>
      `;
    };

    const bodyHtml = Array.isArray(cfg.groups)
      ? cfg.groups
          .map(
            (grp) => `
          <div class="vs-dd-group">
            <div class="vs-dd-group-lbl">${esc(grp.label)}</div>
            ${grp.options.map(renderOptBtn).join('')}
          </div>
        `
          )
          .join('')
      : (cfg.options || []).map(renderOptBtn).join('');

    host.innerHTML = `
      <div
        class="vs-dd-popover"
        role="listbox"
        style="top:${Math.round(rect.bottom + 6)}px;left:${Math.round(rect.left)}px;min-width:${Math.round(minW)}px;visibility:hidden;"
      >
        ${bodyHtml}
      </div>
    `;

    const popEl = host.firstElementChild;
    if (popEl) {
      const popH = popEl.offsetHeight;
      const popW = popEl.offsetWidth;
      let top = rect.bottom + 6;
      if (top + popH > window.innerHeight - 10 && rect.top - 6 - popH > 10) {
        top = rect.top - popH - 6;
      } else if (top + popH > window.innerHeight - 10) {
        top = Math.max(10, window.innerHeight - popH - 10);
      }
      const left = Math.max(8, Math.min(window.innerWidth - popW - 8, rect.left));
      popEl.style.top = `${Math.round(top)}px`;
      popEl.style.left = `${Math.round(left)}px`;
      popEl.style.visibility = 'visible';

      popEl.addEventListener('mousedown', (e) => e.preventDefault());
      const allOpts = Array.isArray(cfg.groups)
        ? cfg.groups.flatMap((g) => g.options)
        : cfg.options || [];
      popEl.querySelectorAll('[data-dd-opt]').forEach((optBtn) => {
        optBtn.addEventListener('click', () => {
          const val = optBtn.dataset.ddOpt;
          const match = allOpts.find((o) => String(o.value) === String(val));
          applyDropdownSelection(openDropdown || cfg, val, match?.label || val, match?.dot || '');
        });
      });
    }
  }

  function renderToneDropdown(path, currentVal, tones) {
    const val = currentVal || tones[0] || 'blue';
    return renderDropdownTrigger({
      kind: 'tone-select',
      path,
      label: val,
      dotColor: TONE_COLOR_MAP[val] || '#64748B',
      block: true
    }).replace('data-dd-kind="tone-select"', `data-dd-kind="tone-select" data-dd-tones="${esc(tones.join(','))}"`);
  }

  function renderFieldEditor(canvas) {
    const d = canvas.data || {};
    const tmpl = canvas.template;

    if (tmpl === 'editorial-cover') {
      return `
        <div class="vs-field-group">
          <label class="vs-label">@Handle</label>
          <input class="vs-input" data-path="handle" value="${esc(d.handle || '')}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tiêu đề chính' : 'Headline'}</label>
          <textarea class="vs-textarea" rows="4" data-path="headline">${esc(d.headline || '')}</textarea>
          <div class="vs-hint">${lang === 'vi' ? 'Dùng [box]chữ[/box] để đóng khung màu, *chữ* để in nghiêng màu nhấn.' : 'Use [box]text[/box] for solid highlight block and *text* for accent italic.'}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">CTA</label>
          <input class="vs-input" data-path="cta" value="${esc(d.cta || '')}" />
        </div>
      `;
    }

    if (tmpl === 'note-cover') {
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">@Handle</label>
            <input class="vs-input" data-path="handle" value="${esc(d.handle || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">${lang === 'vi' ? 'Nhãn thư mục' : 'Folder Label'}</label>
            <input class="vs-input" data-path="folderLabel" value="${esc(d.folderLabel || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tiêu đề chính' : 'Headline'}</label>
          <textarea class="vs-textarea" rows="3" data-path="headline">${esc(d.headline || '')}</textarea>
          <div class="vs-hint">${lang === 'vi' ? 'Dùng [pill]từ nhấn[/pill] để bọc khung oval màu nhấn.' : 'Wrap a word in [pill]word[/pill] for an accent oval pill.'}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Phụ đề nghiêng' : 'Subtitle'}</label>
          <input class="vs-input" data-path="subtitle" value="${esc(d.subtitle || '')}" />
        </div>
      `;
    }

    if (tmpl === 'notif-cover') {
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Brand Top</label>
            <input class="vs-input" data-path="brandTop" value="${esc(d.brandTop || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Brand Sub</label>
            <input class="vs-input" data-path="brandSub" value="${esc(d.brandSub || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Badge Num</label>
            <input class="vs-input" data-path="badgeNum" value="${esc(d.badgeNum || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">App Name</label>
            <input class="vs-input" data-path="appName" value="${esc(d.appName || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Time Label</label>
            <input class="vs-input" data-path="timeLabel" value="${esc(d.timeLabel || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Background Number</label>
            <input class="vs-input" data-path="bgNumber" value="${esc(d.bgNumber || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Notification Title</label>
          <input class="vs-input" data-path="notifTitle" value="${esc(d.notifTitle || '')}" />
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Kicker</label>
            <input class="vs-input" data-path="kicker" value="${esc(d.kicker || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Main Headline</label>
            <input class="vs-input" data-path="headline" value="${esc(d.headline || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer Left</label>
          <textarea class="vs-textarea" rows="2" data-path="footerLeft">${esc(d.footerLeft || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Social Handle</label>
          <input class="vs-input" data-path="handle" value="${esc(d.handle || '')}" />
        </div>
      `;
    }

    if (tmpl === 'note-body') {
      return `
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Số trang (Pill trên cùng)' : 'Page Counter Pill'}</label>
          <input class="vs-input" data-path="pageBadge" value="${esc(d.pageBadge || '')}" placeholder="2/4" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Nội dung câu chuyện' : 'Story Body'}</label>
          <textarea class="vs-textarea" rows="8" data-path="body">${esc(d.body || '')}</textarea>
          <div class="vs-hint">${lang === 'vi' ? 'Xuống 2 dòng để tách đoạn. Dùng **chữ** để in đậm.' : 'Use a blank line for a new paragraph and **text** for bold.'}</div>
        </div>
      `;
    }

    if (tmpl === 'compare-dodont') {
      const leftItems = Array.isArray(d.leftItems) ? d.leftItems : [];
      const rightItems = Array.isArray(d.rightItems) ? d.rightItems : [];
      return `
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tiêu đề chính' : 'Title'}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${esc(d.title || '')}</textarea>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Left Pill</label>
            <input class="vs-input" data-path="leftLabel" value="${esc(d.leftLabel || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Right Pill</label>
            <input class="vs-input" data-path="rightLabel" value="${esc(d.rightLabel || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Left Items (${leftItems.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="leftItems">+ Add</button>
          </div>
          ${leftItems
            .map(
              (txt, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Item ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="leftItems:${i}">Delete</button>
              </div>
              <input class="vs-input" data-path="leftItems.${i}" value="${esc(txt || '')}" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Right Items (${rightItems.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="rightItems">+ Add</button>
          </div>
          ${rightItems
            .map(
              (txt, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Item ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="rightItems:${i}">Delete</button>
              </div>
              <input class="vs-input" data-path="rightItems.${i}" value="${esc(txt || '')}" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer</label>
          <input class="vs-input" data-path="footer" value="${esc(d.footer || '')}" />
        </div>
      `;
    }

    if (tmpl === 'compare-split') {
      const topItems = Array.isArray(d.topItems) ? d.topItems : [];
      const bottomItems = Array.isArray(d.bottomItems) ? d.bottomItems : [];
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Left</label>
            <input class="vs-input" data-path="topLeft" value="${esc(d.topLeft || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Right</label>
            <input class="vs-input" data-path="topRight" value="${esc(d.topRight || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Box Title</label>
          <textarea class="vs-textarea" rows="2" data-path="topBoxTitle">${esc(d.topBoxTitle || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Top Items (${topItems.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="topItems">+ Add</button>
          </div>
          ${topItems
            .map(
              (txt, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="topItems:${i}">Delete</button>
              </div>
              <input class="vs-input" data-path="topItems.${i}" value="${esc(txt || '')}" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Box Title</label>
          <textarea class="vs-textarea" rows="2" data-path="bottomBoxTitle">${esc(d.bottomBoxTitle || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Bottom Items (${bottomItems.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="bottomItems">+ Add</button>
          </div>
          ${bottomItems
            .map(
              (txt, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="bottomItems:${i}">Delete</button>
              </div>
              <input class="vs-input" data-path="bottomItems.${i}" value="${esc(txt || '')}" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Bottom Left</label>
            <input class="vs-input" data-path="bottomLeft" value="${esc(d.bottomLeft || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Bottom Right</label>
            <input class="vs-input" data-path="bottomRight" value="${esc(d.bottomRight || '')}" />
          </div>
        </div>
      `;
    }

    if (tmpl === 'compare-myth') {
      return `
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tiêu đề chính' : 'Title'}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${esc(d.title || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Card Label</label>
          <input class="vs-input" data-path="mythLabel" value="${esc(d.mythLabel || '')}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Card Text</label>
          <textarea class="vs-textarea" rows="3" data-path="mythText">${esc(d.mythText || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Card Label</label>
          <input class="vs-input" data-path="truthLabel" value="${esc(d.truthLabel || '')}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Card Text</label>
          <textarea class="vs-textarea" rows="3" data-path="truthText">${esc(d.truthText || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">@Handle</label>
          <input class="vs-input" data-path="handle" value="${esc(d.handle || '')}" />
        </div>
      `;
    }

    if (tmpl === 'chat-bubbles') {
      const msgs = Array.isArray(d.messages) ? d.messages : [];
      return `
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tên thương hiệu (trên cùng)' : 'Header Brand Title'}</label>
          <input class="vs-input" data-path="title" value="${esc(d.title || '')}" placeholder="Teacher Space" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Messages (${msgs.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="messages">+ Add</button>
          </div>
          ${msgs
            .map((m, i) => {
              const sideVal = m.side === 'right' ? 'right' : 'left';
              return `
                <div class="vs-subcard">
                  <div class="vs-subcard-head">
                    <span>Bubble ${i + 1}</span>
                    <button type="button" class="vs-mini-btn is-danger" data-arr-del="messages:${i}">Delete</button>
                  </div>
                  <div class="vs-field-row">
                    ${renderDropdownTrigger({
                      kind: 'chat-side',
                      path: `messages.${i}.side`,
                      label: sideVal === 'right' ? 'Right (Outgoing)' : 'Left (Incoming)',
                      block: true
                    })}
                    <input class="vs-input" data-path="messages.${i}.time" value="${esc(m.time || '')}" placeholder="11:47" />
                  </div>
                  <textarea class="vs-textarea" rows="2" data-path="messages.${i}.text">${esc(m.text || '')}</textarea>
                  <label style="display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;">
                    <input type="checkbox" data-path="messages.${i}.reaction" data-type="bool" ${m.reaction ? 'checked' : ''} />
                    <span>${lang === 'vi' ? 'Hiện biểu tượng tim nổi' : 'Show floating heart reaction'}</span>
                  </label>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (tmpl === 'fanned-bookmark') {
      return `
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Ghi chú góc trái trên' : 'Top Left Note'}</label>
          <textarea class="vs-textarea" rows="2" data-path="topNote">${esc(d.topNote || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Kicker</label>
          <input class="vs-input" data-path="kicker" value="${esc(d.kicker || '')}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tiêu đề chính' : 'Main Title'}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${esc(d.title || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Mô tả ngắn' : 'Description'}</label>
          <textarea class="vs-textarea" rows="3" data-path="description">${esc(d.description || '')}</textarea>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Footer Left</label>
            <input class="vs-input" data-path="footerLeft" value="${esc(d.footerLeft || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Center</label>
            <input class="vs-input" data-path="footerCenter" value="${esc(d.footerCenter || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer Right</label>
          <input class="vs-input" data-path="footerRight" value="${esc(d.footerRight || '')}" />
        </div>
      `;
    }

    if (tmpl === 'ui-digest') {
      const rows = Array.isArray(d.rows) ? d.rows : [];
      const links = Array.isArray(d.footerLinks) ? d.footerLinks : [];
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Header Title</label>
            <input class="vs-input" data-path="headerTitle" value="${esc(d.headerTitle || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Header Meta</label>
            <input class="vs-input" data-path="headerMeta" value="${esc(d.headerMeta || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Greeting</label>
            <input class="vs-input" data-path="greeting" value="${esc(d.greeting || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Right</label>
            <input class="vs-input" data-path="topRight" value="${esc(d.topRight || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Lead Text</label>
          <textarea class="vs-textarea" rows="3" data-path="lead">${esc(d.lead || '')}</textarea>
          <div class="vs-hint">${lang === 'vi' ? 'Dùng [pill]cụm từ[/pill] để tạo highlight xanh pastel.' : 'Wrap words in [pill]...[/pill] for inline pastel pills.'}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Section Label</label>
          <input class="vs-input" data-path="sectionTitle" value="${esc(d.sectionTitle || '')}" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Rows (${rows.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="rows">+ Add</button>
          </div>
          ${rows
            .map(
              (r, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="rows:${i}">Delete</button>
              </div>
              <input class="vs-input" data-path="rows.${i}.title" value="${esc(r.title || '')}" placeholder="Row title" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="rows.${i}.badge" value="${esc(r.badge || '')}" placeholder="Pill" />
                ${renderToneDropdown(`rows.${i}.tone`, r.tone || 'blue', ['red', 'amber', 'purple', 'blue', 'green'])}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Footer Links (${links.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="footerLinks">+ Add</button>
          </div>
          ${links
            .map(
              (l, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Link ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="footerLinks:${i}">Delete</button>
              </div>
              <input class="vs-input" data-path="footerLinks.${i}.text" value="${esc(l.text || '')}" />
            </div>
          `
            )
            .join('')}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Watermark</label>
          <input class="vs-input" data-path="watermark" value="${esc(d.watermark || '')}" />
        </div>
      `;
    }

    if (tmpl === 'ticket-stack') {
      const items = Array.isArray(d.items) ? d.items : [];
      const featIdx = Number(d.featuredIndex ?? -1);
      const featLabel = featIdx >= 0 && featIdx < items.length ? `Card ${featIdx + 1}` : 'None';
      return `
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Thẻ nghiêng nổi bật' : 'Tilted Highlight Card'}</label>
          ${renderDropdownTrigger({
            kind: 'featured-index',
            path: 'featuredIndex',
            dtype: 'number',
            label: featLabel,
            block: true
          })}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Tickets (${items.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="items">+ Add</button>
          </div>
          ${items
            .map(
              (it, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Card ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="items:${i}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="items.${i}.topLeft" value="${esc(it.topLeft || '')}" placeholder="Top Left" />
                <input class="vs-input" data-path="items.${i}.topRight" value="${esc(it.topRight || '')}" placeholder="Top Right" />
              </div>
              <input class="vs-input" data-path="items.${i}.title" value="${esc(it.title || '')}" placeholder="Title" />
              <input class="vs-input" data-path="items.${i}.subtitle" value="${esc(it.subtitle || '')}" placeholder="Subtitle" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="items.${i}.duration" value="${esc(it.duration || '')}" placeholder="Tag" />
                ${renderToneDropdown(`items.${i}.tone`, it.tone || 'peach', ['peach', 'pink', 'blue', 'green', 'purple'])}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }

    if (tmpl === 'pinned-roadmap') {
      const steps = Array.isArray(d.steps) ? d.steps : [];
      return `
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Steps (${steps.length}/6)</span>
            <button type="button" class="vs-mini-btn" data-arr-add="steps" ${steps.length >= 6 ? 'disabled' : ''}>+ Add</button>
          </div>
          ${steps
            .map(
              (st, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Step ${st.num || i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="steps:${i}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="steps.${i}.num" value="${esc(st.num || '')}" placeholder="01" />
                ${renderToneDropdown(`steps.${i}.tone`, st.tone || 'peach', ['peach', 'blue', 'purple', 'green'])}
              </div>
              <input class="vs-input" data-path="steps.${i}.title" value="${esc(st.title || '')}" placeholder="Step Title" />
              <textarea class="vs-textarea" rows="2" data-path="steps.${i}.body">${esc(st.body || '')}</textarea>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }

    if (tmpl === 'social-bento') {
      const paras = Array.isArray(d.paragraphs) ? d.paragraphs : [];
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${esc(d.authorName || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Initials</label>
            <input class="vs-input" data-path="initials" value="${esc(d.initials || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Role / Subtitle</label>
          <input class="vs-input" data-path="authorHandle" value="${esc(d.authorHandle || '')}" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Paragraphs (${paras.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="paragraphs">+ Add</button>
          </div>
          ${paras
            .map(
              (p, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Block ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="paragraphs:${i}">Delete</button>
              </div>
              <textarea class="vs-textarea" rows="3" data-path="paragraphs.${i}">${esc(p || '')}</textarea>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Footer Left</label>
            <input class="vs-input" data-path="footerLeft" value="${esc(d.footerLeft || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Right</label>
            <input class="vs-input" data-path="footerRight" value="${esc(d.footerRight || '')}" />
          </div>
        </div>
      `;
    }

    if (tmpl === 'testimonial-stack') {
      const ratingVal = Math.max(1, Math.min(5, Math.round(Number(d.rating ?? 5))));
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Heading Top</label>
            <input class="vs-input" data-path="headingTop" value="${esc(d.headingTop || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Heading Script</label>
            <input class="vs-input" data-path="headingScript" value="${esc(d.headingScript || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${esc(d.authorName || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Rating</label>
            ${renderDropdownTrigger({
              kind: 'rating-select',
              path: 'rating',
              dtype: 'number',
              label: `${ratingVal} ${ratingVal === 1 ? 'Star' : 'Stars'}`,
              block: true
            })}
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Author Meta / Score</label>
          <input class="vs-input" data-path="authorMeta" value="${esc(d.authorMeta || '')}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Testimonial Quote</label>
          <textarea class="vs-textarea" rows="5" data-path="quote">${esc(d.quote || '')}</textarea>
        </div>
      `;
    }

    if (tmpl === 'testimonial-card') {
      const ratingVal = Math.max(1, Math.min(5, Math.round(Number(d.rating ?? 5))));
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Brand Label</label>
            <input class="vs-input" data-path="brandLabel" value="${esc(d.brandLabel || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Initials</label>
            <input class="vs-input" data-path="initials" value="${esc(d.initials || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Heading</label>
            <input class="vs-input" data-path="heading" value="${esc(d.heading || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Sub Pill</label>
            <input class="vs-input" data-path="subPill" value="${esc(d.subPill || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${esc(d.authorName || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Author Role</label>
            <input class="vs-input" data-path="authorRole" value="${esc(d.authorRole || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Rating</label>
            ${renderDropdownTrigger({
              kind: 'rating-select',
              path: 'rating',
              dtype: 'number',
              label: `${ratingVal} ${ratingVal === 1 ? 'Star' : 'Stars'}`,
              block: true
            })}
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Link</label>
            <input class="vs-input" data-path="footerUrl" value="${esc(d.footerUrl || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Testimonial Quote</label>
          <textarea class="vs-textarea" rows="5" data-path="quote">${esc(d.quote || '')}</textarea>
        </div>
      `;
    }

    if (tmpl === 'testimonial-echo') {
      const ratingVal = Math.max(1, Math.min(5, Math.round(Number(d.rating ?? 5))));
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Background Echo Text</label>
            <input class="vs-input" data-path="echoText" value="${esc(d.echoText || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Card Title</label>
            <input class="vs-input" data-path="cardTitle" value="${esc(d.cardTitle || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Rating</label>
          ${renderDropdownTrigger({
            kind: 'rating-select',
            path: 'rating',
            dtype: 'number',
            label: `${ratingVal} ${ratingVal === 1 ? 'Star' : 'Stars'}`,
            block: true
          })}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Message</label>
          <textarea class="vs-textarea" rows="4" data-path="message">${esc(d.message || '')}</textarea>
        </div>
      `;
    }

    if (tmpl === 'activity-feed') {
      const groups = Array.isArray(d.groups) ? d.groups : [];
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Card Title</label>
            <input class="vs-input" data-path="title" value="${esc(d.title || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Count / Filter</label>
            <div class="vs-field-row">
              <input class="vs-input" data-path="count" value="${esc(d.count || '')}" />
              <input class="vs-input" data-path="filterLabel" value="${esc(d.filterLabel || '')}" />
            </div>
          </div>
        </div>
        ${groups
          .map(
            (g, gi) => `
          <div class="vs-subcard">
            <div class="vs-subcard-head">
              <span>Group ${gi + 1}</span>
              <button type="button" class="vs-mini-btn" data-arr-add="groups.${gi}.items">+ Row</button>
            </div>
            <input class="vs-input" data-path="groups.${gi}.label" value="${esc(g.label || '')}" placeholder="TODAY" />
            ${(Array.isArray(g.items) ? g.items : [])
              .map(
                (it, ii) => `
              <div style="border-top:1px dashed var(--paper-border);padding-top:8px;display:flex;flex-direction:column;gap:6px;">
                <div class="vs-subcard-head">
                  <span>Item ${ii + 1}</span>
                  <button type="button" class="vs-mini-btn is-danger" data-arr-del="groups.${gi}.items:${ii}">Delete</button>
                </div>
                <div class="vs-field-row">
                  <input class="vs-input" data-path="groups.${gi}.items.${ii}.title" value="${esc(it.title || '')}" placeholder="Title" />
                  <input class="vs-input" data-path="groups.${gi}.items.${ii}.status" value="${esc(it.status || '')}" placeholder="Status" />
                </div>
                <input class="vs-input" data-path="groups.${gi}.items.${ii}.desc" value="${esc(it.desc || '')}" placeholder="Description" />
                <div class="vs-field-row">
                  <input class="vs-input" data-path="groups.${gi}.items.${ii}.time" value="${esc(it.time || '')}" placeholder="2m" />
                  ${renderToneDropdown(`groups.${gi}.items.${ii}.dot`, it.dot || 'amber', ['amber', 'red', 'blue', 'green', 'purple'])}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `
          )
          .join('')}
      `;
    }

    if (tmpl === 'calendar-pins') {
      const notes = Array.isArray(d.notes) ? d.notes : [];
      return `
        <div class="vs-field-group">
          <label class="vs-label">Hook Line 1</label>
          <input class="vs-input" data-path="hookLine1" value="${esc(d.hookLine1 || '')}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Hook Line 2 (Bold)</label>
          <input class="vs-input" data-path="hookLine2" value="${esc(d.hookLine2 || '')}" />
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Highlight Day (1-31)</label>
            <input class="vs-input" type="number" min="1" max="31" data-path="highlightDay" data-type="number" value="${esc(d.highlightDay || 15)}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">View Mode</label>
            ${renderDropdownTrigger({
              kind: 'view-mode',
              path: 'viewMode',
              label: d.viewMode === 'Day' ? 'Day' : 'Week',
              block: true
            })}
          </div>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Sticky Notes (${notes.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="notes">+ Note</button>
          </div>
          ${notes
            .map(
              (n, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Note ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="notes:${i}">Delete</button>
              </div>
              <textarea class="vs-textarea" rows="2" data-path="notes.${i}.text">${esc(n.text || '')}</textarea>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }

    if (tmpl === 'event-list') {
      const events = Array.isArray(d.events) ? d.events : [];
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Profile Name</label>
            <input class="vs-input" data-path="userName" value="${esc(d.userName || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Profile Role</label>
            <input class="vs-input" data-path="userRole" value="${esc(d.userRole || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Header Title</label>
            <input class="vs-input" data-path="headerTitle" value="${esc(d.headerTitle || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">CTA Label</label>
            <input class="vs-input" data-path="ctaLabel" value="${esc(d.ctaLabel || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;">
            <input type="checkbox" data-path="showDropdown" data-type="bool" ${d.showDropdown !== false ? 'checked' : ''} />
            <span>${lang === 'vi' ? 'Hiển thị menu thả xuống nổi' : 'Show floating filter dropdown'}</span>
          </label>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Events (${events.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="events">+ Event</button>
          </div>
          ${events
            .map(
              (ev, i) => `
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${i + 1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="events:${i}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${i}.dayNum" value="${esc(ev.dayNum || '')}" placeholder="20" />
                <input class="vs-input" data-path="events.${i}.dayName" value="${esc(ev.dayName || '')}" placeholder="FRI" />
              </div>
              <input class="vs-input" data-path="events.${i}.title" value="${esc(ev.title || '')}" placeholder="Event title" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${i}.badge" value="${esc(ev.badge || '')}" placeholder="Upcoming" />
                ${renderToneDropdown(`events.${i}.tone`, ev.tone || 'blue', ['blue', 'red', 'amber', 'green', 'purple'])}
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${i}.dateText" value="${esc(ev.dateText || '')}" placeholder="Dec 20 at 7pm" />
                <input class="vs-input" data-path="events.${i}.location" value="${esc(ev.location || '')}" placeholder="Room 204" />
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }

    if (tmpl === 'closing-outro') {
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Col 1 (Bold)</label>
            <input class="vs-input" data-path="metaCol1Top" value="${esc(d.metaCol1Top || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Col 1 (Sub)</label>
            <input class="vs-input" data-path="metaCol1Sub" value="${esc(d.metaCol1Sub || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Col 2 (Bold)</label>
            <input class="vs-input" data-path="metaCol2Top" value="${esc(d.metaCol2Top || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Col 2 (Sub)</label>
            <input class="vs-input" data-path="metaCol2Sub" value="${esc(d.metaCol2Sub || '')}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Right @Handle</label>
            <input class="vs-input" data-path="handle" value="${esc(d.handle || '')}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Cursor Pill @Handle</label>
            <input class="vs-input" data-path="pillHandle" value="${esc(d.pillHandle || '')}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tiêu đề chính' : 'Main Headline'}</label>
          <textarea class="vs-textarea" rows="3" data-path="headline">${esc(d.headline || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Lời nhắc lưu bài' : 'Bottom Save CTA'}</label>
          <textarea class="vs-textarea" rows="2" data-path="saveText">${esc(d.saveText || '')}</textarea>
        </div>
      `;
    }

    if (tmpl === 'qa-sticky') {
      return `
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">${lang === 'vi' ? 'Số thứ tự tròn' : 'Circle Number'}</label>
            <input class="vs-input" data-path="badgeNum" value="${esc(d.badgeNum || '')}" placeholder="3" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">${lang === 'vi' ? 'Tiêu đề thẻ trên' : 'Question Heading'}</label>
            <input class="vs-input" data-path="questionTitle" value="${esc(d.questionTitle || '')}" placeholder="Question" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Nội dung câu hỏi' : 'Question Body'}</label>
          <textarea class="vs-textarea" rows="4" data-path="questionBody">${esc(d.questionBody || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tiêu đề thẻ dưới' : 'Answer Heading'}</label>
          <input class="vs-input" data-path="answerTitle" value="${esc(d.answerTitle || '')}" placeholder="Answer" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Nội dung trả lời' : 'Answer Body'}</label>
          <textarea class="vs-textarea" rows="4" data-path="answerBody">${esc(d.answerBody || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${lang === 'vi' ? 'Tên tác giả (hỗ trợ xuống dòng)' : 'Author Name'}</label>
          <textarea class="vs-textarea" rows="2" data-path="authorName">${esc(d.authorName || '')}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <label class="vs-label">${lang === 'vi' ? 'Ảnh đại diện tác giả' : 'Author Avatar'}</label>
            <span style="display:inline-flex;gap:6px;">
              <label class="vs-mini-btn" style="cursor:pointer;">
                ${lang === 'vi' ? 'Tải ảnh' : 'Upload'}
                <input type="file" accept="image/*" data-qa-avatar-upload hidden />
              </label>
              ${d.authorAvatar ? `<button type="button" class="vs-mini-btn is-danger" data-qa-avatar-clear>${lang === 'vi' ? 'Xóa' : 'Clear'}</button>` : ''}
            </span>
          </div>
          <input class="vs-input" data-path="authorAvatar" value="${esc(d.authorAvatar || '')}" placeholder="https://..." />
        </div>
      `;
    }

    return '';
  }

  async function renderCanvasToBlob(canvas) {
    const ratio = VISUAL_RATIO_BY_ID[visual.ratio] || VISUAL_RATIO_BY_ID['3:4'];
    const host = document.createElement('div');
    host.style.position = 'fixed';
    host.style.left = '-99999px';
    host.style.top = '0';
    host.style.width = `${ratio.width}px`;
    host.style.height = `${ratio.height}px`;
    host.style.pointerEvents = 'none';
    host.style.zIndex = '-1';
    host.innerHTML = renderVisualArtboardHtml(canvas, visual);
    document.body.appendChild(host);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const artboardEl = host.firstElementChild;
      const blob = await toBlob(artboardEl, {
        width: ratio.width,
        height: ratio.height,
        pixelRatio: 2,
        cacheBust: false
      });
      if (!blob) throw new Error('PNG render returned empty output.');
      return blob;
    } finally {
      host.remove();
    }
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function handleExportSingle() {
    if (exporting || !visual) return;
    const canvas = getActiveCanvas();
    if (!canvas) return;
    exporting = true;
    exportProgress = lang === 'vi' ? 'Đang xuất PNG...' : 'Exporting PNG...';
    render();
    try {
      const blob = await renderCanvasToBlob(canvas);
      const num = String(activeIndex + 1).padStart(2, '0');
      triggerBlobDownload(blob, `${slug}-${num}.png`);
      showToast(lang === 'vi' ? `Đã xuất ${slug}-${num}.png` : `Exported ${slug}-${num}.png`);
    } catch (err) {
      showToast(err?.message || 'Export failed.');
    } finally {
      exporting = false;
      exportProgress = '';
      render();
    }
  }

  async function handleExportAll() {
    if (exporting || !visual || !visual.canvases.length) return;
    const total = visual.canvases.length;

    let dirHandle = null;
    if (typeof window.showDirectoryPicker === 'function') {
      try {
        dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        dirHandle = null;
      }
    }

    exporting = true;
    try {
      for (let i = 0; i < total; i++) {
        exportProgress = lang === 'vi' ? `Đang xuất ${i + 1}/${total}...` : `Exporting ${i + 1}/${total}...`;
        render();
        const blob = await renderCanvasToBlob(visual.canvases[i]);
        const filename = `${slug}-${String(i + 1).padStart(2, '0')}.png`;
        if (dirHandle) {
          const fileHandle = await dirHandle.getFileHandle(filename, { create: true });
          const writable = await fileHandle.createWritable();
          await writable.write(blob);
          await writable.close();
        } else {
          triggerBlobDownload(blob, filename);
          await new Promise((r) => setTimeout(r, 320));
        }
      }
      showToast(
        dirHandle
          ? (lang === 'vi' ? `Đã lưu ${total} ảnh PNG vào thư mục đã chọn.` : `Saved ${total} PNG files to chosen folder.`)
          : (lang === 'vi' ? `Đã tải xuống ${total} ảnh PNG rời.` : `Downloaded ${total} PNG files.`)
      );
    } catch (err) {
      showToast(err?.message || 'Export All failed.');
    } finally {
      exporting = false;
      exportProgress = '';
      render();
    }
  }

  function render() {
    if (destroyed || !visual) return;
    const prevEditorScroll = rootEl.querySelector('#vs-editor-scroll')?.scrollTop || 0;
    openDropdown = null;
    openColorPicker = null;
    openBgPathPopover = false;
    openBgOverlayPopover = false;

    const canvas = getActiveCanvas();
    const ratio = VISUAL_RATIO_BY_ID[visual.ratio] || VISUAL_RATIO_BY_ID['3:4'];
    const total = visual.canvases.length;
    const currentTmpl = VISUAL_TEMPLATE_BY_ID[canvas?.template] || VISUAL_TEMPLATES[0];
    const isFullCanvas = Boolean(currentTmpl?.fullCanvas);
    const currentFontPair = VISUAL_FONT_PAIR_BY_ID[visual.fontPair] || VISUAL_FONT_PAIR_BY_ID['editorial-classic'];
    const rawPatternId = canvas?.surfaceOverride || visual.surface || 'ivory';
    const activePatternId = rawPatternId === 'soft-bento' || rawPatternId === 'pastel-tint' ? 'ivory' : rawPatternId;
    const canvasSurfaceObj = VISUAL_SURFACES.find((s) => s.id === activePatternId) || VISUAL_SURFACES[0];
    const rawBgImageId = String(canvas?.bgImage || '').trim();
    const hasBgImage = !isFullCanvas && Boolean(rawBgImageId);
    const activeBgImgLabel = getBgLabelFromRaw(rawBgImageId);
    const customBgItems = loadCustomBgPaths();
    const rawBgVal = String(canvas?.bgColor || '').trim();
    const activeBgKey = rawBgVal
      ? rawBgVal.startsWith('#')
        ? rawBgVal.toUpperCase()
        : rawBgVal
      : '';
    const activeAccentColor = (canvas?.accentOverride || '').toUpperCase();
    const activeTextColor = (canvas?.textColor || '').toUpperCase();
    const hasBgOverlay = Boolean(hasBgImage && canvas?.bgOverlayEnabled);

    const fromTmpl = pendingTemplateSwitch
      ? VISUAL_TEMPLATE_BY_ID[pendingTemplateSwitch.fromId] || VISUAL_TEMPLATES[0]
      : null;
    const toTmpl = pendingTemplateSwitch
      ? VISUAL_TEMPLATE_BY_ID[pendingTemplateSwitch.toId] || VISUAL_TEMPLATES[0]
      : null;

    rootEl.innerHTML = `
      <div class="vs-shell paper-grid">
        <header class="vs-topbar" aria-label="Visual Studio Bar">
          <div class="vs-tb-left">
            <button type="button" class="vs-top-ico" id="vs-back-btn" title="${esc(t('backToLibrary'))}" aria-label="${esc(t('backToLibrary'))}">
              ${VS_SVG.back}
            </button>
            <input type="text" class="vs-title-input" id="vs-set-title" value="${esc(visual.title || '')}" aria-label="Visual Set Title" />
            <span class="vs-top-meta">${total} ${lang === 'vi' ? 'trang' : total === 1 ? 'page' : 'pages'}</span>
            <span class="vs-save-pill ${saving ? 'is-saving' : dirty ? 'is-dirty' : ''}" id="vs-save-pill">${
              saving
                ? lang === 'vi'
                  ? 'Đang lưu...'
                  : 'Saving...'
                : dirty
                  ? lang === 'vi'
                    ? 'Chưa lưu'
                    : 'Unsaved'
                  : lang === 'vi'
                    ? 'Đã lưu'
                    : 'Saved'
            }</span>
          </div>

          <div class="vs-tb-center">
            <div class="vs-toolbar-pill" role="toolbar" aria-label="Canvas Format Controls">
              ${renderDropdownTrigger({
                id: 'vs-set-ratio',
                kind: 'set-ratio',
                label: ratio.label,
                title: t('visualRatioLabel')
              })}
              <span class="vs-tb-sep" aria-hidden="true"></span>
              ${renderDropdownTrigger({
                id: 'vs-set-font-pair',
                kind: 'set-font-pair',
                label: currentFontPair.label,
                iconHtml: VS_SVG.fontPair,
                title: lang === 'vi' ? 'Cặp font chữ (Heading + Body)' : 'Font Pairs (Heading + Body)'
              })}
            </div>
          </div>

          <div class="vs-tb-right">
            <button type="button" class="vs-top-btn ${editorOpen ? 'is-active' : ''}" id="vs-toggle-editor" title="${editorOpen ? (lang === 'vi' ? 'Ẩn Editor' : 'Hide Editor') : (lang === 'vi' ? 'Hiện Editor' : 'Show Editor')}">
              ${VS_SVG.sidebar}
              <span>Editor</span>
            </button>
            <button type="button" class="vs-top-btn" id="vs-save-btn" ${saving ? 'disabled' : ''}>
              ${VS_SVG.save}
              <span>${lang === 'vi' ? 'Lưu' : 'Save'}</span>
            </button>
            <button type="button" class="vs-top-btn" id="vs-export-one" ${exporting ? 'disabled' : ''}>
              ${VS_SVG.download}
              <span>${esc(t('visualExportOne'))}</span>
            </button>
            <button type="button" class="vs-export-cta" id="vs-export-all" ${exporting ? 'disabled' : ''}>
              ${VS_SVG.exportAll}
              <span>${exporting && exportProgress ? esc(exportProgress) : esc(t('visualExportAll', { n: total }))}</span>
            </button>
          </div>
        </header>

        <div class="vs-workspace">
          <div class="vs-main-col">
            <div class="vs-stage" id="vs-stage">
              <div class="vs-counter-badge">${activeIndex + 1} / ${total} &middot; ${ratio.width}&times;${ratio.height} &middot; ${esc(lang === 'vi' ? currentTmpl.nameVi : currentTmpl.nameEn)}</div>
              <button type="button" class="vs-nav-arrow is-prev" id="vs-prev-btn" ${activeIndex <= 0 ? 'disabled' : ''} aria-label="Previous canvas">&lsaquo;</button>
              <div class="vs-stage-viewport" id="vs-stage-viewport">
                <div class="vs-stage-scaler" id="vs-stage-scaler">
                  ${canvas ? renderVisualArtboardHtml(canvas, visual) : ''}
                </div>
              </div>
              <button type="button" class="vs-nav-arrow is-next" id="vs-next-btn" ${activeIndex >= total - 1 ? 'disabled' : ''} aria-label="Next canvas">&rsaquo;</button>

              <nav class="vs-prog-dock" id="vs-prog-dock" aria-label="Canvas pages">
                <div class="vs-prog-steps">
                  ${visual.canvases
                    .map((c, idx) => {
                      const stateCls = idx === activeIndex ? 'is-active' : idx < activeIndex ? 'is-done' : '';
                      const tip = `${String(idx + 1).padStart(2, '0')} · ${getCanvasSnippet(c)}`;
                      return `<button type="button" class="vs-prog-step ${stateCls}" data-idx="${idx}" data-tooltip="${esc(tip)}" aria-label="Page ${idx + 1}"></button>`;
                    })
                    .join('')}
                </div>
                <button type="button" class="vs-prog-add-btn" id="vs-add-canvas-btn" data-tooltip="${esc(t('visualAddCanvas'))}" aria-label="${esc(t('visualAddCanvas'))}">
                  ${VS_SVG.plus}
                </button>
              </nav>
            </div>
          </div>

          <aside class="vs-editor ${editorOpen ? '' : 'is-hidden'}">
            <div class="vs-editor-head">
              <strong>${lang === 'vi' ? `Trang #${activeIndex + 1}` : `Page #${activeIndex + 1}`}</strong>
              <div class="vs-editor-actions">
                <button type="button" class="vs-ed-ico" id="vs-move-left" ${activeIndex <= 0 ? 'disabled' : ''} title="${lang === 'vi' ? 'Đưa lên trước' : 'Move Left'}" aria-label="Move Left">${VS_SVG.moveLeft}</button>
                <button type="button" class="vs-ed-ico" id="vs-move-right" ${activeIndex >= total - 1 ? 'disabled' : ''} title="${lang === 'vi' ? 'Đưa ra sau' : 'Move Right'}" aria-label="Move Right">${VS_SVG.moveRight}</button>
                <button type="button" class="vs-ed-ico" id="vs-dup-canvas" title="${lang === 'vi' ? 'Nhân bản trang' : 'Duplicate Page'}" aria-label="Duplicate">${VS_SVG.duplicate}</button>
                <button type="button" class="vs-ed-ico is-danger" id="vs-del-canvas" ${total <= 1 ? 'disabled' : ''} title="${lang === 'vi' ? 'Xóa trang' : 'Delete Page'}" aria-label="Delete">${VS_SVG.trash}</button>
              </div>
            </div>

            <div class="vs-editor-tabs-wrap">
              <div class="vs-seg-tabs" role="tablist" aria-label="Right Panel Mode">
                <button
                  type="button"
                  role="tab"
                  class="vs-seg-tab ${rightTab === 'edit' ? 'is-active' : ''}"
                  data-right-tab="edit"
                  aria-selected="${rightTab === 'edit' ? 'true' : 'false'}"
                >
                  <span class="vs-seg-ico">${VS_SVG.tabEdit}</span>
                  <span>${lang === 'vi' ? 'Chỉnh sửa' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  class="vs-seg-tab ${rightTab === 'templates' ? 'is-active' : ''}"
                  data-right-tab="templates"
                  aria-selected="${rightTab === 'templates' ? 'true' : 'false'}"
                >
                  <span class="vs-seg-ico">${VS_SVG.tabTemplates}</span>
                  <span>Template</span>
                </button>
              </div>
            </div>

            ${
              canvas
                ? rightTab === 'edit'
                  ? `
              <div class="vs-editor-scroll" id="vs-editor-scroll">
                ${
                  isFullCanvas
                    ? `<div class="vs-hint">${lang === 'vi' ? 'Template hiển thị toàn khung (không dùng nền ngoài).' : 'Full-canvas template (no outer canvas background).'}</div>`
                    : `
                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Background</label>
                      <div class="vs-bg-head-right">
                        <span class="vs-bg-status-txt">${esc(activeBgImgLabel)}</span>
                        ${
                          hasBgImage
                            ? `<button type="button" class="vs-bg-overlay-btn ${hasBgOverlay ? 'is-on' : ''}" id="vs-bg-overlay-btn" data-bg-overlay-btn title="${lang === 'vi' ? 'Lớp phủ màu & độ mờ nền' : 'Background Color Overlay'}" aria-label="Background Color Overlay">${VS_SVG.overlay}</button>`
                            : ''
                        }
                      </div>
                    </div>
                    <div class="vs-bg-img-grid" role="group" aria-label="Background">
                      <button
                        type="button"
                        class="vs-bg-img-tile is-none ${rawBgImageId === '' ? 'is-active' : ''}"
                        data-canvas-bg-img=""
                        title="${lang === 'vi' ? 'Không' : 'None'}"
                        aria-label="${lang === 'vi' ? 'Không' : 'None'}"
                      ></button>
                      <button
                        type="button"
                        class="vs-bg-add-btn"
                        id="vs-bg-add-btn"
                        data-bg-img-add
                        title="${lang === 'vi' ? 'Thêm ảnh nền từ đường dẫn hoặc URL' : 'Add background from path or URL'}"
                        aria-label="Add custom background"
                      >${VS_SVG.plus}</button>
                      ${customBgItems
                        .map((item) => {
                          const resolvedUrl = resolveVisualBgImageUrl(item.value);
                          if (!resolvedUrl) return '';
                          const isSel = rawBgImageId === item.value;
                          return `
                            <button
                              type="button"
                              class="vs-bg-img-tile ${isSel ? 'is-active' : ''}"
                              data-canvas-bg-img="${esc(item.value)}"
                              style="background-image:url('${esc(resolvedUrl)}');"
                              title="${esc(item.label || item.value)}"
                              aria-label="${esc(item.label || item.value)}"
                            ></button>
                          `;
                        })
                        .join('')}
                      ${VISUAL_BG_IMAGES.filter((bgOpt) => Boolean(bgOpt.url))
                        .map((bgOpt) => {
                          const isSel = rawBgImageId === bgOpt.id;
                          const lbl = lang === 'vi' ? bgOpt.labelVi : bgOpt.labelEn;
                          return `
                            <button
                              type="button"
                              class="vs-bg-img-tile ${isSel ? 'is-active' : ''}"
                              data-canvas-bg-img="${esc(bgOpt.id)}"
                              style="background-image:url('${esc(bgOpt.url)}');"
                              title="${esc(lbl)}"
                              aria-label="${esc(lbl)}"
                            ></button>
                          `;
                        })
                        .join('')}
                    </div>
                  </div>

                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Canvas Pattern</label>
                      ${hasBgImage ? `<span class="vs-locked-badge">${lang === 'vi' ? 'Đã khóa' : 'Locked'}</span>` : ''}
                    </div>
                    ${renderDropdownTrigger({
                      id: 'vs-canvas-surface',
                      kind: 'canvas-surface',
                      label: lang === 'vi' ? canvasSurfaceObj.labelVi : canvasSurfaceObj.labelEn,
                      dotColor: canvasSurfaceObj.previewBg,
                      block: true,
                      disabled: hasBgImage,
                      title: hasBgImage ? (lang === 'vi' ? 'Tự động khóa khi đang bật ảnh Background' : 'Auto-locked while a Background image is active') : ''
                    })}
                    ${hasBgImage ? `<div class="vs-hint">${lang === 'vi' ? 'Canvas Pattern tự khóa để không đè lên ảnh Background. Chọn "Không" ở Background để mở lại.' : 'Canvas Pattern is locked while Background is active. Select "None" above to unlock.'}</div>` : ''}
                  </div>

                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Canvas Color</label>
                    </div>
                    <div class="vs-color-grid">
                      <button
                        type="button"
                        class="vs-color-swatch is-none ${!rawBgVal ? 'is-active' : ''}"
                        data-canvas-bg=""
                        title="${lang === 'vi' ? 'Mặc định' : 'Default'}"
                        aria-label="Default Canvas Color"
                      ></button>
                      ${VISUAL_CANVAS_COLORS.map((c) => {
                        const cmp = c.value.startsWith('#') ? c.value.toUpperCase() : c.value;
                        const bgStyle = c.css || c.value;
                        return `<button type="button" class="vs-color-swatch ${c.isGradient ? 'is-gradient' : ''} ${activeBgKey === cmp ? 'is-active' : ''}" data-canvas-bg="${esc(c.value)}" style="background:${esc(bgStyle)};" title="${esc(c.label)}" aria-label="${esc(c.label)}"></button>`;
                      }).join('')}
                      <button type="button" class="vs-color-add-btn" data-color-picker="bg" title="${lang === 'vi' ? 'Chọn màu HEX tùy chỉnh' : 'Custom HEX color'}" aria-label="Custom Canvas Color">${VS_SVG.plus}</button>
                    </div>
                  </div>
                `
                }

                <div class="vs-field-group">
                  <div class="vs-subcard-head">
                    <label class="vs-label">Accent Color</label>
                  </div>
                  <div class="vs-color-grid">
                    <button
                      type="button"
                      class="vs-color-swatch is-none ${!activeAccentColor ? 'is-active' : ''}"
                      data-canvas-accent=""
                      title="${lang === 'vi' ? 'Mặc định' : 'Default'}"
                      aria-label="Default Accent Color"
                    ></button>
                    ${VISUAL_ACCENTS.map(
                      (a) => `<button type="button" class="vs-color-swatch ${activeAccentColor === a.color.toUpperCase() ? 'is-active' : ''}" data-canvas-accent="${a.color}" style="background:${a.color};" title="${esc(a.label)}" aria-label="${esc(a.label)}"></button>`
                    ).join('')}
                    <button type="button" class="vs-color-add-btn" data-color-picker="accent" title="${lang === 'vi' ? 'Chọn màu nhấn HEX tùy chỉnh' : 'Custom Accent HEX color'}" aria-label="Custom Accent Color">${VS_SVG.plus}</button>
                  </div>
                </div>

                <div class="vs-field-group">
                  <div class="vs-subcard-head">
                    <label class="vs-label">Text Color</label>
                  </div>
                  <div class="vs-color-grid">
                    <button
                      type="button"
                      class="vs-color-swatch is-none ${!activeTextColor ? 'is-active' : ''}"
                      data-canvas-text=""
                      title="${lang === 'vi' ? 'Mặc định' : 'Default'}"
                      aria-label="Default Text Color"
                    ></button>
                    ${VISUAL_TEXT_COLORS.map(
                      (tc) => `<button type="button" class="vs-color-swatch ${activeTextColor === tc.color.toUpperCase() ? 'is-active' : ''}" data-canvas-text="${tc.color}" style="background:${tc.color};" title="${esc(tc.label)}" aria-label="${esc(tc.label)}"></button>`
                    ).join('')}
                    <button type="button" class="vs-color-add-btn" data-color-picker="text" title="${lang === 'vi' ? 'Chọn màu chữ HEX tùy chỉnh' : 'Custom Text HEX color'}" aria-label="Custom Text Color">${VS_SVG.plus}</button>
                  </div>
                </div>

                <div style="height:1px;background:var(--paper-border);"></div>

                ${renderFieldEditor(canvas)}
              </div>
            `
                  : `
              <div class="vs-editor-scroll" id="vs-editor-scroll">
                <div class="vs-tpl-groups">
                  ${VISUAL_TEMPLATE_GROUPS.map((grp) => {
                    const groupTemplates = VISUAL_TEMPLATES.filter((tm) => tm.group === grp.id);
                    return `
                      <section class="vs-tpl-group">
                        <div class="vs-tpl-group-head">
                          <span>${esc(lang === 'vi' ? grp.labelVi : grp.labelEn)}</span>
                          <span class="vs-tpl-group-count">${groupTemplates.length}</span>
                        </div>
                        <div class="vs-tpl-grid">
                          ${groupTemplates
                            .map(
                              (tm) => `
                            <button
                              type="button"
                              class="vs-tpl-card ${canvas.template === tm.id ? 'is-active' : ''}"
                              data-switch-template="${tm.id}"
                              title="${esc(lang === 'vi' ? tm.descVi : tm.descEn)}"
                            >
                              <div class="vs-tpl-thumb" aria-hidden="true">${renderVisualTemplateThumb(tm.id)}</div>
                              <div class="vs-tpl-meta">
                                <span class="vs-tpl-name">${esc(lang === 'vi' ? tm.nameVi : tm.nameEn)}</span>
                                <span class="vs-tpl-badge">${esc(tm.badge)}</span>
                              </div>
                            </button>
                          `
                            )
                            .join('')}
                        </div>
                      </section>
                    `;
                  }).join('')}
                </div>
              </div>
            `
                : ''
            }
          </aside>
        </div>

        <div id="vs-dd-popover-host"></div>

        ${
          pickerOpen
            ? `
          <div class="vs-modal-backdrop" id="vs-picker-backdrop">
            <div class="vs-modal">
              <div class="vs-modal-head">
                <h3>${lang === 'vi' ? 'Chọn Template để thêm ảnh mới' : 'Choose a Template'}</h3>
                <button type="button" class="vs-mini-btn" id="vs-picker-close">Esc</button>
              </div>
              <div class="vs-picker-groups">
                ${VISUAL_TEMPLATE_GROUPS.map((grp) => {
                  const groupTemplates = VISUAL_TEMPLATES.filter((tm) => tm.group === grp.id);
                  return `
                    <section class="vs-picker-group">
                      <div class="vs-picker-group-head">
                        <span>${esc(lang === 'vi' ? grp.labelVi : grp.labelEn)}</span>
                        <span class="vs-picker-group-count">${groupTemplates.length}</span>
                      </div>
                      <div class="vs-tmpl-picker-grid">
                        ${groupTemplates
                          .map(
                            (tm) => `
                          <button type="button" class="vs-tmpl-pick-card" data-pick-template="${tm.id}">
                            <div class="vs-tpl-thumb" aria-hidden="true">${renderVisualTemplateThumb(tm.id)}</div>
                            <span class="vs-tmpl-pick-badge">${esc(tm.badge)}</span>
                            <strong>${esc(lang === 'vi' ? tm.nameVi : tm.nameEn)}</strong>
                            <span>${esc(lang === 'vi' ? tm.descVi : tm.descEn)}</span>
                          </button>
                        `
                          )
                          .join('')}
                      </div>
                    </section>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `
            : ''
        }

        ${
          pendingTemplateSwitch
            ? `
          <div class="vs-modal-backdrop" id="vs-confirm-backdrop">
            <div class="vs-modal is-confirm" role="dialog" aria-modal="true" aria-labelledby="vs-confirm-title">
              <div class="vs-modal-head">
                <h3 id="vs-confirm-title">${lang === 'vi' ? 'Thay thế nội dung trang hiện tại?' : 'Replace current page content?'}</h3>
                <button type="button" class="vs-mini-btn" id="vs-confirm-cancel-x">Esc</button>
              </div>
              <p class="vs-confirm-body">
                ${
                  lang === 'vi'
                    ? `Trang #${activeIndex + 1} (${esc(fromTmpl?.nameVi || '')}) đã có chỉnh sửa. Khi chuyển sang <strong>${esc(toTmpl?.nameVi || '')}</strong>, nội dung hiện tại của trang này sẽ bị thay thế bằng dữ liệu mẫu mới.`
                    : `Page #${activeIndex + 1} (${esc(fromTmpl?.nameEn || '')}) has been edited. Switching to <strong>${esc(toTmpl?.nameEn || '')}</strong> will replace its current content with the new template defaults.`
                }
              </p>
              <div class="vs-confirm-actions">
                <button type="button" class="vs-btn" id="vs-confirm-cancel">${lang === 'vi' ? 'Hủy' : 'Cancel'}</button>
                <button type="button" class="vs-btn is-danger-solid" id="vs-confirm-ok">${lang === 'vi' ? 'Thay thế trang' : 'Replace Page'}</button>
              </div>
            </div>
          </div>
        `
            : ''
        }
      </div>
    `;

    const nextEditorScroll = rootEl.querySelector('#vs-editor-scroll');
    if (nextEditorScroll && prevEditorScroll > 0) {
      nextEditorScroll.scrollTop = prevEditorScroll;
    }

    bindEvents();
    updateStageScale();
    if (hasBgImage) {
      verifyActiveBgImage(canvas);
    }
  }

  function bindEvents() {
    rootEl.querySelector('#vs-back-btn')?.addEventListener('click', async () => {
      if (dirty) await persistNow({ silent: true });
      onBackToLauncher?.();
    });

    rootEl.querySelector('#vs-set-title')?.addEventListener('input', (e) => {
      visual.title = e.target.value;
      markDirty();
    });

    rootEl.querySelectorAll('[data-right-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.dataset.rightTab;
        if (nextTab && nextTab !== rightTab) {
          closeDropdown();
          rightTab = nextTab;
          render();
          const sc = rootEl.querySelector('#vs-editor-scroll');
          if (sc) sc.scrollTop = 0;
        }
      });
    });

    rootEl.querySelectorAll('[data-switch-template]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const canvas = getActiveCanvas();
        const nextTmpl = btn.dataset.switchTemplate;
        if (!canvas || !nextTmpl || nextTmpl === canvas.template) return;
        if (isCanvasDataModified(canvas)) {
          pendingTemplateSwitch = { fromId: canvas.template, toId: nextTmpl };
          render();
          return;
        }
        canvas.template = nextTmpl;
        canvas.data = createDefaultCanvasData(nextTmpl);
        markDirty();
        render();
      });
    });

    rootEl.querySelectorAll('.vs-dd-btn[data-dd-kind]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeBgPathPopover();
        closeBgOverlayPopover();
        openDropdownFromTrigger(btn);
      });
    });

    rootEl.querySelector('#vs-toggle-editor')?.addEventListener('click', () => {
      editorOpen = !editorOpen;
      render();
    });

    rootEl.querySelector('#vs-save-btn')?.addEventListener('click', () => persistNow());
    rootEl.querySelector('#vs-export-one')?.addEventListener('click', () => handleExportSingle());
    rootEl.querySelector('#vs-export-all')?.addEventListener('click', () => handleExportAll());

    rootEl.querySelector('#vs-prev-btn')?.addEventListener('click', () => {
      if (activeIndex > 0) {
        activeIndex--;
        render();
      }
    });

    rootEl.querySelector('#vs-next-btn')?.addEventListener('click', () => {
      if (activeIndex < visual.canvases.length - 1) {
        activeIndex++;
        render();
      }
    });

    rootEl.querySelectorAll('.vs-prog-step[data-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Number(btn.dataset.idx);
        if (Number.isInteger(next) && next !== activeIndex) {
          activeIndex = next;
          render();
        }
      });
    });

    rootEl.querySelector('#vs-add-canvas-btn')?.addEventListener('click', () => {
      closeDropdown();
      closeColorPicker();
      pickerOpen = true;
      render();
    });

    rootEl.querySelector('#vs-picker-close')?.addEventListener('click', () => {
      pickerOpen = false;
      render();
    });

    rootEl.querySelector('#vs-picker-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'vs-picker-backdrop') {
        pickerOpen = false;
        render();
      }
    });

    rootEl.querySelectorAll('[data-pick-template]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const newCanvas = createEmptyCanvas(btn.dataset.pickTemplate);
        visual.canvases.splice(activeIndex + 1, 0, newCanvas);
        activeIndex = activeIndex + 1;
        pickerOpen = false;
        markDirty();
        render();
      });
    });

    // Replace confirmation modal
    const cancelConfirm = () => {
      pendingTemplateSwitch = null;
      render();
    };
    rootEl.querySelector('#vs-confirm-cancel')?.addEventListener('click', cancelConfirm);
    rootEl.querySelector('#vs-confirm-cancel-x')?.addEventListener('click', cancelConfirm);
    rootEl.querySelector('#vs-confirm-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'vs-confirm-backdrop') cancelConfirm();
    });
    rootEl.querySelector('#vs-confirm-ok')?.addEventListener('click', () => {
      const canvas = getActiveCanvas();
      const targetId = pendingTemplateSwitch?.toId;
      pendingTemplateSwitch = null;
      if (canvas && targetId) {
        canvas.template = targetId;
        canvas.data = createDefaultCanvasData(targetId);
        markDirty();
      }
      render();
    });

    // Canvas management actions
    rootEl.querySelector('#vs-move-left')?.addEventListener('click', () => {
      if (activeIndex <= 0) return;
      const arr = visual.canvases;
      [arr[activeIndex - 1], arr[activeIndex]] = [arr[activeIndex], arr[activeIndex - 1]];
      activeIndex--;
      markDirty();
      render();
    });

    rootEl.querySelector('#vs-move-right')?.addEventListener('click', () => {
      const arr = visual.canvases;
      if (activeIndex >= arr.length - 1) return;
      [arr[activeIndex + 1], arr[activeIndex]] = [arr[activeIndex], arr[activeIndex + 1]];
      activeIndex++;
      markDirty();
      render();
    });

    rootEl.querySelector('#vs-dup-canvas')?.addEventListener('click', () => {
      const cur = getActiveCanvas();
      if (!cur) return;
      const copy = JSON.parse(JSON.stringify(cur));
      copy.id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      visual.canvases.splice(activeIndex + 1, 0, copy);
      activeIndex++;
      markDirty();
      render();
    });

    rootEl.querySelector('#vs-del-canvas')?.addEventListener('click', () => {
      if (visual.canvases.length <= 1) return;
      visual.canvases.splice(activeIndex, 1);
      if (activeIndex >= visual.canvases.length) activeIndex = visual.canvases.length - 1;
      markDirty();
      render();
    });

    rootEl.querySelectorAll('[data-canvas-accent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeColorPicker();
        closeBgOverlayPopover();
        applyColorValue('accent', btn.dataset.canvasAccent, { syncHexInput: false });
      });
    });

    rootEl.querySelectorAll('[data-canvas-text]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeColorPicker();
        closeBgOverlayPopover();
        applyColorValue('text', btn.dataset.canvasText, { syncHexInput: false });
      });
    });

    rootEl.querySelectorAll('[data-canvas-bg-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = getActiveCanvas();
        if (!c) return;
        const nextBg = String(btn.dataset.canvasBgImg || '').trim();
        c.bgImage = nextBg;
        if (openDropdown?.kind === 'canvas-surface') closeDropdown();
        closeBgPathPopover();
        closeBgOverlayPopover();
        markDirty();
        render();
        if (nextBg && !VISUAL_BG_IMAGE_BY_ID[nextBg]) {
          verifyActiveBgImage(c, { force: true });
        }
      });
    });

    rootEl.querySelectorAll('[data-bg-img-add]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openCustomBgPathPopover(btn);
      });
    });

    rootEl.querySelectorAll('[data-bg-overlay-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openBgOverlayPopoverFn(btn);
      });
    });

    rootEl.querySelectorAll('[data-canvas-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeColorPicker();
        closeBgOverlayPopover();
        applyColorValue('bg', btn.dataset.canvasBg, { syncHexInput: false });
      });
    });

    rootEl.querySelectorAll('[data-color-picker]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openCustomColorPicker(btn.dataset.colorPicker, btn);
      });
    });

    // Live template field edits (keep focus!)
    hideFmtBar();
    const editorScroll = rootEl.querySelector('#vs-editor-scroll');
    if (editorScroll) {
      editorScroll.addEventListener('scroll', () => {
        hideFmtBar();
        if (openDropdown) closeDropdown();
        if (openColorPicker) closeColorPicker();
        if (openBgPathPopover) closeBgPathPopover();
        if (openBgOverlayPopover) closeBgOverlayPopover();
      });

      editorScroll.querySelectorAll('[data-path]').forEach((el) => {
        const handler = () => {
          const canvas = getActiveCanvas();
          if (!canvas) return;
          const dtype = el.dataset.type;
          let val;
          if (dtype === 'bool') val = Boolean(el.checked);
          else if (dtype === 'number') val = Number(el.value);
          else val = String(el.value || '').replace(/[\u2013\u2014]/g, '-');
          setByPath(canvas.data, el.dataset.path, val);
          markDirty();
          renderArtboardOnly();
        };
        el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', handler);

        if (isRichEditableField(el)) {
          el.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && !e.altKey) {
              const k = e.key.toLowerCase();
              if (k === 'b' || k === 'i' || k === 'u') {
                e.preventDefault();
                applyInlineFormat(el, k === 'b' ? 'bold' : k === 'i' ? 'italic' : 'underline');
                syncFmtBar(el);
              }
            }
          });

          el.addEventListener('paste', (e) => {
            const html = e.clipboardData?.getData('text/html');
            if (!html || !hasSemanticHtmlFormatting(html)) return;
            const isSingleLine = el.tagName.toLowerCase() === 'input';
            const converted = htmlClipboardToVisualMarkup(html, isSingleLine);
            if (!converted) return;
            e.preventDefault();
            const val = String(el.value || '');
            const s = el.selectionStart ?? val.length;
            const end = el.selectionEnd ?? s;
            el.value = val.slice(0, s) + converted + val.slice(end);
            const caret = s + converted.length;
            el.setSelectionRange(caret, caret);
            el.dispatchEvent(new Event('input', { bubbles: true }));
            hideFmtBar();
          });

          el.addEventListener('mouseup', () => syncFmtBar(el));
          el.addEventListener('keyup', () => syncFmtBar(el));
          el.addEventListener('select', () => syncFmtBar(el));
          el.addEventListener('blur', () => hideFmtBar());
        }
      });

      editorScroll.querySelectorAll('[data-arr-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const canvas = getActiveCanvas();
          if (!canvas) return;
          const target = btn.dataset.arrAdd;
          if (target === 'rows') {
            canvas.data.rows.push({ title: 'New checklist row', badge: 'Check', tone: 'blue' });
          } else if (target === 'footerLinks') {
            canvas.data.footerLinks.push({ text: 'Additional takeaway', action: '->' });
          } else if (target === 'items') {
            canvas.data.items.push({ topLeft: 'STEP', topRight: 'NOTE', title: 'New ticket card', subtitle: 'Short takeaway here', duration: '1m', tone: 'blue' });
          } else if (target === 'steps') {
            const nextNum = String((canvas.data.steps?.length || 0) + 1).padStart(2, '0');
            canvas.data.steps.push({ num: nextNum, title: 'New Step', body: 'Describe this step briefly.', tone: 'peach', pin: 'orange' });
          } else if (target === 'paragraphs') {
            canvas.data.paragraphs.push('New punchy line.');
          } else if (target.startsWith('groups.') && target.endsWith('.items')) {
            const gi = Number(target.split('.')[1]);
            canvas.data.groups[gi]?.items?.push({ dot: 'blue', title: 'New Task', status: 'Completed', desc: 'Short summary', time: 'now' });
          } else if (target === 'notes') {
            canvas.data.notes.push({ text: 'New sticky note reminder', x: 32, y: 36, rotate: -4, pin: 'purple' });
          } else if (target === 'events') {
            canvas.data.events.push({ dayNum: '28', dayName: 'SAT', title: 'New Workshop', badge: 'Upcoming', tone: 'blue', dateText: 'Dec 28 at 7:00 pm', location: 'Room 101' });
          } else if (target === 'leftItems') {
            canvas.data.leftItems.push('New Do point');
          } else if (target === 'rightItems') {
            canvas.data.rightItems.push("Don't skip this check");
          } else if (target === 'topItems') {
            canvas.data.topItems.push('New contrast point');
          } else if (target === 'bottomItems') {
            canvas.data.bottomItems.push('New positive point');
          } else if (target === 'messages') {
            canvas.data.messages.push({ side: 'left', text: 'New message...', time: '11:49', reaction: false });
          }
          markDirty();
          render();
        });
      });

      editorScroll.querySelectorAll('[data-arr-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const canvas = getActiveCanvas();
          if (!canvas) return;
          const [pathStr, idxStr] = btn.dataset.arrDel.split(':');
          const idx = Number(idxStr);
          const parts = pathStr.split('.');
          let arr = canvas.data;
          for (const p of parts) arr = arr?.[p];
          if (Array.isArray(arr) && idx >= 0 && idx < arr.length) {
            arr.splice(idx, 1);
            markDirty();
            render();
          }
        });
      });

      editorScroll.querySelector('[data-qa-avatar-upload]')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        const canvas = getActiveCanvas();
        if (!file || !canvas) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            canvas.data.authorAvatar = reader.result;
            markDirty();
            render();
          }
        };
        reader.readAsDataURL(file);
      });

      editorScroll.querySelector('[data-qa-avatar-clear]')?.addEventListener('click', () => {
        const canvas = getActiveCanvas();
        if (!canvas) return;
        canvas.data.authorAvatar = '';
        markDirty();
        render();
      });
    }

    const stageEl = rootEl.querySelector('#vs-stage');
    if (stageEl && typeof ResizeObserver === 'function') {
      if (resizeObserver) resizeObserver.disconnect();
      resizeObserver = new ResizeObserver(() => updateStageScale());
      resizeObserver.observe(stageEl);
    }
  }

  function onGlobalMouseDown(e) {
    if (openDropdown && !e.target?.closest?.('.vs-dd-popover, .vs-dd-btn')) {
      closeDropdown();
    }
    if (openColorPicker && !e.target?.closest?.('.vs-color-popover, .vs-color-add-btn')) {
      closeColorPicker();
    }
    if (openBgPathPopover && !e.target?.closest?.('.vs-bg-path-popover, .vs-bg-add-btn')) {
      closeBgPathPopover();
    }
    if (openBgOverlayPopover && !e.target?.closest?.('.vs-bg-overlay-popover, .vs-bg-overlay-btn')) {
      closeBgOverlayPopover();
    }
  }

  function onWindowResize() {
    hideFmtBar();
    if (openDropdown) closeDropdown();
    if (openColorPicker) closeColorPicker();
    if (openBgPathPopover) closeBgPathPopover();
    if (openBgOverlayPopover) closeBgOverlayPopover();
  }

  function onGlobalMouseUp() {
    const active = document.activeElement;
    if (active && rootEl.contains(active) && active.matches?.('#vs-editor-scroll [data-path]') && isRichEditableField(active)) {
      syncFmtBar(active);
    }
  }

  function onKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      persistNow();
      return;
    }
    if (e.key === 'Escape') {
      if (fmtBarEl?.classList.contains('is-visible')) {
        hideFmtBar();
        return;
      }
      if (openBgOverlayPopover) {
        closeBgOverlayPopover();
        return;
      }
      if (openBgPathPopover) {
        closeBgPathPopover();
        return;
      }
      if (openColorPicker) {
        closeColorPicker();
        return;
      }
      if (openDropdown) {
        closeDropdown();
        return;
      }
      if (pendingTemplateSwitch) {
        pendingTemplateSwitch = null;
        render();
        return;
      }
      if (pickerOpen) {
        pickerOpen = false;
        render();
        return;
      }
    }
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (pendingTemplateSwitch || pickerOpen) return;
    if (e.key === 'ArrowLeft' && activeIndex > 0) {
      activeIndex--;
      render();
    } else if (e.key === 'ArrowRight' && visual && activeIndex < visual.canvases.length - 1) {
      activeIndex++;
      render();
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('mousedown', onGlobalMouseDown);
  window.addEventListener('mouseup', onGlobalMouseUp);
  window.addEventListener('resize', onWindowResize);

  loadVisualSet(slug)
    .then((loaded) => {
      if (destroyed) return;
      if (!loaded || !loaded.visual) {
        onBackToLauncher?.();
        return;
      }
      visual = loaded.visual;
      render();
    })
    .catch(() => {
      if (!destroyed) onBackToLauncher?.();
    });

  return () => {
    destroyed = true;
    clearTimeout(autosaveTimer);
    clearTimeout(toastTimer);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('mousedown', onGlobalMouseDown);
    window.removeEventListener('mouseup', onGlobalMouseUp);
    window.removeEventListener('resize', onWindowResize);
    if (fmtBarEl) {
      fmtBarEl.remove();
      fmtBarEl = null;
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
  };
}
