import { VISUAL_FONT_PAIR_BY_ID, VISUAL_RATIO_BY_ID, VISUAL_TEMPLATE_BY_ID, resolveCanvasBg, resolveVisualBgImageUrl } from '../lib/visuals.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRichText(str, options = {}) {
  const { multiline = true, bullets = true, italicClass = '' } = options;
  const normalized = String(str ?? '').replace(/\r\n/g, '\n');
  if (!normalized) return '';

  const codeTokens = [];
  const stashCode = (html) => {
    const token = `\uE000VSCODE_${codeTokens.length}\uE001`;
    codeTokens.push(html);
    return token;
  };

  let out = esc(normalized);

  // 1. Protect inline backtick code before restoring HTML / parsing markdown
  out = out.replace(/`([^`\n]+)`/g, (_, inner) => stashCode(`<code class="vs-inline-code">${inner}</code>`));

  // 2. Restore whitelisted inline HTML tags (strip attributes)
  out = out.replace(/&lt;br(?:\s(?:(?!&gt;|&lt;).)*?)?\s*\/?&gt;/gi, multiline ? '<br/>' : ' ');
  out = out.replace(
    /&lt;(\/?)(b|strong|i|em|u|s|del|mark|sup|sub|code)(?:\s(?:(?!&gt;|&lt;).)*?)?&gt;/gi,
    (_, slash, rawTag) => {
      const tag = rawTag.toLowerCase();
      if (slash) return `</${tag}>`;
      if (tag === 'code') return '<code class="vs-inline-code">';
      return `<${tag}>`;
    }
  );

  // 3. Protect explicit <code>...</code> blocks from markdown emphasis parsing
  out = out.replace(/<code class="vs-inline-code">[\s\S]*?<\/code>/gi, (m) => stashCode(m));

  // 4. Parse line-start markdown bullets before *italic*
  if (bullets) {
    out = out.replace(/^([ \t]*)[*-][ \t]+/gm, '$1<span class="vs-rt-bullet">&bull;</span> ');
  }

  // 5. Parse markdown bold+italic, bold, italic, and underline
  out = out.replace(/\*\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/(?<!\*)\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*(?!\*)/g, '<strong>$1</strong>');
  out = out.replace(/(?<!\*)\*([^\s*](?:[^*\n]*?[^\s*])?)\*(?!\*)/g, (_, inner) =>
    italicClass ? `<span class="${italicClass}"><em>${inner}</em></span>` : `<em>${inner}</em>`
  );
  out = out.replace(/(?<!_)__([^\s_](?:[^_\n]*?[^\s_])?)__(?!_)/g, '<u>$1</u>');

  // 6. Restore protected inline code spans
  out = out.replace(/\uE000VSCODE_(\d+)\uE001/g, (_, idx) => codeTokens[Number(idx)] ?? '');

  // 7. Convert newlines
  return multiline ? out.replace(/\n/g, '<br/>') : out.replace(/\n/g, ' ');
}

function renderPushpinSvg(pinTone = 'orange') {
  const palette = {
    orange: { top: '#FF8A50', body: '#E8531E', rim: '#B8360A', shadow: 'rgba(232, 83, 30, 0.38)' },
    blue: { top: '#7AA6FF', body: '#2B62F6', rim: '#163EB5', shadow: 'rgba(43, 98, 246, 0.36)' },
    purple: { top: '#AC7DFF', body: '#6D28D9', rim: '#4C1D95', shadow: 'rgba(109, 40, 217, 0.36)' }
  }[pinTone] || { top: '#FF8A50', body: '#E8531E', rim: '#B8360A', shadow: 'rgba(232, 83, 30, 0.38)' };

  return `
    <svg class="vs-pin-svg" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" style="filter:drop-shadow(0 8px 10px ${palette.shadow});">
      <ellipse cx="24" cy="36" rx="14" ry="8" fill="${palette.rim}"/>
      <rect x="17" y="18" width="14" height="17" rx="4" fill="${palette.body}"/>
      <ellipse cx="24" cy="17" rx="13" ry="8" fill="${palette.top}"/>
      <ellipse cx="20" cy="14" rx="5.5" ry="2.6" fill="rgba(255,255,255,0.45)"/>
    </svg>
  `;
}

function renderHandCursorSvg() {
  return `
    <svg class="vs-hand-cursor" viewBox="0 0 36 36" width="38" height="38" aria-hidden="true">
      <path d="M13 6v13l-2.8-2.6a2.3 2.3 0 0 0-3.3.2 2.3 2.3 0 0 0 .2 3.2l7.4 7.5A5 5 0 0 0 18 29h6.5a5 5 0 0 0 5-5v-7.5a2.2 2.2 0 0 0-2.2-2.2c-.6 0-1.1.2-1.5.6v-1.2a2.2 2.2 0 0 0-2.2-2.2c-.6 0-1.2.3-1.6.7v-1.1a2.2 2.2 0 0 0-2.2-2.2c-.7 0-1.3.3-1.7.8V6a2.3 2.3 0 0 0-4.6 0z"
        fill="#FFFFFF" stroke="#18181B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <line x1="18.2" y1="16" x2="18.2" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="22.1" y1="16.5" x2="22.1" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="25.8" y1="17.5" x2="25.8" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `;
}

function formatEditorialHeadline(text) {
  return renderRichText(text, { multiline: true, bullets: false, italicClass: 'vs-ec-accent' }).replace(
    /\[box\]([\s\S]*?)\[\/box\]/g,
    '<span class="vs-ec-box"><em>$1</em></span>'
  );
}

function formatDigestLead(text) {
  const tones = ['blue', 'sky', 'cyan'];
  let idx = 0;
  return renderRichText(text, { multiline: true, bullets: false }).replace(
    /\[pill\]([\s\S]*?)\[\/pill\]/g,
    (_, inner) => {
      const tone = tones[idx++ % tones.length];
      return `<span class="vs-ud-lead-pill is-${tone}">${inner}</span>`;
    }
  );
}

function renderEditorialCover(data) {
  return `
    <div class="vs-tmpl vs-tmpl-editorial-cover">
      <div class="vs-ec-handle">${renderRichText(data.handle || '@teacherspace', { multiline: false, bullets: false })}</div>
      <div class="vs-ec-headline">${formatEditorialHeadline(data.headline || '')}</div>
      ${data.cta ? `<div class="vs-ec-cta">${renderRichText(data.cta, { multiline: false, bullets: false })}</div>` : ''}
    </div>
  `;
}

function renderUiDigest(data) {
  const rows = Array.isArray(data.rows) ? data.rows : [];
  const links = Array.isArray(data.footerLinks) ? data.footerLinks : [];
  return `
    <div class="vs-tmpl vs-tmpl-ui-digest">
      <div class="vs-ud-window">
        <div class="vs-ud-titlebar">
          <div class="vs-ud-tb-left">
            <span class="vs-ud-coffee">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 8h1a4 4 0 1 1 0 8h-1"/>
                <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>
                <line x1="6" y1="2" x2="6" y2="4"/>
                <line x1="10" y1="2" x2="10" y2="4"/>
                <line x1="14" y1="2" x2="14" y2="4"/>
              </svg>
            </span>
            <strong class="vs-ud-tb-title">${renderRichText(data.headerTitle || 'Morning digest', { multiline: false, bullets: false })}</strong>
            ${data.headerMeta ? `<span class="vs-ud-tb-meta">&middot; ${renderRichText(data.headerMeta, { multiline: false, bullets: false })}</span>` : ''}
          </div>
          <span class="vs-ud-tb-close">&times;</span>
        </div>

        <div class="vs-ud-body">
          <div class="vs-ud-top-meta">
            <span>${renderRichText(data.greeting || '', { multiline: false, bullets: false })}</span>
            <span>${renderRichText(data.topRight || '', { multiline: false, bullets: false })}</span>
          </div>

          <div class="vs-ud-lead">${formatDigestLead(data.lead || '')}</div>

          <div class="vs-ud-divider"></div>

          <div class="vs-ud-section-head">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 6 4 4 4-4"/></svg>
            <span>${renderRichText(data.sectionTitle || 'What needs fixing', { multiline: false, bullets: false })}</span>
          </div>

          <div class="vs-ud-rows">
            ${rows
              .map(
                (r) => `
              <div class="vs-ud-row">
                <span class="vs-ud-row-text">${renderRichText(r.title, { multiline: false, bullets: false })}</span>
                <span class="vs-ud-pill is-${esc(r.tone || 'blue')}">${renderRichText(r.badge, { multiline: false, bullets: false })}</span>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="vs-ud-divider"></div>

          <div class="vs-ud-footer-links">
            ${links
              .map(
                (l, i) => `
              <div class="vs-ud-flink">
                <span class="vs-ud-flink-left">
                  <span class="vs-ud-ficon">
                    ${
                      i === 0
                        ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
                        : i === 1
                          ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>'
                          : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
                    }
                  </span>
                  <span>${renderRichText(l.text, { multiline: false, bullets: false })}</span>
                </span>
                <span class="vs-ud-farrow">${renderRichText(l.action || '->', { multiline: false, bullets: false })}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
      ${data.watermark ? `<div class="vs-ud-watermark">${renderRichText(data.watermark, { multiline: false, bullets: false })}</div>` : ''}
    </div>
  `;
}

function renderTicketStack(data) {
  const items = Array.isArray(data.items) ? data.items : [];
  const featured = Number(data.featuredIndex);
  return `
    <div class="vs-tmpl vs-tmpl-ticket-stack">
      <div class="vs-ts-stack">
        ${items
          .map((item, idx) => {
            const isFeat = idx === featured;
            return `
              <div class="vs-ts-card is-tone-${esc(item.tone || 'peach')} ${isFeat ? 'is-featured' : ''}">
                ${isFeat ? renderHandCursorSvg() : ''}
                <div class="vs-ts-head">
                  <span class="vs-ts-topleft">${renderRichText(item.topLeft, { multiline: false, bullets: false })}</span>
                  <span class="vs-ts-topright">${renderRichText(item.topRight, { multiline: false, bullets: false })}</span>
                </div>
                <div class="vs-ts-perforation"></div>
                <div class="vs-ts-panel">
                  <div class="vs-ts-bar"></div>
                  <div class="vs-ts-main">
                    <div class="vs-ts-title">${renderRichText(item.title, { multiline: true, bullets: false })}</div>
                    <div class="vs-ts-sub">${renderRichText(item.subtitle, { multiline: true, bullets: true })}</div>
                  </div>
                  ${item.duration ? `<span class="vs-ts-dur">${esc(item.duration)}</span>` : ''}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderPinnedRoadmap(data, ratioId) {
  const steps = Array.isArray(data.steps) ? data.steps.slice(0, 6) : [];
  const isWide = ratioId === '16:9';
  return `
    <div class="vs-tmpl vs-tmpl-pinned-roadmap ${isWide ? 'is-wide' : ''}">
      ${
        !isWide
          ? `<svg class="vs-pr-curves" viewBox="0 0 1000 1320" preserveAspectRatio="none" aria-hidden="true">
              <path d="M 320 140 Q 520 180 680 260" />
              <path d="M 650 320 Q 450 400 280 510" />
              <path d="M 320 560 Q 520 640 700 720" />
              <path d="M 660 770 Q 460 850 280 960" />
              <path d="M 320 1010 Q 520 1080 680 1160" />
            </svg>`
          : ''
      }
      <div class="vs-pr-grid">
        ${steps
          .map((st, idx) => {
            const sideClass = idx % 2 === 0 ? 'is-left' : 'is-right';
            return `
              <div class="vs-pr-card-wrap ${sideClass}">
                <div class="vs-pr-card is-tone-${esc(st.tone || 'peach')}">
                  <div class="vs-pr-pin-slot">${renderPushpinSvg(st.pin || 'orange')}</div>
                  <div class="vs-pr-inner">
                    <div class="vs-pr-num">${esc(st.num)}</div>
                    <div class="vs-pr-title">${renderRichText(st.title, { multiline: true, bullets: false })}</div>
                    <div class="vs-pr-body">${renderRichText(st.body, { multiline: true, bullets: true })}</div>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderSocialBento(data) {
  const paragraphs = Array.isArray(data.paragraphs) ? data.paragraphs : [];
  return `
    <div class="vs-tmpl vs-tmpl-social-bento">
      <div class="vs-sb-frame">
        <div class="vs-sb-card">
          <div class="vs-sb-author">
            <div class="vs-sb-avatar">${esc(data.initials || 'TS')}</div>
            <div class="vs-sb-meta">
              <div class="vs-sb-name-row">
                <span class="vs-sb-name">${renderRichText(data.authorName || 'Teacher-Space', { multiline: false, bullets: false })}</span>
                ${
                  data.verified !== false
                    ? `<svg class="vs-sb-verified" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" fill="#1D9BF0"/>
                        <path d="M8.5 12.2l2.3 2.3 4.8-4.9" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>`
                    : ''
                }
              </div>
              <div class="vs-sb-handle">${renderRichText(data.authorHandle || '', { multiline: false, bullets: false })}</div>
            </div>
          </div>

          <div class="vs-sb-content">
            ${paragraphs.map((p) => `<p>${renderRichText(p, { multiline: true, bullets: true })}</p>`).join('')}
          </div>

          <div class="vs-sb-actions" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </div>
        </div>
      </div>

      ${
        data.footerLeft || data.footerRight
          ? `<div class="vs-sb-credit">
              <strong>${renderRichText(data.footerLeft || '', { multiline: false, bullets: false })}</strong>
              ${data.footerLeft && data.footerRight ? '<span class="vs-sb-sep">/</span>' : ''}
              <span>${renderRichText(data.footerRight || '', { multiline: false, bullets: false })}</span>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderActivityFeed(data) {
  const groups = Array.isArray(data.groups) ? data.groups : [];
  return `
    <div class="vs-tmpl vs-tmpl-activity-feed">
      <div class="vs-af-card">
        <div class="vs-af-header">
          <div class="vs-af-title-wrap">
            <span class="vs-af-title">${renderRichText(data.title || 'Activity', { multiline: false, bullets: false })}</span>
            ${data.count ? `<span class="vs-af-count">${esc(data.count)}</span>` : ''}
          </div>
          <div class="vs-af-filter-wrap">
            <div class="vs-af-filter">
              <span>${renderRichText(data.filterLabel || 'All', { multiline: false, bullets: false })}</span>
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 4 4 4-4"/></svg>
            </div>
            ${renderHandCursorSvg()}
          </div>
        </div>

        <div class="vs-af-groups">
          ${groups
            .map(
              (g) => `
            <div class="vs-af-group">
              <div class="vs-af-group-label">${renderRichText(g.label, { multiline: false, bullets: false })}</div>
              <div class="vs-af-items">
                ${(Array.isArray(g.items) ? g.items : [])
                  .map(
                    (it) => `
                  <div class="vs-af-item">
                    <span class="vs-af-dot is-${esc(it.dot || 'blue')}"></span>
                    <div class="vs-af-item-main">
                      <div class="vs-af-item-top">
                        <strong>${renderRichText(it.title, { multiline: false, bullets: false })}</strong>
                        <span class="vs-af-status is-${esc(it.dot || 'blue')}">${renderRichText(it.status, { multiline: false, bullets: false })}</span>
                      </div>
                      <div class="vs-af-desc">${renderRichText(it.desc, { multiline: true, bullets: true })}</div>
                    </div>
                    <span class="vs-af-time">${esc(it.time)}</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderCalendarPins(data) {
  const daysHeader = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const cells = [
    { label: '30', muted: true },
    { label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }, { label: '5' }, { label: '6' },
    { label: '7' }, { label: '8' }, { label: '9' }, { label: '10' }, { label: '11' }, { label: '12' }, { label: '13' },
    { label: '14' }, { label: '15' }, { label: '16' }, { label: '17' }, { label: '18' }, { label: '19' }, { label: '20' },
    { label: '21' }, { label: '22' }, { label: '23' }, { label: '24' }, { label: '25' }, { label: '26' }, { label: '27' },
    { label: '28' }, { label: '29' }, { label: '30' }, { label: '31' },
    { label: '1', muted: true }, { label: '2', muted: true }, { label: '3', muted: true }
  ];
  const hiDay = String(data.highlightDay || 15);
  const notes = Array.isArray(data.notes) ? data.notes : [];

  return `
    <div class="vs-tmpl vs-tmpl-calendar-pins">
      <div class="vs-cp-hook">
        <div class="vs-cp-hook1">${renderRichText(data.hookLine1 || '', { multiline: true, bullets: false })}</div>
        <div class="vs-cp-hook2">${renderRichText(data.hookLine2 || '', { multiline: true, bullets: false })}</div>
      </div>

      <div class="vs-cp-window">
        <div class="vs-cp-toolbar">
          <div class="vs-cp-dots">
            <span class="is-red"></span>
            <span class="is-amber"></span>
            <span class="is-green"></span>
          </div>
          <div class="vs-cp-tools">
            <span class="vs-cp-tbtn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span>
            <span class="vs-cp-tbtn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg></span>
            <span class="vs-cp-tbtn">+</span>
          </div>
          <div class="vs-cp-toggle">
            <span class="${data.viewMode === 'Day' ? 'is-active' : ''}">Day</span>
            <span class="${data.viewMode !== 'Day' ? 'is-active' : ''}">Week</span>
          </div>
        </div>

        <div class="vs-cp-weekdays">
          ${daysHeader.map((d) => `<div>${d}</div>`).join('')}
        </div>

        <div class="vs-cp-board">
          <div class="vs-cp-cal-grid">
            ${cells
              .map((cell) => {
                const isHi = !cell.muted && cell.label === hiDay;
                return `
                  <div class="vs-cp-cell ${cell.muted ? 'is-muted' : ''}">
                    ${
                      isHi
                        ? `<div class="vs-cp-hi-wrap">
                            <svg class="vs-cp-sketch-circle" viewBox="0 0 120 76" aria-hidden="true">
                              <ellipse cx="60" cy="38" rx="52" ry="30" fill="none" stroke="#18181B" stroke-width="3" stroke-dasharray="280 12"/>
                            </svg>
                            <span class="vs-cp-hi-pill">${cell.label}</span>
                          </div>`
                        : `<span class="vs-cp-daynum">${cell.label}</span>`
                    }
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="vs-cp-notes-layer">
            ${notes
              .map(
                (n) => `
              <div class="vs-cp-sticky" style="left:${n.x}%; top:${n.y}%; transform:rotate(${n.rotate}deg);">
                <div class="vs-cp-pin">${renderPushpinSvg(n.pin || 'purple')}</div>
                <div class="vs-cp-sticky-text">${renderRichText(n.text, { multiline: true, bullets: true })}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderEventList(data) {
  const events = Array.isArray(data.events) ? data.events : [];
  const dropItems = Array.isArray(data.dropdownItems) ? data.dropdownItems : [];
  return `
    <div class="vs-tmpl vs-tmpl-event-list">
      <div class="vs-el-topuser">
        <div class="vs-el-user-icons" aria-hidden="true">
          <span class="vs-el-circle-btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>
          <span class="vs-el-circle-btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></span>
        </div>
        <div class="vs-el-profile-pill">
          <span class="vs-el-avatar">${esc(data.initials || 'AN')}</span>
          <div class="vs-el-pmeta">
            <strong>${renderRichText(data.userName || 'Alex Nguyen', { multiline: false, bullets: false })}</strong>
            <span>${renderRichText(data.userRole || 'Study Mentor', { multiline: false, bullets: false })}</span>
          </div>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 6 3-3 3 3M5 10l3 3 3-3"/></svg>
        </div>
      </div>

      <div class="vs-el-card">
        <div class="vs-el-card-head">
          <h2>${renderRichText(data.headerTitle || 'Upcoming Sessions', { multiline: false, bullets: false })}</h2>
          <div class="vs-el-head-actions">
            <div class="vs-el-filter-wrap">
              <span class="vs-el-filter-btn">${renderRichText(data.filterLabel || 'All', { multiline: false, bullets: false })} <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 4 4 4-4"/></svg></span>
              ${
                data.showDropdown && dropItems.length > 0
                  ? `<div class="vs-el-dropdown">
                      ${dropItems
                        .map(
                          (item, idx) => `
                        <div class="vs-el-drop-item ${idx === 0 ? 'is-selected' : ''}">
                          <span>${renderRichText(item, { multiline: false, bullets: false })}</span>
                          ${idx === 0 ? '<span>&#10003;</span>' : ''}
                        </div>
                      `
                        )
                        .join('')}
                    </div>`
                  : ''
              }
            </div>
            ${data.ctaLabel ? `<span class="vs-el-cta-btn">${renderRichText(data.ctaLabel, { multiline: false, bullets: false })}</span>` : ''}
          </div>
        </div>

        <div class="vs-el-rows">
          ${events
            .map(
              (ev) => `
            <div class="vs-el-row">
              <div class="vs-el-date">
                <strong>${esc(ev.dayNum)}</strong>
                <span>${esc(ev.dayName)}</span>
              </div>
              <div class="vs-el-row-main">
                <div class="vs-el-row-title">${renderRichText(ev.title, { multiline: false, bullets: false })}</div>
                <div class="vs-el-row-meta">
                  <span class="vs-el-badge is-${esc(ev.tone || 'blue')}">${renderRichText(ev.badge, { multiline: false, bullets: false })}</span>
                  ${
                    ev.dateText
                      ? `<span class="vs-el-meta-item"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${renderRichText(ev.dateText, { multiline: false, bullets: false })}</span>`
                      : ''
                  }
                  ${
                    ev.location
                      ? `<span class="vs-el-meta-item"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> ${renderRichText(ev.location, { multiline: false, bullets: false })}</span>`
                      : ''
                  }
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function formatNoteCoverHeadline(text) {
  return renderRichText(text, { multiline: true, bullets: false }).replace(
    /\[pill\]([\s\S]*?)\[\/pill\]/g,
    '<span class="vs-nc-pill">$1</span>'
  );
}

function formatNoteBodyParagraphs(text) {
  const blocks = String(text ?? '')
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocks.length === 0) return '<p></p>';
  return blocks
    .map((block) => `<p>${renderRichText(block, { multiline: true, bullets: true })}</p>`)
    .join('');
}

function renderNoteTopActions() {
  return `
    <div class="vs-note-pill-actions" aria-hidden="true">
      <span class="vs-note-act-btn">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3v12"/>
          <path d="m7.5 7.5 4.5-4.5 4.5 4.5"/>
          <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>
        </svg>
      </span>
      <span class="vs-note-act-btn">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <circle cx="5" cy="12" r="2"/>
          <circle cx="12" cy="12" r="2"/>
          <circle cx="19" cy="12" r="2"/>
        </svg>
      </span>
    </div>
  `;
}

function renderNoteBottomBar() {
  return `
    <div class="vs-note-foot" aria-hidden="true">
      <div class="vs-note-pill-bar">
        <span class="vs-note-tool-btn">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="6.5" cy="7.5" r="2.5"/>
            <path d="m5.4 7.6.8.8 1.5-1.6"/>
            <circle cx="6.5" cy="16.5" r="2.5"/>
            <line x1="12.5" y1="7.5" x2="20" y2="7.5"/>
            <line x1="12.5" y1="16.5" x2="20" y2="16.5"/>
          </svg>
        </span>
        <span class="vs-note-tool-btn">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
          </svg>
        </span>
        <span class="vs-note-tool-btn">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"/>
            <path d="M9 17.5V14l3-6.5L15 14v3.5"/>
            <path d="M9.5 14h5"/>
          </svg>
        </span>
      </div>
      <div class="vs-note-circle-btn">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"/>
        </svg>
      </div>
    </div>
  `;
}

function renderNoteCover(data) {
  return `
    <div class="vs-tmpl vs-tmpl-note-cover">
      <div class="vs-note-card is-cover">
        <div class="vs-note-head">
          <div class="vs-note-head-left">
            <span class="vs-note-circle-btn" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </span>
            ${data.folderLabel ? `<span class="vs-note-folder">${renderRichText(data.folderLabel, { multiline: false, bullets: false })}</span>` : ''}
          </div>
          ${data.handle ? `<div class="vs-nc-handle">${renderRichText(data.handle, { multiline: false, bullets: false })}</div>` : ''}
          ${renderNoteTopActions()}
        </div>

        <div class="vs-nc-center">
          <div class="vs-nc-headline">${formatNoteCoverHeadline(data.headline || '')}</div>
          ${data.subtitle ? `<div class="vs-nc-subtitle">${renderRichText(data.subtitle, { multiline: true, bullets: false })}</div>` : ''}
        </div>

        ${renderNoteBottomBar()}
      </div>
    </div>
  `;
}

function renderNoteBody(data) {
  return `
    <div class="vs-tmpl vs-tmpl-note-body">
      <div class="vs-note-card is-body">
        <div class="vs-note-head">
          <span class="vs-note-circle-btn" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </span>
          ${data.pageBadge ? `<span class="vs-nb-page-pill">${renderRichText(data.pageBadge, { multiline: false, bullets: false })}</span>` : '<span></span>'}
          ${renderNoteTopActions()}
        </div>

        <div class="vs-nb-content">
          ${formatNoteBodyParagraphs(data.body || '')}
        </div>

        ${renderNoteBottomBar()}
      </div>
    </div>
  `;
}

function renderCompareDoDont(data) {
  const leftItems = Array.isArray(data.leftItems) ? data.leftItems : [];
  const rightItems = Array.isArray(data.rightItems) ? data.rightItems : [];
  return `
    <div class="vs-tmpl vs-tmpl-compare-dodont">
      <div class="vs-cd-title">${renderRichText(data.title || '', { multiline: true, bullets: false })}</div>
      <div class="vs-cd-cols">
        <div class="vs-cd-col is-do">
          <div class="vs-cd-pill">${renderRichText(data.leftLabel || 'Do', { multiline: false, bullets: false })}</div>
          <div class="vs-cd-card">
            <ul class="vs-cd-list">
              ${leftItems
                .map(
                  (txt) => `
                <li class="vs-cd-item">
                  <span class="vs-cd-dot" aria-hidden="true"></span>
                  <span>${renderRichText(txt, { multiline: true, bullets: true })}</span>
                </li>
              `
                )
                .join('')}
            </ul>
          </div>
        </div>

        <div class="vs-cd-col is-dont">
          <div class="vs-cd-pill">${renderRichText(data.rightLabel || "Don't", { multiline: false, bullets: false })}</div>
          <div class="vs-cd-card">
            <ul class="vs-cd-list">
              ${rightItems
                .map(
                  (txt) => `
                <li class="vs-cd-item">
                  <span class="vs-cd-dot" aria-hidden="true"></span>
                  <span>${renderRichText(txt, { multiline: true, bullets: true })}</span>
                </li>
              `
                )
                .join('')}
            </ul>
          </div>
        </div>
      </div>
      ${data.footer ? `<div class="vs-cd-footer">${renderRichText(data.footer, { multiline: true, bullets: false })}</div>` : ''}
    </div>
  `;
}

function renderCompareSplit(data) {
  const topItems = Array.isArray(data.topItems) ? data.topItems : [];
  const bottomItems = Array.isArray(data.bottomItems) ? data.bottomItems : [];
  return `
    <div class="vs-tmpl vs-tmpl-compare-split">
      <div class="vs-cs-meta is-top">
        <span>${renderRichText(data.topLeft || '', { multiline: false, bullets: false })}</span>
        <span>${renderRichText(data.topRight || '', { multiline: false, bullets: false })}</span>
      </div>

      <div class="vs-cs-half is-top">
        <div class="vs-cs-box is-tilt-left">
          <span>${renderRichText(data.topBoxTitle || '', { multiline: true, bullets: false })}</span>
        </div>
        <ul class="vs-cs-list">
          ${topItems
            .map(
              (txt) => `
            <li class="vs-cs-item">
              <span class="vs-cs-circle" aria-hidden="true"></span>
              <span>${renderRichText(txt, { multiline: true, bullets: true })}</span>
            </li>
          `
            )
            .join('')}
        </ul>
      </div>

      <div class="vs-cs-divider" aria-hidden="true"></div>

      <div class="vs-cs-half is-bottom">
        <div class="vs-cs-box is-tilt-right">
          <span>${renderRichText(data.bottomBoxTitle || '', { multiline: true, bullets: false })}</span>
        </div>
        <ul class="vs-cs-list">
          ${bottomItems
            .map(
              (txt) => `
            <li class="vs-cs-item">
              <span class="vs-cs-circle is-marked" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 8.5 2.5 2.5 4.8-5.2"/></svg>
              </span>
              <span>${renderRichText(txt, { multiline: true, bullets: true })}</span>
            </li>
          `
            )
            .join('')}
        </ul>
      </div>

      <div class="vs-cs-meta is-bottom">
        <span>${renderRichText(data.bottomLeft || '', { multiline: false, bullets: false })}</span>
        <span>${renderRichText(data.bottomRight || '', { multiline: false, bullets: false })}</span>
      </div>
    </div>
  `;
}

function renderStarburstBadgeSvg(kind) {
  const isCheck = kind === 'check';
  const fill = isCheck ? '#6D8D1C' : '#C96B63';
  const pts = [];
  for (let i = 0; i < 32; i++) {
    const r = i % 2 === 0 ? 45 : 36;
    const ang = (i * Math.PI) / 16;
    pts.push(`${(50 + r * Math.cos(ang)).toFixed(1)},${(50 + r * Math.sin(ang)).toFixed(1)}`);
  }
  const icon = isCheck
    ? '<path d="M33 51.5 44.5 63 67 38" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M37 37 63 63M63 37 37 63" fill="none" stroke="#6B1410" stroke-width="8.5" stroke-linecap="round"/>';
  return `
    <svg class="vs-cm-badge-svg" viewBox="0 0 100 100" width="96" height="96" aria-hidden="true">
      <polygon points="${pts.join(' ')}" fill="${fill}"/>
      ${icon}
    </svg>
  `;
}

function renderCompareMyth(data) {
  return `
    <div class="vs-tmpl vs-tmpl-compare-myth">
      <div class="vs-cm-title">${renderRichText(data.title || '', { multiline: true, bullets: false })}</div>

      <div class="vs-cm-stack">
        <div class="vs-cm-card is-myth">
          <div class="vs-cm-badge-slot">${renderStarburstBadgeSvg('x')}</div>
          <div class="vs-cm-label">${renderRichText(data.mythLabel || 'MYTH', { multiline: false, bullets: false })}</div>
          <div class="vs-cm-text">${renderRichText(data.mythText || '', { multiline: true, bullets: true })}</div>
        </div>

        <div class="vs-cm-card is-truth">
          <div class="vs-cm-badge-slot">${renderStarburstBadgeSvg('check')}</div>
          <div class="vs-cm-label">${renderRichText(data.truthLabel || 'TRUTH', { multiline: false, bullets: false })}</div>
          <div class="vs-cm-text">${renderRichText(data.truthText || '', { multiline: true, bullets: true })}</div>
        </div>

        <div class="vs-cm-icons" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="38" height="38" fill="#18181B"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
          <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#18181B" stroke-width="2" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
        </div>
      </div>

      ${data.handle ? `<div class="vs-cm-handle">${renderRichText(data.handle, { multiline: false, bullets: false })}</div>` : ''}
    </div>
  `;
}

function renderStarRowSvg(rating = 5, size = 24) {
  const count = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
  const stars = [];
  for (let i = 0; i < 5; i++) {
    const fill = i < count ? '#FACC15' : '#D4D4D8';
    stars.push(
      `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}" aria-hidden="true"><path d="M12 2.4l2.92 6.08 6.68.93-4.86 4.68 1.18 6.64L12 17.54l-5.92 3.19 1.18-6.64L2.4 9.41l6.68-.93L12 2.4z"/></svg>`
    );
  }
  return `<div class="vs-stars-row">${stars.join('')}</div>`;
}

function renderTestimonialStack(data) {
  return `
    <div class="vs-tmpl vs-tmpl-testimonial-stack">
      <div class="vs-tst-header">
        ${data.headingTop ? `<div class="vs-tst-top">${renderRichText(data.headingTop, { multiline: false, bullets: false })}</div>` : ''}
        ${data.headingScript ? `<div class="vs-tst-script">${renderRichText(data.headingScript, { multiline: false, bullets: false })}</div>` : ''}
      </div>

      <div class="vs-tst-stack-wrap">
        <div class="vs-tst-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-tst-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-tst-card">
          <div class="vs-tst-author-row">
            <div class="vs-tst-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
            </div>
            <div class="vs-tst-author">
              <strong>${renderRichText(data.authorName || 'Minh Anh', { multiline: false, bullets: false })}</strong>
              ${data.authorMeta ? `<span>${renderRichText(data.authorMeta, { multiline: false, bullets: false })}</span>` : ''}
            </div>
          </div>

          <div class="vs-tst-quote">${renderRichText(data.quote || '', { multiline: true, bullets: true })}</div>

          <div class="vs-tst-foot">
            ${renderStarRowSvg(data.rating, 24)}
            <div class="vs-tst-actions" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="rgba(255,255,255,0.45)"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
              <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderTestimonialCard(data) {
  return `
    <div class="vs-tmpl vs-tmpl-testimonial-card">
      ${data.brandLabel ? `<div class="vs-tgc-brand">${renderRichText(data.brandLabel, { multiline: false, bullets: false })}</div>` : ''}

      <div class="vs-tgc-hero">
        <div class="vs-tgc-heading">${renderRichText(data.heading || 'Student Testimonial', { multiline: false, bullets: false })}</div>
        ${data.subPill ? `<div class="vs-tgc-subpill">${renderRichText(data.subPill, { multiline: false, bullets: false })}</div>` : ''}
      </div>

      <div class="vs-tgc-stack-wrap">
        <div class="vs-tgc-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-tgc-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-tgc-card">
          <div class="vs-tgc-head">
            <div class="vs-tgc-author-wrap">
              <div class="vs-tgc-avatar">${esc(data.initials || 'LN')}</div>
              <div class="vs-tgc-meta">
                <div class="vs-tgc-name-row">
                  <strong>${renderRichText(data.authorName || 'Linh Nguyen', { multiline: false, bullets: false })}</strong>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1D9BF0"/><path d="M8.5 12.2l2.3 2.3 4.8-4.9" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </div>
                ${data.authorRole ? `<span>${renderRichText(data.authorRole, { multiline: false, bullets: false })}</span>` : ''}
              </div>
            </div>
            ${renderStarRowSvg(data.rating, 24)}
          </div>
          <div class="vs-tgc-quote">${renderRichText(data.quote || '', { multiline: true, bullets: true })}</div>
        </div>
        <div class="vs-tgc-shadow" aria-hidden="true"></div>
      </div>

      ${data.footerUrl ? `<div class="vs-tgc-footer">${renderRichText(data.footerUrl, { multiline: false, bullets: false })}</div>` : ''}
    </div>
  `;
}

function renderTestimonialEcho(data) {
  const echo = esc(data.echoText || data.cardTitle || 'Band 8.0');
  return `
    <div class="vs-tmpl vs-tmpl-testimonial-echo">
      <div class="vs-te-bg-stack" aria-hidden="true">
        <span>${echo}</span>
        <span>${echo}</span>
        <span>${echo}</span>
        <span>${echo}</span>
      </div>

      <div class="vs-te-card-wrap">
        <div class="vs-te-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-te-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-te-card">
          <div class="vs-te-head">
            <strong class="vs-te-title">${renderRichText(data.cardTitle || 'Band 8.0', { multiline: false, bullets: false })}</strong>
            ${renderStarRowSvg(data.rating, 24)}
          </div>
          <div class="vs-te-msg">${renderRichText(data.message || '', { multiline: true, bullets: true })}</div>
          <div class="vs-te-actions" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDoubleCheckSvg() {
  return `
    <svg class="vs-cb-checks" viewBox="0 0 20 12" width="24" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M1.5 6.5 4.8 9.8 11.2 2.4"/>
      <path d="M7.5 6.5 10.8 9.8 17.2 2.4"/>
    </svg>
  `;
}

function renderChatBubbles(data) {
  const msgs = Array.isArray(data.messages) ? data.messages : [];
  return `
    <div class="vs-tmpl vs-tmpl-chat-bubbles">
      ${data.title ? `<div class="vs-cb-title">${renderRichText(data.title, { multiline: true, bullets: false })}</div>` : ''}
      <div class="vs-cb-thread">
        ${msgs
          .map((m) => {
            const isRight = m.side === 'right';
            return `
              <div class="vs-cb-row ${isRight ? 'is-right' : 'is-left'}">
                <div class="vs-cb-bubble ${isRight ? 'is-right' : 'is-left'}">
                  <div class="vs-cb-body">${renderRichText(m.text || '', { multiline: true, bullets: true })}</div>
                  <div class="vs-cb-meta">
                    ${m.time ? `<span class="vs-cb-time">${esc(m.time)}</span>` : ''}
                    ${isRight ? renderDoubleCheckSvg() : ''}
                  </div>
                  ${
                    m.reaction
                      ? `<span class="vs-cb-react" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="22" height="22" fill="#EF4444">
                            <path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/>
                          </svg>
                        </span>`
                      : ''
                  }
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderNotifCover(data) {
  return `
    <div class="vs-tmpl vs-tmpl-notif-cover">
      <div class="vs-nfc-fluted" aria-hidden="true"></div>
      ${data.bgNumber ? `<div class="vs-nfc-bgnum" aria-hidden="true">${esc(data.bgNumber)}</div>` : ''}

      <header class="vs-nfc-brand">
        <div class="vs-nfc-brand-txt">
          <strong>${renderRichText(data.brandTop || 'Teacher', { multiline: false, bullets: false })}</strong>
          <span>${renderRichText(data.brandSub || 'Space', { multiline: false, bullets: false })}</span>
        </div>
      </header>

      <section class="vs-nfc-mid" aria-label="Calendar Notification">
        <div class="vs-nfc-stack">
          <div class="vs-nfc-card">
            <div class="vs-nfc-card-head">
              <div class="vs-nfc-app">
                ${data.badgeNum ? `<span class="vs-nfc-numbadge">${esc(data.badgeNum)}</span>` : ''}
                <span class="vs-nfc-appname">${renderRichText(data.appName || 'Calendar', { multiline: false, bullets: false })}</span>
              </div>
              ${data.timeLabel ? `<span class="vs-nfc-time">${renderRichText(data.timeLabel, { multiline: false, bullets: false })}</span>` : ''}
            </div>
            <div class="vs-nfc-card-title">${renderRichText(data.notifTitle || '', { multiline: true, bullets: false })}</div>
          </div>
          <div class="vs-nfc-back is-1" aria-hidden="true"></div>
          <div class="vs-nfc-back is-2" aria-hidden="true"></div>
        </div>
      </section>

      <section class="vs-nfc-hero">
        <div class="vs-nfc-hero-box">
          ${data.kicker ? `<div class="vs-nfc-kicker">${renderRichText(data.kicker, { multiline: true, bullets: false })}</div>` : ''}
          <div class="vs-nfc-headline"><span>${renderRichText(data.headline || 'Writing', { multiline: true, bullets: false })}</span><span class="vs-nfc-dot" aria-hidden="true"></span></div>
        </div>
      </section>

      <footer class="vs-nfc-footer">
        <div class="vs-nfc-foot-left">${renderRichText(data.footerLeft || '', { multiline: true, bullets: false })}</div>
        <div class="vs-nfc-foot-right">
          <span class="vs-nfc-socials" aria-hidden="true">
            <span class="vs-nfc-sico" title="Facebook">
              <svg viewBox="0 0 20 20" width="32" height="32" fill="none">
                <circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.3" />
                <path d="M11.3 14.5V10.4H12.7L12.9 8.8H11.3V7.8C11.3 7.3 11.45 7 12.1 7H13V5.55C12.8 5.52 12.2 5.47 11.5 5.47C10.05 5.47 9.1 6.35 9.1 7.95V8.8H7.7V10.4H9.1V14.5H11.3Z" fill="currentColor" />
              </svg>
            </span>
            <span class="vs-nfc-sico" title="Threads">
              <svg viewBox="0 0 20 20" width="32" height="32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="10" cy="10" r="8.8" stroke-width="1.3" />
                <path d="M12.3 9.5c-.17-1.67-1.17-2.5-2.58-2.5-1.17 0-2.08.58-2.33 1.5m4.91 1c.08 1.5-.75 3-2.41 3-1.08 0-1.92-.58-1.92-1.5 0-1 .92-1.58 2.17-1.58.92 0 1.67.25 2.17.75-.08 1.83.92 2.67 1.83 2.42.83-.25 1.17-1.25 1.17-2.33 0-2.5-1.75-4.25-4.33-4.25-2.5 0-4.25 1.75-4.25 4.25s1.75 4.25 4.25 4.25c1 0 1.92-.25 2.67-.75" stroke-width="1.25" />
              </svg>
            </span>
            <span class="vs-nfc-sico" title="TikTok">
              <svg viewBox="0 0 20 20" width="32" height="32" fill="none">
                <circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.3" />
                <path d="M11.25 5.7v5.9a2.15 2.15 0 1 1-1.65-2.08v1.4a.82.82 0 1 0 .35.68V5.7h1.3a2.85 2.85 0 0 0 2.55 2v1.32a4 4 0 0 1-2.55-1Z" fill="currentColor" />
              </svg>
            </span>
          </span>
          ${data.handle ? `<span class="vs-nfc-handle">${renderRichText(data.handle, { multiline: false, bullets: false })}</span>` : ''}
        </div>
      </footer>
    </div>
  `;
}

function renderQaSparkleSvg(fillColor = '#FFFFFF') {
  return `
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 4C34.2 21.5 42.5 29.8 60 32C42.5 34.2 34.2 42.5 32 60C29.8 42.5 21.5 34.2 4 32C21.5 29.8 29.8 21.5 32 4Z" fill="${fillColor}" stroke="#141414" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>
  `;
}

function getQaInitials(name) {
  const words = String(name || 'TS').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'TS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] || ''}${words[words.length - 1][0] || ''}`.toUpperCase();
}

function renderQaSticky(data) {
  const avatarUrl = String(data.authorAvatar || '').trim();
  const hasAuthor = Boolean(String(data.authorName || '').trim() || avatarUrl);
  return `
    <div class="vs-tmpl vs-tmpl-qa-sticky">
      <div class="vs-qa-stage">
        <div class="vs-qa-q-card">
          ${data.badgeNum ? `<span class="vs-qa-num">${esc(data.badgeNum)}</span>` : ''}
          <span class="vs-qa-star is-top" aria-hidden="true">${renderQaSparkleSvg('#FFFFFF')}</span>
          ${data.questionTitle ? `<div class="vs-qa-q-title">${renderRichText(data.questionTitle, { multiline: true, bullets: false })}</div>` : ''}
          <div class="vs-qa-q-body">${renderRichText(data.questionBody || '', { multiline: true, bullets: true })}</div>
        </div>

        <div class="vs-qa-a-card">
          ${data.answerTitle ? `<div class="vs-qa-a-title">${renderRichText(data.answerTitle, { multiline: true, bullets: false })}</div>` : ''}
          <div class="vs-qa-a-body">${renderRichText(data.answerBody || '', { multiline: true, bullets: true })}</div>
          ${
            hasAuthor
              ? `<div class="vs-qa-divider" aria-hidden="true"></div>
                 <div class="vs-qa-author">
                   <span class="vs-qa-avatar">
                     ${
                       avatarUrl
                         ? `<img src="${esc(avatarUrl)}" alt="${esc(data.authorName || 'Author')}" />`
                         : `<span>${esc(getQaInitials(data.authorName))}</span>`
                     }
                   </span>
                   ${data.authorName ? `<div class="vs-qa-author-name">${renderRichText(data.authorName, { multiline: true, bullets: false })}</div>` : ''}
                 </div>`
              : ''
          }
          <span class="vs-qa-star is-right" aria-hidden="true">${renderQaSparkleSvg('#D9F962')}</span>
        </div>
      </div>
    </div>
  `;
}

function renderOutroBookmarkSvg(color = 'currentColor') {
  return `
    <svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true">
      <path d="M4 8 A8 8 0 0 1 12 0 H28 A8 8 0 0 1 36 8 V43 C36 46.5 32 48 29 45.8 L20 39.2 L11 45.8 C8 48 4 46.5 4 43 Z" fill="${color}"/>
    </svg>
  `;
}

function renderClosingOutro(data) {
  return `
    <div class="vs-tmpl vs-tmpl-closing-outro">
      <div class="vs-co-top">
        <div class="vs-co-topbar">
          <div class="vs-co-meta-cols">
            <div class="vs-co-meta-col">
              <strong>${renderRichText(data.metaCol1Top || '', { multiline: false, bullets: false })}</strong>
              <span>${renderRichText(data.metaCol1Sub || '', { multiline: false, bullets: false })}</span>
            </div>
            <div class="vs-co-meta-col">
              <strong>${renderRichText(data.metaCol2Top || '', { multiline: false, bullets: false })}</strong>
              <span>${renderRichText(data.metaCol2Sub || '', { multiline: false, bullets: false })}</span>
            </div>
          </div>
          <div class="vs-co-top-right">
            ${data.handle ? `<span class="vs-co-handle">${renderRichText(data.handle, { multiline: false, bullets: false })}</span>` : ''}
            <span class="vs-co-top-bm">${renderOutroBookmarkSvg('rgba(255, 255, 255, 0.56)')}</span>
          </div>
        </div>
        <div class="vs-co-divider"></div>
      </div>

      <div class="vs-co-bottom">
        <div class="vs-co-hero-row">
          <div class="vs-co-headline">${renderRichText(data.headline || '', { multiline: true, bullets: false })}</div>
          <div class="vs-co-pointer-wrap">
            <svg class="vs-co-cursor" viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
              <path d="M8 6 L42 20 L26 26 L20 42 Z" fill="var(--vs-accent, #F6FA6B)" stroke="var(--vs-accent, #F6FA6B)" stroke-width="3" stroke-linejoin="round"/>
            </svg>
            <div class="vs-co-pill">${renderRichText(data.pillHandle || data.handle || '@teacherspace', { multiline: false, bullets: false })}</div>
          </div>
        </div>

        <div class="vs-co-save-row">
          <span class="vs-co-save-bm">${renderOutroBookmarkSvg('var(--vs-accent, #F6FA6B)')}</span>
          <div class="vs-co-save-text">${renderRichText(data.saveText || '', { multiline: true, bullets: false })}</div>
        </div>
      </div>
    </div>
  `;
}

function renderFannedBookmark(data) {
  return `
    <div class="vs-tmpl vs-tmpl-fanned-bookmark">
      <div class="vs-fb-spacer" aria-hidden="true"></div>

      <div class="vs-fb-deck">
        <div class="vs-fb-back is-3" aria-hidden="true"></div>
        <div class="vs-fb-back is-2" aria-hidden="true"></div>
        <div class="vs-fb-back is-1" aria-hidden="true"></div>

        <div class="vs-fb-card">
          <div class="vs-fb-top-row">
            <div class="vs-fb-topnote">${renderRichText(data.topNote || '', { multiline: true, bullets: true })}</div>
            <div class="vs-fb-bookmark" aria-hidden="true">
              <svg viewBox="0 0 110 86" width="110" height="86">
                <path d="M40 0 H102 V68 C102 72 97 74 93 71 L71 57 L49 71 C45 74 40 72 40 68 Z" fill="#FFFFFF"/>
                <path d="M8 10 H68 A8 8 0 0 1 76 18 V78 C76 82 71 84 67 81 L42 66 L17 81 C13 84 8 82 8 78 Z" fill="color-mix(in srgb, #FFFFFF 45%, var(--vs-accent, #2563EB))"/>
              </svg>
            </div>
          </div>

          <div class="vs-fb-center">
            ${data.kicker ? `<div class="vs-fb-kicker">${renderRichText(data.kicker, { multiline: true, bullets: false })}</div>` : ''}
            <div class="vs-fb-title">${renderRichText(data.title || '', { multiline: true, bullets: false })}</div>
            ${data.description ? `<div class="vs-fb-desc">${renderRichText(data.description, { multiline: true, bullets: true })}</div>` : ''}
          </div>
        </div>
      </div>

      ${
        data.footerLeft || data.footerCenter || data.footerRight
          ? `<div class="vs-fb-footer">
              <span>${renderRichText(data.footerLeft || '', { multiline: true, bullets: false })}</span>
              <span>${renderRichText(data.footerCenter || '', { multiline: true, bullets: false })}</span>
              <span>${renderRichText(data.footerRight || '', { multiline: true, bullets: false })}</span>
            </div>`
          : '<div class="vs-fb-spacer" aria-hidden="true"></div>'
      }
    </div>
  `;
}

export function renderVisualTemplateThumb(templateId) {
  switch (templateId) {
    case 'editorial-cover':
      return `
        <div class="vs-wf vs-wf-cover">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-bar is-lg"></div>
          <div class="vs-wf-pill is-accent"></div>
          <div class="vs-wf-cta"></div>
        </div>
      `;
    case 'calendar-pins':
      return `
        <div class="vs-wf vs-wf-cal">
          <div class="vs-wf-bar is-md"></div>
          <div class="vs-wf-cal-box">
            <div class="vs-wf-sticky is-a"></div>
            <div class="vs-wf-sticky is-b"></div>
            <div class="vs-wf-sticky is-c"></div>
          </div>
        </div>
      `;
    case 'note-cover':
      return `
        <div class="vs-wf vs-wf-notecover">
          <div class="vs-wf-nc-top"><span></span><span></span></div>
          <div class="vs-wf-nc-hero">
            <div class="vs-wf-bar is-lg"></div>
            <div class="vs-wf-pill is-accent"></div>
          </div>
          <div class="vs-wf-nc-bot"><span></span><span></span></div>
        </div>
      `;
    case 'notif-cover':
      return `
        <div class="vs-wf vs-wf-notif">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-notif-card"><span></span></div>
          <div class="vs-wf-notif-title"><b></b><i></i></div>
          <div class="vs-wf-nc-bot"><span></span><span></span></div>
        </div>
      `;
    case 'ui-digest':
      return `
        <div class="vs-wf vs-wf-digest">
          <div class="vs-wf-card">
            <div class="vs-wf-line is-sm"></div>
            <div class="vs-wf-row"><span></span><em></em></div>
            <div class="vs-wf-row"><span></span><em></em></div>
            <div class="vs-wf-row"><span></span><em></em></div>
          </div>
        </div>
      `;
    case 'ticket-stack':
      return `
        <div class="vs-wf vs-wf-tickets">
          <div class="vs-wf-tkt"></div>
          <div class="vs-wf-tkt is-tilt"></div>
          <div class="vs-wf-tkt"></div>
        </div>
      `;
    case 'qa-sticky':
      return `
        <div class="vs-wf vs-wf-qa">
          <div class="vs-wf-qa-q"></div>
          <div class="vs-wf-qa-a"></div>
        </div>
      `;
    case 'pinned-roadmap':
      return `
        <div class="vs-wf vs-wf-roadmap">
          <div class="vs-wf-rm-node is-l"></div>
          <div class="vs-wf-rm-node is-r"></div>
          <div class="vs-wf-rm-node is-l"></div>
          <div class="vs-wf-rm-node is-r"></div>
        </div>
      `;
    case 'activity-feed':
      return `
        <div class="vs-wf vs-wf-feed">
          <div class="vs-wf-card">
            <div class="vs-wf-dotrow"><i></i><span></span></div>
            <div class="vs-wf-dotrow"><i></i><span></span></div>
            <div class="vs-wf-dotrow"><i></i><span></span></div>
          </div>
        </div>
      `;
    case 'note-body':
      return `
        <div class="vs-wf vs-wf-notebody">
          <div class="vs-wf-card">
            <div class="vs-wf-pill is-accent is-sm"></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-lg"></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-md"></div>
          </div>
        </div>
      `;
    case 'compare-dodont':
      return `
        <div class="vs-wf vs-wf-dodont">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-cols">
            <div class="vs-wf-col-card is-a"><span></span><span></span></div>
            <div class="vs-wf-col-card is-b"><span></span><span></span></div>
          </div>
        </div>
      `;
    case 'compare-split':
      return `
        <div class="vs-wf vs-wf-split">
          <div class="vs-wf-split-half">
            <div class="vs-wf-box"></div>
            <div class="vs-wf-bullets"><span></span><span></span></div>
          </div>
          <div class="vs-wf-hline"></div>
          <div class="vs-wf-split-half">
            <div class="vs-wf-box"></div>
            <div class="vs-wf-bullets"><span></span><span></span></div>
          </div>
        </div>
      `;
    case 'compare-myth':
      return `
        <div class="vs-wf vs-wf-myth">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-myth-card is-w"><i></i><span></span></div>
          <div class="vs-wf-myth-card is-g"><i></i><span></span></div>
        </div>
      `;
    case 'chat-bubbles':
      return `
        <div class="vs-wf vs-wf-chat">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-cb is-l"></div>
          <div class="vs-wf-cb is-r is-wide"></div>
          <div class="vs-wf-cb is-r"></div>
          <div class="vs-wf-cb is-l is-med"></div>
        </div>
      `;
    case 'fanned-bookmark':
      return `
        <div class="vs-wf vs-wf-fanned">
          <div class="vs-wf-fan-wrap">
            <div class="vs-wf-fan-back"></div>
            <div class="vs-wf-fan-card">
              <div class="vs-wf-line is-lg"></div>
              <div class="vs-wf-line is-sm"></div>
            </div>
          </div>
        </div>
      `;
    case 'social-bento':
      return `
        <div class="vs-wf vs-wf-social">
          <div class="vs-wf-card">
            <div class="vs-wf-avline"><i></i><span></span></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-md"></div>
          </div>
        </div>
      `;
    case 'event-list':
      return `
        <div class="vs-wf vs-wf-events">
          <div class="vs-wf-card">
            <div class="vs-wf-ev"><b></b><span></span></div>
            <div class="vs-wf-ev"><b></b><span></span></div>
            <div class="vs-wf-ev"><b></b><span></span></div>
          </div>
        </div>
      `;
    case 'testimonial-stack':
      return `
        <div class="vs-wf vs-wf-tstack">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-tstack-box">
            <div class="vs-wf-tstack-back"></div>
            <div class="vs-wf-tstack-front">
              <div class="vs-wf-line is-full"></div>
              <div class="vs-wf-stars">*****</div>
            </div>
          </div>
        </div>
      `;
    case 'testimonial-card':
      return `
        <div class="vs-wf vs-wf-tcard">
          <div class="vs-wf-bar is-md"></div>
          <div class="vs-wf-pill is-dark"></div>
          <div class="vs-wf-card is-shadow">
            <div class="vs-wf-avline"><i></i><span></span></div>
            <div class="vs-wf-line is-full"></div>
          </div>
        </div>
      `;
    case 'testimonial-echo':
      return `
        <div class="vs-wf vs-wf-techo">
          <div class="vs-wf-echo-bg"><span></span><span></span><span></span></div>
          <div class="vs-wf-card is-shadow">
            <div class="vs-wf-line is-md"></div>
            <div class="vs-wf-line is-full"></div>
          </div>
        </div>
      `;
    case 'closing-outro':
      return `
        <div class="vs-wf vs-wf-outro">
          <div class="vs-wf-outro-top"><span></span><em></em></div>
          <div class="vs-wf-outro-bot">
            <div class="vs-wf-outro-title">
              <span></span>
              <span></span>
            </div>
            <div class="vs-wf-outro-pill"></div>
          </div>
        </div>
      `;
    default:
      return `<div class="vs-wf"></div>`;
  }
}

export function renderVisualArtboardHtml(canvas, visualSet) {
  const ratio = VISUAL_RATIO_BY_ID[visualSet?.ratio] || VISUAL_RATIO_BY_ID['3:4'];
  const tmplMeta = VISUAL_TEMPLATE_BY_ID[canvas?.template];
  const isFullCanvas = Boolean(tmplMeta?.fullCanvas);
  const rawSurface = canvas?.surfaceOverride || visualSet?.surface || 'ivory';
  const surface = rawSurface === 'soft-bento' || rawSurface === 'pastel-tint' ? 'ivory' : rawSurface;
  const rawBgImage = String(canvas?.bgImage || '').trim();
  const bgImageUrl = resolveVisualBgImageUrl(rawBgImage);
  const hasBgImage = !isFullCanvas && Boolean(bgImageUrl);
  const hasExplicitBg = Boolean(String(canvas?.bgColor || '').trim());
  const bg = hasExplicitBg
    ? resolveCanvasBg(canvas.bgColor)
    : tmplMeta?.defaultBg
      ? { css: tmplMeta.defaultBg, isDark: Boolean(tmplMeta.defaultBgDark), isGradient: true }
      : resolveCanvasBg('#F6F5F1');
  const isDarkCanvas = !isFullCanvas && !hasBgImage && bg.isDark;
  const hasExplicitAccent = Boolean(String(canvas?.accentOverride || tmplMeta?.defaultAccent || '').trim());
  const accent = canvas?.accentOverride || tmplMeta?.defaultAccent || visualSet?.accent || '#2563EB';
  const textColor = String(canvas?.textColor || '').trim();
  const hasCustomText = Boolean(textColor);
  const bgOverlayEnabled = Boolean(hasBgImage && canvas?.bgOverlayEnabled);
  const bgOverlayColor = String(canvas?.bgOverlayColor || '#0F172A').trim() || '#0F172A';
  const rawOverlayOp = Number(canvas?.bgOverlayOpacity);
  const bgOverlayOpacity = Number.isFinite(rawOverlayOp)
    ? Math.max(0, Math.min(85, Math.round(rawOverlayOp)))
    : 38;
  const fontPair = VISUAL_FONT_PAIR_BY_ID[visualSet?.fontPair] || VISUAL_FONT_PAIR_BY_ID['editorial-classic'];
  const data = canvas?.data || {};

  let innerHtml = '';
  switch (canvas?.template) {
    case 'editorial-cover':
      innerHtml = renderEditorialCover(data);
      break;
    case 'note-cover':
      innerHtml = renderNoteCover(data);
      break;
    case 'notif-cover':
      innerHtml = renderNotifCover(data);
      break;
    case 'ui-digest':
      innerHtml = renderUiDigest(data);
      break;
    case 'ticket-stack':
      innerHtml = renderTicketStack(data);
      break;
    case 'qa-sticky':
      innerHtml = renderQaSticky(data);
      break;
    case 'pinned-roadmap':
      innerHtml = renderPinnedRoadmap(data, ratio.id);
      break;
    case 'note-body':
      innerHtml = renderNoteBody(data);
      break;
    case 'compare-dodont':
      innerHtml = renderCompareDoDont(data);
      break;
    case 'compare-split':
      innerHtml = renderCompareSplit(data);
      break;
    case 'compare-myth':
      innerHtml = renderCompareMyth(data);
      break;
    case 'chat-bubbles':
      innerHtml = renderChatBubbles(data);
      break;
    case 'fanned-bookmark':
      innerHtml = renderFannedBookmark(data);
      break;
    case 'social-bento':
      innerHtml = renderSocialBento(data);
      break;
    case 'testimonial-stack':
      innerHtml = renderTestimonialStack(data);
      break;
    case 'testimonial-card':
      innerHtml = renderTestimonialCard(data);
      break;
    case 'testimonial-echo':
      innerHtml = renderTestimonialEcho(data);
      break;
    case 'activity-feed':
      innerHtml = renderActivityFeed(data);
      break;
    case 'calendar-pins':
      innerHtml = renderCalendarPins(data);
      break;
    case 'event-list':
      innerHtml = renderEventList(data);
      break;
    case 'closing-outro':
      innerHtml = renderClosingOutro(data);
      break;
    default:
      innerHtml = renderEditorialCover(data);
      break;
  }

  const aspectCls = ratio.width > ratio.height ? 'is-landscape' : ratio.width === ratio.height ? 'is-square' : 'is-portrait';
  return `
    <div
      class="vs-artboard vs-surface-${esc(surface)} ${aspectCls} ${isFullCanvas ? 'is-full-canvas' : ''} ${isDarkCanvas ? 'is-dark-canvas' : ''} ${hasBgImage ? 'has-bg-image' : ''} ${bgOverlayEnabled ? 'has-bg-overlay' : ''} ${hasExplicitBg ? 'has-custom-bg' : ''} ${hasExplicitAccent ? 'has-custom-accent' : ''} ${hasCustomText ? 'has-custom-text' : ''}"
      style="width:${ratio.width}px; height:${ratio.height}px; --vs-canvas-bg:${esc(bg.css)}; ${hasBgImage ? `--vs-bg-image:url('${esc(bgImageUrl)}');` : ''} ${bgOverlayEnabled ? `--vs-bg-overlay-color:${esc(bgOverlayColor)}; --vs-bg-overlay-opacity:${(bgOverlayOpacity / 100).toFixed(2)};` : ''} --vs-accent:${esc(accent)}; ${hasCustomText ? `--vs-text-override:${esc(textColor)};` : ''} --vs-font-display:${esc(fontPair.displayCss)}; --vs-font-body:${esc(fontPair.bodyCss)};"
    >
      ${innerHtml}
    </div>
  `;
}
