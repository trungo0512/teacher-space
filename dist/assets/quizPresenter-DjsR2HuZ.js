import{a as zt,g as Dt,b as Ft,o as Rt,l as Jt,s as Ht,t as n,e as t,c as I,r as Ut,T as Gt,v as ft,d as ht,Q as xt,n as Vt,f as Kt,h as et,F as Y,i as Yt,j as Zt,k as mt,m as wt,p as Xt,q as te}from"./index-CLY3r9Vj.js";function ee(r){const j=et[r]||et.mcq_single;return I()==="en"?j.labelEn:j.labelVi}function qt(r,j){const D=[...r];let R=2166136261;const J=String(j||"");for(let U=0;U<J.length;U+=1)R^=J.charCodeAt(U),R=Math.imul(R,16777619);for(let U=D.length-1;U>0;U-=1){R=Math.imul(R^R>>>15,2246822519);const Z=Math.abs(R)%(U+1);[D[U],D[Z]]=[D[Z],D[U]]}return D}const St=`Hay tao 1 bo Quiz IELTS dang JSON thuan (khong kem giai thich ben ngoai code block) dung cho tinh nang Import JSON cua Du Kich Studio.

Yeu cau schema bat buoc:
- Root object gom: "version": 1, "title", "subtitle", "batchConfig": { "mode": "auto", "customBatches": [] } (tuy chon), "questions": [...].
- Ho tro 7 gia tri "type":
  1. "mcq_single": dung 1 dap an ("isCorrect": true cho 1 option A/B/C/D).
  2. "mcq_multi": chon 2+ dap an dung ("isCorrect": true cho nhieu options).
  3. "true_false": 2 options id "true" (label "T") va "false" (label "F").
  4. "matching": "matching": { "shuffleRight": true, "columnA": [{ "id": "a1", "text": "..." }], "columnB": [{ "id": "b1", "text": "..." }], "pairs": [{ "leftId": "a1", "rightId": "b1", "explanation": "..." }] }.
  5. "fill_blank": "questionText" chua [1], [2]... kem "blanks": [{ "id": "b1", "label": "1", "acceptedAnswers": ["..."], "caseSensitive": false, "explanation": "..." }].
  6. "short_answer": "shortAnswer": { "acceptedAnswers": ["..."], "caseSensitive": false, "maxWords": 2, "placeholder": "..." }.
  7. "free_text": "writing": { "minWords": 20, "maxWords": 400, "sampleAnswer": "...", "rubricNotes": "..." }.
- Moi cau hoi co: "id", "type", "instruction", "questionText", "points" (mac dinh 1), "generalExplanation".
- Quy tac gom nhom Auto Batch (quan trong): Cac cau thuoc cung mot bai tap/phan PHAI dung chuoi "instruction" giong het nhau tung ky tu de Batch View tu gom vao 1 khung chung duoi 1 tieu de duy nhat; goi y rieng cua tung cau dat trong "questionText".
- Chi dung dau gach ngang chuan "-", khong dung em-dash hoac en-dash.`,At=`Generate a pure JSON IELTS Quiz (no prose outside the JSON block) ready for Du Kich Studio's Import JSON feature.

Required schema:
- Root object: { "version": 1, "title": "...", "subtitle": "...", "batchConfig": { "mode": "auto", "customBatches": [] }, "questions": [...] } ("batchConfig" is optional).
- Supported "type" values (7 types):
  1. "mcq_single": 4 options (A-D), exactly one "isCorrect": true.
  2. "mcq_multi": options (A-D), two or more "isCorrect": true.
  3. "true_false": options with id "true" ("T") and "false" ("F").
  4. "matching": "matching": { "shuffleRight": true, "columnA": [{ "id": "a1", "text": "..." }], "columnB": [{ "id": "b1", "text": "..." }], "pairs": [{ "leftId": "a1", "rightId": "b1", "explanation": "..." }] }.
  5. "fill_blank": "questionText" uses [1], [2]... with "blanks": [{ "id": "b1", "label": "1", "acceptedAnswers": ["..."], "caseSensitive": false, "explanation": "..." }].
  6. "short_answer": "shortAnswer": { "acceptedAnswers": ["..."], "caseSensitive": false, "maxWords": 2, "placeholder": "..." }.
  7. "free_text": "writing": { "minWords": 20, "maxWords": 400, "sampleAnswer": "...", "rubricNotes": "..." }.
- Every question includes: "id", "type", "instruction", "questionText", "points", "generalExplanation".
- Auto Batch grouping rules (important): Questions belonging to the same exercise/part MUST share the exact same character-for-character "instruction" string so Batch View merges them under one shared header; place per-item hints inside "questionText".
- Use standard ASCII "-" hyphens only; never use em-dash or en-dash.`,kt=JSON.stringify({version:1,title:"Sample IELTS Mini Check",subtitle:"All 7 supported question types",questions:[{id:"q-1",type:"mcq_single",instruction:"Choose ONE correct answer (A, B, C, or D).",questionText:"She ____ in Da Nang since 2019.",points:1,options:[{id:"opt-a",label:"A",text:"has lived",isCorrect:!0,explanation:"Use present perfect with since + start point."},{id:"opt-b",label:"B",text:"lived",isCorrect:!1,explanation:"Past simple is for finished actions."},{id:"opt-c",label:"C",text:"lives",isCorrect:!1,explanation:""},{id:"opt-d",label:"D",text:"is living",isCorrect:!1,explanation:""}],generalExplanation:"Present perfect connects a past starting point to the present."},{id:"q-2",type:"mcq_multi",instruction:"Choose ALL correct answers.",questionText:"Which TWO features strengthen a Task 2 body paragraph?",points:1,options:[{id:"opt-a",label:"A",text:"Clear topic sentence",isCorrect:!0,explanation:""},{id:"opt-b",label:"B",text:"Memorized filler idioms",isCorrect:!1,explanation:""},{id:"opt-c",label:"C",text:"Logical example and result",isCorrect:!0,explanation:""}],generalExplanation:""},{id:"q-3",type:"true_false",instruction:"Decide whether the statement is TRUE or FALSE.",questionText:"Direct contradiction in IELTS Reading should be marked FALSE.",points:1,options:[{id:"true",label:"T",text:"True",isCorrect:!0,explanation:""},{id:"false",label:"F",text:"False",isCorrect:!1,explanation:""}],generalExplanation:""},{id:"q-4",type:"matching",instruction:"Match Column A with Column B.",questionText:"Match each essay part to its role.",points:1,matching:{shuffleRight:!0,columnA:[{id:"a1",text:"Thesis statement"},{id:"a2",text:"Topic sentence"}],columnB:[{id:"b1",text:"States central position in introduction"},{id:"b2",text:"States main idea of a body paragraph"}],pairs:[{leftId:"a1",rightId:"b1",explanation:""},{leftId:"a2",rightId:"b2",explanation:""}]},generalExplanation:""},{id:"q-5",type:"fill_blank",instruction:"Fill in each blank [1], [2].",questionText:"Public transport can [1] traffic congestion if people [2] buses.",points:1,blanks:[{id:"b1",label:"1",acceptedAnswers:["reduce","ease"],caseSensitive:!1,explanation:""},{id:"b2",label:"2",acceptedAnswers:["use","take"],caseSensitive:!1,explanation:""}],generalExplanation:""},{id:"q-6",type:"short_answer",instruction:"Write ONE WORD only.",questionText:"What noun describes a person who travels regularly between home and work?",points:1,shortAnswer:{acceptedAnswers:["commuter"],caseSensitive:!1,maxWords:1,placeholder:"Type answer..."},generalExplanation:""},{id:"q-7",type:"free_text",instruction:"Write a short response (max 400 words).",questionText:"Why do cities invest in metro lines?",points:1,writing:{minWords:20,maxWords:400,sampleAnswer:"Metro rail moves more passengers reliably while reducing per-capita emissions.",rubricNotes:"Mention passenger capacity and congestion relief."},generalExplanation:""}]},null,2);function ae(r,j,{onBackToLauncher:D,apolloCopilot:R=null}){let J=!1,U=zt(Dt("du-kich"));Ft();let Z="editor",dt="questions",ct="",rt="batch",it=0,X="",H=null,m=null,E=0,F=0,vt=Date.now(),tt=!1,ut=!1,ot="saved",at=null;const _=new Map,M=new Map,pt=new Set;function bt(e,i=""){ot=e;const c=r.querySelector("#quiz-save-badge");c&&(c.className=`quiz-save-badge ${e==="dirty"?"is-dirty":e==="error"?"is-error":""}`,c.textContent=e==="saving"?n("saving"):e==="dirty"?n("unsaved"):e==="error"?`${n("saveError")}${i?`: ${i}`:""}`:n("saved"))}async function lt(){if(!(!m||J)){at&&(clearTimeout(at),at=null),bt("saving");try{const e=await Ht(j,m);if(J)return;e!=null&&e.quiz&&(m=e.quiz),bt("saved");const i=r.querySelector("#quiz-topbar-title");i&&(i.textContent=m.title||j);const c=r.querySelector("#quiz-topbar-count");c&&(c.textContent=n("quizQuestionsCount",{n:m.questions.length}))}catch(e){J||bt("error",(e==null?void 0:e.message)||"")}}}function y(){bt("dirty"),at&&clearTimeout(at),at=setTimeout(()=>{lt()},1100)}function st(e){var z;const i=(z=m==null?void 0:m.questions)==null?void 0:z[e];if(!i)return;const c=r.querySelector(`.quiz-q-item[data-q-idx="${e}"]`);if(!c)return;const o=c.querySelector(".quiz-q-snippet");o&&(o.textContent=i.questionText||n("quizFieldPromptPh"));const s=ft(i);let q=c.querySelector(".quiz-q-warn-dot");const g=c.querySelector(".quiz-q-item-top-right");s.length>0&&!q&&g?(q=document.createElement("span"),q.className="quiz-q-warn-dot",g.prepend(q)):s.length===0&&q&&q.remove();const d=r.querySelector("#quiz-editor-warn-box");d&&e===E&&(s.length===0?d.hidden=!0:(d.hidden=!1,d.innerHTML=`<ul>${s.map(w=>`<li>${t(n(w))}</li>`).join("")}</ul>`))}function Ct(){return`
      <header class="quiz-topbar">
        <div class="quiz-topbar-left">
          <button type="button" class="ctrl-btn" data-action="back-library">${t(n("backDecks"))}</button>
          <div class="quiz-title-pill">
            <span class="quiz-title-pill-name" id="quiz-topbar-title">${t(m.title)}</span>
            <span class="quiz-count-chip" id="quiz-topbar-count">${t(n("quizQuestionsCount",{n:m.questions.length}))}</span>
          </div>
          <span class="quiz-save-badge ${ot==="dirty"?"is-dirty":ot==="error"?"is-error":""}" id="quiz-save-badge">
            ${t(ot==="saving"?n("saving"):ot==="dirty"?n("unsaved"):ot==="error"?n("saveError"):n("saved"))}
          </span>
        </div>

        <div class="quiz-topbar-center">
          <div class="quiz-mode-switch" role="tablist">
            <button type="button" class="quiz-mode-btn ${Z==="editor"?"is-active":""}" data-quiz-mode="editor">${t(n("quizModeEditor"))}</button>
            <button type="button" class="quiz-mode-btn ${Z==="preview"?"is-active":""}" data-quiz-mode="preview">${t(n("quizModePreview"))}</button>
          </div>
        </div>

        <div class="quiz-topbar-right">
          <button type="button" class="ctrl-btn" data-action="save-now">${t(n("save"))}</button>
          <label class="ctrl-btn" style="cursor:pointer;">
            <span>${t(n("quizImportJson"))}</span>
            <input type="file" id="quiz-import-input" accept="application/json,.json" hidden>
          </label>
          <button type="button" class="ctrl-btn" data-action="export-json">${t(n("quizExportJson"))}</button>
          <button type="button" class="ctrl-btn ctrl-btn-icon" data-action="open-guide" title="${t(I()==="vi"?"Hướng dẫn Quiz & Prompt AI":"Quiz Guide & AI Prompt")}" aria-label="Quiz Guide">?</button>
          ${Ut({compact:!0,id:"quiz-lang-btn"})}
          <div class="theme-swatch-row" role="group" aria-label="Palette">
            ${Gt.map(e=>`
              <button
                type="button"
                class="theme-swatch-btn ${U===e.id?"is-active":""}"
                data-theme="${e.id}"
                style="--sw-accent: ${e.accent}; --sw-paper: ${e.paper};"
                title="${t(e.label)}"
              ></button>`).join("")}
          </div>
          <button type="button" class="ctrl-btn apollo-trigger-btn" data-action="toggle-apollo">${t(n("apolloShort"))}</button>
        </div>
      </header>
    `}function Lt(e){if(e.type==="mcq_single"||e.type==="mcq_multi"){const c=e.type==="mcq_multi",o=Array.isArray(e.options)?e.options:[];return`
        <div class="quiz-subpanel">
          <div class="quiz-field-row">
            <span class="quiz-field-label">${t(c?n("quizMultiRuleHint"):n("quizTrueFalseLabel"))}</span>
            <button type="button" class="ctrl-btn" data-edit-action="add-option">${t(n("quizAddOption"))}</button>
          </div>
          ${o.map((s,q)=>`
              <div class="quiz-opt-card ${s.isCorrect?"is-correct-marked":""}" data-opt-idx="${q}">
                <div class="quiz-opt-main-row">
                  <input
                    type="${c?"checkbox":"radio"}"
                    name="correct-opt-${t(e.id)}"
                    ${s.isCorrect?"checked":""}
                    data-opt-correct="${q}"
                    title="Mark correct"
                  >
                  <span class="quiz-opt-letter">${t(s.label||String.fromCharCode(65+q))}</span>
                  <input
                    type="text"
                    class="quiz-input"
                    value="${t(s.text||"")}"
                    placeholder="Option ${t(s.label||String.fromCharCode(65+q))}"
                    data-opt-text="${q}"
                  >
                  ${o.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-option" data-opt-idx="${q}" title="${t(n("quizRemoveOption"))}">×</button>`:""}
                </div>
                <input
                  type="text"
                  class="quiz-input quiz-opt-expl-input"
                  value="${t(s.explanation||"")}"
                  placeholder="${t(n("quizFieldOptExplPh"))}"
                  data-opt-expl="${q}"
                >
              </div>
            `).join("")}
        </div>
      `}if(e.type==="true_false"){const c=Array.isArray(e.options)?e.options:[];return`
        <div class="quiz-subpanel">
          <span class="quiz-field-label">${t(n("quizTrueFalseLabel"))}</span>
          <div class="quiz-tf-grid">
            ${c.map((o,s)=>`
                <div class="quiz-opt-card ${o.isCorrect?"is-correct-marked":""}">
                  <label class="quiz-check-pill" style="font-weight:600;">
                    <input
                      type="radio"
                      name="tf-correct-${t(e.id)}"
                      ${o.isCorrect?"checked":""}
                      data-opt-correct="${s}"
                    >
                    <span>${t(o.text||(o.id==="true"?"True":"False"))}</span>
                  </label>
                  <input
                    type="text"
                    class="quiz-input quiz-opt-expl-input"
                    value="${t(o.explanation||"")}"
                    placeholder="${t(n("quizFieldOptExplPh"))}"
                    data-opt-expl="${s}"
                  >
                </div>
              `).join("")}
          </div>
        </div>
      `}if(e.type==="matching"){const c=e.matching||{shuffleRight:!0,columnA:[],columnB:[],pairs:[]};return`
        <div class="quiz-subpanel">
          <div class="quiz-match-columns">
            <div class="quiz-match-col-list">
              <div class="quiz-field-row">
                <span class="quiz-field-label">${t(n("quizMatchColA"))}</span>
                <button type="button" class="quiz-mini-btn" data-edit-action="add-match-a">${t(n("quizMatchAddLeft"))}</button>
              </div>
              ${c.columnA.map((o,s)=>`
                  <div class="quiz-match-row">
                    <span class="quiz-opt-letter">${s+1}</span>
                    <input type="text" class="quiz-input" value="${t(o.text||"")}" data-match-a-text="${s}" placeholder="Column A item ${s+1}">
                    ${c.columnA.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-match-a" data-idx="${s}">×</button>`:""}
                  </div>
                `).join("")}
            </div>

            <div class="quiz-match-col-list">
              <div class="quiz-field-row">
                <span class="quiz-field-label">${t(n("quizMatchColB"))}</span>
                <button type="button" class="quiz-mini-btn" data-edit-action="add-match-b">${t(n("quizMatchAddRight"))}</button>
              </div>
              ${c.columnB.map((o,s)=>`
                  <div class="quiz-match-row">
                    <span class="quiz-opt-letter">${String.fromCharCode(65+s)}</span>
                    <input type="text" class="quiz-input" value="${t(o.text||"")}" data-match-b-text="${s}" placeholder="Column B item ${String.fromCharCode(65+s)}">
                    ${c.columnB.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-match-b" data-idx="${s}">×</button>`:""}
                  </div>
                `).join("")}
            </div>
          </div>

          <label class="quiz-check-pill">
            <input type="checkbox" ${c.shuffleRight!==!1?"checked":""} data-match-shuffle>
            <span>${t(n("quizMatchShuffleRight"))}</span>
          </label>

          <span class="quiz-field-label">${t(n("quizMatchPairs"))}</span>
          ${c.pairs.map((o,s)=>{const q=c.columnA.find(g=>g.id===o.leftId);return`
                <div class="quiz-pair-card">
                  <div class="quiz-pair-map-row">
                    <div style="font-size:13px;font-weight:600;">${s+1}. ${t((q==null?void 0:q.text)||`Item ${s+1}`)}</div>
                    <span style="color:var(--ink-secondary);">-&gt;</span>
                    <select class="quiz-select" data-match-pair-right="${s}">
                      <option value="">${t(n("quizMatchPickRight"))}</option>
                      ${c.columnB.map((g,d)=>`<option value="${t(g.id)}" ${o.rightId===g.id?"selected":""}>${String.fromCharCode(65+d)}. ${t(g.text||`B${d+1}`)}</option>`).join("")}
                    </select>
                  </div>
                  <input
                    type="text"
                    class="quiz-input quiz-opt-expl-input"
                    value="${t(o.explanation||"")}"
                    placeholder="${t(n("quizFieldOptExplPh"))}"
                    data-match-pair-expl="${s}"
                  >
                </div>
              `}).join("")}
        </div>
      `}if(e.type==="fill_blank"){const c=Array.isArray(e.blanks)?e.blanks:[];return`
        <div class="quiz-subpanel">
          <div class="quiz-field-row">
            <span class="quiz-hint-line">${t(n("quizBlankHint"))}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="quiz-mini-btn" data-edit-action="insert-blank">${t(n("quizBlankInsertBtn",{n:c.length+1}))}</button>
              <button type="button" class="ctrl-btn" data-edit-action="add-blank">${t(n("quizBlankAddBtn"))}</button>
            </div>
          </div>
          ${c.map((o,s)=>`
              <div class="quiz-opt-card">
                <div class="quiz-opt-main-row">
                  <span class="quiz-opt-letter">[${t(o.label||String(s+1))}]</span>
                  <input
                    type="text"
                    class="quiz-input"
                    value="${t((o.acceptedAnswers||[]).join("; "))}"
                    placeholder="${t(n("quizBlankAcceptedPh"))}"
                    data-blank-accepted="${s}"
                  >
                  <label class="quiz-check-pill" style="white-space:nowrap;">
                    <input type="checkbox" ${o.caseSensitive?"checked":""} data-blank-case="${s}">
                    <span>Aa</span>
                  </label>
                  ${c.length>1?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-blank" data-idx="${s}">×</button>`:""}
                </div>
                <input
                  type="text"
                  class="quiz-input quiz-opt-expl-input"
                  value="${t(o.explanation||"")}"
                  placeholder="${t(n("quizFieldOptExplPh"))}"
                  data-blank-expl="${s}"
                >
              </div>
            `).join("")}
        </div>
      `}if(e.type==="short_answer"){const c=e.shortAnswer||{acceptedAnswers:[],caseSensitive:!1,maxWords:0,placeholder:""};return`
        <div class="quiz-subpanel">
          <label class="quiz-field">
            <span class="quiz-field-label">${t(n("quizShortAccepted"))}</span>
            <textarea class="quiz-textarea" style="min-height:66px;" placeholder="${t(n("quizShortAcceptedPh"))}" data-short-accepted>${t((c.acceptedAnswers||[]).join(`
`))}</textarea>
          </label>
          <div class="quiz-tf-grid">
            <label class="quiz-field">
              <span class="quiz-field-label">${t(n("quizShortMaxWords"))}</span>
              <input type="number" min="0" max="50" class="quiz-input" value="${Number(c.maxWords)||0}" data-short-maxwords>
            </label>
            <label class="quiz-field">
              <span class="quiz-field-label">${t(n("quizShortPhLabel"))}</span>
              <input type="text" class="quiz-input" value="${t(c.placeholder||"")}" data-short-placeholder>
            </label>
          </div>
          <label class="quiz-check-pill">
            <input type="checkbox" ${c.caseSensitive?"checked":""} data-short-case>
            <span>${t(n("quizCaseSensitive"))}</span>
          </label>
        </div>
      `}const i=e.writing||{maxWords:Y,minWords:0,sampleAnswer:"",rubricNotes:""};return`
      <div class="quiz-subpanel">
        <div class="quiz-tf-grid">
          <label class="quiz-field">
            <span class="quiz-field-label">${t(n("quizFreeMaxWords"))}</span>
            <input type="number" min="1" max="400" class="quiz-input" value="${Math.min(Y,Number(i.maxWords)||Y)}" data-free-maxwords>
          </label>
          <label class="quiz-field">
            <span class="quiz-field-label">${t(n("quizFreeMinWords"))}</span>
            <input type="number" min="0" max="400" class="quiz-input" value="${Number(i.minWords)||0}" data-free-minwords>
          </label>
        </div>
        <label class="quiz-field">
          <span class="quiz-field-label">${t(n("quizFreeSample"))}</span>
          <textarea class="quiz-textarea" rows="4" placeholder="${t(n("quizFreeSamplePh"))}" data-free-sample>${t(i.sampleAnswer||"")}</textarea>
        </label>
        <label class="quiz-field">
          <span class="quiz-field-label">${t(n("quizFreeRubric"))}</span>
          <textarea class="quiz-textarea" rows="2" placeholder="${t(n("quizFreeRubricPh"))}" data-free-rubric>${t(i.rubricNotes||"")}</textarea>
        </label>
      </div>
    `}function Et(e){const i=I(),c=i==="en",s=(m.batchConfig||{mode:"auto"}).mode==="custom",q=ht(m,i,{includeEmptyCustom:s}),g=new Map(e.map((d,z)=>[d.id,z]));return`
      <div class="quiz-batch-mode-row">
        <button type="button" class="quiz-seg-btn ${s?"":"is-active"}" data-batch-mode="auto">${c?"Auto Batch":"Tự gom nhóm"}</button>
        <button type="button" class="quiz-seg-btn ${s?"is-active":""}" data-batch-mode="custom">${c?"Custom Batch":"Chia thủ công"}</button>
      </div>
      <div class="quiz-hint-line" style="font-size:11.5px;margin-bottom:8px;">
        ${t(s?c?"Drag questions between batches of the same type, or split large batches.":"Kéo câu hỏi sang Batch cùng dạng, hoặc bấm Tách để chia nhỏ Batch lớn.":c?"Auto-groups all questions of the same type together.":"Tự động gom tất cả câu chung dạng vào cùng 1 màn hình.")}
      </div>

      <div class="quiz-batch-rail-list">
        ${q.length===0?`<div class="quiz-hint-line">${t(n("quizNoQuestions"))}</div>`:q.map(d=>{const z=et[d.type]||et.mcq_single,w=q.filter(L=>L.type===d.type).length;return`
                    <div class="quiz-batch-card" data-batch-drop="${t(d.id)}" data-batch-drop-type="${t(d.type)}">
                      <div class="quiz-batch-card-head">
                        <span class="quiz-type-badge">${t(z.code)}</span>
                        ${s?`<input type="text" class="quiz-batch-title-inp" data-batch-title="${t(d.id)}" value="${t(d.title)}" maxlength="80">`:`<strong class="quiz-batch-card-title">${t(d.title)}</strong>`}
                        <span class="quiz-batch-count-pill">${d.questions.length}</span>
                      </div>

                      ${s?`<div class="quiz-batch-card-tools">
                              ${d.questions.length>=2?`<button type="button" class="quiz-mini-btn" data-batch-split="${t(d.id)}">${c?"Split 1/2":"Tách đôi"}</button>`:""}
                              <button type="button" class="quiz-mini-btn" data-batch-add-same="${t(d.type)}">+ Batch</button>
                              ${w>1?`<button type="button" class="quiz-mini-btn is-danger" data-batch-del="${t(d.id)}" title="${t(n("delete"))}">×</button>`:""}
                            </div>`:""}

                      <div class="quiz-batch-chips">
                        ${d.questions.length===0?`<span class="quiz-batch-empty-drop">${t(c?"Drop matching questions here":"Kéo câu cùng dạng vào đây")}</span>`:d.questions.map(L=>{const C=g.get(L.id)??0,x=C===E,u=(L.questionText||n("quizFieldPromptPh")).slice(0,34);return`
                                    <div
                                      class="quiz-batch-q-chip ${x?"is-selected":""}"
                                      ${s?'draggable="true"':""}
                                      data-batch-q-drag="${t(L.id)}"
                                      data-batch-q-type="${t(L.type)}"
                                      data-batch-from="${t(d.id)}"
                                      data-q-idx="${C}"
                                      title="${t(L.questionText||"")}"
                                    >
                                      <span class="quiz-q-num">#${String(C+1).padStart(2,"0")}</span>
                                      <span class="quiz-batch-q-snip">${t(u)}</span>
                                    </div>
                                  `}).join("")}
                      </div>
                    </div>
                  `}).join("")}
      </div>
    `}function Bt(e,i,c){var g;const o=String(c||"").trim().toLowerCase();if(!o)return!0;const s=o.match(/^#?q?-?(\d+)$/i);return s?i+1===Number(s[1])||String(i+1).includes(s[1])||String(e.id||"").toLowerCase()===o:[e.questionText,e.instruction,e.generalExplanation,(e.options||[]).map(d=>(d==null?void 0:d.text)||"").join(" "),(e.blanks||[]).flatMap(d=>(d==null?void 0:d.acceptedAnswers)||[]).join(" "),(((g=e.shortAnswer)==null?void 0:g.acceptedAnswers)||[]).join(" ")].join(" ").toLowerCase().includes(o)}function gt(e,i){if(!e||e.length===0)return`<div class="quiz-hint-line">${t(n("quizNoQuestions"))}</div>`;const c=e.map((o,s)=>({item:o,idx:s})).filter(({item:o,idx:s})=>Bt(o,s,ct));return c.length===0?`<div class="quiz-hint-line">${t(I()==="en"?"No matching questions.":"Không tìm thấy câu hỏi phù hợp.")}</div>`:c.map(({item:o,idx:s})=>{const q=et[o.type]||et.mcq_single,g=ft(o);return`
          <div class="quiz-q-item ${s===i?"is-selected":""}" data-q-idx="${s}">
            <div class="quiz-q-item-top">
              <span class="quiz-q-num">#${String(s+1).padStart(2,"0")}</span>
              <span class="quiz-q-item-top-right" style="display:inline-flex;align-items:center;gap:5px;">
                ${g.length>0?'<span class="quiz-q-warn-dot" title="Incomplete"></span>':""}
                <span class="quiz-type-badge">${t(q.code)}</span>
              </span>
            </div>
            <div class="quiz-q-snippet">${t(o.questionText||n("quizFieldPromptPh"))}</div>
            <div class="quiz-q-item-actions">
              <button type="button" class="quiz-mini-btn" data-q-move="-1" data-idx="${s}" ${s===0?"disabled":""} title="${t(n("quizMoveUp"))}">↑</button>
              <button type="button" class="quiz-mini-btn" data-q-move="1" data-idx="${s}" ${s===e.length-1?"disabled":""} title="${t(n("quizMoveDown"))}">↓</button>
              <button type="button" class="quiz-mini-btn" data-q-dup="${s}" title="${t(n("quizDuplicate"))}">⧉</button>
              <button type="button" class="quiz-mini-btn is-danger" data-q-del="${s}" title="${t(n("delete"))}">×</button>
            </div>
          </div>
        `}).join("")}function Nt(){var g;const e=m.questions||[],i=Math.max(0,Math.min(e.length-1,E));E=i;const c=e[i]||null,o=c?ft(c):[],s=I()==="en",q=ht(m,I(),{includeEmptyCustom:((g=m.batchConfig)==null?void 0:g.mode)==="custom"});return`
      <div class="quiz-editor-grid">
        <aside class="quiz-rail" aria-label="Quiz Questions">
          <div class="quiz-meta-box">
            <input type="text" class="quiz-input" id="quiz-meta-title" value="${t(m.title||"")}" placeholder="${t(n("phQuizTitle"))}">
            <input type="text" class="quiz-input" id="quiz-meta-sub" value="${t(m.subtitle||"")}" placeholder="${t(n("phQuizSub"))}" style="font-size:12.5px;padding:7px 10px;">
          </div>

          <div class="quiz-rail-tabs" role="tablist">
            <button type="button" role="tab" class="quiz-rail-tab ${dt==="questions"?"is-active":""}" data-rail-tab="questions">
              ${t(n("quizQuestionsList"))} (${e.length})
            </button>
            <button type="button" role="tab" class="quiz-rail-tab ${dt==="batches"?"is-active":""}" data-rail-tab="batches">
              Batches (${q.length})
            </button>
          </div>

          ${dt==="batches"?Et(e):`
                <div class="quiz-rail-search-wrap">
                  <input
                    type="text"
                    class="quiz-rail-search-input"
                    id="quiz-rail-search"
                    value="${t(ct)}"
                    placeholder="${t(s?"Search #number or keyword...":"Tìm số câu (#12) hoặc từ khóa...")}"
                    autocomplete="off"
                  >
                  <button type="button" class="quiz-rail-search-clear" id="quiz-rail-search-clear" ${ct?"":"hidden"} aria-label="Clear search">×</button>
                </div>

                <div class="quiz-q-list" id="quiz-q-list">
                  ${gt(e,i)}
                </div>

                <div class="quiz-add-picker">
                  <span class="quiz-rail-head">${t(n("quizAddQuestion"))}</span>
                  <div class="quiz-add-grid">
                    ${xt.map(d=>`
                      <button type="button" class="quiz-add-type-btn" data-add-qtype="${d.id}">
                        <span class="quiz-type-badge">${t(d.code)}</span>
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t(s?d.labelEn:d.labelVi)}</span>
                      </button>`).join("")}
                  </div>
                </div>
              `}
        </aside>

        <main class="quiz-editor-main">
          ${c?`
                <div class="quiz-form-header">
                  <div class="quiz-type-pills" role="group" aria-label="${t(n("quizFieldType"))}">
                    ${xt.map(d=>`
                      <button type="button" class="quiz-type-pill-btn ${c.type===d.id?"is-active":""}" data-change-qtype="${d.id}" title="${t(d.code)} - ${t(I()==="en"?d.labelEn:d.labelVi)}">
                        ${t(d.code)} · ${t(I()==="en"?d.labelEn:d.labelVi)}
                      </button>`).join("")}
                  </div>
                  <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;flex-shrink:0;padding-top:4px;">
                    <span>${t(n("quizFieldPoints"))}</span>
                    <input type="number" min="0" max="100" step="0.5" class="quiz-input" id="quiz-q-points" value="${Number(c.points)??1}" style="width:74px;padding:6px 8px;">
                  </label>
                </div>

                <div class="quiz-warn-box" id="quiz-editor-warn-box" ${o.length===0?"hidden":""}>
                  <ul>${o.map(d=>`<li>${t(n(d))}</li>`).join("")}</ul>
                </div>

                <label class="quiz-field">
                  <div class="quiz-field-row">
                    <span class="quiz-field-label">${t(n("quizFieldInstruction"))}</span>
                    <button type="button" class="quiz-mini-btn" data-edit-action="reset-instr">${t(n("quizUseDefaultInstr"))}</button>
                  </div>
                  <input type="text" class="quiz-input" id="quiz-q-instruction" value="${t(c.instruction||"")}" placeholder="${t(n("quizFieldInstructionPh"))}">
                </label>

                <label class="quiz-field">
                  <span class="quiz-field-label">${t(n("quizFieldPrompt"))}</span>
                  <textarea class="quiz-textarea" id="quiz-q-prompt" rows="3" placeholder="${t(n("quizFieldPromptPh"))}">${t(c.questionText||"")}</textarea>
                </label>

                ${Lt(c)}

                <label class="quiz-field">
                  <span class="quiz-field-label">${t(n("quizFieldGeneralExpl"))}</span>
                  <textarea class="quiz-textarea" id="quiz-q-general-expl" rows="3" placeholder="${t(n("quizFieldGeneralExplPh"))}">${t(c.generalExplanation||"")}</textarea>
                </label>
              `:`<div class="quiz-hint-line">${t(n("quizNoQuestions"))}</div>`}
        </main>
      </div>
    `}function Tt(e,i,c,o){const s=String(e.questionText||""),q=Array.isArray(e.blanks)?e.blanks:[];let g=0;const d=new Set,w=s.split(/(\[\d+\]|_{3,})/g).map(C=>{var u,h,p,v;const x=C.match(/^\[(\d+)\]$/);if(x){const $=x[1],k=q.find(G=>String(G.label)===$)||q[Number($)-1];if(!k)return t(C);d.add(k.id);const T=String(i&&i[k.id]||""),N=(h=(u=o==null?void 0:o.details)==null?void 0:u.blankResults)==null?void 0:h[k.id];return`<input type="text" class="quiz-inline-blank ${c?N?"is-correct":"is-incorrect":""}" data-prev-qid="${t(e.id)}" data-prev-blank="${t(k.id)}" value="${t(T)}" placeholder="" aria-label="Blank ${t(k.label)}" ${c?"disabled":""}>`}if(/^_{3,}$/.test(C)){const $=q[g++];if(!$)return t(C);d.add($.id);const k=String(i&&i[$.id]||""),T=(v=(p=o==null?void 0:o.details)==null?void 0:p.blankResults)==null?void 0:v[$.id];return`<input type="text" class="quiz-inline-blank ${c?T?"is-correct":"is-incorrect":""}" data-prev-qid="${t(e.id)}" data-prev-blank="${t($.id)}" value="${t(k)}" placeholder="" aria-label="Blank ${t($.label)}" ${c?"disabled":""}>`}return t(C)}),L=q.filter(C=>!d.has(C.id));return{inlineHtml:w.join(""),extraBlanks:L}}function yt(e,{isChecked:i,evalRes:c,batchMode:o=!1}){const s=_.get(e.id),q=`data-prev-qid="${t(e.id)}"`;if(e.type==="mcq_single"||e.type==="mcq_multi"||e.type==="true_false"){const x=e.type==="mcq_multi",u=e.type==="mcq_single"||e.type==="mcq_multi",h=u?qt(e.options||[],`${vt}:${j}:${e.id}`):e.options||[],p=new Set(x?Array.isArray(s)?s:[]:s?[String(s)]:[]);return`
        <div class="quiz-prompt-display">${t(e.questionText)}</div>
        <div class="quiz-preview-options">
          ${h.map((v,$)=>{const k=u?String.fromCharCode(65+$%26):v.label||"",T=p.has(v.id);let N=T?"is-selected":"";i&&(v.isCorrect?N="is-revealed-correct":T&&!v.isCorrect&&(N="is-revealed-wrong"));const P=!o&&i&&String(v.explanation||"").trim().length>0;return`
                <button type="button" class="quiz-choice-btn ${N}" ${q} data-prev-choice="${t(v.id)}" ${i?"disabled":""}>
                  <div class="quiz-choice-row">
                    <span class="quiz-opt-letter">${t(k)}</span>
                    <span>${t(v.text||"")}</span>
                  </div>
                  ${P?`<div class="quiz-sub-expl-note">${t(v.explanation)}</div>`:""}
                </button>
              `}).join("")}
        </div>
      `}if(e.type==="matching"){const x=e.matching||{shuffleRight:!0,columnA:[],columnB:[],pairs:[]},u=x.shuffleRight!==!1?qt(x.columnB,`${j}:${e.id}`):x.columnB,h=s&&typeof s=="object"?s:{};return`
        <div class="quiz-prompt-display">${t(e.questionText)}</div>
        <div class="quiz-match-preview-grid">
          <div class="quiz-match-preview-left">
            ${x.columnA.map((p,v)=>{var W,O;const $=x.pairs.find(B=>B.leftId===p.id),k=h[p.id]||"",T=(O=(W=c==null?void 0:c.details)==null?void 0:W.pairResults)==null?void 0:O[p.id],N=i?T?"is-correct":"is-incorrect":"",P=u.findIndex(B=>B.id===($==null?void 0:$.rightId)),G=P>=0?u[P]:null,A=!o&&i&&String(($==null?void 0:$.explanation)||"").trim().length>0;return`
                  <div class="quiz-match-slot ${N}">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                      <strong style="font-size:14px;">${v+1}. ${t(p.text)}</strong>
                      <select class="quiz-select" style="max-width:290px;" ${q} data-prev-match="${t(p.id)}" ${i?"disabled":""}>
                        <option value="">${t(n("quizMatchPickRight"))}</option>
                        ${u.map((B,a)=>`<option value="${t(B.id)}" ${k===B.id?"selected":""}>${String.fromCharCode(65+a)}. ${t(B.text)}</option>`).join("")}
                      </select>
                    </div>
                    ${!o&&i&&!T&&G?`<div class="quiz-hint-line" style="color:#15803D;">Correct: ${String.fromCharCode(65+P)}. ${t(G.text)}</div>`:""}
                    ${A?`<div class="quiz-sub-expl-note" style="margin-left:0;">${t($.explanation)}</div>`:""}
                  </div>
                `}).join("")}
          </div>

          <div class="quiz-match-preview-right">
            <span class="quiz-field-label">${t(n("quizMatchColB"))}</span>
            ${u.map((p,v)=>`
                <div class="quiz-match-bank-card">
                  <span class="quiz-opt-letter">${String.fromCharCode(65+v)}</span>
                  <span>${t(p.text)}</span>
                </div>
              `).join("")}
          </div>
        </div>
      `}if(e.type==="fill_blank"){const x=s&&typeof s=="object"?s:{},{inlineHtml:u,extraBlanks:h}=Tt(e,x,i,c),p=(e.blanks||[]).filter(()=>!o&&i);return`
        <div class="quiz-prompt-display">${u}</div>
        ${h.length>0?`<div class="quiz-preview-options">
                ${h.map(v=>`
                    <label class="quiz-opt-main-row">
                      <span class="quiz-opt-letter">[${t(v.label)}]</span>
                      <input type="text" class="quiz-input" ${q} data-prev-blank="${t(v.id)}" value="${t(x[v.id]||"")}" ${i?"disabled":""}>
                    </label>
                  `).join("")}
              </div>`:""}
        ${p.length>0?`<div class="quiz-subpanel">
                ${p.map(v=>{var T,N;const $=(N=(T=c==null?void 0:c.details)==null?void 0:T.blankResults)==null?void 0:N[v.id],k=String(v.explanation||"").trim().length>0;return`
                      <div class="quiz-opt-card ${$?"is-correct-marked":""}">
                        <div style="font-size:13px;">
                          <strong>[${t(v.label)}]</strong>
                          ${$?'<span style="color:#15803D;">OK</span>':`<span style="color:#DC2626;">Answer: ${t((v.acceptedAnswers||[]).join(" / "))}</span>`}
                        </div>
                        ${k?`<div class="quiz-hint-line">${t(v.explanation)}</div>`:""}
                      </div>
                    `}).join("")}
              </div>`:""}
      `}if(e.type==="short_answer"){const x=e.shortAnswer||{},u=typeof s=="string"?s:"",h=mt(u),p=Number(x.maxWords)||0,v=p>0&&h>p;return`
        <div class="quiz-prompt-display">${t(e.questionText)}</div>
        <div class="quiz-field">
          <input
            type="text"
            class="quiz-input"
            id="${o?"":"quiz-prev-short-input"}"
            ${q}
            data-prev-short="1"
            value="${t(u)}"
            placeholder="${t(x.placeholder||"Type your answer...")}"
            ${i?"disabled":""}
          >
          ${p>0?`<div class="quiz-word-counter-row">
                  <span class="quiz-word-badge ${v?"is-over":""}" data-prev-word-badge="${t(e.id)}">${t(n("quizWordsCounter",{n:h,max:p}))}</span>
                </div>`:""}
          ${!o&&i&&(c==null?void 0:c.status)!=="correct"?`<div class="quiz-hint-line" style="color:#15803D;">Accepted: ${t((x.acceptedAnswers||[]).join(" / "))}</div>`:""}
        </div>
      `}const g=e.writing||{},d=Math.min(Y,Math.max(1,Number(g.maxWords)||Y)),z=typeof s=="string"?s:"",w=mt(z),L=w>d,C=!L&&w>=Math.floor(d*.85);return`
      <div class="quiz-prompt-display">${t(e.questionText)}</div>
      <div class="quiz-field">
        <textarea
          class="quiz-textarea"
          id="${o?"":"quiz-prev-freetext-input"}"
          ${q}
          data-prev-freetext="1"
          rows="${o?"5":"7"}"
          placeholder="Write your response here (maximum ${d} words)..."
          ${i?"disabled":""}
        >${t(z)}</textarea>
        <div class="quiz-word-counter-row">
          <span class="quiz-word-badge ${L?"is-over":C?"is-near":""}" data-prev-word-badge="${t(e.id)}">
            ${t(n("quizWordsCounter",{n:w,max:d}))}
          </span>
          ${L?`<span class="quiz-hint-line" style="color:#DC2626;" data-prev-over-msg="${t(e.id)}">${t(n("quizOverLimitWarn",{max:d}))}</span>`:`<span data-prev-over-msg="${t(e.id)}"></span>`}
        </div>
      </div>
      ${!o&&i&&(g.sampleAnswer||g.rubricNotes)?`<div class="quiz-subpanel">
              ${g.sampleAnswer?`<div><strong>${t(n("quizFreeSample"))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13.5px;line-height:1.5;">${t(g.sampleAnswer)}</div></div>`:""}
              ${g.rubricNotes?`<div><strong>${t(n("quizFreeRubric"))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13px;color:var(--ink-secondary);">${t(g.rubricNotes)}</div></div>`:""}
            </div>`:""}
    `}function It(e,i){var q,g,d;const c=I()==="en",o=X===e.id,s=[];if(e.type==="mcq_single"||e.type==="mcq_multi"||e.type==="true_false")(e.type==="mcq_single"||e.type==="mcq_multi"?qt(e.options||[],`${vt}:${j}:${e.id}`):e.options||[]).forEach((w,L)=>{const C=e.type==="true_false"?w.label:String.fromCharCode(65+L%26);(w.isCorrect||String(w.explanation||"").trim())&&s.push(`<div class="quiz-acc-row ${w.isCorrect?"is-correct":""}">
              <strong>${t(C)}. ${t(w.text||"")}</strong>
              ${w.isCorrect?`<span class="quiz-acc-tag">${c?"Correct":"Đúng"}</span>`:""}
              ${w.explanation?`<div class="quiz-acc-expl">${t(w.explanation)}</div>`:""}
            </div>`)});else if(e.type==="matching"){const z=e.matching||{columnA:[],columnB:[],pairs:[]},w=z.shuffleRight!==!1?qt(z.columnB,`${j}:${e.id}`):z.columnB;z.columnA.forEach((L,C)=>{const x=z.pairs.find(p=>p.leftId===L.id),u=w.findIndex(p=>p.id===(x==null?void 0:x.rightId)),h=u>=0?w[u]:null;s.push(`<div class="quiz-acc-row is-correct">
            <strong>${C+1}. ${t(L.text)} -> ${h?`${String.fromCharCode(65+u)}. ${t(h.text)}`:""}</strong>
            ${x!=null&&x.explanation?`<div class="quiz-acc-expl">${t(x.explanation)}</div>`:""}
          </div>`)})}else e.type==="fill_blank"?(e.blanks||[]).forEach(z=>{var L,C;const w=(C=(L=i==null?void 0:i.details)==null?void 0:L.blankResults)==null?void 0:C[z.id];s.push(`<div class="quiz-acc-row ${w?"is-correct":"is-wrong"}">
            <strong>[${t(z.label)}]</strong> ${c?"Answer:":"Đáp án:"} ${t((z.acceptedAnswers||[]).join(" / "))}
            ${z.explanation?`<div class="quiz-acc-expl">${t(z.explanation)}</div>`:""}
          </div>`)}):e.type==="short_answer"?s.push(`<div class="quiz-acc-row is-correct">
          <strong>${c?"Accepted:":"Đáp án đúng:"}</strong> ${t((((q=e.shortAnswer)==null?void 0:q.acceptedAnswers)||[]).join(" / "))}
        </div>`):e.type==="free_text"&&((g=e.writing)!=null&&g.sampleAnswer&&s.push(`<div class="quiz-acc-row is-correct"><strong>${t(n("quizFreeSample"))}:</strong><div class="quiz-acc-expl" style="white-space:pre-wrap;">${t(e.writing.sampleAnswer)}</div></div>`),(d=e.writing)!=null&&d.rubricNotes&&s.push(`<div class="quiz-acc-row"><strong>${t(n("quizFreeRubric"))}:</strong><div class="quiz-acc-expl" style="white-space:pre-wrap;">${t(e.writing.rubricNotes)}</div></div>`));return String(e.generalExplanation||"").trim()&&s.push(`<div class="quiz-acc-general"><strong>${t(n("quizFieldGeneralExpl"))}:</strong> ${t(e.generalExplanation)}</div>`),`
      <div class="quiz-acc-wrap ${o?"is-open":""}">
        <button type="button" class="quiz-acc-trigger" data-batch-acc="${t(e.id)}" aria-expanded="${o}">
          <span>${c?o?"Hide Answer & Explanation":"View Answer & Explanation":o?"Ẩn Đáp án & Giải thích":"Xem Đáp án & Giải thích"}</span>
          <span class="quiz-acc-chev">${o?"▲":"▼"}</span>
        </button>
        ${o?`<div class="quiz-acc-body">${s.length>0?s.join(""):`<div class="quiz-hint-line">${c?"No extra explanation.":"Chưa có giải thích thêm."}</div>`}</div>`:""}
      </div>
    `}function _t(){var C;const e=m.questions||[],i=I()==="en";if(e.length===0)return`
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <p>${t(n("quizNoQuestions"))}</p>
            <button type="button" class="ctrl-btn is-active" data-quiz-mode="editor">${t(n("quizBackToEditor"))}</button>
          </div>
        </div>
      `;if(tt){let x=0,u=0,h=0;for(const p of e){if(p.type==="free_text"){h+=1;continue}const v=Number(p.points)>0?Number(p.points):1;u+=v;const $=M.get(p.id);$&&(x+=Number($.score)||0)}return`
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <span class="quiz-type-badge">QUIZ SUMMARY</span>
            <h2 style="margin:0;font-family:var(--font-serif);font-size:28px;">${t(n("quizSummaryTitle"))}</h2>
            <div class="quiz-summary-score">${x} / ${u}</div>
            <div class="quiz-hint-line">${t(n("quizSummaryAutoScore"))}</div>
            ${h>0?`<div class="quiz-hint-line">${t(n("quizSummaryWritingCount",{n:h}))}</div>`:""}
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              <button type="button" class="ctrl-btn is-active" data-prev-action="retry-all">${t(n("quizRetryAll"))}</button>
              <button type="button" class="ctrl-btn" data-quiz-mode="editor">${t(n("quizBackToEditor"))}</button>
            </div>
          </div>
        </div>
      `}const c=`
      <div class="quiz-preview-layout-bar">
        <div class="quiz-mode-switch" role="group" aria-label="Preview Layout">
          <button type="button" class="quiz-mode-btn ${rt==="batch"?"is-active":""}" data-prev-layout="batch">${i?"Batch View":"Làm theo Batch"}</button>
          <button type="button" class="quiz-mode-btn ${rt==="single"?"is-active":""}" data-prev-layout="single">${i?"Single View":"Từng câu"}</button>
        </div>
      </div>
    `;if(rt==="batch"){const x=ht(m,I(),{includeEmptyCustom:!1}),u=Math.max(0,Math.min(x.length-1,it));it=u;const h=x[u];if(!h)return`<div class="quiz-preview-wrap">${c}</div>`;const p=h.questions||[],v=pt.has(h.id)||p.every(A=>M.has(A.id));let $=0,k=0,T=0;for(const A of p){const W=Number(A.points)>0?Number(A.points):1;A.type!=="free_text"&&(k+=W);const O=M.get(A.id);O&&($+=Number(O.score)||0,O.status==="correct"&&(T+=1))}const N=et[h.type]||et.mcq_single,P=(A,W,{hideInstruction:O=!1}={})=>{const B=M.get(A.id)||null,a=!!B,l=Number(A.points)>0?Number(A.points):1,b=a?B.status==="correct"?n("quizStatusCorrect"):B.status==="review"?n("quizStatusReview"):n("quizStatusIncorrect"):"";return`
          <article class="quiz-batch-q-card ${O?"is-grouped-item":""} ${a?`is-${B.status}`:""}">
            <div class="quiz-batch-q-top">
              <span class="quiz-batch-q-num">${i?`Question ${W+1}`:`Câu ${W+1}`}</span>
              <div style="display:inline-flex;align-items:center;gap:8px;">
                <span class="quiz-count-chip" style="border-left:0;">${l} pt</span>
                ${a?`<span class="quiz-verdict-pill is-${B.status}">${t(b)}</span>`:""}
              </div>
            </div>
            ${!O&&A.instruction?`<div class="quiz-instruction-banner is-compact">${t(A.instruction)}</div>`:""}
            ${yt(A,{isChecked:a,evalRes:B,batchMode:!0})}
            ${a?It(A,B):""}
          </article>
        `},G=te(p);return`
        <div class="quiz-preview-wrap is-batch">
          <div class="quiz-progress-bar is-batch-nav">
            <div class="quiz-preview-top-row">
              <span class="quiz-count-chip" style="border-left:0;">Batch ${u+1} / ${x.length}</span>
              ${c}
            </div>
            <div class="quiz-batch-nav-pills">
              ${x.map((A,W)=>{const O=pt.has(A.id)||A.questions.every(B=>M.has(B.id));return`
                    <button type="button" class="quiz-batch-nav-pill ${W===u?"is-current":""} ${O?"is-checked":""}" data-prev-batch="${W}">
                      <span class="quiz-batch-nav-label">Batch ${W+1}: ${t(A.title)}</span>
                      <small>${A.questions.length}</small>
                    </button>
                  `}).join("")}
            </div>
          </div>

          <section class="quiz-batch-paper">
            <div class="quiz-batch-paper-head">
              <div>
                <div class="quiz-stage-meta" style="margin-bottom:6px;">
                  <span class="quiz-type-badge">${t(N.code)} · ${t(i?N.labelEn:N.labelVi)}</span>
                  <span class="quiz-count-chip" style="border-left:0;">${p.length} ${i?"questions":"câu"} · ${k} pt</span>
                </div>
                <h2 class="quiz-batch-paper-title">${t(h.title)}</h2>
              </div>
              <div class="quiz-batch-head-acts">
                ${v?`<button type="button" class="ctrl-btn" data-batch-action="reset-batch">${i?"Reset Batch":"Làm lại Batch"}</button>`:`<button type="button" class="ctrl-btn is-active" data-batch-action="check-batch">${i?"Check Batch":"Chấm Batch"}</button>`}
              </div>
            </div>

            ${v?`<div class="quiz-batch-score-banner">
                    <strong>${i?`Batch Result: ${T}/${p.length} correct`:`Kết quả Batch: đúng ${T}/${p.length} câu`}</strong>
                    ${k>0?`<span class="quiz-batch-score-pill">${$} / ${k} pt</span>`:""}
                  </div>`:""}

            <div class="quiz-batch-q-list">
              ${G.map(A=>{if(A.items.length>1&&A.instruction){const O=A.items[0].index+1,B=A.items[A.items.length-1].index+1,a=i?`Q${O}-${B}`:`Câu ${O}-${B}`;return`
                      <section class="quiz-batch-inst-group">
                        <div class="quiz-batch-inst-head">
                          <div class="quiz-batch-inst-text">${t(A.instruction)}</div>
                          <span class="quiz-batch-inst-range">${t(a)}</span>
                        </div>
                        <div class="quiz-batch-inst-items">
                          ${A.items.map(l=>P(l.q,l.index,{hideInstruction:!0})).join("")}
                        </div>
                      </section>
                    `}const W=A.items[0];return P(W.q,W.index,{hideInstruction:!1})}).join("")}
            </div>

            <div class="quiz-stage-footer">
              <div style="display:flex;gap:8px;">
                ${v?`<button type="button" class="ctrl-btn" data-batch-action="reset-batch">${i?"Reset Batch":"Làm lại Batch"}</button>`:`<button type="button" class="ctrl-btn is-active" data-batch-action="check-batch">${i?"Check Batch":"Chấm Batch"}</button>`}
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="ctrl-btn" data-batch-action="prev-batch" ${u===0?"disabled":""}>${i?"Prev Batch":"Batch trước"}</button>
                ${u<x.length-1?`<button type="button" class="ctrl-btn is-active" data-batch-action="next-batch">${i?"Next Batch":"Batch tiếp theo"}</button>`:`<button type="button" class="ctrl-btn is-active" data-prev-action="summary">${t(n("quizFinishSummary"))}</button>`}
              </div>
            </div>
          </section>
        </div>
      `}const o=Math.max(0,Math.min(e.length-1,F));F=o;const s=e[o],q=_.get(s.id),g=M.get(s.id)||null,d=!!g,z=Number(s.points)>0?Number(s.points):1,w=yt(s,{isChecked:d,evalRes:g,batchMode:!1}),L=s.type==="free_text"&&mt(typeof q=="string"?q:"")>Math.min(Y,Math.max(1,Number((C=s.writing)==null?void 0:C.maxWords)||Y));return`
      <div class="quiz-preview-wrap">
        <div class="quiz-progress-bar">
          <div class="quiz-progress-dots">
            ${e.map((x,u)=>{const h=M.get(x.id),p=h?h.status==="correct"?"is-correct":h.status==="incorrect"?"is-incorrect":"":"";return`<button type="button" class="quiz-dot-btn ${u===o?"is-current":""} ${p}" data-prev-jump="${u}">${u+1}</button>`}).join("")}
          </div>
          <div style="display:inline-flex;align-items:center;gap:10px;">
            <span class="quiz-count-chip" style="border-left:0;">${o+1} / ${e.length}</span>
            ${c}
          </div>
        </div>

        <article class="quiz-stage-card">
          <div class="quiz-stage-meta">
            <span class="quiz-type-badge">${t(ee(s.type))}</span>
            <span class="quiz-count-chip" style="border-left:0;">${z} pt</span>
          </div>

          ${s.instruction?`<div class="quiz-instruction-banner">${t(s.instruction)}</div>`:""}

          ${w}

          ${d?`<div class="quiz-verdict-banner is-${g.status}">
                  <span>${t(g.status==="correct"?n("quizStatusCorrect"):g.status==="review"?n("quizStatusReview"):n("quizStatusIncorrect"))}</span>
                  ${g.status!=="review"?`<span>${t(n("quizScoreLabel",{s:g.score,m:g.maxScore}))}</span>`:""}
                </div>`:""}

          ${d&&String(s.generalExplanation||"").trim()?`<div class="quiz-general-expl-card">
                  <strong>${t(n("quizFieldGeneralExpl"))}</strong>
                  <div>${t(s.generalExplanation)}</div>
                </div>`:""}

          <div class="quiz-stage-footer">
            <div style="display:flex;gap:8px;">
              ${d?`<button type="button" class="ctrl-btn" data-prev-action="reset-q">${t(n("quizResetAnswer"))}</button>`:`<button type="button" class="ctrl-btn is-active" id="quiz-prev-check-btn" data-prev-action="check" ${L?"disabled":""}>${t(n("quizCheckAnswer"))}</button>`}
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ctrl-btn" data-prev-action="prev-q" ${o===0?"disabled":""}>${t(n("quizPrevQuestion"))}</button>
              ${o<e.length-1?`<button type="button" class="ctrl-btn is-active" data-prev-action="next-q">${t(n("quizNextQuestion"))}</button>`:`<button type="button" class="ctrl-btn is-active" data-prev-action="summary">${t(n("quizFinishSummary"))}</button>`}
            </div>
          </div>
        </article>
      </div>
    `}function Mt(){var e,i,c,o,s,q,g;(e=r.querySelector('[data-action="back-library"]'))==null||e.addEventListener("click",()=>{D==null||D()}),(i=r.querySelector('[data-action="save-now"]'))==null||i.addEventListener("click",()=>{lt()}),(c=r.querySelector('[data-action="export-json"]'))==null||c.addEventListener("click",()=>{if(!m)return;const d=new Blob([JSON.stringify(m,null,2)+`
`],{type:"application/json"}),z=URL.createObjectURL(d),w=document.createElement("a");w.href=z,w.download=`${j||"quiz"}.json`,w.click(),setTimeout(()=>URL.revokeObjectURL(z),1e3)}),(o=r.querySelector("#quiz-import-input"))==null||o.addEventListener("change",async d=>{var w;const z=(w=d.currentTarget.files)==null?void 0:w[0];if(d.currentTarget.value="",!!z)try{const L=await z.text(),C=JSON.parse(L);if(!C||typeof C!="object"||!Array.isArray(C.questions)){window.alert(n("quizImportError"));return}m=Vt(C,m.title||j),E=0,F=0,_.clear(),M.clear(),await lt(),f(),window.alert(n("quizImportedOk"))}catch{window.alert(n("quizImportError"))}}),(s=r.querySelector('[data-action="toggle-lang"]'))==null||s.addEventListener("click",()=>{Kt()}),(q=r.querySelector('[data-action="open-guide"]'))==null||q.addEventListener("click",()=>{ut=!0,f()}),r.querySelectorAll('[data-action="close-guide"]').forEach(d=>{d.addEventListener("click",z=>{z.target===d&&(ut=!1,f())})}),r.querySelectorAll("[data-guide-copy]").forEach(d=>{d.addEventListener("click",async()=>{const w=d.dataset.guideCopy==="prompt"?I()==="vi"?St:At:kt;try{await navigator.clipboard.writeText(w);const L=d.textContent;d.textContent=I()==="vi"?"Đã sao chép!":"Copied!",setTimeout(()=>{J||(d.textContent=L)},1400)}catch{window.alert(w)}})}),r.querySelectorAll("[data-theme]").forEach(d=>{d.addEventListener("click",()=>{U=zt(d.dataset.theme),f()})}),(g=r.querySelector('[data-action="toggle-apollo"]'))==null||g.addEventListener("click",()=>{R==null||R.toggle()}),r.querySelectorAll("[data-quiz-mode]").forEach(d=>{d.addEventListener("click",()=>{const z=d.dataset.quizMode;z!==Z&&(Z=z,z==="preview"&&(vt=Date.now(),it=0,X=""),tt=!1,F=E,f())})}),Z==="editor"?Qt():Pt()}function Qt(){var g,d,z,w,L,C,x,u,h,p,v,$,k,T,N,P,G,A,W,O,B;const e=m.questions||[],i=e[E];if((g=r.querySelector("#quiz-meta-title"))==null||g.addEventListener("input",a=>{m.title=a.target.value;const l=r.querySelector("#quiz-topbar-title");l&&(l.textContent=m.title||j),y()}),(d=r.querySelector("#quiz-meta-sub"))==null||d.addEventListener("input",a=>{m.subtitle=a.target.value,y()}),r.querySelectorAll("[data-rail-tab]").forEach(a=>{a.addEventListener("click",()=>{dt=a.dataset.railTab==="batches"?"batches":"questions",f()})}),dt==="batches"){const a=()=>{if((!m.batchConfig||typeof m.batchConfig!="object")&&(m.batchConfig={mode:"auto",customBatches:[]}),!Array.isArray(m.batchConfig.customBatches)||m.batchConfig.customBatches.length===0)m.batchConfig.customBatches=Xt(e,I());else{const l=ht(m,I(),{includeEmptyCustom:!0});m.batchConfig.customBatches=l.map(b=>({id:b.id,title:b.title,type:b.type,questionIds:[...b.questionIds]}))}};r.querySelectorAll("[data-batch-mode]").forEach(l=>{l.addEventListener("click",()=>{(l.dataset.batchMode==="custom"?"custom":"auto")==="custom"?(a(),m.batchConfig.mode="custom"):(m.batchConfig||(m.batchConfig={mode:"auto",customBatches:[]}),m.batchConfig.mode="auto"),y(),f()})}),r.querySelectorAll("[data-batch-title]").forEach(l=>{l.addEventListener("input",()=>{a();const b=m.batchConfig.customBatches.find(S=>S.id===l.dataset.batchTitle);b&&(b.title=l.value,y())})}),r.querySelectorAll("[data-batch-split]").forEach(l=>{l.addEventListener("click",()=>{a();const b=m.batchConfig.customBatches.findIndex(jt=>jt.id===l.dataset.batchSplit);if(b<0)return;const S=m.batchConfig.customBatches[b];if(S.questionIds.length<2)return;const Q=Math.ceil(S.questionIds.length/2),V=S.questionIds.slice(0,Q),K=S.questionIds.slice(Q),nt=S.title.replace(/\s*\(\d+\)\s*$/,"").trim();S.questionIds=V,S.title=`${nt} (1)`,m.batchConfig.customBatches.splice(b+1,0,{id:`batch-${S.type}-${Date.now().toString(36)}`,title:`${nt} (2)`,type:S.type,questionIds:K}),y(),f()})}),r.querySelectorAll("[data-batch-add-same]").forEach(l=>{l.addEventListener("click",()=>{a();const b=l.dataset.batchAddSame||"mcq_single",S=et[b]||et.mcq_single,Q=I()==="en"?S.labelEn:S.labelVi,V=m.batchConfig.customBatches.filter(K=>K.type===b).length+1;m.batchConfig.customBatches.push({id:`batch-${b}-${Date.now().toString(36)}`,title:`${Q} (${V})`,type:b,questionIds:[]}),y(),f()})}),r.querySelectorAll("[data-batch-del]").forEach(l=>{l.addEventListener("click",()=>{a();const b=l.dataset.batchDel,S=m.batchConfig.customBatches.findIndex(K=>K.id===b);if(S<0)return;const Q=m.batchConfig.customBatches[S],V=m.batchConfig.customBatches.find(K=>K.id!==b&&K.type===Q.type);V&&(V.questionIds.push(...Q.questionIds),m.batchConfig.customBatches.splice(S,1),y(),f())})}),r.querySelectorAll("[data-batch-q-drag]").forEach(l=>{l.addEventListener("click",()=>{const b=Number(l.dataset.qIdx);Number.isInteger(b)&&b!==E&&(E=b,f())}),l.addEventListener("dragstart",b=>{H={qid:l.dataset.batchQDrag||"",type:l.dataset.batchQType||"",fromBatchId:l.dataset.batchFrom||""},b.dataTransfer&&(b.dataTransfer.effectAllowed="move",b.dataTransfer.setData("text/plain",H.qid)),l.classList.add("is-dragging")}),l.addEventListener("dragend",()=>{H=null,l.classList.remove("is-dragging"),r.querySelectorAll(".quiz-batch-card").forEach(b=>{b.classList.remove("is-drop-valid","is-drop-invalid")})})}),r.querySelectorAll("[data-batch-drop]").forEach(l=>{const b=l.dataset.batchDropType||"",S=l.dataset.batchDrop||"";l.addEventListener("dragover",Q=>{H&&(H.type===b?(Q.preventDefault(),l.classList.add("is-drop-valid"),l.classList.remove("is-drop-invalid")):(l.classList.add("is-drop-invalid"),l.classList.remove("is-drop-valid")))}),l.addEventListener("dragleave",()=>{l.classList.remove("is-drop-valid","is-drop-invalid")}),l.addEventListener("drop",Q=>{if(l.classList.remove("is-drop-valid","is-drop-invalid"),!H||H.type!==b||H.fromBatchId===S)return;Q.preventDefault(),a();const V=m.batchConfig.customBatches.find(nt=>nt.id===H.fromBatchId),K=m.batchConfig.customBatches.find(nt=>nt.id===S);!V||!K||(V.questionIds=V.questionIds.filter(nt=>nt!==H.qid),K.questionIds.includes(H.qid)||K.questionIds.push(H.qid),H=null,y(),f())})})}const c=()=>{r.querySelectorAll(".quiz-q-item").forEach(a=>{a.addEventListener("click",l=>{if(l.target.closest("button"))return;const b=Number(a.dataset.qIdx);Number.isInteger(b)&&b!==E&&(E=b,f())})}),r.querySelectorAll("[data-q-move]").forEach(a=>{a.addEventListener("click",l=>{l.stopPropagation();const b=Number(a.dataset.idx),S=Number(a.dataset.qMove),Q=b+S;if(Q<0||Q>=e.length)return;const[V]=e.splice(b,1);e.splice(Q,0,V),E=Q,y(),f()})}),r.querySelectorAll("[data-q-dup]").forEach(a=>{a.addEventListener("click",l=>{l.stopPropagation();const b=Number(a.dataset.qDup),S=e[b];if(!S)return;const Q=JSON.parse(JSON.stringify(S));Q.id=`q-${Date.now().toString(36)}`,e.splice(b+1,0,Q),E=b+1,y(),f()})}),r.querySelectorAll("[data-q-del]").forEach(a=>{a.addEventListener("click",l=>{l.stopPropagation();const b=Number(a.dataset.qDel);e.splice(b,1),E>=e.length&&(E=Math.max(0,e.length-1)),y(),f()})})};c();const o=r.querySelector("#quiz-rail-search"),s=r.querySelector("#quiz-rail-search-clear"),q=r.querySelector("#quiz-q-list");o==null||o.addEventListener("input",()=>{ct=o.value,s&&(s.hidden=!ct),q&&(q.innerHTML=gt(e,E),q.scrollTop=0,c())}),s==null||s.addEventListener("click",()=>{ct="",o&&(o.value=""),s.hidden=!0,q&&(q.innerHTML=gt(e,E),c()),o==null||o.focus()}),r.querySelectorAll("[data-add-qtype]").forEach(a=>{a.addEventListener("click",()=>{const l=Yt(a.dataset.addQtype,I());e.push(l),E=e.length-1,y(),f()})}),i&&(r.querySelectorAll("[data-change-qtype]").forEach(a=>{a.addEventListener("click",()=>{const l=a.dataset.changeQtype;l!==i.type&&(e[E]=Zt(i,l,I()),y(),f())})}),(z=r.querySelector("#quiz-q-points"))==null||z.addEventListener("input",a=>{i.points=Math.max(0,Number(a.target.value)||0),y()}),(w=r.querySelector('[data-edit-action="reset-instr"]'))==null||w.addEventListener("click",()=>{const a=et[i.type];i.instruction=I()==="en"?a.defaultInstructionEn:a.defaultInstructionVi,y(),f()}),(L=r.querySelector("#quiz-q-instruction"))==null||L.addEventListener("input",a=>{i.instruction=a.target.value,y()}),(C=r.querySelector("#quiz-q-prompt"))==null||C.addEventListener("input",a=>{i.questionText=a.target.value,st(E),y()}),(x=r.querySelector("#quiz-q-general-expl"))==null||x.addEventListener("input",a=>{i.generalExplanation=a.target.value,y()}),r.querySelectorAll("[data-opt-correct]").forEach(a=>{a.addEventListener("change",()=>{const l=Number(a.dataset.optCorrect);i.type==="mcq_multi"?i.options[l].isCorrect=a.checked:i.options.forEach((b,S)=>{b.isCorrect=S===l}),y(),f()})}),r.querySelectorAll("[data-opt-text]").forEach(a=>{a.addEventListener("input",()=>{const l=Number(a.dataset.optText);i.options[l].text=a.value,st(E),y()})}),r.querySelectorAll("[data-opt-expl]").forEach(a=>{a.addEventListener("input",()=>{const l=Number(a.dataset.optExpl);i.options[l].explanation=a.value,y()})}),(u=r.querySelector('[data-edit-action="add-option"]'))==null||u.addEventListener("click",()=>{const a=i.options.length;i.options.push({id:`opt-${Date.now().toString(36)}`,label:String.fromCharCode(65+a%26),text:"",isCorrect:!1,explanation:""}),y(),f()}),r.querySelectorAll('[data-edit-action="remove-option"]').forEach(a=>{a.addEventListener("click",()=>{const l=Number(a.dataset.optIdx);i.options.length<=2||(i.options.splice(l,1),i.options.forEach((b,S)=>{b.label=String.fromCharCode(65+S%26)}),y(),f())})}),r.querySelectorAll("[data-match-a-text]").forEach(a=>{a.addEventListener("input",()=>{const l=Number(a.dataset.matchAText);i.matching.columnA[l].text=a.value,st(E),y()})}),r.querySelectorAll("[data-match-b-text]").forEach(a=>{a.addEventListener("input",()=>{const l=Number(a.dataset.matchBText);i.matching.columnB[l].text=a.value,st(E),y()})}),(h=r.querySelector("[data-match-shuffle]"))==null||h.addEventListener("change",a=>{i.matching.shuffleRight=a.target.checked,y()}),(p=r.querySelector('[data-edit-action="add-match-a"]'))==null||p.addEventListener("click",()=>{var l;const a=`a-${Date.now().toString(36)}`;i.matching.columnA.push({id:a,text:""}),i.matching.pairs.push({leftId:a,rightId:((l=i.matching.columnB[0])==null?void 0:l.id)||"",explanation:""}),y(),f()}),r.querySelectorAll('[data-edit-action="remove-match-a"]').forEach(a=>{a.addEventListener("click",()=>{const l=Number(a.dataset.idx),b=i.matching.columnA.splice(l,1)[0];b&&(i.matching.pairs=i.matching.pairs.filter(S=>S.leftId!==b.id)),y(),f()})}),(v=r.querySelector('[data-edit-action="add-match-b"]'))==null||v.addEventListener("click",()=>{i.matching.columnB.push({id:`b-${Date.now().toString(36)}`,text:""}),y(),f()}),r.querySelectorAll('[data-edit-action="remove-match-b"]').forEach(a=>{a.addEventListener("click",()=>{const l=Number(a.dataset.idx),b=i.matching.columnB.splice(l,1)[0];b&&i.matching.pairs.forEach(S=>{S.rightId===b.id&&(S.rightId="")}),y(),f()})}),r.querySelectorAll("[data-match-pair-right]").forEach(a=>{a.addEventListener("change",()=>{const l=Number(a.dataset.matchPairRight);i.matching.pairs[l].rightId=a.value,st(E),y()})}),r.querySelectorAll("[data-match-pair-expl]").forEach(a=>{a.addEventListener("input",()=>{const l=Number(a.dataset.matchPairExpl);i.matching.pairs[l].explanation=a.value,y()})}),($=r.querySelector('[data-edit-action="insert-blank"]'))==null||$.addEventListener("click",()=>{const a=i.blanks.length+1;i.blanks.push({id:`blk-${Date.now().toString(36)}`,label:String(a),acceptedAnswers:[""],caseSensitive:!1,explanation:""}),i.questionText=`${i.questionText?`${i.questionText} `:""}[${a}]`,y(),f()}),(k=r.querySelector('[data-edit-action="add-blank"]'))==null||k.addEventListener("click",()=>{const a=i.blanks.length+1;i.blanks.push({id:`blk-${Date.now().toString(36)}`,label:String(a),acceptedAnswers:[""],caseSensitive:!1,explanation:""}),y(),f()}),r.querySelectorAll('[data-edit-action="remove-blank"]').forEach(a=>{a.addEventListener("click",()=>{const l=Number(a.dataset.idx);i.blanks.length<=1||(i.blanks.splice(l,1),i.blanks.forEach((b,S)=>{b.label=String(S+1)}),y(),f())})}),r.querySelectorAll("[data-blank-accepted]").forEach(a=>{a.addEventListener("input",()=>{const l=Number(a.dataset.blankAccepted);i.blanks[l].acceptedAnswers=a.value.split(/[;|]+/).map(b=>b.trim()).filter(Boolean),st(E),y()})}),r.querySelectorAll("[data-blank-case]").forEach(a=>{a.addEventListener("change",()=>{const l=Number(a.dataset.blankCase);i.blanks[l].caseSensitive=a.checked,y()})}),r.querySelectorAll("[data-blank-expl]").forEach(a=>{a.addEventListener("input",()=>{const l=Number(a.dataset.blankExpl);i.blanks[l].explanation=a.value,y()})}),(T=r.querySelector("[data-short-accepted]"))==null||T.addEventListener("input",a=>{i.shortAnswer.acceptedAnswers=a.target.value.split(/[;\n|]+/).map(l=>l.trim()).filter(Boolean),st(E),y()}),(N=r.querySelector("[data-short-maxwords]"))==null||N.addEventListener("input",a=>{i.shortAnswer.maxWords=Math.max(0,Math.min(50,Math.round(Number(a.target.value)||0))),y()}),(P=r.querySelector("[data-short-placeholder]"))==null||P.addEventListener("input",a=>{i.shortAnswer.placeholder=a.target.value,y()}),(G=r.querySelector("[data-short-case]"))==null||G.addEventListener("change",a=>{i.shortAnswer.caseSensitive=a.target.checked,y()}),(A=r.querySelector("[data-free-maxwords]"))==null||A.addEventListener("input",a=>{const l=Math.max(1,Math.min(Y,Math.round(Number(a.target.value)||Y)));i.writing.maxWords=l,st(E),y()}),(W=r.querySelector("[data-free-minwords]"))==null||W.addEventListener("input",a=>{const l=i.writing.maxWords||Y;i.writing.minWords=Math.max(0,Math.min(l,Math.round(Number(a.target.value)||0))),y()}),(O=r.querySelector("[data-free-sample]"))==null||O.addEventListener("input",a=>{i.writing.sampleAnswer=a.target.value,y()}),(B=r.querySelector("[data-free-rubric]"))==null||B.addEventListener("input",a=>{i.writing.rubricNotes=a.target.value,y()}))}function Pt(){var s,q,g,d,z,w,L,C,x;const e=m.questions||[],i=new Map(e.map(u=>[u.id,u])),c=()=>{const u=r.querySelector(".quiz-stage-scroll")||r.querySelector(".quiz-preview-wrap"),h=u?u.scrollTop:0;f();const p=r.querySelector(".quiz-stage-scroll")||r.querySelector(".quiz-preview-wrap");p&&h>0&&(p.scrollTop=h)};if(r.querySelectorAll("[data-prev-layout]").forEach(u=>{u.addEventListener("click",()=>{const h=u.dataset.prevLayout==="single"?"single":"batch";h!==rt&&(rt=h,tt=!1,X="",f())})}),r.querySelectorAll("[data-prev-jump]").forEach(u=>{u.addEventListener("click",()=>{tt=!1,F=Number(u.dataset.prevJump)||0,f()})}),r.querySelectorAll("[data-prev-batch]").forEach(u=>{u.addEventListener("click",()=>{tt=!1,it=Number(u.dataset.prevBatch)||0,X="",f()})}),(s=r.querySelector('[data-prev-action="retry-all"]'))==null||s.addEventListener("click",()=>{_.clear(),M.clear(),pt.clear(),vt=Date.now(),tt=!1,F=0,it=0,X="",f()}),tt)return;if(r.querySelectorAll("[data-prev-choice]").forEach(u=>{u.addEventListener("click",()=>{const h=u.dataset.prevQid,p=i.get(h);if(!p||M.has(p.id))return;const v=u.dataset.prevChoice;if(p.type==="mcq_multi"){const $=Array.isArray(_.get(p.id))?[..._.get(p.id)]:[],k=$.indexOf(v);k>=0?$.splice(k,1):$.push(v),_.set(p.id,$)}else _.set(p.id,v);c()})}),r.querySelectorAll("[data-prev-match]").forEach(u=>{u.addEventListener("change",()=>{const h=i.get(u.dataset.prevQid);if(!h||M.has(h.id))return;const p=_.get(h.id),v=p&&typeof p=="object"?{...p}:{};v[u.dataset.prevMatch]=u.value,_.set(h.id,v)})}),r.querySelectorAll("[data-prev-blank]").forEach(u=>{u.addEventListener("input",()=>{const h=i.get(u.dataset.prevQid);if(!h||M.has(h.id))return;const p=_.get(h.id),v=p&&typeof p=="object"?{...p}:{};v[u.dataset.prevBlank]=u.value,_.set(h.id,v)})}),r.querySelectorAll("[data-prev-short]").forEach(u=>{u.addEventListener("input",()=>{var $;const h=i.get(u.dataset.prevQid);if(!h||M.has(h.id))return;_.set(h.id,u.value);const p=Number(($=h.shortAnswer)==null?void 0:$.maxWords)||0,v=r.querySelector(`[data-prev-word-badge="${CSS.escape(h.id)}"]`);if(p>0&&v){const k=mt(u.value);v.className=`quiz-word-badge ${k>p?"is-over":""}`,v.textContent=n("quizWordsCounter",{n:k,max:p})}})}),r.querySelectorAll("[data-prev-freetext]").forEach(u=>{u.addEventListener("input",()=>{var G;const h=i.get(u.dataset.prevQid);if(!h||M.has(h.id))return;const p=u.value;_.set(h.id,p);const v=Math.min(Y,Math.max(1,Number((G=h.writing)==null?void 0:G.maxWords)||Y)),$=mt(p),k=$>v,T=!k&&$>=Math.floor(v*.85),N=r.querySelector(`[data-prev-word-badge="${CSS.escape(h.id)}"]`);N&&(N.className=`quiz-word-badge ${k?"is-over":T?"is-near":""}`,N.textContent=n("quizWordsCounter",{n:$,max:v}));const P=r.querySelector(`[data-prev-over-msg="${CSS.escape(h.id)}"]`);if(P&&(P.textContent=k?n("quizOverLimitWarn",{max:v}):"",P.className=k?"quiz-hint-line":"",P.style.color=k?"#DC2626":""),rt==="single"){const A=r.querySelector("#quiz-prev-check-btn");A&&(A.disabled=k)}})}),rt==="batch"){const u=ht(m,I(),{includeEmptyCustom:!1}),h=u[it];h&&(r.querySelectorAll('[data-batch-action="check-batch"]').forEach(p=>{p.addEventListener("click",()=>{for(const v of h.questions){const $=wt(v,_.get(v.id));M.set(v.id,$)}pt.add(h.id),X="",c()})}),r.querySelectorAll('[data-batch-action="reset-batch"]').forEach(p=>{p.addEventListener("click",()=>{for(const v of h.questions)_.delete(v.id),M.delete(v.id);pt.delete(h.id),X="",c()})})),(q=r.querySelector('[data-batch-action="prev-batch"]'))==null||q.addEventListener("click",()=>{it>0&&(it-=1,X="",f())}),(g=r.querySelector('[data-batch-action="next-batch"]'))==null||g.addEventListener("click",()=>{it<u.length-1&&(it+=1,X="",f())}),(d=r.querySelector('[data-prev-action="summary"]'))==null||d.addEventListener("click",()=>{tt=!0,f()}),r.querySelectorAll("[data-batch-acc]").forEach(p=>{p.addEventListener("click",()=>{const v=p.dataset.batchAcc||"";X=X===v?"":v,c()})});return}const o=e[F];o&&((z=r.querySelector('[data-prev-action="check"]'))==null||z.addEventListener("click",()=>{var h;const u=wt(o,_.get(o.id));if(o.type==="free_text"&&((h=u.details)!=null&&h.overWordLimit)){window.alert(n("quizOverLimitWarn",{max:u.details.maxWords}));return}M.set(o.id,u),f()}),(w=r.querySelector('[data-prev-action="reset-q"]'))==null||w.addEventListener("click",()=>{_.delete(o.id),M.delete(o.id),f()}),(L=r.querySelector('[data-prev-action="prev-q"]'))==null||L.addEventListener("click",()=>{F>0&&(F-=1,f())}),(C=r.querySelector('[data-prev-action="next-q"]'))==null||C.addEventListener("click",()=>{F<e.length-1&&(F+=1,f())}),(x=r.querySelector('[data-prev-action="summary"]'))==null||x.addEventListener("click",()=>{tt=!0,f()}))}function Wt(){if(!ut)return"";const e=I()==="vi",i=e?St:At;return`
      <div class="quiz-guide-backdrop" data-action="close-guide">
        <div class="quiz-guide-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-guide-title">
          <div class="quiz-guide-head">
            <h3 id="quiz-guide-title">${t(e?"Hướng dẫn Quiz & Nhập nhanh bằng AI":"Quiz Guide & AI Import")}</h3>
            <button type="button" class="quiz-guide-close" data-action="close-guide" aria-label="Close">×</button>
          </div>
          <div class="quiz-guide-body">
            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${t(e?"1. Cơ chế hoạt động":"1. How Quizzes Work")}</h4>
              </div>
              <ul class="quiz-guide-list">
                ${e?`<li><strong>7 dạng câu hỏi:</strong> Trắc nghiệm 1 đáp án (<code>mcq_single</code>), Trắc nghiệm nhiều đáp án (<code>mcq_multi</code>), Đúng/Sai (<code>true_false</code>), Ghép cặp (<code>matching</code>), Điền chỗ trống <code>[1]</code>, <code>[2]</code> (<code>fill_blank</code>), Trả lời ngắn (<code>short_answer</code>) và Viết tự do tối đa 400 từ (<code>free_text</code>).</li>
                       <li><strong>Editor vs Preview &amp; Practice:</strong> Bên Editor dùng để soạn câu hỏi, đặt điểm và giải thích. Chuyển sang Preview để làm thử, chấm điểm tự động và xem giải thích từng lựa chọn.</li>
                       <li><strong>Lưu &amp; Import JSON:</strong> Tự động lưu sau khi chỉnh sửa; dùng nút <strong>Import JSON</strong> trên header để nạp nguyên bộ đề từ AI hoặc file sao lưu <strong>Export JSON</strong>.</li>`:`<li><strong>7 question types:</strong> Single MCQ (<code>mcq_single</code>), Multi MCQ (<code>mcq_multi</code>), True/False (<code>true_false</code>), Matching (<code>matching</code>), Fill in the Blank <code>[1]</code>, <code>[2]</code> (<code>fill_blank</code>), Short Answer (<code>short_answer</code>), and Free Text writing up to 400 words (<code>free_text</code>).</li>
                       <li><strong>Editor vs Preview &amp; Practice:</strong> Build questions, points, and explanations in Editor; switch to Preview to test auto-grading and per-option feedback.</li>
                       <li><strong>Auto-save &amp; Import JSON:</strong> Edits auto-save cleanly; use <strong>Import JSON</strong> in the header to load an AI-generated quiz or an exported JSON backup.</li>`}
              </ul>
            </section>

            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${t(e?"2. Prompt mẫu cho AI":"2. AI Prompt Template")}</h4>
                <button type="button" class="ctrl-btn" data-guide-copy="prompt">${t("Copy Prompt")}</button>
              </div>
              <pre class="quiz-guide-code">${t(i)}</pre>
            </section>

            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${t(e?"3. JSON mẫu chuẩn (Import JSON)":"3. Sample JSON (Import JSON)")}</h4>
                <button type="button" class="ctrl-btn" data-guide-copy="json">${t("Copy JSON")}</button>
              </div>
              <pre class="quiz-guide-code">${t(kt)}</pre>
            </section>
          </div>
        </div>
      </div>
    `}function f(){var s,q;if(J)return;if(!m){r.innerHTML='<div class="quiz-shell paper-grid"><div class="quiz-loading">Loading quiz...</div></div>';return}const e=((s=r.querySelector(".quiz-q-list"))==null?void 0:s.scrollTop)??0,i=((q=r.querySelector(".quiz-batch-rail-list"))==null?void 0:q.scrollTop)??0,c=window.scrollY||0;document.title=`${m.title} - Quiz`,r.innerHTML=`
      <div class="quiz-shell paper-grid">
        ${Ct()}
        ${Z==="editor"?Nt():_t()}
        ${Wt()}
      </div>
    `;const o=()=>{if(J)return;const g=r.querySelector(".quiz-q-list");g&&e>0&&(g.scrollTop=e);const d=r.querySelector(".quiz-batch-rail-list");d&&i>0&&(d.scrollTop=i)};o(),Z==="editor"&&c>0&&window.scrollTo(0,c),requestAnimationFrame(o),Mt()}function $t(e){var i;if(e.key==="Escape"&&ut){ut=!1,f();return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault(),lt();return}if(Z==="preview"&&!tt){const c=(i=document.activeElement)==null?void 0:i.tagName;if(c==="INPUT"||c==="TEXTAREA"||c==="SELECT")return;e.key==="ArrowLeft"&&F>0?(F-=1,f()):e.key==="ArrowRight"&&m&&F<m.questions.length-1&&(F+=1,f())}}f(),window.addEventListener("keydown",$t);const Ot=Rt(()=>{J||f()});return Jt(j).then(e=>{if(!J){if(!e||!e.quiz){D==null||D();return}m=e.quiz,R==null||R.setContext({kind:"quiz",label:`Quiz · ${m.title}`,getSnapshot:()=>({mode:"quiz",slug:j,title:m.title,questionCount:m.questions.length,activeQuestion:m.questions[E]||null,questions:m.questions.map((i,c)=>({index:c+1,type:i.type,questionText:String(i.questionText||"").slice(0,120)}))}),onApplyAction:async i=>{if(!m||!i||!Array.isArray(i.questions))return!1;if(i.type==="replace_quiz_questions")return m.questions=i.questions.map(c=>JSON.parse(JSON.stringify(c))),E=0,F=0,tt=!1,_.clear(),M.clear(),await lt(),f(),!0;if(i.type==="append_quiz_questions"){const c=m.questions.length;return m.questions.push(...i.questions.map(o=>JSON.parse(JSON.stringify(o)))),E=c,await lt(),f(),!0}return!1}}),f()}}).catch(()=>{J||D==null||D()}),function(){J=!0,at&&clearTimeout(at),window.removeEventListener("keydown",$t),Ot()}}export{ae as mountQuizPresenter};
