const STRIP_BLOCKS = 'script, style, meta, link, title, noscript, iframe, object, embed, form, input, button, select, textarea, svg';
const STRIP_BLOCKS_SOURCE = 'script, style, meta, link, title, noscript, iframe, object, embed, form, input, button, select, textarea';
const CONTAINER_TAGS = new Set(['DIV', 'SECTION', 'ARTICLE', 'MAIN', 'ASIDE', 'FIGURE', 'HEADER', 'FOOTER']);
const BLOCK_CHILD_SELECTOR = 'table, p, ul, ol, h1, h2, h3, h4, h5, h6, blockquote, pre, div, hr';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function unwrapElement(el) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) {
    parent.insertBefore(el.firstChild, el);
  }
  parent.removeChild(el);
}

function wrapChildrenWithTag(el, tagName) {
  const doc = el.ownerDocument;
  const wrapper = doc.createElement(tagName);
  while (el.firstChild) {
    wrapper.appendChild(el.firstChild);
  }
  el.appendChild(wrapper);
}

function normalizeInlineSemantics(el) {
  const tag = el.tagName;
  const fw = String(el.style?.fontWeight || '').trim().toLowerCase();
  const fs = String(el.style?.fontStyle || '').trim().toLowerCase();
  const td = String(el.style?.textDecoration || el.style?.textDecorationLine || '').trim().toLowerCase();

  if ((tag === 'B' || tag === 'STRONG') && (fw === 'normal' || fw === '400')) {
    unwrapElement(el);
    return false;
  }

  const isHeadingOrTh = /^H[1-6]$/.test(tag) || tag === 'TH';
  if (!isHeadingOrTh && tag !== 'B' && tag !== 'STRONG') {
    const fwNum = Number(fw);
    if (fw === 'bold' || fw === 'bolder' || (!Number.isNaN(fwNum) && fwNum >= 600)) {
      wrapChildrenWithTag(el, 'strong');
    }
  }
  if (tag !== 'I' && tag !== 'EM' && (fs === 'italic' || fs === 'oblique')) {
    wrapChildrenWithTag(el, 'em');
  }
  if (tag !== 'U' && tag !== 'A' && td.includes('underline')) {
    wrapChildrenWithTag(el, 'u');
  }
  if (tag !== 'S' && tag !== 'STRIKE' && tag !== 'DEL' && td.includes('line-through')) {
    wrapChildrenWithTag(el, 's');
  }
  return true;
}

function keepSafeAttributes(el, { preserveStyle = '' } = {}) {
  const tag = el.tagName;
  const href = tag === 'A' ? String(el.getAttribute('href') || '').trim() : '';
  const src = tag === 'IMG' ? String(el.getAttribute('src') || '').trim() : '';
  const alt = tag === 'IMG' ? String(el.getAttribute('alt') || '') : '';
  const colspan = (tag === 'TD' || tag === 'TH') ? el.getAttribute('colspan') : null;
  const rowspan = (tag === 'TD' || tag === 'TH') ? el.getAttribute('rowspan') : null;

  for (const attr of Array.from(el.attributes)) {
    el.removeAttribute(attr.name);
  }

  if (tag === 'A' && /^(https?:|mailto:|tel:|#|\/)/i.test(href)) {
    el.setAttribute('href', href);
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer');
  }
  if (tag === 'IMG' && /^(https?:\/\/|\/|data:image\/)/i.test(src)) {
    el.setAttribute('src', src);
    if (alt) el.setAttribute('alt', alt);
  }
  if (colspan && /^\d+$/.test(colspan)) el.setAttribute('colspan', colspan);
  if (rowspan && /^\d+$/.test(rowspan)) el.setAttribute('rowspan', rowspan);
  if (preserveStyle) el.setAttribute('style', preserveStyle);
}

export function sanitizeMergedHtml(rawHtml) {
  const src = String(rawHtml || '').trim();
  if (!src || typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(src, 'text/html');
  if (!doc?.body) return '';

  doc.body.querySelectorAll(STRIP_BLOCKS).forEach((n) => n.remove());

  const elements = Array.from(doc.body.querySelectorAll('*')).reverse();
  for (const el of elements) {
    if (!el.isConnected) continue;
    if (!normalizeInlineSemantics(el)) continue;

    const tag = el.tagName;
    if (tag === 'SPAN' || tag === 'FONT') {
      unwrapElement(el);
      continue;
    }

    if (CONTAINER_TAGS.has(tag) && el.querySelector(BLOCK_CHILD_SELECTOR)) {
      unwrapElement(el);
      continue;
    }

    if (tag === 'H4' || tag === 'H5' || tag === 'H6') {
      const h3 = doc.createElement('h3');
      while (el.firstChild) h3.appendChild(el.firstChild);
      el.replaceWith(h3);
      continue;
    }

    keepSafeAttributes(el);

    if ((tag === 'P' || tag === 'DIV') && !el.querySelector('img, br, hr, table, ul, ol') && !el.textContent.trim()) {
      el.remove();
    }
  }

  return doc.body.innerHTML.trim();
}

export function sanitizeKeepSourceHtml(rawHtml) {
  const src = String(rawHtml || '').trim();
  if (!src || typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(src, 'text/html');
  if (!doc?.body) return '';

  doc.body.querySelectorAll(STRIP_BLOCKS_SOURCE).forEach((n) => n.remove());

  const elements = Array.from(doc.body.querySelectorAll('*')).reverse();
  for (const el of elements) {
    if (!el.isConnected) continue;
    if (!normalizeInlineSemantics(el)) continue;

    const tag = el.tagName;
    if (CONTAINER_TAGS.has(tag) && el.querySelector(BLOCK_CHILD_SELECTOR)) {
      unwrapElement(el);
      continue;
    }

    const kept = [];
    const s = el.style;
    if (s) {
      if (s.color && s.color !== 'inherit') kept.push(`color: ${s.color}`);
      const bgc = String(s.backgroundColor || '').trim().toLowerCase();
      if (bgc && bgc !== 'transparent' && bgc !== 'rgba(0, 0, 0, 0)' && bgc !== 'inherit') {
        kept.push(`background-color: ${s.backgroundColor}`);
      }
      if (s.fontFamily) kept.push(`font-family: ${s.fontFamily}`);
      if (s.fontSize) kept.push(`font-size: ${s.fontSize}`);
      if (s.textAlign) kept.push(`text-align: ${s.textAlign}`);
    }

    keepSafeAttributes(el, { preserveStyle: kept.join('; ') });
  }

  return doc.body.innerHTML.trim();
}

export function plainTextToHtml(rawText) {
  const text = String(rawText || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return '<p></p>';
  const blocks = text.split(/\n\s*\n/).filter((b) => b.length > 0);
  if (!blocks.length) return '<p></p>';
  return blocks
    .map((block) => `<p>${escHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('');
}
