import{t as As}from"./index-Bt-oo6HN.js";import{$ as ge,a0 as Ce,a1 as Me,a2 as ss,a3 as Ee,t as fe,a4 as Ts,a5 as we,a6 as De,a7 as Ms,a8 as Es,a9 as Ns,aa as Is,ab as qs,ac as Re,c as Fs,ad as ts,ae as Pe,af as Hs,ag as Ds,ah as Rs,ai as Ps,aj as Oe}from"./index-BDhP9Mrt.js";function D(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function u(e,o={}){const{multiline:$=!0,bullets:t=!0,italicClass:f=""}=o,d=String(e??"").replace(/\r\n/g,`
`);if(!d)return"";const b=[],S=E=>{const w=`VSCODE_${b.length}`;return b.push(E),w};let x=D(d);return x=x.replace(/`([^`\n]+)`/g,(E,w)=>S(`<code class="vs-inline-code">${w}</code>`)),x=x.replace(/&lt;br(?:\s(?:(?!&gt;|&lt;).)*?)?\s*\/?&gt;/gi,$?"<br/>":" "),x=x.replace(/&lt;(\/?)(b|strong|i|em|u|s|del|mark|sup|sub|code)(?:\s(?:(?!&gt;|&lt;).)*?)?&gt;/gi,(E,w,M)=>{const C=M.toLowerCase();return w?`</${C}>`:C==="code"?'<code class="vs-inline-code">':`<${C}>`}),x=x.replace(/<code class="vs-inline-code">[\s\S]*?<\/code>/gi,E=>S(E)),t&&(x=x.replace(/^([ \t]*)[*-][ \t]+/gm,'$1<span class="vs-rt-bullet">&bull;</span> ')),x=x.replace(/\*\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*\*/g,"<strong><em>$1</em></strong>"),x=x.replace(new RegExp("(?<!\\*)\\*\\*([^\\s*](?:[^*\\n]*?[^\\s*])?)\\*\\*(?!\\*)","g"),"<strong>$1</strong>"),x=x.replace(new RegExp("(?<!\\*)\\*([^\\s*](?:[^*\\n]*?[^\\s*])?)\\*(?!\\*)","g"),(E,w)=>f?`<span class="${f}"><em>${w}</em></span>`:`<em>${w}</em>`),x=x.replace(new RegExp("(?<!_)__([^\\s_](?:[^_\\n]*?[^\\s_])?)__(?!_)","g"),"<u>$1</u>"),x=x.replace(/\uE000VSCODE_(\d+)\uE001/g,(E,w)=>b[Number(w)]??""),$?x.replace(/\n/g,"<br/>"):x.replace(/\n/g," ")}function us(e="orange"){const o={orange:{top:"#FF8A50",body:"#E8531E",rim:"#B8360A",shadow:"rgba(232, 83, 30, 0.38)"},blue:{top:"#7AA6FF",body:"#2B62F6",rim:"#163EB5",shadow:"rgba(43, 98, 246, 0.36)"},purple:{top:"#AC7DFF",body:"#6D28D9",rim:"#4C1D95",shadow:"rgba(109, 40, 217, 0.36)"}}[e]||{top:"#FF8A50",body:"#E8531E",rim:"#B8360A",shadow:"rgba(232, 83, 30, 0.38)"};return`
    <svg class="vs-pin-svg" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" style="filter:drop-shadow(0 8px 10px ${o.shadow});">
      <ellipse cx="24" cy="36" rx="14" ry="8" fill="${o.rim}"/>
      <rect x="17" y="18" width="14" height="17" rx="4" fill="${o.body}"/>
      <ellipse cx="24" cy="17" rx="13" ry="8" fill="${o.top}"/>
      <ellipse cx="20" cy="14" rx="5.5" ry="2.6" fill="rgba(255,255,255,0.45)"/>
    </svg>
  `}function ps(){return`
    <svg class="vs-hand-cursor" viewBox="0 0 36 36" width="38" height="38" aria-hidden="true">
      <path d="M13 6v13l-2.8-2.6a2.3 2.3 0 0 0-3.3.2 2.3 2.3 0 0 0 .2 3.2l7.4 7.5A5 5 0 0 0 18 29h6.5a5 5 0 0 0 5-5v-7.5a2.2 2.2 0 0 0-2.2-2.2c-.6 0-1.1.2-1.5.6v-1.2a2.2 2.2 0 0 0-2.2-2.2c-.6 0-1.2.3-1.6.7v-1.1a2.2 2.2 0 0 0-2.2-2.2c-.7 0-1.3.3-1.7.8V6a2.3 2.3 0 0 0-4.6 0z"
        fill="#FFFFFF" stroke="#18181B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <line x1="18.2" y1="16" x2="18.2" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="22.1" y1="16.5" x2="22.1" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="25.8" y1="17.5" x2="25.8" y2="23" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `}function Os(e){return u(e,{multiline:!0,bullets:!1,italicClass:"vs-ec-accent"}).replace(/\[box\]([\s\S]*?)\[\/box\]/g,'<span class="vs-ec-box"><em>$1</em></span>')}function js(e){const o=["blue","sky","cyan"];let $=0;return u(e,{multiline:!0,bullets:!1}).replace(/\[pill\]([\s\S]*?)\[\/pill\]/g,(t,f)=>`<span class="vs-ud-lead-pill is-${o[$++%o.length]}">${f}</span>`)}function as(e){return`
    <div class="vs-tmpl vs-tmpl-editorial-cover">
      <div class="vs-ec-handle">${u(e.handle||"@teacherspace",{multiline:!1,bullets:!1})}</div>
      <div class="vs-ec-headline">${Os(e.headline||"")}</div>
      ${e.cta?`<div class="vs-ec-cta">${u(e.cta,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function Vs(e){const o=Array.isArray(e.rows)?e.rows:[],$=Array.isArray(e.footerLinks)?e.footerLinks:[];return`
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
            <strong class="vs-ud-tb-title">${u(e.headerTitle||"Morning digest",{multiline:!1,bullets:!1})}</strong>
            ${e.headerMeta?`<span class="vs-ud-tb-meta">&middot; ${u(e.headerMeta,{multiline:!1,bullets:!1})}</span>`:""}
          </div>
          <span class="vs-ud-tb-close">&times;</span>
        </div>

        <div class="vs-ud-body">
          <div class="vs-ud-top-meta">
            <span>${u(e.greeting||"",{multiline:!1,bullets:!1})}</span>
            <span>${u(e.topRight||"",{multiline:!1,bullets:!1})}</span>
          </div>

          <div class="vs-ud-lead">${js(e.lead||"")}</div>

          <div class="vs-ud-divider"></div>

          <div class="vs-ud-section-head">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 6 4 4 4-4"/></svg>
            <span>${u(e.sectionTitle||"What needs fixing",{multiline:!1,bullets:!1})}</span>
          </div>

          <div class="vs-ud-rows">
            ${o.map(t=>`
              <div class="vs-ud-row">
                <span class="vs-ud-row-text">${u(t.title,{multiline:!1,bullets:!1})}</span>
                <span class="vs-ud-pill is-${D(t.tone||"blue")}">${u(t.badge,{multiline:!1,bullets:!1})}</span>
              </div>
            `).join("")}
          </div>

          <div class="vs-ud-divider"></div>

          <div class="vs-ud-footer-links">
            ${$.map((t,f)=>`
              <div class="vs-ud-flink">
                <span class="vs-ud-flink-left">
                  <span class="vs-ud-ficon">
                    ${f===0?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>':f===1?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'}
                  </span>
                  <span>${u(t.text,{multiline:!1,bullets:!1})}</span>
                </span>
                <span class="vs-ud-farrow">${u(t.action||"->",{multiline:!1,bullets:!1})}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
      ${e.watermark?`<div class="vs-ud-watermark">${u(e.watermark,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function Us(e){const o=Array.isArray(e.items)?e.items:[],$=Number(e.featuredIndex);return`
    <div class="vs-tmpl vs-tmpl-ticket-stack">
      <div class="vs-ts-stack">
        ${o.map((t,f)=>{const d=f===$;return`
              <div class="vs-ts-card is-tone-${D(t.tone||"peach")} ${d?"is-featured":""}">
                ${d?ps():""}
                <div class="vs-ts-head">
                  <span class="vs-ts-topleft">${u(t.topLeft,{multiline:!1,bullets:!1})}</span>
                  <span class="vs-ts-topright">${u(t.topRight,{multiline:!1,bullets:!1})}</span>
                </div>
                <div class="vs-ts-perforation"></div>
                <div class="vs-ts-panel">
                  <div class="vs-ts-bar"></div>
                  <div class="vs-ts-main">
                    <div class="vs-ts-title">${u(t.title,{multiline:!0,bullets:!1})}</div>
                    <div class="vs-ts-sub">${u(t.subtitle,{multiline:!0,bullets:!0})}</div>
                  </div>
                  ${t.duration?`<span class="vs-ts-dur">${D(t.duration)}</span>`:""}
                </div>
              </div>
            `}).join("")}
      </div>
    </div>
  `}function Ws(e,o){const $=Array.isArray(e.steps)?e.steps.slice(0,6):[],t=o==="16:9";return`
    <div class="vs-tmpl vs-tmpl-pinned-roadmap ${t?"is-wide":""}">
      ${t?"":`<svg class="vs-pr-curves" viewBox="0 0 1000 1320" preserveAspectRatio="none" aria-hidden="true">
              <path d="M 320 140 Q 520 180 680 260" />
              <path d="M 650 320 Q 450 400 280 510" />
              <path d="M 320 560 Q 520 640 700 720" />
              <path d="M 660 770 Q 460 850 280 960" />
              <path d="M 320 1010 Q 520 1080 680 1160" />
            </svg>`}
      <div class="vs-pr-grid">
        ${$.map((f,d)=>`
              <div class="vs-pr-card-wrap ${d%2===0?"is-left":"is-right"}">
                <div class="vs-pr-card is-tone-${D(f.tone||"peach")}">
                  <div class="vs-pr-pin-slot">${us(f.pin||"orange")}</div>
                  <div class="vs-pr-inner">
                    <div class="vs-pr-num">${D(f.num)}</div>
                    <div class="vs-pr-title">${u(f.title,{multiline:!0,bullets:!1})}</div>
                    <div class="vs-pr-body">${u(f.body,{multiline:!0,bullets:!0})}</div>
                  </div>
                </div>
              </div>
            `).join("")}
      </div>
    </div>
  `}function _s(e){const o=Array.isArray(e.paragraphs)?e.paragraphs:[];return`
    <div class="vs-tmpl vs-tmpl-social-bento">
      <div class="vs-sb-frame">
        <div class="vs-sb-card">
          <div class="vs-sb-author">
            <div class="vs-sb-avatar">${D(e.initials||"TS")}</div>
            <div class="vs-sb-meta">
              <div class="vs-sb-name-row">
                <span class="vs-sb-name">${u(e.authorName||"Teacher-Space",{multiline:!1,bullets:!1})}</span>
                ${e.verified!==!1?`<svg class="vs-sb-verified" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" fill="#1D9BF0"/>
                        <path d="M8.5 12.2l2.3 2.3 4.8-4.9" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>`:""}
              </div>
              <div class="vs-sb-handle">${u(e.authorHandle||"",{multiline:!1,bullets:!1})}</div>
            </div>
          </div>

          <div class="vs-sb-content">
            ${o.map($=>`<p>${u($,{multiline:!0,bullets:!0})}</p>`).join("")}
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

      ${e.footerLeft||e.footerRight?`<div class="vs-sb-credit">
              <strong>${u(e.footerLeft||"",{multiline:!1,bullets:!1})}</strong>
              ${e.footerLeft&&e.footerRight?'<span class="vs-sb-sep">/</span>':""}
              <span>${u(e.footerRight||"",{multiline:!1,bullets:!1})}</span>
            </div>`:""}
    </div>
  `}function Ks(e){const o=Array.isArray(e.groups)?e.groups:[];return`
    <div class="vs-tmpl vs-tmpl-activity-feed">
      <div class="vs-af-card">
        <div class="vs-af-header">
          <div class="vs-af-title-wrap">
            <span class="vs-af-title">${u(e.title||"Activity",{multiline:!1,bullets:!1})}</span>
            ${e.count?`<span class="vs-af-count">${D(e.count)}</span>`:""}
          </div>
          <div class="vs-af-filter-wrap">
            <div class="vs-af-filter">
              <span>${u(e.filterLabel||"All",{multiline:!1,bullets:!1})}</span>
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 4 4 4-4"/></svg>
            </div>
            ${ps()}
          </div>
        </div>

        <div class="vs-af-groups">
          ${o.map($=>`
            <div class="vs-af-group">
              <div class="vs-af-group-label">${u($.label,{multiline:!1,bullets:!1})}</div>
              <div class="vs-af-items">
                ${(Array.isArray($.items)?$.items:[]).map(t=>`
                  <div class="vs-af-item">
                    <span class="vs-af-dot is-${D(t.dot||"blue")}"></span>
                    <div class="vs-af-item-main">
                      <div class="vs-af-item-top">
                        <strong>${u(t.title,{multiline:!1,bullets:!1})}</strong>
                        <span class="vs-af-status is-${D(t.dot||"blue")}">${u(t.status,{multiline:!1,bullets:!1})}</span>
                      </div>
                      <div class="vs-af-desc">${u(t.desc,{multiline:!0,bullets:!0})}</div>
                    </div>
                    <span class="vs-af-time">${D(t.time)}</span>
                  </div>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `}function Gs(e){const o=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],$=[{label:"30",muted:!0},{label:"1"},{label:"2"},{label:"3"},{label:"4"},{label:"5"},{label:"6"},{label:"7"},{label:"8"},{label:"9"},{label:"10"},{label:"11"},{label:"12"},{label:"13"},{label:"14"},{label:"15"},{label:"16"},{label:"17"},{label:"18"},{label:"19"},{label:"20"},{label:"21"},{label:"22"},{label:"23"},{label:"24"},{label:"25"},{label:"26"},{label:"27"},{label:"28"},{label:"29"},{label:"30"},{label:"31"},{label:"1",muted:!0},{label:"2",muted:!0},{label:"3",muted:!0}],t=String(e.highlightDay||15),f=Array.isArray(e.notes)?e.notes:[];return`
    <div class="vs-tmpl vs-tmpl-calendar-pins">
      <div class="vs-cp-hook">
        <div class="vs-cp-hook1">${u(e.hookLine1||"",{multiline:!0,bullets:!1})}</div>
        <div class="vs-cp-hook2">${u(e.hookLine2||"",{multiline:!0,bullets:!1})}</div>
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
            <span class="${e.viewMode==="Day"?"is-active":""}">Day</span>
            <span class="${e.viewMode!=="Day"?"is-active":""}">Week</span>
          </div>
        </div>

        <div class="vs-cp-weekdays">
          ${o.map(d=>`<div>${d}</div>`).join("")}
        </div>

        <div class="vs-cp-board">
          <div class="vs-cp-cal-grid">
            ${$.map(d=>{const b=!d.muted&&d.label===t;return`
                  <div class="vs-cp-cell ${d.muted?"is-muted":""}">
                    ${b?`<div class="vs-cp-hi-wrap">
                            <svg class="vs-cp-sketch-circle" viewBox="0 0 120 76" aria-hidden="true">
                              <ellipse cx="60" cy="38" rx="52" ry="30" fill="none" stroke="#18181B" stroke-width="3" stroke-dasharray="280 12"/>
                            </svg>
                            <span class="vs-cp-hi-pill">${d.label}</span>
                          </div>`:`<span class="vs-cp-daynum">${d.label}</span>`}
                  </div>
                `}).join("")}
          </div>

          <div class="vs-cp-notes-layer">
            ${f.map(d=>`
              <div class="vs-cp-sticky" style="left:${d.x}%; top:${d.y}%; transform:rotate(${d.rotate}deg);">
                <div class="vs-cp-pin">${us(d.pin||"purple")}</div>
                <div class="vs-cp-sticky-text">${u(d.text,{multiline:!0,bullets:!0})}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `}function zs(e){const o=Array.isArray(e.events)?e.events:[],$=Array.isArray(e.dropdownItems)?e.dropdownItems:[];return`
    <div class="vs-tmpl vs-tmpl-event-list">
      <div class="vs-el-topuser">
        <div class="vs-el-user-icons" aria-hidden="true">
          <span class="vs-el-circle-btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>
          <span class="vs-el-circle-btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></span>
        </div>
        <div class="vs-el-profile-pill">
          <span class="vs-el-avatar">${D(e.initials||"AN")}</span>
          <div class="vs-el-pmeta">
            <strong>${u(e.userName||"Alex Nguyen",{multiline:!1,bullets:!1})}</strong>
            <span>${u(e.userRole||"IELTS Mentor",{multiline:!1,bullets:!1})}</span>
          </div>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 6 3-3 3 3M5 10l3 3 3-3"/></svg>
        </div>
      </div>

      <div class="vs-el-card">
        <div class="vs-el-card-head">
          <h2>${u(e.headerTitle||"Upcoming Sessions",{multiline:!1,bullets:!1})}</h2>
          <div class="vs-el-head-actions">
            <div class="vs-el-filter-wrap">
              <span class="vs-el-filter-btn">${u(e.filterLabel||"All",{multiline:!1,bullets:!1})} <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 4 4 4-4"/></svg></span>
              ${e.showDropdown&&$.length>0?`<div class="vs-el-dropdown">
                      ${$.map((t,f)=>`
                        <div class="vs-el-drop-item ${f===0?"is-selected":""}">
                          <span>${u(t,{multiline:!1,bullets:!1})}</span>
                          ${f===0?"<span>&#10003;</span>":""}
                        </div>
                      `).join("")}
                    </div>`:""}
            </div>
            ${e.ctaLabel?`<span class="vs-el-cta-btn">${u(e.ctaLabel,{multiline:!1,bullets:!1})}</span>`:""}
          </div>
        </div>

        <div class="vs-el-rows">
          ${o.map(t=>`
            <div class="vs-el-row">
              <div class="vs-el-date">
                <strong>${D(t.dayNum)}</strong>
                <span>${D(t.dayName)}</span>
              </div>
              <div class="vs-el-row-main">
                <div class="vs-el-row-title">${u(t.title,{multiline:!1,bullets:!1})}</div>
                <div class="vs-el-row-meta">
                  <span class="vs-el-badge is-${D(t.tone||"blue")}">${u(t.badge,{multiline:!1,bullets:!1})}</span>
                  ${t.dateText?`<span class="vs-el-meta-item"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${u(t.dateText,{multiline:!1,bullets:!1})}</span>`:""}
                  ${t.location?`<span class="vs-el-meta-item"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> ${u(t.location,{multiline:!1,bullets:!1})}</span>`:""}
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `}function Zs(e){return u(e,{multiline:!0,bullets:!1}).replace(/\[pill\]([\s\S]*?)\[\/pill\]/g,'<span class="vs-nc-pill">$1</span>')}function Qs(e){const o=String(e??"").replace(/\r\n/g,`
`).split(/\n\s*\n/).map($=>$.trim()).filter(Boolean);return o.length===0?"<p></p>":o.map($=>`<p>${u($,{multiline:!0,bullets:!0})}</p>`).join("")}function bs(){return`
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
  `}function hs(){return`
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
  `}function Xs(e){return`
    <div class="vs-tmpl vs-tmpl-note-cover">
      <div class="vs-note-card is-cover">
        <div class="vs-note-head">
          <div class="vs-note-head-left">
            <span class="vs-note-circle-btn" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </span>
            ${e.folderLabel?`<span class="vs-note-folder">${u(e.folderLabel,{multiline:!1,bullets:!1})}</span>`:""}
          </div>
          ${e.handle?`<div class="vs-nc-handle">${u(e.handle,{multiline:!1,bullets:!1})}</div>`:""}
          ${bs()}
        </div>

        <div class="vs-nc-center">
          <div class="vs-nc-headline">${Zs(e.headline||"")}</div>
          ${e.subtitle?`<div class="vs-nc-subtitle">${u(e.subtitle,{multiline:!0,bullets:!1})}</div>`:""}
        </div>

        ${hs()}
      </div>
    </div>
  `}function Ys(e){return`
    <div class="vs-tmpl vs-tmpl-note-body">
      <div class="vs-note-card is-body">
        <div class="vs-note-head">
          <span class="vs-note-circle-btn" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </span>
          ${e.pageBadge?`<span class="vs-nb-page-pill">${u(e.pageBadge,{multiline:!1,bullets:!1})}</span>`:"<span></span>"}
          ${bs()}
        </div>

        <div class="vs-nb-content">
          ${Qs(e.body||"")}
        </div>

        ${hs()}
      </div>
    </div>
  `}function Js(e){const o=Array.isArray(e.leftItems)?e.leftItems:[],$=Array.isArray(e.rightItems)?e.rightItems:[];return`
    <div class="vs-tmpl vs-tmpl-compare-dodont">
      <div class="vs-cd-title">${u(e.title||"",{multiline:!0,bullets:!1})}</div>
      <div class="vs-cd-cols">
        <div class="vs-cd-col is-do">
          <div class="vs-cd-pill">${u(e.leftLabel||"Do",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cd-card">
            <ul class="vs-cd-list">
              ${o.map(t=>`
                <li class="vs-cd-item">
                  <span class="vs-cd-dot" aria-hidden="true"></span>
                  <span>${u(t,{multiline:!0,bullets:!0})}</span>
                </li>
              `).join("")}
            </ul>
          </div>
        </div>

        <div class="vs-cd-col is-dont">
          <div class="vs-cd-pill">${u(e.rightLabel||"Don't",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cd-card">
            <ul class="vs-cd-list">
              ${$.map(t=>`
                <li class="vs-cd-item">
                  <span class="vs-cd-dot" aria-hidden="true"></span>
                  <span>${u(t,{multiline:!0,bullets:!0})}</span>
                </li>
              `).join("")}
            </ul>
          </div>
        </div>
      </div>
      ${e.footer?`<div class="vs-cd-footer">${u(e.footer,{multiline:!0,bullets:!1})}</div>`:""}
    </div>
  `}function et(e){const o=Array.isArray(e.topItems)?e.topItems:[],$=Array.isArray(e.bottomItems)?e.bottomItems:[];return`
    <div class="vs-tmpl vs-tmpl-compare-split">
      <div class="vs-cs-meta is-top">
        <span>${u(e.topLeft||"",{multiline:!1,bullets:!1})}</span>
        <span>${u(e.topRight||"",{multiline:!1,bullets:!1})}</span>
      </div>

      <div class="vs-cs-half is-top">
        <div class="vs-cs-box is-tilt-left">
          <span>${u(e.topBoxTitle||"",{multiline:!0,bullets:!1})}</span>
        </div>
        <ul class="vs-cs-list">
          ${o.map(t=>`
            <li class="vs-cs-item">
              <span class="vs-cs-circle" aria-hidden="true"></span>
              <span>${u(t,{multiline:!0,bullets:!0})}</span>
            </li>
          `).join("")}
        </ul>
      </div>

      <div class="vs-cs-divider" aria-hidden="true"></div>

      <div class="vs-cs-half is-bottom">
        <div class="vs-cs-box is-tilt-right">
          <span>${u(e.bottomBoxTitle||"",{multiline:!0,bullets:!1})}</span>
        </div>
        <ul class="vs-cs-list">
          ${$.map(t=>`
            <li class="vs-cs-item">
              <span class="vs-cs-circle is-marked" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 8.5 2.5 2.5 4.8-5.2"/></svg>
              </span>
              <span>${u(t,{multiline:!0,bullets:!0})}</span>
            </li>
          `).join("")}
        </ul>
      </div>

      <div class="vs-cs-meta is-bottom">
        <span>${u(e.bottomLeft||"",{multiline:!1,bullets:!1})}</span>
        <span>${u(e.bottomRight||"",{multiline:!1,bullets:!1})}</span>
      </div>
    </div>
  `}function ls(e){const o=e==="check",$=o?"#6D8D1C":"#C96B63",t=[];for(let d=0;d<32;d++){const b=d%2===0?45:36,S=d*Math.PI/16;t.push(`${(50+b*Math.cos(S)).toFixed(1)},${(50+b*Math.sin(S)).toFixed(1)}`)}const f=o?'<path d="M33 51.5 44.5 63 67 38" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M37 37 63 63M63 37 37 63" fill="none" stroke="#6B1410" stroke-width="8.5" stroke-linecap="round"/>';return`
    <svg class="vs-cm-badge-svg" viewBox="0 0 100 100" width="96" height="96" aria-hidden="true">
      <polygon points="${t.join(" ")}" fill="${$}"/>
      ${f}
    </svg>
  `}function st(e){return`
    <div class="vs-tmpl vs-tmpl-compare-myth">
      <div class="vs-cm-title">${u(e.title||"",{multiline:!0,bullets:!1})}</div>

      <div class="vs-cm-stack">
        <div class="vs-cm-card is-myth">
          <div class="vs-cm-badge-slot">${ls("x")}</div>
          <div class="vs-cm-label">${u(e.mythLabel||"MYTH",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cm-text">${u(e.mythText||"",{multiline:!0,bullets:!0})}</div>
        </div>

        <div class="vs-cm-card is-truth">
          <div class="vs-cm-badge-slot">${ls("check")}</div>
          <div class="vs-cm-label">${u(e.truthLabel||"TRUTH",{multiline:!1,bullets:!1})}</div>
          <div class="vs-cm-text">${u(e.truthText||"",{multiline:!0,bullets:!0})}</div>
        </div>

        <div class="vs-cm-icons" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="38" height="38" fill="#18181B"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
          <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#18181B" stroke-width="2" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
        </div>
      </div>

      ${e.handle?`<div class="vs-cm-handle">${u(e.handle,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function Ve(e=5,o=24){const $=Math.max(1,Math.min(5,Math.round(Number(e)||5))),t=[];for(let f=0;f<5;f++){const d=f<$?"#FACC15":"#D4D4D8";t.push(`<svg viewBox="0 0 24 24" width="${o}" height="${o}" fill="${d}" aria-hidden="true"><path d="M12 2.4l2.92 6.08 6.68.93-4.86 4.68 1.18 6.64L12 17.54l-5.92 3.19 1.18-6.64L2.4 9.41l6.68-.93L12 2.4z"/></svg>`)}return`<div class="vs-stars-row">${t.join("")}</div>`}function tt(e){return`
    <div class="vs-tmpl vs-tmpl-testimonial-stack">
      <div class="vs-tst-header">
        ${e.headingTop?`<div class="vs-tst-top">${u(e.headingTop,{multiline:!1,bullets:!1})}</div>`:""}
        ${e.headingScript?`<div class="vs-tst-script">${u(e.headingScript,{multiline:!1,bullets:!1})}</div>`:""}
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
              <strong>${u(e.authorName||"Minh Anh",{multiline:!1,bullets:!1})}</strong>
              ${e.authorMeta?`<span>${u(e.authorMeta,{multiline:!1,bullets:!1})}</span>`:""}
            </div>
          </div>

          <div class="vs-tst-quote">${u(e.quote||"",{multiline:!0,bullets:!0})}</div>

          <div class="vs-tst-foot">
            ${Ve(e.rating,24)}
            <div class="vs-tst-actions" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="rgba(255,255,255,0.45)"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
              <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  `}function at(e){return`
    <div class="vs-tmpl vs-tmpl-testimonial-card">
      ${e.brandLabel?`<div class="vs-tgc-brand">${u(e.brandLabel,{multiline:!1,bullets:!1})}</div>`:""}

      <div class="vs-tgc-hero">
        <div class="vs-tgc-heading">${u(e.heading||"Student Testimonial",{multiline:!1,bullets:!1})}</div>
        ${e.subPill?`<div class="vs-tgc-subpill">${u(e.subPill,{multiline:!1,bullets:!1})}</div>`:""}
      </div>

      <div class="vs-tgc-stack-wrap">
        <div class="vs-tgc-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-tgc-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-tgc-card">
          <div class="vs-tgc-head">
            <div class="vs-tgc-author-wrap">
              <div class="vs-tgc-avatar">${D(e.initials||"LN")}</div>
              <div class="vs-tgc-meta">
                <div class="vs-tgc-name-row">
                  <strong>${u(e.authorName||"Linh Nguyen",{multiline:!1,bullets:!1})}</strong>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1D9BF0"/><path d="M8.5 12.2l2.3 2.3 4.8-4.9" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </div>
                ${e.authorRole?`<span>${u(e.authorRole,{multiline:!1,bullets:!1})}</span>`:""}
              </div>
            </div>
            ${Ve(e.rating,24)}
          </div>
          <div class="vs-tgc-quote">${u(e.quote||"",{multiline:!0,bullets:!0})}</div>
        </div>
        <div class="vs-tgc-shadow" aria-hidden="true"></div>
      </div>

      ${e.footerUrl?`<div class="vs-tgc-footer">${u(e.footerUrl,{multiline:!1,bullets:!1})}</div>`:""}
    </div>
  `}function lt(e){const o=D(e.echoText||e.cardTitle||"Band 8.0");return`
    <div class="vs-tmpl vs-tmpl-testimonial-echo">
      <div class="vs-te-bg-stack" aria-hidden="true">
        <span>${o}</span>
        <span>${o}</span>
        <span>${o}</span>
        <span>${o}</span>
      </div>

      <div class="vs-te-card-wrap">
        <div class="vs-te-layer is-back-2" aria-hidden="true"></div>
        <div class="vs-te-layer is-back-1" aria-hidden="true"></div>
        <div class="vs-te-card">
          <div class="vs-te-head">
            <strong class="vs-te-title">${u(e.cardTitle||"Band 8.0",{multiline:!1,bullets:!1})}</strong>
            ${Ve(e.rating,24)}
          </div>
          <div class="vs-te-msg">${u(e.message||"",{multiline:!0,bullets:!0})}</div>
          <div class="vs-te-actions" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>
          </div>
        </div>
      </div>
    </div>
  `}function it(){return`
    <svg class="vs-cb-checks" viewBox="0 0 20 12" width="24" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M1.5 6.5 4.8 9.8 11.2 2.4"/>
      <path d="M7.5 6.5 10.8 9.8 17.2 2.4"/>
    </svg>
  `}function nt(e){const o=Array.isArray(e.messages)?e.messages:[];return`
    <div class="vs-tmpl vs-tmpl-chat-bubbles">
      ${e.title?`<div class="vs-cb-title">${u(e.title,{multiline:!0,bullets:!1})}</div>`:""}
      <div class="vs-cb-thread">
        ${o.map($=>{const t=$.side==="right";return`
              <div class="vs-cb-row ${t?"is-right":"is-left"}">
                <div class="vs-cb-bubble ${t?"is-right":"is-left"}">
                  <div class="vs-cb-body">${u($.text||"",{multiline:!0,bullets:!0})}</div>
                  <div class="vs-cb-meta">
                    ${$.time?`<span class="vs-cb-time">${D($.time)}</span>`:""}
                    ${t?it():""}
                  </div>
                  ${$.reaction?`<span class="vs-cb-react" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="22" height="22" fill="#EF4444">
                            <path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/>
                          </svg>
                        </span>`:""}
                </div>
              </div>
            `}).join("")}
      </div>
    </div>
  `}function rt(e){return`
    <div class="vs-tmpl vs-tmpl-notif-cover">
      <div class="vs-nfc-fluted" aria-hidden="true"></div>
      ${e.bgNumber?`<div class="vs-nfc-bgnum" aria-hidden="true">${D(e.bgNumber)}</div>`:""}

      <header class="vs-nfc-brand">
        <div class="vs-nfc-brand-txt">
          <strong>${u(e.brandTop||"Teacher",{multiline:!1,bullets:!1})}</strong>
          <span>${u(e.brandSub||"Space",{multiline:!1,bullets:!1})}</span>
        </div>
      </header>

      <section class="vs-nfc-mid" aria-label="Calendar Notification">
        <div class="vs-nfc-stack">
          <div class="vs-nfc-card">
            <div class="vs-nfc-card-head">
              <div class="vs-nfc-app">
                ${e.badgeNum?`<span class="vs-nfc-numbadge">${D(e.badgeNum)}</span>`:""}
                <span class="vs-nfc-appname">${u(e.appName||"Calendar",{multiline:!1,bullets:!1})}</span>
              </div>
              ${e.timeLabel?`<span class="vs-nfc-time">${u(e.timeLabel,{multiline:!1,bullets:!1})}</span>`:""}
            </div>
            <div class="vs-nfc-card-title">${u(e.notifTitle||"",{multiline:!0,bullets:!1})}</div>
          </div>
          <div class="vs-nfc-back is-1" aria-hidden="true"></div>
          <div class="vs-nfc-back is-2" aria-hidden="true"></div>
        </div>
      </section>

      <section class="vs-nfc-hero">
        <div class="vs-nfc-hero-box">
          ${e.kicker?`<div class="vs-nfc-kicker">${u(e.kicker,{multiline:!0,bullets:!1})}</div>`:""}
          <div class="vs-nfc-headline"><span>${u(e.headline||"Writing",{multiline:!0,bullets:!1})}</span><span class="vs-nfc-dot" aria-hidden="true"></span></div>
        </div>
      </section>

      <footer class="vs-nfc-footer">
        <div class="vs-nfc-foot-left">${u(e.footerLeft||"",{multiline:!0,bullets:!1})}</div>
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
          ${e.handle?`<span class="vs-nfc-handle">${u(e.handle,{multiline:!1,bullets:!1})}</span>`:""}
        </div>
      </footer>
    </div>
  `}function is(e="#FFFFFF"){return`
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 4C34.2 21.5 42.5 29.8 60 32C42.5 34.2 34.2 42.5 32 60C29.8 42.5 21.5 34.2 4 32C21.5 29.8 29.8 21.5 32 4Z" fill="${e}" stroke="#141414" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>
  `}function ot(e){const o=String(e||"TS").trim().split(/\s+/).filter(Boolean);return o.length?o.length===1?o[0].slice(0,2).toUpperCase():`${o[0][0]||""}${o[o.length-1][0]||""}`.toUpperCase():"TS"}function dt(e){const o=String(e.authorAvatar||"").trim(),$=!!(String(e.authorName||"").trim()||o);return`
    <div class="vs-tmpl vs-tmpl-qa-sticky">
      <div class="vs-qa-stage">
        <div class="vs-qa-q-card">
          ${e.badgeNum?`<span class="vs-qa-num">${D(e.badgeNum)}</span>`:""}
          <span class="vs-qa-star is-top" aria-hidden="true">${is("#FFFFFF")}</span>
          ${e.questionTitle?`<div class="vs-qa-q-title">${u(e.questionTitle,{multiline:!0,bullets:!1})}</div>`:""}
          <div class="vs-qa-q-body">${u(e.questionBody||"",{multiline:!0,bullets:!0})}</div>
        </div>

        <div class="vs-qa-a-card">
          ${e.answerTitle?`<div class="vs-qa-a-title">${u(e.answerTitle,{multiline:!0,bullets:!1})}</div>`:""}
          <div class="vs-qa-a-body">${u(e.answerBody||"",{multiline:!0,bullets:!0})}</div>
          ${$?`<div class="vs-qa-divider" aria-hidden="true"></div>
                 <div class="vs-qa-author">
                   <span class="vs-qa-avatar">
                     ${o?`<img src="${D(o)}" alt="${D(e.authorName||"Author")}" />`:`<span>${D(ot(e.authorName))}</span>`}
                   </span>
                   ${e.authorName?`<div class="vs-qa-author-name">${u(e.authorName,{multiline:!0,bullets:!1})}</div>`:""}
                 </div>`:""}
          <span class="vs-qa-star is-right" aria-hidden="true">${is("#D9F962")}</span>
        </div>
      </div>
    </div>
  `}function ns(e="currentColor"){return`
    <svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true">
      <path d="M4 8 A8 8 0 0 1 12 0 H28 A8 8 0 0 1 36 8 V43 C36 46.5 32 48 29 45.8 L20 39.2 L11 45.8 C8 48 4 46.5 4 43 Z" fill="${e}"/>
    </svg>
  `}function vt(e){return`
    <div class="vs-tmpl vs-tmpl-closing-outro">
      <div class="vs-co-top">
        <div class="vs-co-topbar">
          <div class="vs-co-meta-cols">
            <div class="vs-co-meta-col">
              <strong>${u(e.metaCol1Top||"",{multiline:!1,bullets:!1})}</strong>
              <span>${u(e.metaCol1Sub||"",{multiline:!1,bullets:!1})}</span>
            </div>
            <div class="vs-co-meta-col">
              <strong>${u(e.metaCol2Top||"",{multiline:!1,bullets:!1})}</strong>
              <span>${u(e.metaCol2Sub||"",{multiline:!1,bullets:!1})}</span>
            </div>
          </div>
          <div class="vs-co-top-right">
            ${e.handle?`<span class="vs-co-handle">${u(e.handle,{multiline:!1,bullets:!1})}</span>`:""}
            <span class="vs-co-top-bm">${ns("rgba(255, 255, 255, 0.56)")}</span>
          </div>
        </div>
        <div class="vs-co-divider"></div>
      </div>

      <div class="vs-co-bottom">
        <div class="vs-co-hero-row">
          <div class="vs-co-headline">${u(e.headline||"",{multiline:!0,bullets:!1})}</div>
          <div class="vs-co-pointer-wrap">
            <svg class="vs-co-cursor" viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
              <path d="M8 6 L42 20 L26 26 L20 42 Z" fill="var(--vs-accent, #F6FA6B)" stroke="var(--vs-accent, #F6FA6B)" stroke-width="3" stroke-linejoin="round"/>
            </svg>
            <div class="vs-co-pill">${u(e.pillHandle||e.handle||"@teacherspace",{multiline:!1,bullets:!1})}</div>
          </div>
        </div>

        <div class="vs-co-save-row">
          <span class="vs-co-save-bm">${ns("var(--vs-accent, #F6FA6B)")}</span>
          <div class="vs-co-save-text">${u(e.saveText||"",{multiline:!0,bullets:!1})}</div>
        </div>
      </div>
    </div>
  `}function ct(e){return`
    <div class="vs-tmpl vs-tmpl-fanned-bookmark">
      <div class="vs-fb-spacer" aria-hidden="true"></div>

      <div class="vs-fb-deck">
        <div class="vs-fb-back is-3" aria-hidden="true"></div>
        <div class="vs-fb-back is-2" aria-hidden="true"></div>
        <div class="vs-fb-back is-1" aria-hidden="true"></div>

        <div class="vs-fb-card">
          <div class="vs-fb-top-row">
            <div class="vs-fb-topnote">${u(e.topNote||"",{multiline:!0,bullets:!0})}</div>
            <div class="vs-fb-bookmark" aria-hidden="true">
              <svg viewBox="0 0 110 86" width="110" height="86">
                <path d="M40 0 H102 V68 C102 72 97 74 93 71 L71 57 L49 71 C45 74 40 72 40 68 Z" fill="#FFFFFF"/>
                <path d="M8 10 H68 A8 8 0 0 1 76 18 V78 C76 82 71 84 67 81 L42 66 L17 81 C13 84 8 82 8 78 Z" fill="color-mix(in srgb, #FFFFFF 45%, var(--vs-accent, #2563EB))"/>
              </svg>
            </div>
          </div>

          <div class="vs-fb-center">
            ${e.kicker?`<div class="vs-fb-kicker">${u(e.kicker,{multiline:!0,bullets:!1})}</div>`:""}
            <div class="vs-fb-title">${u(e.title||"",{multiline:!0,bullets:!1})}</div>
            ${e.description?`<div class="vs-fb-desc">${u(e.description,{multiline:!0,bullets:!0})}</div>`:""}
          </div>
        </div>
      </div>

      ${e.footerLeft||e.footerCenter||e.footerRight?`<div class="vs-fb-footer">
              <span>${u(e.footerLeft||"",{multiline:!0,bullets:!1})}</span>
              <span>${u(e.footerCenter||"",{multiline:!0,bullets:!1})}</span>
              <span>${u(e.footerRight||"",{multiline:!0,bullets:!1})}</span>
            </div>`:'<div class="vs-fb-spacer" aria-hidden="true"></div>'}
    </div>
  `}function rs(e){switch(e){case"editorial-cover":return`
        <div class="vs-wf vs-wf-cover">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-bar is-lg"></div>
          <div class="vs-wf-pill is-accent"></div>
          <div class="vs-wf-cta"></div>
        </div>
      `;case"calendar-pins":return`
        <div class="vs-wf vs-wf-cal">
          <div class="vs-wf-bar is-md"></div>
          <div class="vs-wf-cal-box">
            <div class="vs-wf-sticky is-a"></div>
            <div class="vs-wf-sticky is-b"></div>
            <div class="vs-wf-sticky is-c"></div>
          </div>
        </div>
      `;case"note-cover":return`
        <div class="vs-wf vs-wf-notecover">
          <div class="vs-wf-nc-top"><span></span><span></span></div>
          <div class="vs-wf-nc-hero">
            <div class="vs-wf-bar is-lg"></div>
            <div class="vs-wf-pill is-accent"></div>
          </div>
          <div class="vs-wf-nc-bot"><span></span><span></span></div>
        </div>
      `;case"notif-cover":return`
        <div class="vs-wf vs-wf-notif">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-notif-card"><span></span></div>
          <div class="vs-wf-notif-title"><b></b><i></i></div>
          <div class="vs-wf-nc-bot"><span></span><span></span></div>
        </div>
      `;case"ui-digest":return`
        <div class="vs-wf vs-wf-digest">
          <div class="vs-wf-card">
            <div class="vs-wf-line is-sm"></div>
            <div class="vs-wf-row"><span></span><em></em></div>
            <div class="vs-wf-row"><span></span><em></em></div>
            <div class="vs-wf-row"><span></span><em></em></div>
          </div>
        </div>
      `;case"ticket-stack":return`
        <div class="vs-wf vs-wf-tickets">
          <div class="vs-wf-tkt"></div>
          <div class="vs-wf-tkt is-tilt"></div>
          <div class="vs-wf-tkt"></div>
        </div>
      `;case"qa-sticky":return`
        <div class="vs-wf vs-wf-qa">
          <div class="vs-wf-qa-q"></div>
          <div class="vs-wf-qa-a"></div>
        </div>
      `;case"pinned-roadmap":return`
        <div class="vs-wf vs-wf-roadmap">
          <div class="vs-wf-rm-node is-l"></div>
          <div class="vs-wf-rm-node is-r"></div>
          <div class="vs-wf-rm-node is-l"></div>
          <div class="vs-wf-rm-node is-r"></div>
        </div>
      `;case"activity-feed":return`
        <div class="vs-wf vs-wf-feed">
          <div class="vs-wf-card">
            <div class="vs-wf-dotrow"><i></i><span></span></div>
            <div class="vs-wf-dotrow"><i></i><span></span></div>
            <div class="vs-wf-dotrow"><i></i><span></span></div>
          </div>
        </div>
      `;case"note-body":return`
        <div class="vs-wf vs-wf-notebody">
          <div class="vs-wf-card">
            <div class="vs-wf-pill is-accent is-sm"></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-lg"></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-md"></div>
          </div>
        </div>
      `;case"compare-dodont":return`
        <div class="vs-wf vs-wf-dodont">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-cols">
            <div class="vs-wf-col-card is-a"><span></span><span></span></div>
            <div class="vs-wf-col-card is-b"><span></span><span></span></div>
          </div>
        </div>
      `;case"compare-split":return`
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
      `;case"compare-myth":return`
        <div class="vs-wf vs-wf-myth">
          <div class="vs-wf-line is-md"></div>
          <div class="vs-wf-myth-card is-w"><i></i><span></span></div>
          <div class="vs-wf-myth-card is-g"><i></i><span></span></div>
        </div>
      `;case"chat-bubbles":return`
        <div class="vs-wf vs-wf-chat">
          <div class="vs-wf-line is-xs"></div>
          <div class="vs-wf-cb is-l"></div>
          <div class="vs-wf-cb is-r is-wide"></div>
          <div class="vs-wf-cb is-r"></div>
          <div class="vs-wf-cb is-l is-med"></div>
        </div>
      `;case"fanned-bookmark":return`
        <div class="vs-wf vs-wf-fanned">
          <div class="vs-wf-fan-wrap">
            <div class="vs-wf-fan-back"></div>
            <div class="vs-wf-fan-card">
              <div class="vs-wf-line is-lg"></div>
              <div class="vs-wf-line is-sm"></div>
            </div>
          </div>
        </div>
      `;case"social-bento":return`
        <div class="vs-wf vs-wf-social">
          <div class="vs-wf-card">
            <div class="vs-wf-avline"><i></i><span></span></div>
            <div class="vs-wf-line is-full"></div>
            <div class="vs-wf-line is-md"></div>
          </div>
        </div>
      `;case"event-list":return`
        <div class="vs-wf vs-wf-events">
          <div class="vs-wf-card">
            <div class="vs-wf-ev"><b></b><span></span></div>
            <div class="vs-wf-ev"><b></b><span></span></div>
            <div class="vs-wf-ev"><b></b><span></span></div>
          </div>
        </div>
      `;case"testimonial-stack":return`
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
      `;case"testimonial-card":return`
        <div class="vs-wf vs-wf-tcard">
          <div class="vs-wf-bar is-md"></div>
          <div class="vs-wf-pill is-dark"></div>
          <div class="vs-wf-card is-shadow">
            <div class="vs-wf-avline"><i></i><span></span></div>
            <div class="vs-wf-line is-full"></div>
          </div>
        </div>
      `;case"testimonial-echo":return`
        <div class="vs-wf vs-wf-techo">
          <div class="vs-wf-echo-bg"><span></span><span></span><span></span></div>
          <div class="vs-wf-card is-shadow">
            <div class="vs-wf-line is-md"></div>
            <div class="vs-wf-line is-full"></div>
          </div>
        </div>
      `;case"closing-outro":return`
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
      `;default:return'<div class="vs-wf"></div>'}}function je(e,o){const $=ge[o==null?void 0:o.ratio]||ge["3:4"],t=Ce[e==null?void 0:e.template],f=!!(t!=null&&t.fullCanvas),d=(e==null?void 0:e.surfaceOverride)||(o==null?void 0:o.surface)||"ivory",b=d==="soft-bento"||d==="pastel-tint"?"ivory":d,S=String((e==null?void 0:e.bgImage)||"").trim(),x=Me(S),E=!f&&!!x,w=!!String((e==null?void 0:e.bgColor)||"").trim(),M=w?ss(e.bgColor):t!=null&&t.defaultBg?{css:t.defaultBg,isDark:!!t.defaultBgDark}:ss("#F6F5F1"),C=!f&&!E&&M.isDark,R=!!String((e==null?void 0:e.accentOverride)||(t==null?void 0:t.defaultAccent)||"").trim(),F=(e==null?void 0:e.accentOverride)||(t==null?void 0:t.defaultAccent)||(o==null?void 0:o.accent)||"#2563EB",Q=String((e==null?void 0:e.textColor)||"").trim(),ee=!!Q,X=!!(E&&(e!=null&&e.bgOverlayEnabled)),ae=String((e==null?void 0:e.bgOverlayColor)||"#0F172A").trim()||"#0F172A",ve=Number(e==null?void 0:e.bgOverlayOpacity),ce=Number.isFinite(ve)?Math.max(0,Math.min(85,Math.round(ve))):38,re=Ee[o==null?void 0:o.fontPair]||Ee["editorial-classic"],q=(e==null?void 0:e.data)||{};let A="";switch(e==null?void 0:e.template){case"editorial-cover":A=as(q);break;case"note-cover":A=Xs(q);break;case"notif-cover":A=rt(q);break;case"ui-digest":A=Vs(q);break;case"ticket-stack":A=Us(q);break;case"qa-sticky":A=dt(q);break;case"pinned-roadmap":A=Ws(q,$.id);break;case"note-body":A=Ys(q);break;case"compare-dodont":A=Js(q);break;case"compare-split":A=et(q);break;case"compare-myth":A=st(q);break;case"chat-bubbles":A=nt(q);break;case"fanned-bookmark":A=ct(q);break;case"social-bento":A=_s(q);break;case"testimonial-stack":A=tt(q);break;case"testimonial-card":A=at(q);break;case"testimonial-echo":A=lt(q);break;case"activity-feed":A=Ks(q);break;case"calendar-pins":A=Gs(q);break;case"event-list":A=zs(q);break;case"closing-outro":A=vt(q);break;default:A=as(q);break}const me=$.width>$.height?"is-landscape":$.width===$.height?"is-square":"is-portrait";return`
    <div
      class="vs-artboard vs-surface-${D(b)} ${me} ${f?"is-full-canvas":""} ${C?"is-dark-canvas":""} ${E?"has-bg-image":""} ${X?"has-bg-overlay":""} ${w?"has-custom-bg":""} ${R?"has-custom-accent":""} ${ee?"has-custom-text":""}"
      style="width:${$.width}px; height:${$.height}px; --vs-canvas-bg:${D(M.css)}; ${E?`--vs-bg-image:url('${D(x)}');`:""} ${X?`--vs-bg-overlay-color:${D(ae)}; --vs-bg-overlay-opacity:${(ce/100).toFixed(2)};`:""} --vs-accent:${D(F)}; ${ee?`--vs-text-override:${D(Q)};`:""} --vs-font-display:${D(re.displayCss)}; --vs-font-body:${D(re.bodyCss)};"
    >
      ${A}
    </div>
  `}const os={red:"#DC2626",amber:"#D97706",purple:"#7C3AED",blue:"#2563EB",green:"#059669",peach:"#EA580C",pink:"#DB2777"},te={back:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>',chevronDown:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 4.5 3 3 3-3"/></svg>',fontPair:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 13 8 3l4.8 10"/><path d="M4.8 9.8h6.4"/></svg>',tabEdit:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 2.5a1.4 1.4 0 0 1 2 2L5.8 12.2l-3 .7.7-3 8-7.4Z"/></svg>',tabTemplates:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="9" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="2.2" y="9" width="4.8" height="4.8" rx="1"/><rect x="9" y="9" width="4.8" height="4.8" rx="1"/></svg>',moveLeft:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 8H3.5m0 0 3.5-3.5M3.5 8 7 11.5"/></svg>',moveRight:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"/></svg>',duplicate:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>',trash:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6 4.5V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M11.8 4.5l-.6 8.1a1.2 1.2 0 0 1-1.2 1.1H6a1.2 1.2 0 0 1-1.2-1.1l-.6-8.1"/></svg>',plus:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',sidebar:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M10 2.5v11"/></svg>',save:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 13.5h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1H10l3.5 3.5v6.5a1 1 0 0 1-1 1Z"/><path d="M5.2 2.5v3.2h4.6V2.5M5.2 13.5V9.2h5.6v4.3"/></svg>',download:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.8m0 0-2.8-2.8M8 10.3l2.8-2.8M2.8 12.8h10.4"/></svg>',exportAll:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="4.2" width="8.6" height="8.6" rx="1.6"/><path d="M5.2 2.2h7a1.6 1.6 0 0 1 1.6 1.6v7"/></svg>',overlay:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.2 5.6 3.1L8 8.4 2.4 5.3 8 2.2Z"/><path d="m2.4 8.3 5.6 3.1 5.6-3.1"/><path d="m2.4 11.1 5.6 3.1 5.6-3.1"/></svg>'};function a(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ut(e,o=!1){const t=new DOMParser().parseFromString(String(e||""),"text/html"),f=x=>(x.match(/^\*+/)||[""])[0].length,d=x=>(x.match(/\*+$/)||[""])[0].length;function b(x,E=!1){if(!x)return"";if(x.nodeType===3){const A=x.nodeValue||"";return E?A:A.replace(/[\t\r\n ]+/g," ")}if(x.nodeType!==1)return"";const w=x.tagName.toLowerCase();if(w==="style"||w==="script"||w==="meta"||w==="link"||w==="title")return"";if(w==="br")return o?" ":`
`;const M=E||w==="pre";let C="";for(const A of x.childNodes)C+=b(A,M);if(w==="li"){const A=C.replace(/[ \t]*\n[ \t]*/g," ").trim();return A?o?`${A}; `:`* ${A}
`:""}if(w==="ul"||w==="ol"){const A=C.trim();return A?o?A.replace(/;\s*$/,"")+" ":`${A}

`:""}if(w==="pre"){const A=C.trim();return A?o?`\`${A.replace(/\s+/g," ")}\``:`${A}

`:""}const R=w==="p"||w==="div"||w==="blockquote"||w==="section"||w==="article"||w==="tr"||/^h[1-6]$/.test(w),F=x.style,Q=String((F==null?void 0:F.fontWeight)||"").toLowerCase().trim(),ee=String((F==null?void 0:F.fontStyle)||"").toLowerCase().trim(),X=String((F==null?void 0:F.textDecorationLine)||(F==null?void 0:F.textDecoration)||"").toLowerCase(),ae=Q==="normal"||Q!==""&&!Number.isNaN(Number(Q))&&Number(Q)<600,ve=(w==="b"||w==="strong")&&!ae||Q==="bold"||Q==="bolder"||Q!==""&&Number(Q)>=600,ce=(w==="i"||w==="em")&&ee!=="normal"||ee==="italic"||ee==="oblique",re=w==="u"&&!X.includes("none")||X.includes("underline"),q=w==="code"||w==="kbd";if(q||re||ce||ve){const A=(C.match(/^\s*/)||[""])[0],me=(C.match(/\s*$/)||[""])[0];let W=C.slice(A.length,C.length-me.length);W&&(q&&!W.startsWith("`")&&(W=`\`${W.replace(/`/g,"")}\``),re&&!(W.startsWith("<u>")&&W.endsWith("</u>"))&&(W=`<u>${W}</u>`),ce&&!(f(W)%2===1&&d(W)%2===1)&&(W=`*${W}*`),ve&&!(f(W)>=2&&d(W)>=2)&&(W=`**${W}**`),C=`${A}${W}${me}`)}if(R){const A=C.trim();return A?o?`${A} `:`${A}

`:""}return C}let S=b(t.body,!1).replace(/[\u2013\u2014]/g,"-");return o?S=S.replace(/[\r\n\t ]+/g," ").replace(/;\s*$/,"").trim():S=S.replace(/[ \t]+\n/g,`
`).replace(/\n[ \t]+/g,`
`).replace(/\n{3,}/g,`

`).trim(),S}function pt(e){const o=String(e||"");return o?!!(/<(strong|i|em|u|code|kbd|li)\b/i.test(o)||/<b\b(?![^>]*font-weight\s*:\s*normal)/i.test(o)||/font-weight\s*:\s*(bold|bolder|[6-9]\d\d)|font-style\s*:\s*(italic|oblique)|text-decoration[^;"]*underline/i.test(o)):!1}function bt(e){const o={bold:!1,italic:!1,underline:!1};if(!e||typeof e.selectionStart!="number")return o;const $=String(e.value||""),t=e.selectionStart,f=e.selectionEnd,d=$.slice(0,t),b=$.slice(t,f),S=$.slice(f),x=ce=>(ce.match(/\*+$/)||[""])[0].length,E=ce=>(ce.match(/^\*+/)||[""])[0].length,w=x(d),M=E(S),C=E(b),R=x(b),F=w>=2&&M>=2,Q=b.length>=4&&C>=2&&R>=2&&!b.slice(2,-2).includes("**"),ee=w%2===1&&M%2===1,X=b.length>=2&&C%2===1&&R%2===1&&!b.slice(1,-1).includes(`
`),ae=d.endsWith("<u>")&&S.startsWith("</u>"),ve=b.startsWith("<u>")&&b.endsWith("</u>")&&b.length>=7&&!b.slice(3,-4).includes("</u>");return{bold:F||Q,italic:ee||X,underline:ae||ve}}function ds(e,o){if(!e||typeof e.selectionStart!="number")return;const $=String(e.value||""),t=e.scrollTop,f=e.selectionStart,d=e.selectionEnd,b=$.slice(0,f),S=$.slice(f,d),x=$.slice(d),E=F=>(F.match(/\*+$/)||[""])[0].length,w=F=>(F.match(/^\*+/)||[""])[0].length;let M=$,C=f,R=d;if(o==="underline")if(b.endsWith("<u>")&&x.startsWith("</u>"))M=b.slice(0,-3)+S+x.slice(4),C=f-3,R=d-3;else if(S.startsWith("<u>")&&S.endsWith("</u>")&&S.length>=7&&!S.slice(3,-4).includes("</u>")){const F=S.slice(3,-4);M=b+F+x,C=f,R=f+F.length}else M=`${b}<u>${S}</u>${x}`,C=f===d?f+3:f,R=f===d?f+3:d+7;else if(o==="bold"){const F=E(b),Q=w(x),ee=w(S),X=E(S);if(F>=2&&Q>=2)M=b.slice(0,-2)+S+x.slice(2),C=f-2,R=d-2;else if(S.length>=4&&ee>=2&&X>=2&&!S.slice(2,-2).includes("**")){const ae=S.slice(2,-2);M=b+ae+x,C=f,R=f+ae.length}else M=`${b}**${S}**${x}`,C=f===d?f+2:f,R=f===d?f+2:d+4}else if(o==="italic"){const F=E(b),Q=w(x),ee=w(S),X=E(S);if(F%2===1&&Q%2===1)M=b.slice(0,-1)+S+x.slice(1),C=f-1,R=d-1;else if(S.length>=2&&ee%2===1&&X%2===1&&!S.slice(1,-1).includes(`
`)){const ae=S.slice(1,-1);M=b+ae+x,C=f,R=f+ae.length}else M=`${b}*${S}*${x}`,C=f===d?f+1:f,R=f===d?f+1:d+2}e.value=M,e.scrollTop=t,e.focus(),e.setSelectionRange(C,R),e.dispatchEvent(new Event("input",{bubbles:!0}))}function vs(e){const o=String(e||"#2563EB").trim().replace(/^#/,"");if(!/^[0-9a-fA-F]{6}$/.test(o))return{h:220,s:80,v:90};const $=parseInt(o.slice(0,2),16)/255,t=parseInt(o.slice(2,4),16)/255,f=parseInt(o.slice(4,6),16)/255,d=Math.max($,t,f),b=Math.min($,t,f),S=d-b;let x=0;S!==0&&(d===$?x=((t-f)/S+(t<f?6:0))*60:d===t?x=((f-$)/S+2)*60:x=(($-t)/S+4)*60);const E=d===0?0:S/d*100,w=d*100;return{h:x,s:E,v:w}}function ht(e,o,$){const t=(e%360+360)%360,f=Math.max(0,Math.min(100,o))/100,d=Math.max(0,Math.min(100,$))/100,b=d*f,S=b*(1-Math.abs(t/60%2-1)),x=d-b;let E=0,w=0,M=0;t<60?[E,w,M]=[b,S,0]:t<120?[E,w,M]=[S,b,0]:t<180?[E,w,M]=[0,b,S]:t<240?[E,w,M]=[0,S,b]:t<300?[E,w,M]=[S,0,b]:[E,w,M]=[b,0,S];const C=R=>Math.round((R+x)*255).toString(16).padStart(2,"0").toUpperCase();return`#${C(E)}${C(w)}${C(M)}`}function cs(e){var $,t,f,d,b,S,x;const o=(e==null?void 0:e.data)||{};switch(e==null?void 0:e.template){case"editorial-cover":return String(o.headline||"Editorial Cover").replace(/\[\/?box\]|\*/g,"");case"note-cover":return String(o.headline||"Notes Cover").replace(/\[\/?pill\]/g,"");case"notif-cover":return o.headline||o.notifTitle||"Notification Cover";case"ui-digest":return o.headerTitle||o.greeting||"UI Digest";case"ticket-stack":return((t=($=o.items)==null?void 0:$[0])==null?void 0:t.title)||"Ticket Stack";case"qa-sticky":return o.questionTitle||o.answerTitle||"Q&A Sticky Card";case"pinned-roadmap":return((d=(f=o.steps)==null?void 0:f[0])==null?void 0:d.title)||"Pinned Roadmap";case"note-body":return String(o.body||"Notes Story").split(`
`)[0].replace(/\*\*/g,"");case"compare-dodont":return String(o.title||"Do's & Don'ts").split(`
`)[0];case"compare-split":return String(o.topBoxTitle||"Split Contrast").replace(/\n/g," ");case"compare-myth":return String(o.title||"Myth or Truth?").split(`
`)[0];case"chat-bubbles":return((S=(b=o.messages)==null?void 0:b[0])==null?void 0:S.text)||o.title||"Chat Dialogue";case"fanned-bookmark":return String(o.title||"Bookmark Card").replace(/\n/g," ");case"social-bento":return((x=o.paragraphs)==null?void 0:x[0])||o.authorName||"Social Bento";case"testimonial-stack":return o.authorName||o.headingTop||"Client Testimonial";case"testimonial-card":return o.authorName||o.heading||"Guest Testimonial";case"testimonial-echo":return o.cardTitle||o.echoText||"Echo Quote";case"activity-feed":return o.title||"Activity Feed";case"calendar-pins":return`${o.hookLine1||""} ${o.hookLine2||""}`.trim()||"Calendar Pins";case"event-list":return o.headerTitle||"Event List";case"closing-outro":return String(o.headline||"Sky Outro CTA").replace(/\n/g," ");default:return"Canvas"}}function mt(e,o,{onBackToLauncher:$}={}){const t=Fs();let f=!1,d=null,b=0,S=!0,x="edit",E=!1,w=null,M=null,C=null,R=!1,F=!1,Q=!1,ee=!1,X=!1,ae="",ve=null,ce=null,re=null,q=null,A=null;function me(){if(q&&document.body.contains(q))return q;const i=document.createElement("div");return i.className="vs-fmt-bar",i.setAttribute("role","toolbar"),i.setAttribute("aria-label",t==="vi"?"Định dạng văn bản":"Text formatting"),i.innerHTML=`
      <button type="button" class="vs-fmt-btn" data-fmt="bold" title="${t==="vi"?"In đậm (Ctrl+B)":"Bold (Ctrl+B)"}" aria-label="Bold"><strong>B</strong></button>
      <button type="button" class="vs-fmt-btn" data-fmt="italic" title="${t==="vi"?"In nghiêng (Ctrl+I)":"Italic (Ctrl+I)"}" aria-label="Italic"><em>I</em></button>
      <button type="button" class="vs-fmt-btn" data-fmt="underline" title="${t==="vi"?"Gạch chân (Ctrl+U)":"Underline (Ctrl+U)"}" aria-label="Underline"><u>U</u></button>
    `,i.addEventListener("mousedown",s=>{s.preventDefault()}),i.addEventListener("click",s=>{var n,r;const l=(r=(n=s.target)==null?void 0:n.closest)==null?void 0:r.call(n,"[data-fmt]");!l||!A||(ds(A,l.dataset.fmt),$e(A))}),document.body.appendChild(i),q=i,i}function W(){A=null,q&&q.classList.remove("is-visible")}function $e(i){var T,m,_;if(!i||f||!document.body.contains(i)){W();return}if(Math.abs((i.selectionEnd??0)-(i.selectionStart??0))===0){W();return}const l=me();A=i;const n=bt(i);(T=l.querySelector('[data-fmt="bold"]'))==null||T.classList.toggle("is-active",n.bold),(m=l.querySelector('[data-fmt="italic"]'))==null||m.classList.toggle("is-active",n.italic),(_=l.querySelector('[data-fmt="underline"]'))==null||_.classList.toggle("is-active",n.underline),l.classList.add("is-visible");const r=i.getBoundingClientRect(),c=l.offsetWidth||104,p=l.offsetHeight||34;let g=r.top-p-8;g<10&&(g=r.bottom+8);const k=Math.max(8,Math.min(window.innerWidth-c-8,r.left+Math.max(0,(r.width-c)/2)));l.style.top=`${Math.round(g)}px`,l.style.left=`${Math.round(k)}px`}function Ue(i){var l;if(!i||((l=i.dataset)==null?void 0:l.path)==="authorAvatar")return!1;const s=(i.tagName||"").toLowerCase();if(s==="textarea")return!0;if(s==="input"){const n=(i.type||"text").toLowerCase();return n==="text"||n==="search"}return!1}const We="dk_visual_custom_bgs_v1",Se=new Set,Le=new Map;function Ne(i){let s=String(i||"").trim();return(s.startsWith('"')&&s.endsWith('"')||s.startsWith("'")&&s.endsWith("'"))&&(s=s.slice(1,-1).trim()),s}function Be(i){const s=String(i||"").trim().split("?")[0].split("#")[0],l=s.split(/[\\/]/).filter(Boolean);return l.length?l[l.length-1]:s}function ye(){try{const i=localStorage.getItem(We);if(!i)return[];const s=JSON.parse(i);return Array.isArray(s)?s.map(l=>{if(typeof l=="string"){const n=Ne(l);return n?{value:n,label:Be(n)}:null}if(l&&typeof l.value=="string"){const n=Ne(l.value);return n?{value:n,label:String(l.label||"").trim()||Be(n)}:null}return null}).filter(Boolean):[]}catch{return[]}}function _e(i){try{localStorage.setItem(We,JSON.stringify((i||[]).slice(0,24)))}catch{}}function fs(i){const s=String(i||"").trim();if(!s)return t==="vi"?"Không":"None";const l=Re[s];if(l)return t==="vi"?l.labelVi:l.labelEn;const n=ye().find(r=>r.value===s);return n!=null&&n.label?n.label:Be(s)||(t==="vi"?"Ảnh tùy chỉnh":"Custom background")}function Ie(i,{force:s=!1}={}){if(!i||f)return;const l=String(i.bgImage||"").trim();if(!l||Re[l])return;const n=Me(l);if(!n){i.bgImage="",j(),N(),be(t==="vi"?"Đường dẫn ảnh không hợp lệ, đã chuyển Background về Không.":"Invalid background path; reset to None.");return}const r=Le.get(l);if(!s&&r&&Date.now()-r<2500||Se.has(l)&&!s)return;Se.add(l);const c=i.id,p=new Image;p.onload=()=>{Se.delete(l),Le.set(l,Date.now())},p.onerror=()=>{var g;Se.delete(l),Le.delete(l),!f&&String(i.bgImage||"").trim()===l&&(i.bgImage="",j(),((g=P())==null?void 0:g.id)===c&&N(),be(t==="vi"?"Không tìm thấy ảnh theo đường dẫn, Background tự động về Không.":"Background image missing at path; auto-reset to None."))},p.src=n}document.body.className="paper-grid mode-presenter mode-visual",e.innerHTML=`<div class="vs-shell paper-grid"><div style="margin:auto;font-size:15px;color:var(--ink-secondary);">${a(fe("visualLoading"))}</div></div>`;function be(i){let s=e.querySelector("#vs-toast");s||(s=document.createElement("div"),s.id="vs-toast",s.className="vs-toast",e.appendChild(s)),s.textContent=i,s.style.display="block",clearTimeout(ce),ce=setTimeout(()=>{s&&(s.style.display="none")},3200)}function qe(){const i=e.querySelector("#vs-save-pill");i&&(ee?(i.textContent=t==="vi"?"Đang lưu...":"Saving...",i.className="vs-save-pill is-saving"):Q?(i.textContent=t==="vi"?"Chưa lưu":"Unsaved",i.className="vs-save-pill is-dirty"):(i.textContent=t==="vi"?"Đã lưu":"Saved",i.className="vs-save-pill"))}async function Ae({silent:i=!1}={}){if(!(!d||ee)){clearTimeout(ve),ee=!0,qe();try{const s=await qs(o,d);if(f)return;s!=null&&s.visual&&(d=s.visual),Q=!1,i||be(t==="vi"?"Đã lưu bộ Visual Studio.":"Visual set saved.")}catch(s){i||be((s==null?void 0:s.message)||"Save failed.")}finally{ee=!1,f||qe()}}}function j(){Q=!0,qe(),clearTimeout(ve),ve=setTimeout(()=>{Ae({silent:!0})},1200)}function P(){return!d||!Array.isArray(d.canvases)||d.canvases.length===0?null:(b<0&&(b=0),b>=d.canvases.length&&(b=d.canvases.length-1),d.canvases[b])}function Fe(){const i=e.querySelector("#vs-stage"),s=e.querySelector("#vs-stage-viewport"),l=e.querySelector("#vs-stage-scaler");if(!i||!s||!l||!d)return;const n=ge[d.ratio]||ge["3:4"],r=Math.max(220,i.clientWidth-136),c=Math.max(220,i.clientHeight-104),p=Math.min(r/n.width,c/n.height,1);s.style.width=`${Math.round(n.width*p)}px`,s.style.height=`${Math.round(n.height*p)}px`,l.style.width=`${n.width}px`,l.style.height=`${n.height}px`,l.style.transform=`scale(${p})`}function he(){const i=e.querySelector("#vs-stage-scaler"),s=P();if(!i||!s||!d)return;i.innerHTML=je(s,d),Fe();const l=e.querySelector(`.vs-prog-step[data-idx="${b}"]`);if(l){const n=String(b+1).padStart(2,"0");l.setAttribute("data-tooltip",`${n} · ${cs(s)}`)}}function ue({id:i="",kind:s,path:l="",dtype:n="",label:r,dotColor:c="",iconHtml:p="",block:g=!1,title:k="",disabled:T=!1}){const m=!T&&!!(M&&M.kind===s&&M.path===l);return`
      <button
        type="button"
        ${i?`id="${a(i)}"`:""}
        class="vs-dd-btn ${g?"is-block":""} ${m?"is-open":""} ${T?"is-locked":""}"
        data-dd-kind="${a(s)}"
        ${l?`data-dd-path="${a(l)}"`:""}
        ${n?`data-dd-type="${a(n)}"`:""}
        ${k?`title="${a(k)}"`:""}
        ${T?'disabled aria-disabled="true"':""}
        aria-haspopup="listbox"
        aria-expanded="${m?"true":"false"}"
      >
        <span class="vs-dd-val">
          ${p?`<span class="vs-dd-ico">${p}</span>`:""}
          ${c?`<span class="vs-dd-dot" style="background:${a(c)};"></span>`:""}
          <span class="vs-dd-lbl">${a(r)}</span>
        </span>
        <span class="vs-dd-chev">${te.chevronDown}</span>
      </button>
    `}function He(i,s){if(!s)return;const l=s.split(".");let n=i;for(const r of l){if(n==null)return;n=n[r]}return n}function Ke(i,s,l){const n=s.split(".");let r=i;for(let c=0;c<n.length-1;c++){const p=n[c];if(r[p]==null)return;r=r[p]}r[n[n.length-1]]=l}function gs(i){var c,p,g;const s=i.dataset.ddKind,l=i.dataset.ddPath||"",n=i.dataset.ddType||"",r=P();if(s==="set-ratio")return{kind:s,path:l,dtype:n,minWidth:230,currentValue:(d==null?void 0:d.ratio)||"3:4",options:Rs.map(k=>({value:k.id,label:k.label,sub:`${k.width}x${k.height}`}))};if(s==="set-font-pair")return{kind:s,path:l,dtype:n,minWidth:276,currentValue:(d==null?void 0:d.fontPair)||"editorial-classic",options:Ps.map(k=>({value:k.id,label:k.label,displayLabel:k.displayLabel,bodyLabel:k.bodyLabel,displayCss:k.displayCss,bodyCss:k.bodyCss,vnSupported:k.vnSupported,isFontPair:!0}))};if(s==="canvas-template")return{kind:s,path:l,dtype:n,minWidth:274,currentValue:(r==null?void 0:r.template)||"editorial-cover",groups:Oe.map(k=>({id:k.id,label:t==="vi"?k.labelVi:k.labelEn,options:we.filter(T=>T.group===k.id).map(T=>({value:T.id,label:t==="vi"?T.nameVi:T.nameEn,badge:T.badge}))}))};if(s==="canvas-surface"){const k=(r==null?void 0:r.surfaceOverride)||(d==null?void 0:d.surface)||"ivory";return{kind:s,path:l,dtype:n,minWidth:210,currentValue:k==="soft-bento"||k==="pastel-tint"?"ivory":k,options:De.map(m=>({value:m.id,label:t==="vi"?m.labelVi:m.labelEn,dot:m.previewBg}))}}if(s==="chat-side"){const k=He(r==null?void 0:r.data,l)==="right"?"right":"left";return{kind:s,path:l,dtype:"",minWidth:164,currentValue:k,options:[{value:"left",label:"Left (Incoming)"},{value:"right",label:"Right (Outgoing)"}]}}if(s==="featured-index"){const k=Array.isArray((c=r==null?void 0:r.data)==null?void 0:c.items)?r.data.items:[];return{kind:s,path:l,dtype:"number",minWidth:156,currentValue:String(Number(((p=r==null?void 0:r.data)==null?void 0:p.featuredIndex)??-1)),options:[{value:"-1",label:"None"},...k.map((T,m)=>({value:String(m),label:`Card ${m+1}`}))]}}if(s==="view-mode")return{kind:s,path:l,dtype:n,minWidth:132,currentValue:((g=r==null?void 0:r.data)==null?void 0:g.viewMode)==="Day"?"Day":"Week",options:[{value:"Week",label:"Week"},{value:"Day",label:"Day"}]};if(s==="rating-select"){const k=String(Math.max(1,Math.min(5,Math.round(Number(He(r==null?void 0:r.data,l)??5)))));return{kind:s,path:l,dtype:"number",minWidth:140,currentValue:k,options:[5,4,3,2,1].map(T=>({value:String(T),label:`${T} ${T===1?"Star":"Stars"}`}))}}if(s==="tone-select"){const k=String(i.dataset.ddTones||"blue,red,amber,green,purple").split(",").map(m=>m.trim()).filter(Boolean),T=String(He(r==null?void 0:r.data,l)||k[0]||"blue");return{kind:s,path:l,dtype:n,minWidth:146,currentValue:T,options:k.map(m=>({value:m,label:m,dot:os[m]||"#64748B"}))}}return null}function le(){if(!M)return;M=null,e.querySelectorAll(".vs-dd-btn.is-open").forEach(s=>{s.classList.remove("is-open"),s.setAttribute("aria-expanded","false")});const i=e.querySelector("#vs-dd-popover-host");i&&(i.innerHTML="")}function oe(){if(!C)return;C=null,e.querySelectorAll(".vs-color-add-btn.is-open").forEach(s=>s.classList.remove("is-open"));const i=e.querySelector("#vs-dd-popover-host");i&&(i.innerHTML="")}function ne(){if(!R)return;R=!1,e.querySelectorAll(".vs-bg-add-btn.is-open").forEach(s=>s.classList.remove("is-open"));const i=e.querySelector("#vs-dd-popover-host");i&&(i.innerHTML="")}function de(){if(!F)return;F=!1,e.querySelectorAll(".vs-bg-overlay-btn.is-open").forEach(s=>s.classList.remove("is-open"));const i=e.querySelector("#vs-dd-popover-host");i&&(i.innerHTML="")}function ms(i){if(R){ne();return}le(),oe(),de(),ne();const s=e.querySelector("#vs-dd-popover-host");if(!s||!i)return;R=!0,i.classList.add("is-open");const l=()=>{var Y,se;const n=ye(),r=P(),c=String((r==null?void 0:r.bgImage)||"").trim();s.innerHTML=`
        <div class="vs-color-popover vs-bg-path-popover" role="dialog" aria-label="Custom Background Path" style="visibility:hidden;">
          <form class="vs-bg-path-form" id="vs-bg-path-form">
            <label class="vs-label" for="vs-bg-path-input">${t==="vi"?"Đường dẫn ảnh hoặc URL":"Image Path or URL"}</label>
            <input
              type="text"
              class="vs-input"
              id="vs-bg-path-input"
              placeholder="${t==="vi"?"D:\\folder\\anh.jpg hoặc https://...":"D:\\folder\\bg.jpg or https://..."}"
              autocomplete="off"
            />
            <input
              type="text"
              class="vs-input"
              id="vs-bg-label-input"
              placeholder="${t==="vi"?"Tên hiển thị (tùy chọn)":"Display name (optional)"}"
              autocomplete="off"
            />
            <div class="vs-hint" id="vs-bg-path-msg">${t==="vi"?"Ảnh đọc trực tiếp theo đường dẫn, không copy vào project. Mất ảnh sẽ tự về Không.":"Linked by path without copying into project. Missing files auto-reset to None."}</div>
            <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:2px;">
              <button type="button" class="vs-mini-btn" id="vs-bg-path-cancel">${t==="vi"?"Đóng":"Close"}</button>
              <button type="submit" class="vs-mini-btn is-primary" id="vs-bg-path-apply">${t==="vi"?"Áp dụng":"Apply"}</button>
            </div>
          </form>
          ${n.length?`
            <div class="vs-bg-path-saved">
              ${n.map((U,L)=>`
                <div class="vs-bg-path-item">
                  <button type="button" class="vs-bg-path-pick ${c===U.value?"is-active":""}" data-bg-saved-pick="${L}" title="${a(U.value)}">${a(U.label||U.value)}</button>
                  <button type="button" class="vs-mini-btn" data-bg-saved-del="${L}" title="${t==="vi"?"Xóa khỏi danh sách":"Remove"}" aria-label="Remove">x</button>
                </div>
              `).join("")}
            </div>
          `:""}
        </div>
      `;const p=s.firstElementChild;if(!p)return;const g=i.getBoundingClientRect(),k=p.offsetWidth||272,T=p.offsetHeight||220;let m=g.bottom+8;m+T>window.innerHeight-10&&g.top-8-T>10?m=g.top-T-8:m+T>window.innerHeight-10&&(m=Math.max(10,window.innerHeight-T-10));const _=Math.max(8,Math.min(window.innerWidth-k-8,g.right-k));p.style.top=`${Math.round(m)}px`,p.style.left=`${Math.round(_)}px`,p.style.visibility="visible";const G=p.querySelector("#vs-bg-path-input"),V=p.querySelector("#vs-bg-label-input"),z=p.querySelector("#vs-bg-path-msg"),K=p.querySelector("#vs-bg-path-apply");G==null||G.focus(),(Y=p.querySelector("#vs-bg-path-cancel"))==null||Y.addEventListener("click",()=>ne()),(se=p.querySelector("#vs-bg-path-form"))==null||se.addEventListener("submit",U=>{U.preventDefault();const L=Ne(G==null?void 0:G.value),I=String((V==null?void 0:V.value)||"").trim(),Z=Me(L);if(!L||!Z){z&&(z.textContent=t==="vi"?"Đường dẫn không hợp lệ. Nhập đường dẫn tuyệt đối (D:\\...) hoặc URL http(s)://...":"Invalid path. Enter an absolute local file path or http(s):// image URL.",z.style.color="#DC2626");return}K&&(K.disabled=!0),z&&(z.textContent=t==="vi"?"Đang kiểm tra ảnh...":"Checking image...",z.style.color="");const H=new Image;H.onload=()=>{if(f)return;Le.set(L,Date.now());const v=[{value:L,label:I||Be(L)},...ye().filter(B=>B.value!==L)].slice(0,24);_e(v);const h=P();h&&(h.bgImage=L),ne(),j(),N()},H.onerror=()=>{if(f)return;K&&(K.disabled=!1);const y=P();y&&String(y.bgImage||"").trim()===L&&(y.bgImage="",j(),N()),z&&(z.textContent=t==="vi"?"Không tìm thấy ảnh tại đường dẫn này. Background giữ ở Không.":"Image not found at this path. Background stays on None.",z.style.color="#DC2626"),be(t==="vi"?"Không tìm thấy ảnh từ đường dẫn đã nhập.":"Image not found at entered path.")},H.src=Z}),p.querySelectorAll("[data-bg-saved-pick]").forEach(U=>{U.addEventListener("click",()=>{const L=Number(U.dataset.bgSavedPick),I=ye()[L],Z=P();!I||!Z||(Z.bgImage=I.value,ne(),j(),N(),Ie(Z,{force:!0}))})}),p.querySelectorAll("[data-bg-saved-del]").forEach(U=>{U.addEventListener("click",()=>{const L=Number(U.dataset.bgSavedDel),I=ye(),Z=I[L],H=I.filter((v,h)=>h!==L);_e(H);const y=P();if(Z&&y&&String(y.bgImage||"").trim()===Z.value){y.bgImage="",ne(),j(),N();return}l(),he()})})};l()}function $s(i){if(F){de();return}le(),oe(),ne(),de();const s=e.querySelector("#vs-dd-popover-host"),l=P();if(!s||!i||!l)return;F=!0,i.classList.add("is-open");const n=!!l.bgOverlayEnabled,r=/^#[0-9a-fA-F]{6}$/.test(String(l.bgOverlayColor||"").trim())?String(l.bgOverlayColor).trim().toUpperCase():"#0F172A",c=Number(l.bgOverlayOpacity),p=Number.isFinite(c)?Math.max(0,Math.min(85,Math.round(c))):38;s.innerHTML=`
      <div class="vs-color-popover vs-bg-overlay-popover" role="dialog" aria-label="Background Color Overlay" style="visibility:hidden;">
        <div class="vs-bg-ov-head">
          <label class="vs-bg-ov-toggle">
            <input type="checkbox" id="vs-bg-ov-enable" ${n?"checked":""} />
            <span>${t==="vi"?"Bật lớp phủ màu nền":"Enable Background Tint"}</span>
          </label>
        </div>
        <div class="vs-color-grid">
          ${Ds.map(L=>`
            <button
              type="button"
              class="vs-color-swatch ${r===L.color.toUpperCase()?"is-active":""}"
              data-bg-ov-color="${L.color}"
              style="background:${L.color};"
              title="${a(L.label)}"
              aria-label="${a(L.label)}"
            ></button>
          `).join("")}
        </div>
        <div class="vs-cp-hex-row">
          <span class="vs-cp-preview" id="vs-bg-ov-preview" style="background:${a(r)};"></span>
          <span class="vs-cp-hex-lbl">HEX</span>
          <input type="text" class="vs-input vs-cp-hex-input" id="vs-bg-ov-hex" value="${a(r)}" maxlength="7" aria-label="Overlay Hex Color" />
        </div>
        <div class="vs-bg-ov-range-row">
          <div class="vs-bg-ov-range-head">
            <span>${t==="vi"?"Độ đậm lớp phủ":"Overlay Opacity"}</span>
            <span id="vs-bg-ov-pct">${p}%</span>
          </div>
          <input type="range" class="vs-bg-ov-range" id="vs-bg-ov-range" min="0" max="85" step="1" value="${p}" aria-label="Overlay Opacity" />
        </div>
      </div>
    `;const g=s.firstElementChild;if(!g)return;const k=i.getBoundingClientRect(),T=g.offsetWidth||248,m=g.offsetHeight||195;let _=k.bottom+8;_+m>window.innerHeight-10&&k.top-8-m>10?_=k.top-m-8:_+m>window.innerHeight-10&&(_=Math.max(10,window.innerHeight-m-10));const G=Math.max(8,Math.min(window.innerWidth-T-8,k.right-T));g.style.top=`${Math.round(_)}px`,g.style.left=`${Math.round(G)}px`,g.style.visibility="visible";const V=g.querySelector("#vs-bg-ov-enable"),z=g.querySelector("#vs-bg-ov-preview"),K=g.querySelector("#vs-bg-ov-hex"),Y=g.querySelector("#vs-bg-ov-range"),se=g.querySelector("#vs-bg-ov-pct"),U=({syncHex:L=!0}={})=>{const I=P();if(!I)return;const Z=e.querySelector("#vs-bg-overlay-btn");Z&&Z.classList.toggle("is-on",!!I.bgOverlayEnabled);const H=String(I.bgOverlayColor||"#0F172A").toUpperCase();z&&(z.style.background=H),L&&K&&(K.value=H),g.querySelectorAll("[data-bg-ov-color]").forEach(y=>{y.classList.toggle("is-active",(y.dataset.bgOvColor||"").toUpperCase()===H)}),j(),he()};V==null||V.addEventListener("change",()=>{const L=P();L&&(L.bgOverlayEnabled=!!V.checked,L.bgOverlayEnabled&&!L.bgOverlayColor&&(L.bgOverlayColor="#0F172A"),L.bgOverlayEnabled&&!Number.isFinite(Number(L.bgOverlayOpacity))&&(L.bgOverlayOpacity=38),U())}),g.querySelectorAll("[data-bg-ov-color]").forEach(L=>{L.addEventListener("click",()=>{const I=P();I&&(I.bgOverlayColor=String(L.dataset.bgOvColor||"#0F172A").toUpperCase(),I.bgOverlayEnabled=!0,V&&(V.checked=!0),U())})}),K==null||K.addEventListener("input",L=>{let I=String(L.target.value||"").trim();if(I&&!I.startsWith("#")&&(I=`#${I}`),/^#[0-9a-fA-F]{6}$/.test(I)){const Z=P();if(!Z)return;Z.bgOverlayColor=I.toUpperCase(),Z.bgOverlayEnabled=!0,V&&(V.checked=!0),U({syncHex:!1})}}),Y==null||Y.addEventListener("input",()=>{const L=P();if(!L)return;const I=Math.max(0,Math.min(85,Math.round(Number(Y.value)||0)));L.bgOverlayOpacity=I,se&&(se.textContent=`${I}%`),!L.bgOverlayEnabled&&I>0&&(L.bgOverlayEnabled=!0,V&&(V.checked=!0)),U({syncHex:!1})})}function Te(i,s,{syncHexInput:l=!0}={}){const n=P();if(!n)return;const r=String(s||"").trim(),c=r.startsWith("#")?r.toUpperCase():r;i==="bg"?(n.bgColor=c,e.querySelectorAll("[data-canvas-bg]").forEach(g=>{const k=String(g.dataset.canvasBg||""),T=k.startsWith("#")?k.toUpperCase():k;g.classList.toggle("is-active",T===c)})):i==="text"?(n.textColor=c,e.querySelectorAll("[data-canvas-text]").forEach(g=>{g.classList.toggle("is-active",(g.dataset.canvasText||"").toUpperCase()===c)})):(n.accentOverride=c,e.querySelectorAll("[data-canvas-accent]").forEach(g=>{g.classList.toggle("is-active",(g.dataset.canvasAccent||"").toUpperCase()===c)}));const p=e.querySelector("#vs-cp-preview");if(p&&c.startsWith("#")&&(p.style.background=c),l){const g=e.querySelector("#vs-cp-hex-input");g&&c.startsWith("#")&&(g.value=c)}j(),he()}function ys(i,s){if(C&&C.kind===i){oe();return}le(),oe(),ne(),de();const l=P(),n=Ce[l==null?void 0:l.template],r=String((l==null?void 0:l.bgColor)||"").trim(),c=/^#[0-9a-fA-F]{6}$/.test(r)?r.toUpperCase():r.startsWith("grad-")?"#2563EB":n!=null&&n.defaultBg?"#4E96EA":"#F6F5F1",p=(i==="bg"?c:i==="text"?(l==null?void 0:l.textColor)||"#18181B":(l==null?void 0:l.accentOverride)||(n==null?void 0:n.defaultAccent)||(d==null?void 0:d.accent)||"#2563EB").toUpperCase(),g=vs(p);C={kind:i,triggerEl:s,...g},s.classList.add("is-open");const k=e.querySelector("#vs-dd-popover-host");if(!k)return;const T=s.getBoundingClientRect();k.innerHTML=`
      <div class="vs-color-popover" role="dialog" aria-label="Hex Color Picker" style="visibility:hidden;">
        <div class="vs-cp-sv" id="vs-cp-sv" style="background-color:hsl(${Math.round(g.h)}, 100%, 50%);">
          <div class="vs-cp-sv-dot" id="vs-cp-sv-dot" style="left:${g.s}%;top:${100-g.v}%;"></div>
        </div>
        <div class="vs-cp-hue" id="vs-cp-hue">
          <div class="vs-cp-hue-thumb" id="vs-cp-hue-thumb" style="left:${g.h/360*100}%;"></div>
        </div>
        <div class="vs-cp-hex-row">
          <span class="vs-cp-preview" id="vs-cp-preview" style="background:${a(p)};"></span>
          <span class="vs-cp-hex-lbl">HEX</span>
          <input type="text" class="vs-input vs-cp-hex-input" id="vs-cp-hex-input" value="${a(p)}" maxlength="7" aria-label="Hex Color Code" />
        </div>
      </div>
    `;const m=k.firstElementChild;if(!m)return;const _=m.offsetWidth||224,G=m.offsetHeight||220;let V=T.bottom+8;V+G>window.innerHeight-10&&T.top-8-G>10?V=T.top-G-8:V+G>window.innerHeight-10&&(V=Math.max(10,window.innerHeight-G-10));const z=Math.max(8,Math.min(window.innerWidth-_-8,T.right-_));m.style.top=`${Math.round(V)}px`,m.style.left=`${Math.round(z)}px`,m.style.visibility="visible";const K=m.querySelector("#vs-cp-sv"),Y=m.querySelector("#vs-cp-sv-dot"),se=m.querySelector("#vs-cp-hue"),U=m.querySelector("#vs-cp-hue-thumb"),L=m.querySelector("#vs-cp-hex-input"),I=({syncHex:H=!0}={})=>{if(!C)return;const y=ht(C.h,C.s,C.v);K&&(K.style.backgroundColor=`hsl(${Math.round(C.h)}, 100%, 50%)`),Y&&(Y.style.left=`${C.s}%`,Y.style.top=`${100-C.v}%`),U&&(U.style.left=`${C.h/360*100}%`),Te(i,y,{syncHexInput:H})},Z=(H,y)=>{if(!H)return;const v=h=>{const B=H.getBoundingClientRect(),O=Math.max(0,Math.min(1,(h.clientX-B.left)/Math.max(1,B.width))),J=Math.max(0,Math.min(1,(h.clientY-B.top)/Math.max(1,B.height)));y(O,J)};H.addEventListener("pointerdown",h=>{var J;h.preventDefault(),(J=H.setPointerCapture)==null||J.call(H,h.pointerId),v(h);const B=pe=>v(pe),O=()=>{H.removeEventListener("pointermove",B),H.removeEventListener("pointerup",O),H.removeEventListener("pointercancel",O)};H.addEventListener("pointermove",B),H.addEventListener("pointerup",O),H.addEventListener("pointercancel",O)})};Z(K,(H,y)=>{C&&(C.s=H*100,C.v=(1-y)*100,I())}),Z(se,H=>{C&&(C.h=H*360,I())}),L==null||L.addEventListener("input",H=>{let y=String(H.target.value||"").trim();if(y&&!y.startsWith("#")&&(y=`#${y}`),/^#[0-9a-fA-F]{6}$/.test(y)){const v=vs(y);C&&(C.h=v.h,C.s=v.s,C.v=v.v),I({syncHex:!1})}})}function ws(i,s,l,n){const r=P();if(i.kind==="set-ratio"){d&&d.ratio!==s&&(d.ratio=s,j()),le(),N();return}if(i.kind==="set-font-pair"){d&&(d.fontPair=s,j()),le();const c=e.querySelector("#vs-set-font-pair");if(c){const p=c.querySelector(".vs-dd-lbl");p&&(p.textContent=l)}he();return}if(i.kind==="canvas-template"){if(le(),!r||s===r.template)return;if(ts(r)){w={fromId:r.template,toId:s},N();return}r.template=s,r.data=Pe(s),j(),N();return}if(i.kind==="canvas-surface"){if(!r)return;r.surfaceOverride=s,j(),le();const c=e.querySelector("#vs-canvas-surface");if(c){const p=c.querySelector(".vs-dd-lbl"),g=c.querySelector(".vs-dd-val");if(p&&(p.textContent=l),g){let k=g.querySelector(".vs-dd-dot");n?(k||(k=document.createElement("span"),k.className="vs-dd-dot",g.insertBefore(k,p)),k.style.background=n):k&&k.remove()}}he();return}if(i.kind==="set-font-pair"){d&&(d.fontPair=s,j()),le();const c=e.querySelector("#vs-set-font-pair");if(c){const p=c.querySelector(".vs-dd-lbl");p&&(p.textContent=l)}he();return}if(i.path&&r){const c=i.dtype==="number"?Number(s):s;Ke(r.data,i.path,c),j();const p=i.triggerEl;if(le(),p){const g=p.querySelector(".vs-dd-lbl"),k=p.querySelector(".vs-dd-dot");g&&(g.textContent=l),k&&n&&(k.style.background=n)}he()}}function ks(i){const s=i.dataset.ddKind,l=i.dataset.ddPath||"";if(M&&M.kind===s&&M.path===l){le();return}if(s==="canvas-surface"){const m=P();if(String((m==null?void 0:m.bgImage)||"").trim())return}const n=gs(i);if(!n)return;oe(),le();const r=e.querySelector("#vs-dd-popover-host");if(!r)return;const c=i.getBoundingClientRect(),p=Math.max(c.width,n.minWidth||160);M={...n,triggerEl:i,minWidth:p},i.classList.add("is-open"),i.setAttribute("aria-expanded","true");const g=m=>m.isFontPair?`
          <button
            type="button"
            class="vs-dd-pop-item vs-dd-font-item ${String(n.currentValue)===String(m.value)?"is-active":""}"
            data-dd-opt="${a(m.value)}"
          >
            <span class="vs-dd-font-meta">
              <span class="vs-dd-font-title-row">
                <span class="vs-dd-font-title" style="font-family:${a(m.displayCss)};">${a(m.label)}</span>
                ${m.vnSupported?"":'<span class="vs-dd-novn-tag">(no VN)</span>'}
              </span>
              <span class="vs-dd-font-sub" style="font-family:${a(m.bodyCss)};">${a(m.displayLabel)} + ${a(m.bodyLabel)}</span>
            </span>
            ${String(n.currentValue)===String(m.value)?'<span class="vs-dd-pop-chk">&#10003;</span>':""}
          </button>
        `:`
        <button
          type="button"
          class="vs-dd-pop-item ${String(n.currentValue)===String(m.value)?"is-active":""}"
          data-dd-opt="${a(m.value)}"
        >
          <span class="vs-dd-pop-main">
            ${m.dot?`<span class="vs-dd-dot" style="background:${a(m.dot)};"></span>`:""}
            <span class="vs-dd-pop-label">${a(m.label)}</span>
            ${m.sub?`<span class="vs-dd-pop-sub">${a(m.sub)}</span>`:""}
            ${m.badge?`<span class="vs-dd-pop-badge">${a(m.badge)}</span>`:""}
          </span>
          ${String(n.currentValue)===String(m.value)?'<span class="vs-dd-pop-chk">&#10003;</span>':""}
        </button>
      `,k=Array.isArray(n.groups)?n.groups.map(m=>`
          <div class="vs-dd-group">
            <div class="vs-dd-group-lbl">${a(m.label)}</div>
            ${m.options.map(g).join("")}
          </div>
        `).join(""):(n.options||[]).map(g).join("");r.innerHTML=`
      <div
        class="vs-dd-popover"
        role="listbox"
        style="top:${Math.round(c.bottom+6)}px;left:${Math.round(c.left)}px;min-width:${Math.round(p)}px;visibility:hidden;"
      >
        ${k}
      </div>
    `;const T=r.firstElementChild;if(T){const m=T.offsetHeight,_=T.offsetWidth;let G=c.bottom+6;G+m>window.innerHeight-10&&c.top-6-m>10?G=c.top-m-6:G+m>window.innerHeight-10&&(G=Math.max(10,window.innerHeight-m-10));const V=Math.max(8,Math.min(window.innerWidth-_-8,c.left));T.style.top=`${Math.round(G)}px`,T.style.left=`${Math.round(V)}px`,T.style.visibility="visible",T.addEventListener("mousedown",K=>K.preventDefault());const z=Array.isArray(n.groups)?n.groups.flatMap(K=>K.options):n.options||[];T.querySelectorAll("[data-dd-opt]").forEach(K=>{K.addEventListener("click",()=>{const Y=K.dataset.ddOpt,se=z.find(U=>String(U.value)===String(Y));ws(M||n,Y,(se==null?void 0:se.label)||Y,(se==null?void 0:se.dot)||"")})})}}function ke(i,s,l){const n=s||l[0]||"blue";return ue({kind:"tone-select",path:i,label:n,dotColor:os[n]||"#64748B",block:!0}).replace('data-dd-kind="tone-select"',`data-dd-kind="tone-select" data-dd-tones="${a(l.join(","))}"`)}function xs(i){const s=i.data||{},l=i.template;if(l==="editorial-cover")return`
        <div class="vs-field-group">
          <label class="vs-label">@Handle</label>
          <input class="vs-input" data-path="handle" value="${a(s.handle||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tiêu đề chính":"Headline"}</label>
          <textarea class="vs-textarea" rows="4" data-path="headline">${a(s.headline||"")}</textarea>
          <div class="vs-hint">${t==="vi"?"Dùng [box]chữ[/box] để đóng khung màu, *chữ* để in nghiêng màu nhấn.":"Use [box]text[/box] for solid highlight block and *text* for accent italic."}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">CTA</label>
          <input class="vs-input" data-path="cta" value="${a(s.cta||"")}" />
        </div>
      `;if(l==="note-cover")return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">@Handle</label>
            <input class="vs-input" data-path="handle" value="${a(s.handle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">${t==="vi"?"Nhãn thư mục":"Folder Label"}</label>
            <input class="vs-input" data-path="folderLabel" value="${a(s.folderLabel||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tiêu đề chính":"Headline"}</label>
          <textarea class="vs-textarea" rows="3" data-path="headline">${a(s.headline||"")}</textarea>
          <div class="vs-hint">${t==="vi"?"Dùng [pill]từ nhấn[/pill] để bọc khung oval màu nhấn.":"Wrap a word in [pill]word[/pill] for an accent oval pill."}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Phụ đề nghiêng":"Subtitle"}</label>
          <input class="vs-input" data-path="subtitle" value="${a(s.subtitle||"")}" />
        </div>
      `;if(l==="notif-cover")return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Brand Top</label>
            <input class="vs-input" data-path="brandTop" value="${a(s.brandTop||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Brand Sub</label>
            <input class="vs-input" data-path="brandSub" value="${a(s.brandSub||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Badge Num</label>
            <input class="vs-input" data-path="badgeNum" value="${a(s.badgeNum||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">App Name</label>
            <input class="vs-input" data-path="appName" value="${a(s.appName||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Time Label</label>
            <input class="vs-input" data-path="timeLabel" value="${a(s.timeLabel||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Background Number</label>
            <input class="vs-input" data-path="bgNumber" value="${a(s.bgNumber||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Notification Title</label>
          <input class="vs-input" data-path="notifTitle" value="${a(s.notifTitle||"")}" />
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Kicker</label>
            <input class="vs-input" data-path="kicker" value="${a(s.kicker||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Main Headline</label>
            <input class="vs-input" data-path="headline" value="${a(s.headline||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer Left</label>
          <textarea class="vs-textarea" rows="2" data-path="footerLeft">${a(s.footerLeft||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Social Handle</label>
          <input class="vs-input" data-path="handle" value="${a(s.handle||"")}" />
        </div>
      `;if(l==="note-body")return`
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Số trang (Pill trên cùng)":"Page Counter Pill"}</label>
          <input class="vs-input" data-path="pageBadge" value="${a(s.pageBadge||"")}" placeholder="2/4" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Nội dung câu chuyện":"Story Body"}</label>
          <textarea class="vs-textarea" rows="8" data-path="body">${a(s.body||"")}</textarea>
          <div class="vs-hint">${t==="vi"?"Xuống 2 dòng để tách đoạn. Dùng **chữ** để in đậm.":"Use a blank line for a new paragraph and **text** for bold."}</div>
        </div>
      `;if(l==="compare-dodont"){const n=Array.isArray(s.leftItems)?s.leftItems:[],r=Array.isArray(s.rightItems)?s.rightItems:[];return`
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tiêu đề chính":"Title"}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${a(s.title||"")}</textarea>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Left Pill</label>
            <input class="vs-input" data-path="leftLabel" value="${a(s.leftLabel||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Right Pill</label>
            <input class="vs-input" data-path="rightLabel" value="${a(s.rightLabel||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Left Items (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="leftItems">+ Add</button>
          </div>
          ${n.map((c,p)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Item ${p+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="leftItems:${p}">Delete</button>
              </div>
              <input class="vs-input" data-path="leftItems.${p}" value="${a(c||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Right Items (${r.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="rightItems">+ Add</button>
          </div>
          ${r.map((c,p)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Item ${p+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="rightItems:${p}">Delete</button>
              </div>
              <input class="vs-input" data-path="rightItems.${p}" value="${a(c||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer</label>
          <input class="vs-input" data-path="footer" value="${a(s.footer||"")}" />
        </div>
      `}if(l==="compare-split"){const n=Array.isArray(s.topItems)?s.topItems:[],r=Array.isArray(s.bottomItems)?s.bottomItems:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Left</label>
            <input class="vs-input" data-path="topLeft" value="${a(s.topLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Right</label>
            <input class="vs-input" data-path="topRight" value="${a(s.topRight||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Box Title</label>
          <textarea class="vs-textarea" rows="2" data-path="topBoxTitle">${a(s.topBoxTitle||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Top Items (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="topItems">+ Add</button>
          </div>
          ${n.map((c,p)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${p+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="topItems:${p}">Delete</button>
              </div>
              <input class="vs-input" data-path="topItems.${p}" value="${a(c||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Box Title</label>
          <textarea class="vs-textarea" rows="2" data-path="bottomBoxTitle">${a(s.bottomBoxTitle||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Bottom Items (${r.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="bottomItems">+ Add</button>
          </div>
          ${r.map((c,p)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${p+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="bottomItems:${p}">Delete</button>
              </div>
              <input class="vs-input" data-path="bottomItems.${p}" value="${a(c||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Bottom Left</label>
            <input class="vs-input" data-path="bottomLeft" value="${a(s.bottomLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Bottom Right</label>
            <input class="vs-input" data-path="bottomRight" value="${a(s.bottomRight||"")}" />
          </div>
        </div>
      `}if(l==="compare-myth")return`
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tiêu đề chính":"Title"}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${a(s.title||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Card Label</label>
          <input class="vs-input" data-path="mythLabel" value="${a(s.mythLabel||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Top Card Text</label>
          <textarea class="vs-textarea" rows="3" data-path="mythText">${a(s.mythText||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Card Label</label>
          <input class="vs-input" data-path="truthLabel" value="${a(s.truthLabel||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Card Text</label>
          <textarea class="vs-textarea" rows="3" data-path="truthText">${a(s.truthText||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">@Handle</label>
          <input class="vs-input" data-path="handle" value="${a(s.handle||"")}" />
        </div>
      `;if(l==="chat-bubbles"){const n=Array.isArray(s.messages)?s.messages:[];return`
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tên thương hiệu (trên cùng)":"Header Brand Title"}</label>
          <input class="vs-input" data-path="title" value="${a(s.title||"")}" placeholder="Teacher Space" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Messages (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="messages">+ Add</button>
          </div>
          ${n.map((r,c)=>{const p=r.side==="right"?"right":"left";return`
                <div class="vs-subcard">
                  <div class="vs-subcard-head">
                    <span>Bubble ${c+1}</span>
                    <button type="button" class="vs-mini-btn is-danger" data-arr-del="messages:${c}">Delete</button>
                  </div>
                  <div class="vs-field-row">
                    ${ue({kind:"chat-side",path:`messages.${c}.side`,label:p==="right"?"Right (Outgoing)":"Left (Incoming)",block:!0})}
                    <input class="vs-input" data-path="messages.${c}.time" value="${a(r.time||"")}" placeholder="11:47" />
                  </div>
                  <textarea class="vs-textarea" rows="2" data-path="messages.${c}.text">${a(r.text||"")}</textarea>
                  <label style="display:flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;">
                    <input type="checkbox" data-path="messages.${c}.reaction" data-type="bool" ${r.reaction?"checked":""} />
                    <span>${t==="vi"?"Hiện biểu tượng tim nổi":"Show floating heart reaction"}</span>
                  </label>
                </div>
              `}).join("")}
        </div>
      `}if(l==="fanned-bookmark")return`
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Ghi chú góc trái trên":"Top Left Note"}</label>
          <textarea class="vs-textarea" rows="2" data-path="topNote">${a(s.topNote||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Kicker</label>
          <input class="vs-input" data-path="kicker" value="${a(s.kicker||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tiêu đề chính":"Main Title"}</label>
          <textarea class="vs-textarea" rows="2" data-path="title">${a(s.title||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Mô tả ngắn":"Description"}</label>
          <textarea class="vs-textarea" rows="3" data-path="description">${a(s.description||"")}</textarea>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Footer Left</label>
            <input class="vs-input" data-path="footerLeft" value="${a(s.footerLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Center</label>
            <input class="vs-input" data-path="footerCenter" value="${a(s.footerCenter||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Footer Right</label>
          <input class="vs-input" data-path="footerRight" value="${a(s.footerRight||"")}" />
        </div>
      `;if(l==="ui-digest"){const n=Array.isArray(s.rows)?s.rows:[],r=Array.isArray(s.footerLinks)?s.footerLinks:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Header Title</label>
            <input class="vs-input" data-path="headerTitle" value="${a(s.headerTitle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Header Meta</label>
            <input class="vs-input" data-path="headerMeta" value="${a(s.headerMeta||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Greeting</label>
            <input class="vs-input" data-path="greeting" value="${a(s.greeting||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Right</label>
            <input class="vs-input" data-path="topRight" value="${a(s.topRight||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Lead Text</label>
          <textarea class="vs-textarea" rows="3" data-path="lead">${a(s.lead||"")}</textarea>
          <div class="vs-hint">${t==="vi"?"Dùng [pill]cụm từ[/pill] để tạo highlight xanh pastel.":"Wrap words in [pill]...[/pill] for inline pastel pills."}</div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Section Label</label>
          <input class="vs-input" data-path="sectionTitle" value="${a(s.sectionTitle||"")}" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Rows (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="rows">+ Add</button>
          </div>
          ${n.map((c,p)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${p+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="rows:${p}">Delete</button>
              </div>
              <input class="vs-input" data-path="rows.${p}.title" value="${a(c.title||"")}" placeholder="Row title" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="rows.${p}.badge" value="${a(c.badge||"")}" placeholder="Pill" />
                ${ke(`rows.${p}.tone`,c.tone||"blue",["red","amber","purple","blue","green"])}
              </div>
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Footer Links (${r.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="footerLinks">+ Add</button>
          </div>
          ${r.map((c,p)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Link ${p+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="footerLinks:${p}">Delete</button>
              </div>
              <input class="vs-input" data-path="footerLinks.${p}.text" value="${a(c.text||"")}" />
            </div>
          `).join("")}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Bottom Watermark</label>
          <input class="vs-input" data-path="watermark" value="${a(s.watermark||"")}" />
        </div>
      `}if(l==="ticket-stack"){const n=Array.isArray(s.items)?s.items:[],r=Number(s.featuredIndex??-1),c=r>=0&&r<n.length?`Card ${r+1}`:"None";return`
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Thẻ nghiêng nổi bật":"Tilted Highlight Card"}</label>
          ${ue({kind:"featured-index",path:"featuredIndex",dtype:"number",label:c,block:!0})}
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Tickets (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="items">+ Add</button>
          </div>
          ${n.map((p,g)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Card ${g+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="items:${g}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="items.${g}.topLeft" value="${a(p.topLeft||"")}" placeholder="Top Left" />
                <input class="vs-input" data-path="items.${g}.topRight" value="${a(p.topRight||"")}" placeholder="Top Right" />
              </div>
              <input class="vs-input" data-path="items.${g}.title" value="${a(p.title||"")}" placeholder="Title" />
              <input class="vs-input" data-path="items.${g}.subtitle" value="${a(p.subtitle||"")}" placeholder="Subtitle" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="items.${g}.duration" value="${a(p.duration||"")}" placeholder="Tag" />
                ${ke(`items.${g}.tone`,p.tone||"peach",["peach","pink","blue","green","purple"])}
              </div>
            </div>
          `).join("")}
        </div>
      `}if(l==="pinned-roadmap"){const n=Array.isArray(s.steps)?s.steps:[];return`
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Steps (${n.length}/6)</span>
            <button type="button" class="vs-mini-btn" data-arr-add="steps" ${n.length>=6?"disabled":""}>+ Add</button>
          </div>
          ${n.map((r,c)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Step ${r.num||c+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="steps:${c}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="steps.${c}.num" value="${a(r.num||"")}" placeholder="01" />
                ${ke(`steps.${c}.tone`,r.tone||"peach",["peach","blue","purple","green"])}
              </div>
              <input class="vs-input" data-path="steps.${c}.title" value="${a(r.title||"")}" placeholder="Step Title" />
              <textarea class="vs-textarea" rows="2" data-path="steps.${c}.body">${a(r.body||"")}</textarea>
            </div>
          `).join("")}
        </div>
      `}if(l==="social-bento"){const n=Array.isArray(s.paragraphs)?s.paragraphs:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${a(s.authorName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Initials</label>
            <input class="vs-input" data-path="initials" value="${a(s.initials||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Role / Subtitle</label>
          <input class="vs-input" data-path="authorHandle" value="${a(s.authorHandle||"")}" />
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Paragraphs (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="paragraphs">+ Add</button>
          </div>
          ${n.map((r,c)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Block ${c+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="paragraphs:${c}">Delete</button>
              </div>
              <textarea class="vs-textarea" rows="3" data-path="paragraphs.${c}">${a(r||"")}</textarea>
            </div>
          `).join("")}
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Footer Left</label>
            <input class="vs-input" data-path="footerLeft" value="${a(s.footerLeft||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Right</label>
            <input class="vs-input" data-path="footerRight" value="${a(s.footerRight||"")}" />
          </div>
        </div>
      `}if(l==="testimonial-stack"){const n=Math.max(1,Math.min(5,Math.round(Number(s.rating??5))));return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Heading Top</label>
            <input class="vs-input" data-path="headingTop" value="${a(s.headingTop||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Heading Script</label>
            <input class="vs-input" data-path="headingScript" value="${a(s.headingScript||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${a(s.authorName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Rating</label>
            ${ue({kind:"rating-select",path:"rating",dtype:"number",label:`${n} ${n===1?"Star":"Stars"}`,block:!0})}
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Author Meta / Score</label>
          <input class="vs-input" data-path="authorMeta" value="${a(s.authorMeta||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Testimonial Quote</label>
          <textarea class="vs-textarea" rows="5" data-path="quote">${a(s.quote||"")}</textarea>
        </div>
      `}if(l==="testimonial-card"){const n=Math.max(1,Math.min(5,Math.round(Number(s.rating??5))));return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Brand Label</label>
            <input class="vs-input" data-path="brandLabel" value="${a(s.brandLabel||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Initials</label>
            <input class="vs-input" data-path="initials" value="${a(s.initials||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Heading</label>
            <input class="vs-input" data-path="heading" value="${a(s.heading||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Sub Pill</label>
            <input class="vs-input" data-path="subPill" value="${a(s.subPill||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Author Name</label>
            <input class="vs-input" data-path="authorName" value="${a(s.authorName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Author Role</label>
            <input class="vs-input" data-path="authorRole" value="${a(s.authorRole||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Rating</label>
            ${ue({kind:"rating-select",path:"rating",dtype:"number",label:`${n} ${n===1?"Star":"Stars"}`,block:!0})}
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Footer Link</label>
            <input class="vs-input" data-path="footerUrl" value="${a(s.footerUrl||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Testimonial Quote</label>
          <textarea class="vs-textarea" rows="5" data-path="quote">${a(s.quote||"")}</textarea>
        </div>
      `}if(l==="testimonial-echo"){const n=Math.max(1,Math.min(5,Math.round(Number(s.rating??5))));return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Background Echo Text</label>
            <input class="vs-input" data-path="echoText" value="${a(s.echoText||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Card Title</label>
            <input class="vs-input" data-path="cardTitle" value="${a(s.cardTitle||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Rating</label>
          ${ue({kind:"rating-select",path:"rating",dtype:"number",label:`${n} ${n===1?"Star":"Stars"}`,block:!0})}
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Message</label>
          <textarea class="vs-textarea" rows="4" data-path="message">${a(s.message||"")}</textarea>
        </div>
      `}if(l==="activity-feed"){const n=Array.isArray(s.groups)?s.groups:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Card Title</label>
            <input class="vs-input" data-path="title" value="${a(s.title||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Count / Filter</label>
            <div class="vs-field-row">
              <input class="vs-input" data-path="count" value="${a(s.count||"")}" />
              <input class="vs-input" data-path="filterLabel" value="${a(s.filterLabel||"")}" />
            </div>
          </div>
        </div>
        ${n.map((r,c)=>`
          <div class="vs-subcard">
            <div class="vs-subcard-head">
              <span>Group ${c+1}</span>
              <button type="button" class="vs-mini-btn" data-arr-add="groups.${c}.items">+ Row</button>
            </div>
            <input class="vs-input" data-path="groups.${c}.label" value="${a(r.label||"")}" placeholder="TODAY" />
            ${(Array.isArray(r.items)?r.items:[]).map((p,g)=>`
              <div style="border-top:1px dashed var(--paper-border);padding-top:8px;display:flex;flex-direction:column;gap:6px;">
                <div class="vs-subcard-head">
                  <span>Item ${g+1}</span>
                  <button type="button" class="vs-mini-btn is-danger" data-arr-del="groups.${c}.items:${g}">Delete</button>
                </div>
                <div class="vs-field-row">
                  <input class="vs-input" data-path="groups.${c}.items.${g}.title" value="${a(p.title||"")}" placeholder="Title" />
                  <input class="vs-input" data-path="groups.${c}.items.${g}.status" value="${a(p.status||"")}" placeholder="Status" />
                </div>
                <input class="vs-input" data-path="groups.${c}.items.${g}.desc" value="${a(p.desc||"")}" placeholder="Description" />
                <div class="vs-field-row">
                  <input class="vs-input" data-path="groups.${c}.items.${g}.time" value="${a(p.time||"")}" placeholder="2m" />
                  ${ke(`groups.${c}.items.${g}.dot`,p.dot||"amber",["amber","red","blue","green","purple"])}
                </div>
              </div>
            `).join("")}
          </div>
        `).join("")}
      `}if(l==="calendar-pins"){const n=Array.isArray(s.notes)?s.notes:[];return`
        <div class="vs-field-group">
          <label class="vs-label">Hook Line 1</label>
          <input class="vs-input" data-path="hookLine1" value="${a(s.hookLine1||"")}" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">Hook Line 2 (Bold)</label>
          <input class="vs-input" data-path="hookLine2" value="${a(s.hookLine2||"")}" />
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Highlight Day (1-31)</label>
            <input class="vs-input" type="number" min="1" max="31" data-path="highlightDay" data-type="number" value="${a(s.highlightDay||15)}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">View Mode</label>
            ${ue({kind:"view-mode",path:"viewMode",label:s.viewMode==="Day"?"Day":"Week",block:!0})}
          </div>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Sticky Notes (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="notes">+ Note</button>
          </div>
          ${n.map((r,c)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Note ${c+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="notes:${c}">Delete</button>
              </div>
              <textarea class="vs-textarea" rows="2" data-path="notes.${c}.text">${a(r.text||"")}</textarea>
            </div>
          `).join("")}
        </div>
      `}if(l==="event-list"){const n=Array.isArray(s.events)?s.events:[];return`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Profile Name</label>
            <input class="vs-input" data-path="userName" value="${a(s.userName||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Profile Role</label>
            <input class="vs-input" data-path="userRole" value="${a(s.userRole||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Header Title</label>
            <input class="vs-input" data-path="headerTitle" value="${a(s.headerTitle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">CTA Label</label>
            <input class="vs-input" data-path="ctaLabel" value="${a(s.ctaLabel||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;">
            <input type="checkbox" data-path="showDropdown" data-type="bool" ${s.showDropdown!==!1?"checked":""} />
            <span>${t==="vi"?"Hiển thị menu thả xuống nổi":"Show floating filter dropdown"}</span>
          </label>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <span class="vs-label">Events (${n.length})</span>
            <button type="button" class="vs-mini-btn" data-arr-add="events">+ Event</button>
          </div>
          ${n.map((r,c)=>`
            <div class="vs-subcard">
              <div class="vs-subcard-head">
                <span>Row ${c+1}</span>
                <button type="button" class="vs-mini-btn is-danger" data-arr-del="events:${c}">Delete</button>
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${c}.dayNum" value="${a(r.dayNum||"")}" placeholder="20" />
                <input class="vs-input" data-path="events.${c}.dayName" value="${a(r.dayName||"")}" placeholder="FRI" />
              </div>
              <input class="vs-input" data-path="events.${c}.title" value="${a(r.title||"")}" placeholder="Event title" />
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${c}.badge" value="${a(r.badge||"")}" placeholder="Upcoming" />
                ${ke(`events.${c}.tone`,r.tone||"blue",["blue","red","amber","green","purple"])}
              </div>
              <div class="vs-field-row">
                <input class="vs-input" data-path="events.${c}.dateText" value="${a(r.dateText||"")}" placeholder="Dec 20 at 7pm" />
                <input class="vs-input" data-path="events.${c}.location" value="${a(r.location||"")}" placeholder="Room 204" />
              </div>
            </div>
          `).join("")}
        </div>
      `}return l==="closing-outro"?`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Col 1 (Bold)</label>
            <input class="vs-input" data-path="metaCol1Top" value="${a(s.metaCol1Top||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Col 1 (Sub)</label>
            <input class="vs-input" data-path="metaCol1Sub" value="${a(s.metaCol1Sub||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Col 2 (Bold)</label>
            <input class="vs-input" data-path="metaCol2Top" value="${a(s.metaCol2Top||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Top Col 2 (Sub)</label>
            <input class="vs-input" data-path="metaCol2Sub" value="${a(s.metaCol2Sub||"")}" />
          </div>
        </div>
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">Top Right @Handle</label>
            <input class="vs-input" data-path="handle" value="${a(s.handle||"")}" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">Cursor Pill @Handle</label>
            <input class="vs-input" data-path="pillHandle" value="${a(s.pillHandle||"")}" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tiêu đề chính":"Main Headline"}</label>
          <textarea class="vs-textarea" rows="3" data-path="headline">${a(s.headline||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Lời nhắc lưu bài":"Bottom Save CTA"}</label>
          <textarea class="vs-textarea" rows="2" data-path="saveText">${a(s.saveText||"")}</textarea>
        </div>
      `:l==="qa-sticky"?`
        <div class="vs-field-row">
          <div class="vs-field-group">
            <label class="vs-label">${t==="vi"?"Số thứ tự tròn":"Circle Number"}</label>
            <input class="vs-input" data-path="badgeNum" value="${a(s.badgeNum||"")}" placeholder="3" />
          </div>
          <div class="vs-field-group">
            <label class="vs-label">${t==="vi"?"Tiêu đề thẻ trên":"Question Heading"}</label>
            <input class="vs-input" data-path="questionTitle" value="${a(s.questionTitle||"")}" placeholder="Question" />
          </div>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Nội dung câu hỏi":"Question Body"}</label>
          <textarea class="vs-textarea" rows="4" data-path="questionBody">${a(s.questionBody||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tiêu đề thẻ dưới":"Answer Heading"}</label>
          <input class="vs-input" data-path="answerTitle" value="${a(s.answerTitle||"")}" placeholder="Answer" />
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Nội dung trả lời":"Answer Body"}</label>
          <textarea class="vs-textarea" rows="4" data-path="answerBody">${a(s.answerBody||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <label class="vs-label">${t==="vi"?"Tên tác giả (hỗ trợ xuống dòng)":"Author Name"}</label>
          <textarea class="vs-textarea" rows="2" data-path="authorName">${a(s.authorName||"")}</textarea>
        </div>
        <div class="vs-field-group">
          <div class="vs-subcard-head">
            <label class="vs-label">${t==="vi"?"Ảnh đại diện tác giả":"Author Avatar"}</label>
            <span style="display:inline-flex;gap:6px;">
              <label class="vs-mini-btn" style="cursor:pointer;">
                ${t==="vi"?"Tải ảnh":"Upload"}
                <input type="file" accept="image/*" data-qa-avatar-upload hidden />
              </label>
              ${s.authorAvatar?`<button type="button" class="vs-mini-btn is-danger" data-qa-avatar-clear>${t==="vi"?"Xóa":"Clear"}</button>`:""}
            </span>
          </div>
          <input class="vs-input" data-path="authorAvatar" value="${a(s.authorAvatar||"")}" placeholder="https://..." />
        </div>
      `:""}async function Ge(i){const s=ge[d.ratio]||ge["3:4"],l=document.createElement("div");l.style.position="fixed",l.style.left="-99999px",l.style.top="0",l.style.width=`${s.width}px`,l.style.height=`${s.height}px`,l.style.pointerEvents="none",l.style.zIndex="-1",l.innerHTML=je(i,d),document.body.appendChild(l);try{document.fonts&&document.fonts.ready&&await document.fonts.ready;const n=l.firstElementChild,r=await As(n,{width:s.width,height:s.height,pixelRatio:2,cacheBust:!1});if(!r)throw new Error("PNG render returned empty output.");return r}finally{l.remove()}}function ze(i,s){const l=URL.createObjectURL(i),n=document.createElement("a");n.href=l,n.download=s,document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(l),4e3)}async function Cs(){if(X||!d)return;const i=P();if(i){X=!0,ae=t==="vi"?"Đang xuất PNG...":"Exporting PNG...",N();try{const s=await Ge(i),l=String(b+1).padStart(2,"0");ze(s,`${o}-${l}.png`),be(t==="vi"?`Đã xuất ${o}-${l}.png`:`Exported ${o}-${l}.png`)}catch(s){be((s==null?void 0:s.message)||"Export failed.")}finally{X=!1,ae="",N()}}}async function Ss(){if(X||!d||!d.canvases.length)return;const i=d.canvases.length;let s=null;if(typeof window.showDirectoryPicker=="function")try{s=await window.showDirectoryPicker({mode:"readwrite"})}catch(l){if(l&&l.name==="AbortError")return;s=null}X=!0;try{for(let l=0;l<i;l++){ae=t==="vi"?`Đang xuất ${l+1}/${i}...`:`Exporting ${l+1}/${i}...`,N();const n=await Ge(d.canvases[l]),r=`${o}-${String(l+1).padStart(2,"0")}.png`;if(s){const p=await(await s.getFileHandle(r,{create:!0})).createWritable();await p.write(n),await p.close()}else ze(n,r),await new Promise(c=>setTimeout(c,320))}be(s?t==="vi"?`Đã lưu ${i} ảnh PNG vào thư mục đã chọn.`:`Saved ${i} PNG files to chosen folder.`:t==="vi"?`Đã tải xuống ${i} ảnh PNG rời.`:`Downloaded ${i} PNG files.`)}catch(l){be((l==null?void 0:l.message)||"Export All failed.")}finally{X=!1,ae="",N()}}function N(){var H;if(f||!d)return;const i=((H=e.querySelector("#vs-editor-scroll"))==null?void 0:H.scrollTop)||0;M=null,C=null,R=!1,F=!1;const s=P(),l=ge[d.ratio]||ge["3:4"],n=d.canvases.length,r=Ce[s==null?void 0:s.template]||we[0],c=!!(r!=null&&r.fullCanvas),p=Ee[d.fontPair]||Ee["editorial-classic"],g=(s==null?void 0:s.surfaceOverride)||d.surface||"ivory",k=g==="soft-bento"||g==="pastel-tint"?"ivory":g,T=De.find(y=>y.id===k)||De[0],m=String((s==null?void 0:s.bgImage)||"").trim(),_=!c&&!!m,G=fs(m),V=ye(),z=String((s==null?void 0:s.bgColor)||"").trim(),K=z?z.startsWith("#")?z.toUpperCase():z:"",Y=((s==null?void 0:s.accentOverride)||"").toUpperCase(),se=((s==null?void 0:s.textColor)||"").toUpperCase(),U=!!(_&&(s!=null&&s.bgOverlayEnabled)),L=w?Ce[w.fromId]||we[0]:null,I=w?Ce[w.toId]||we[0]:null;e.innerHTML=`
      <div class="vs-shell paper-grid">
        <header class="vs-topbar" aria-label="Visual Studio Bar">
          <div class="vs-tb-left">
            <button type="button" class="vs-top-ico" id="vs-back-btn" title="${a(fe("backToLibrary"))}" aria-label="${a(fe("backToLibrary"))}">
              ${te.back}
            </button>
            <input type="text" class="vs-title-input" id="vs-set-title" value="${a(d.title||"")}" aria-label="Visual Set Title" />
            <span class="vs-top-meta">${n} ${t==="vi"?"trang":n===1?"page":"pages"}</span>
            <span class="vs-save-pill ${ee?"is-saving":Q?"is-dirty":""}" id="vs-save-pill">${ee?t==="vi"?"Đang lưu...":"Saving...":Q?t==="vi"?"Chưa lưu":"Unsaved":t==="vi"?"Đã lưu":"Saved"}</span>
          </div>

          <div class="vs-tb-center">
            <div class="vs-toolbar-pill" role="toolbar" aria-label="Canvas Format Controls">
              ${ue({id:"vs-set-ratio",kind:"set-ratio",label:l.label,title:fe("visualRatioLabel")})}
              <span class="vs-tb-sep" aria-hidden="true"></span>
              ${ue({id:"vs-set-font-pair",kind:"set-font-pair",label:p.label,iconHtml:te.fontPair,title:t==="vi"?"Cặp font chữ (Heading + Body)":"Font Pairs (Heading + Body)"})}
            </div>
          </div>

          <div class="vs-tb-right">
            <button type="button" class="vs-top-btn ${S?"is-active":""}" id="vs-toggle-editor" title="${S?t==="vi"?"Ẩn Editor":"Hide Editor":t==="vi"?"Hiện Editor":"Show Editor"}">
              ${te.sidebar}
              <span>Editor</span>
            </button>
            <button type="button" class="vs-top-btn" id="vs-save-btn" ${ee?"disabled":""}>
              ${te.save}
              <span>${t==="vi"?"Lưu":"Save"}</span>
            </button>
            <button type="button" class="vs-top-btn" id="vs-export-one" ${X?"disabled":""}>
              ${te.download}
              <span>${a(fe("visualExportOne"))}</span>
            </button>
            <button type="button" class="vs-export-cta" id="vs-export-all" ${X?"disabled":""}>
              ${te.exportAll}
              <span>${a(X&&ae?ae:fe("visualExportAll",{n}))}</span>
            </button>
          </div>
        </header>

        <div class="vs-workspace">
          <div class="vs-main-col">
            <div class="vs-stage" id="vs-stage">
              <div class="vs-counter-badge">${b+1} / ${n} &middot; ${l.width}&times;${l.height} &middot; ${a(t==="vi"?r.nameVi:r.nameEn)}</div>
              <button type="button" class="vs-nav-arrow is-prev" id="vs-prev-btn" ${b<=0?"disabled":""} aria-label="Previous canvas">&lsaquo;</button>
              <div class="vs-stage-viewport" id="vs-stage-viewport">
                <div class="vs-stage-scaler" id="vs-stage-scaler">
                  ${s?je(s,d):""}
                </div>
              </div>
              <button type="button" class="vs-nav-arrow is-next" id="vs-next-btn" ${b>=n-1?"disabled":""} aria-label="Next canvas">&rsaquo;</button>

              <nav class="vs-prog-dock" id="vs-prog-dock" aria-label="Canvas pages">
                <div class="vs-prog-steps">
                  ${d.canvases.map((y,v)=>{const h=v===b?"is-active":v<b?"is-done":"",B=`${String(v+1).padStart(2,"0")} · ${cs(y)}`;return`<button type="button" class="vs-prog-step ${h}" data-idx="${v}" data-tooltip="${a(B)}" aria-label="Page ${v+1}"></button>`}).join("")}
                </div>
                <button type="button" class="vs-prog-add-btn" id="vs-add-canvas-btn" data-tooltip="${a(fe("visualAddCanvas"))}" aria-label="${a(fe("visualAddCanvas"))}">
                  ${te.plus}
                </button>
              </nav>
            </div>
          </div>

          <aside class="vs-editor ${S?"":"is-hidden"}">
            <div class="vs-editor-head">
              <strong>${t==="vi"?`Trang #${b+1}`:`Page #${b+1}`}</strong>
              <div class="vs-editor-actions">
                <button type="button" class="vs-ed-ico" id="vs-move-left" ${b<=0?"disabled":""} title="${t==="vi"?"Đưa lên trước":"Move Left"}" aria-label="Move Left">${te.moveLeft}</button>
                <button type="button" class="vs-ed-ico" id="vs-move-right" ${b>=n-1?"disabled":""} title="${t==="vi"?"Đưa ra sau":"Move Right"}" aria-label="Move Right">${te.moveRight}</button>
                <button type="button" class="vs-ed-ico" id="vs-dup-canvas" title="${t==="vi"?"Nhân bản trang":"Duplicate Page"}" aria-label="Duplicate">${te.duplicate}</button>
                <button type="button" class="vs-ed-ico is-danger" id="vs-del-canvas" ${n<=1?"disabled":""} title="${t==="vi"?"Xóa trang":"Delete Page"}" aria-label="Delete">${te.trash}</button>
              </div>
            </div>

            <div class="vs-editor-tabs-wrap">
              <div class="vs-seg-tabs" role="tablist" aria-label="Right Panel Mode">
                <button
                  type="button"
                  role="tab"
                  class="vs-seg-tab ${x==="edit"?"is-active":""}"
                  data-right-tab="edit"
                  aria-selected="${x==="edit"?"true":"false"}"
                >
                  <span class="vs-seg-ico">${te.tabEdit}</span>
                  <span>${t==="vi"?"Chỉnh sửa":"Edit"}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  class="vs-seg-tab ${x==="templates"?"is-active":""}"
                  data-right-tab="templates"
                  aria-selected="${x==="templates"?"true":"false"}"
                >
                  <span class="vs-seg-ico">${te.tabTemplates}</span>
                  <span>Template</span>
                </button>
              </div>
            </div>

            ${s?x==="edit"?`
              <div class="vs-editor-scroll" id="vs-editor-scroll">
                ${c?`<div class="vs-hint">${t==="vi"?"Template hiển thị toàn khung (không dùng nền ngoài).":"Full-canvas template (no outer canvas background)."}</div>`:`
                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Background</label>
                      <div class="vs-bg-head-right">
                        <span class="vs-bg-status-txt">${a(G)}</span>
                        ${_?`<button type="button" class="vs-bg-overlay-btn ${U?"is-on":""}" id="vs-bg-overlay-btn" data-bg-overlay-btn title="${t==="vi"?"Lớp phủ màu & độ mờ nền":"Background Color Overlay"}" aria-label="Background Color Overlay">${te.overlay}</button>`:""}
                      </div>
                    </div>
                    <div class="vs-bg-img-grid" role="group" aria-label="Background">
                      <button
                        type="button"
                        class="vs-bg-img-tile is-none ${m===""?"is-active":""}"
                        data-canvas-bg-img=""
                        title="${t==="vi"?"Không":"None"}"
                        aria-label="${t==="vi"?"Không":"None"}"
                      ></button>
                      <button
                        type="button"
                        class="vs-bg-add-btn"
                        id="vs-bg-add-btn"
                        data-bg-img-add
                        title="${t==="vi"?"Thêm ảnh nền từ đường dẫn hoặc URL":"Add background from path or URL"}"
                        aria-label="Add custom background"
                      >${te.plus}</button>
                      ${V.map(y=>{const v=Me(y.value);return v?`
                            <button
                              type="button"
                              class="vs-bg-img-tile ${m===y.value?"is-active":""}"
                              data-canvas-bg-img="${a(y.value)}"
                              style="background-image:url('${a(v)}');"
                              title="${a(y.label||y.value)}"
                              aria-label="${a(y.label||y.value)}"
                            ></button>
                          `:""}).join("")}
                      ${Ms.filter(y=>!!y.url).map(y=>{const v=m===y.id,h=t==="vi"?y.labelVi:y.labelEn;return`
                            <button
                              type="button"
                              class="vs-bg-img-tile ${v?"is-active":""}"
                              data-canvas-bg-img="${a(y.id)}"
                              style="background-image:url('${a(y.url)}');"
                              title="${a(h)}"
                              aria-label="${a(h)}"
                            ></button>
                          `}).join("")}
                    </div>
                  </div>

                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Canvas Pattern</label>
                      ${_?`<span class="vs-locked-badge">${t==="vi"?"Đã khóa":"Locked"}</span>`:""}
                    </div>
                    ${ue({id:"vs-canvas-surface",kind:"canvas-surface",label:t==="vi"?T.labelVi:T.labelEn,dotColor:T.previewBg,block:!0,disabled:_,title:_?t==="vi"?"Tự động khóa khi đang bật ảnh Background":"Auto-locked while a Background image is active":""})}
                    ${_?`<div class="vs-hint">${t==="vi"?'Canvas Pattern tự khóa để không đè lên ảnh Background. Chọn "Không" ở Background để mở lại.':'Canvas Pattern is locked while Background is active. Select "None" above to unlock.'}</div>`:""}
                  </div>

                  <div class="vs-field-group">
                    <div class="vs-subcard-head">
                      <label class="vs-label">Canvas Color</label>
                    </div>
                    <div class="vs-color-grid">
                      <button
                        type="button"
                        class="vs-color-swatch is-none ${z?"":"is-active"}"
                        data-canvas-bg=""
                        title="${t==="vi"?"Mặc định":"Default"}"
                        aria-label="Default Canvas Color"
                      ></button>
                      ${Es.map(y=>{const v=y.value.startsWith("#")?y.value.toUpperCase():y.value,h=y.css||y.value;return`<button type="button" class="vs-color-swatch ${y.isGradient?"is-gradient":""} ${K===v?"is-active":""}" data-canvas-bg="${a(y.value)}" style="background:${a(h)};" title="${a(y.label)}" aria-label="${a(y.label)}"></button>`}).join("")}
                      <button type="button" class="vs-color-add-btn" data-color-picker="bg" title="${t==="vi"?"Chọn màu HEX tùy chỉnh":"Custom HEX color"}" aria-label="Custom Canvas Color">${te.plus}</button>
                    </div>
                  </div>
                `}

                <div class="vs-field-group">
                  <div class="vs-subcard-head">
                    <label class="vs-label">Accent Color</label>
                  </div>
                  <div class="vs-color-grid">
                    <button
                      type="button"
                      class="vs-color-swatch is-none ${Y?"":"is-active"}"
                      data-canvas-accent=""
                      title="${t==="vi"?"Mặc định":"Default"}"
                      aria-label="Default Accent Color"
                    ></button>
                    ${Ns.map(y=>`<button type="button" class="vs-color-swatch ${Y===y.color.toUpperCase()?"is-active":""}" data-canvas-accent="${y.color}" style="background:${y.color};" title="${a(y.label)}" aria-label="${a(y.label)}"></button>`).join("")}
                    <button type="button" class="vs-color-add-btn" data-color-picker="accent" title="${t==="vi"?"Chọn màu nhấn HEX tùy chỉnh":"Custom Accent HEX color"}" aria-label="Custom Accent Color">${te.plus}</button>
                  </div>
                </div>

                <div class="vs-field-group">
                  <div class="vs-subcard-head">
                    <label class="vs-label">Text Color</label>
                  </div>
                  <div class="vs-color-grid">
                    <button
                      type="button"
                      class="vs-color-swatch is-none ${se?"":"is-active"}"
                      data-canvas-text=""
                      title="${t==="vi"?"Mặc định":"Default"}"
                      aria-label="Default Text Color"
                    ></button>
                    ${Is.map(y=>`<button type="button" class="vs-color-swatch ${se===y.color.toUpperCase()?"is-active":""}" data-canvas-text="${y.color}" style="background:${y.color};" title="${a(y.label)}" aria-label="${a(y.label)}"></button>`).join("")}
                    <button type="button" class="vs-color-add-btn" data-color-picker="text" title="${t==="vi"?"Chọn màu chữ HEX tùy chỉnh":"Custom Text HEX color"}" aria-label="Custom Text Color">${te.plus}</button>
                  </div>
                </div>

                <div style="height:1px;background:var(--paper-border);"></div>

                ${xs(s)}
              </div>
            `:`
              <div class="vs-editor-scroll" id="vs-editor-scroll">
                <div class="vs-tpl-groups">
                  ${Oe.map(y=>{const v=we.filter(h=>h.group===y.id);return`
                      <section class="vs-tpl-group">
                        <div class="vs-tpl-group-head">
                          <span>${a(t==="vi"?y.labelVi:y.labelEn)}</span>
                          <span class="vs-tpl-group-count">${v.length}</span>
                        </div>
                        <div class="vs-tpl-grid">
                          ${v.map(h=>`
                            <button
                              type="button"
                              class="vs-tpl-card ${s.template===h.id?"is-active":""}"
                              data-switch-template="${h.id}"
                              title="${a(t==="vi"?h.descVi:h.descEn)}"
                            >
                              <div class="vs-tpl-thumb" aria-hidden="true">${rs(h.id)}</div>
                              <div class="vs-tpl-meta">
                                <span class="vs-tpl-name">${a(t==="vi"?h.nameVi:h.nameEn)}</span>
                                <span class="vs-tpl-badge">${a(h.badge)}</span>
                              </div>
                            </button>
                          `).join("")}
                        </div>
                      </section>
                    `}).join("")}
                </div>
              </div>
            `:""}
          </aside>
        </div>

        <div id="vs-dd-popover-host"></div>

        ${E?`
          <div class="vs-modal-backdrop" id="vs-picker-backdrop">
            <div class="vs-modal">
              <div class="vs-modal-head">
                <h3>${t==="vi"?"Chọn Template để thêm ảnh mới":"Choose a Template"}</h3>
                <button type="button" class="vs-mini-btn" id="vs-picker-close">Esc</button>
              </div>
              <div class="vs-picker-groups">
                ${Oe.map(y=>{const v=we.filter(h=>h.group===y.id);return`
                    <section class="vs-picker-group">
                      <div class="vs-picker-group-head">
                        <span>${a(t==="vi"?y.labelVi:y.labelEn)}</span>
                        <span class="vs-picker-group-count">${v.length}</span>
                      </div>
                      <div class="vs-tmpl-picker-grid">
                        ${v.map(h=>`
                          <button type="button" class="vs-tmpl-pick-card" data-pick-template="${h.id}">
                            <div class="vs-tpl-thumb" aria-hidden="true">${rs(h.id)}</div>
                            <span class="vs-tmpl-pick-badge">${a(h.badge)}</span>
                            <strong>${a(t==="vi"?h.nameVi:h.nameEn)}</strong>
                            <span>${a(t==="vi"?h.descVi:h.descEn)}</span>
                          </button>
                        `).join("")}
                      </div>
                    </section>
                  `}).join("")}
              </div>
            </div>
          </div>
        `:""}

        ${w?`
          <div class="vs-modal-backdrop" id="vs-confirm-backdrop">
            <div class="vs-modal is-confirm" role="dialog" aria-modal="true" aria-labelledby="vs-confirm-title">
              <div class="vs-modal-head">
                <h3 id="vs-confirm-title">${t==="vi"?"Thay thế nội dung trang hiện tại?":"Replace current page content?"}</h3>
                <button type="button" class="vs-mini-btn" id="vs-confirm-cancel-x">Esc</button>
              </div>
              <p class="vs-confirm-body">
                ${t==="vi"?`Trang #${b+1} (${a((L==null?void 0:L.nameVi)||"")}) đã có chỉnh sửa. Khi chuyển sang <strong>${a((I==null?void 0:I.nameVi)||"")}</strong>, nội dung hiện tại của trang này sẽ bị thay thế bằng dữ liệu mẫu mới.`:`Page #${b+1} (${a((L==null?void 0:L.nameEn)||"")}) has been edited. Switching to <strong>${a((I==null?void 0:I.nameEn)||"")}</strong> will replace its current content with the new template defaults.`}
              </p>
              <div class="vs-confirm-actions">
                <button type="button" class="vs-btn" id="vs-confirm-cancel">${t==="vi"?"Hủy":"Cancel"}</button>
                <button type="button" class="vs-btn is-danger-solid" id="vs-confirm-ok">${t==="vi"?"Thay thế trang":"Replace Page"}</button>
              </div>
            </div>
          </div>
        `:""}
      </div>
    `;const Z=e.querySelector("#vs-editor-scroll");Z&&i>0&&(Z.scrollTop=i),Ls(),Fe(),_&&Ie(s)}function Ls(){var n,r,c,p,g,k,T,m,_,G,V,z,K,Y,se,U,L,I,Z,H,y;(n=e.querySelector("#vs-back-btn"))==null||n.addEventListener("click",async()=>{Q&&await Ae({silent:!0}),$==null||$()}),(r=e.querySelector("#vs-set-title"))==null||r.addEventListener("input",v=>{d.title=v.target.value,j()}),e.querySelectorAll("[data-right-tab]").forEach(v=>{v.addEventListener("click",()=>{const h=v.dataset.rightTab;if(h&&h!==x){le(),x=h,N();const B=e.querySelector("#vs-editor-scroll");B&&(B.scrollTop=0)}})}),e.querySelectorAll("[data-switch-template]").forEach(v=>{v.addEventListener("click",()=>{const h=P(),B=v.dataset.switchTemplate;if(!(!h||!B||B===h.template)){if(ts(h)){w={fromId:h.template,toId:B},N();return}h.template=B,h.data=Pe(B),j(),N()}})}),e.querySelectorAll(".vs-dd-btn[data-dd-kind]").forEach(v=>{v.addEventListener("click",h=>{h.stopPropagation(),ne(),de(),ks(v)})}),(c=e.querySelector("#vs-toggle-editor"))==null||c.addEventListener("click",()=>{S=!S,N()}),(p=e.querySelector("#vs-save-btn"))==null||p.addEventListener("click",()=>Ae()),(g=e.querySelector("#vs-export-one"))==null||g.addEventListener("click",()=>Cs()),(k=e.querySelector("#vs-export-all"))==null||k.addEventListener("click",()=>Ss()),(T=e.querySelector("#vs-prev-btn"))==null||T.addEventListener("click",()=>{b>0&&(b--,N())}),(m=e.querySelector("#vs-next-btn"))==null||m.addEventListener("click",()=>{b<d.canvases.length-1&&(b++,N())}),e.querySelectorAll(".vs-prog-step[data-idx]").forEach(v=>{v.addEventListener("click",()=>{const h=Number(v.dataset.idx);Number.isInteger(h)&&h!==b&&(b=h,N())})}),(_=e.querySelector("#vs-add-canvas-btn"))==null||_.addEventListener("click",()=>{le(),oe(),E=!0,N()}),(G=e.querySelector("#vs-picker-close"))==null||G.addEventListener("click",()=>{E=!1,N()}),(V=e.querySelector("#vs-picker-backdrop"))==null||V.addEventListener("click",v=>{v.target.id==="vs-picker-backdrop"&&(E=!1,N())}),e.querySelectorAll("[data-pick-template]").forEach(v=>{v.addEventListener("click",()=>{const h=Hs(v.dataset.pickTemplate);d.canvases.splice(b+1,0,h),b=b+1,E=!1,j(),N()})});const i=()=>{w=null,N()};(z=e.querySelector("#vs-confirm-cancel"))==null||z.addEventListener("click",i),(K=e.querySelector("#vs-confirm-cancel-x"))==null||K.addEventListener("click",i),(Y=e.querySelector("#vs-confirm-backdrop"))==null||Y.addEventListener("click",v=>{v.target.id==="vs-confirm-backdrop"&&i()}),(se=e.querySelector("#vs-confirm-ok"))==null||se.addEventListener("click",()=>{const v=P(),h=w==null?void 0:w.toId;w=null,v&&h&&(v.template=h,v.data=Pe(h),j()),N()}),(U=e.querySelector("#vs-move-left"))==null||U.addEventListener("click",()=>{if(b<=0)return;const v=d.canvases;[v[b-1],v[b]]=[v[b],v[b-1]],b--,j(),N()}),(L=e.querySelector("#vs-move-right"))==null||L.addEventListener("click",()=>{const v=d.canvases;b>=v.length-1||([v[b+1],v[b]]=[v[b],v[b+1]],b++,j(),N())}),(I=e.querySelector("#vs-dup-canvas"))==null||I.addEventListener("click",()=>{const v=P();if(!v)return;const h=JSON.parse(JSON.stringify(v));h.id=`c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,5)}`,d.canvases.splice(b+1,0,h),b++,j(),N()}),(Z=e.querySelector("#vs-del-canvas"))==null||Z.addEventListener("click",()=>{d.canvases.length<=1||(d.canvases.splice(b,1),b>=d.canvases.length&&(b=d.canvases.length-1),j(),N())}),e.querySelectorAll("[data-canvas-accent]").forEach(v=>{v.addEventListener("click",()=>{oe(),de(),Te("accent",v.dataset.canvasAccent,{syncHexInput:!1})})}),e.querySelectorAll("[data-canvas-text]").forEach(v=>{v.addEventListener("click",()=>{oe(),de(),Te("text",v.dataset.canvasText,{syncHexInput:!1})})}),e.querySelectorAll("[data-canvas-bg-img]").forEach(v=>{v.addEventListener("click",()=>{const h=P();if(!h)return;const B=String(v.dataset.canvasBgImg||"").trim();h.bgImage=B,(M==null?void 0:M.kind)==="canvas-surface"&&le(),ne(),de(),j(),N(),B&&!Re[B]&&Ie(h,{force:!0})})}),e.querySelectorAll("[data-bg-img-add]").forEach(v=>{v.addEventListener("click",h=>{h.stopPropagation(),ms(v)})}),e.querySelectorAll("[data-bg-overlay-btn]").forEach(v=>{v.addEventListener("click",h=>{h.stopPropagation(),$s(v)})}),e.querySelectorAll("[data-canvas-bg]").forEach(v=>{v.addEventListener("click",()=>{oe(),de(),Te("bg",v.dataset.canvasBg,{syncHexInput:!1})})}),e.querySelectorAll("[data-color-picker]").forEach(v=>{v.addEventListener("click",h=>{h.stopPropagation(),ys(v.dataset.colorPicker,v)})}),W();const s=e.querySelector("#vs-editor-scroll");s&&(s.addEventListener("scroll",()=>{W(),M&&le(),C&&oe(),R&&ne(),F&&de()}),s.querySelectorAll("[data-path]").forEach(v=>{const h=()=>{const B=P();if(!B)return;const O=v.dataset.type;let J;O==="bool"?J=!!v.checked:O==="number"?J=Number(v.value):J=String(v.value||"").replace(/[\u2013\u2014]/g,"-"),Ke(B.data,v.dataset.path,J),j(),he()};v.addEventListener(v.type==="checkbox"?"change":"input",h),Ue(v)&&(v.addEventListener("keydown",B=>{if((B.ctrlKey||B.metaKey)&&!B.altKey){const O=B.key.toLowerCase();(O==="b"||O==="i"||O==="u")&&(B.preventDefault(),ds(v,O==="b"?"bold":O==="i"?"italic":"underline"),$e(v))}}),v.addEventListener("paste",B=>{var es;const O=(es=B.clipboardData)==null?void 0:es.getData("text/html");if(!O||!pt(O))return;const J=v.tagName.toLowerCase()==="input",pe=ut(O,J);if(!pe)return;B.preventDefault();const ie=String(v.value||""),xe=v.selectionStart??ie.length,Bs=v.selectionEnd??xe;v.value=ie.slice(0,xe)+pe+ie.slice(Bs);const Je=xe+pe.length;v.setSelectionRange(Je,Je),v.dispatchEvent(new Event("input",{bubbles:!0})),W()}),v.addEventListener("mouseup",()=>$e(v)),v.addEventListener("keyup",()=>$e(v)),v.addEventListener("select",()=>$e(v)),v.addEventListener("blur",()=>W()))}),s.querySelectorAll("[data-arr-add]").forEach(v=>{v.addEventListener("click",()=>{var O,J,pe;const h=P();if(!h)return;const B=v.dataset.arrAdd;if(B==="rows")h.data.rows.push({title:"New checklist row",badge:"Check",tone:"blue"});else if(B==="footerLinks")h.data.footerLinks.push({text:"Additional takeaway",action:"->"});else if(B==="items")h.data.items.push({topLeft:"STEP",topRight:"NOTE",title:"New ticket card",subtitle:"Short takeaway here",duration:"1m",tone:"blue"});else if(B==="steps"){const ie=String((((O=h.data.steps)==null?void 0:O.length)||0)+1).padStart(2,"0");h.data.steps.push({num:ie,title:"New Step",body:"Describe this step briefly.",tone:"peach",pin:"orange"})}else if(B==="paragraphs")h.data.paragraphs.push("New punchy line.");else if(B.startsWith("groups.")&&B.endsWith(".items")){const ie=Number(B.split(".")[1]);(pe=(J=h.data.groups[ie])==null?void 0:J.items)==null||pe.push({dot:"blue",title:"New Task",status:"Completed",desc:"Short summary",time:"now"})}else B==="notes"?h.data.notes.push({text:"New sticky note reminder",x:32,y:36,rotate:-4,pin:"purple"}):B==="events"?h.data.events.push({dayNum:"28",dayName:"SAT",title:"New Workshop",badge:"Upcoming",tone:"blue",dateText:"Dec 28 at 7:00 pm",location:"Room 101"}):B==="leftItems"?h.data.leftItems.push("New Do point"):B==="rightItems"?h.data.rightItems.push("Don't skip this check"):B==="topItems"?h.data.topItems.push("New contrast point"):B==="bottomItems"?h.data.bottomItems.push("New positive point"):B==="messages"&&h.data.messages.push({side:"left",text:"New message...",time:"11:49",reaction:!1});j(),N()})}),s.querySelectorAll("[data-arr-del]").forEach(v=>{v.addEventListener("click",()=>{const h=P();if(!h)return;const[B,O]=v.dataset.arrDel.split(":"),J=Number(O),pe=B.split(".");let ie=h.data;for(const xe of pe)ie=ie==null?void 0:ie[xe];Array.isArray(ie)&&J>=0&&J<ie.length&&(ie.splice(J,1),j(),N())})}),(H=s.querySelector("[data-qa-avatar-upload]"))==null||H.addEventListener("change",v=>{var J;const h=(J=v.target.files)==null?void 0:J[0],B=P();if(!h||!B)return;const O=new FileReader;O.onload=()=>{typeof O.result=="string"&&(B.data.authorAvatar=O.result,j(),N())},O.readAsDataURL(h)}),(y=s.querySelector("[data-qa-avatar-clear]"))==null||y.addEventListener("click",()=>{const v=P();v&&(v.data.authorAvatar="",j(),N())}));const l=e.querySelector("#vs-stage");l&&typeof ResizeObserver=="function"&&(re&&re.disconnect(),re=new ResizeObserver(()=>Fe()),re.observe(l))}function Ze(i){var s,l,n,r,c,p,g,k;M&&!((l=(s=i.target)==null?void 0:s.closest)!=null&&l.call(s,".vs-dd-popover, .vs-dd-btn"))&&le(),C&&!((r=(n=i.target)==null?void 0:n.closest)!=null&&r.call(n,".vs-color-popover, .vs-color-add-btn"))&&oe(),R&&!((p=(c=i.target)==null?void 0:c.closest)!=null&&p.call(c,".vs-bg-path-popover, .vs-bg-add-btn"))&&ne(),F&&!((k=(g=i.target)==null?void 0:g.closest)!=null&&k.call(g,".vs-bg-overlay-popover, .vs-bg-overlay-btn"))&&de()}function Qe(){W(),M&&le(),C&&oe(),R&&ne(),F&&de()}function Xe(){var s;const i=document.activeElement;i&&e.contains(i)&&((s=i.matches)!=null&&s.call(i,"#vs-editor-scroll [data-path]"))&&Ue(i)&&$e(i)}function Ye(i){var l;if((i.ctrlKey||i.metaKey)&&i.key.toLowerCase()==="s"){i.preventDefault(),Ae();return}if(i.key==="Escape"){if(q!=null&&q.classList.contains("is-visible")){W();return}if(F){de();return}if(R){ne();return}if(C){oe();return}if(M){le();return}if(w){w=null,N();return}if(E){E=!1,N();return}}const s=(((l=document.activeElement)==null?void 0:l.tagName)||"").toLowerCase();s==="input"||s==="textarea"||s==="select"||w||E||(i.key==="ArrowLeft"&&b>0?(b--,N()):i.key==="ArrowRight"&&d&&b<d.canvases.length-1&&(b++,N()))}return window.addEventListener("keydown",Ye),window.addEventListener("mousedown",Ze),window.addEventListener("mouseup",Xe),window.addEventListener("resize",Qe),Ts(o).then(i=>{if(!f){if(!i||!i.visual){$==null||$();return}d=i.visual,N()}}).catch(()=>{f||$==null||$()}),()=>{f=!0,clearTimeout(ve),clearTimeout(ce),window.removeEventListener("keydown",Ye),window.removeEventListener("mousedown",Ze),window.removeEventListener("mouseup",Xe),window.removeEventListener("resize",Qe),q&&(q.remove(),q=null),re&&(re.disconnect(),re=null)}}export{mt as mountVisualPresenter};
