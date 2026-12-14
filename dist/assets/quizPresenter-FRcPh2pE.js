import{a as bt,g as _t,b as Mt,o as Qt,l as Pt,s as Wt,t as s,e as t,c as _,r as Ot,T as Ft,v as ht,d as ot,Q as Y,f as qt,n as jt,h as Dt,F as U,i as Rt,j as Jt,k as lt,m as gt,p as Ht,q as Ut}from"./index-fGMOmyo5.js";function Gt(r){const P=Y[r]||Y.mcq_single;return _()==="en"?P.labelEn:P.labelVi}function pt(r,P){const W=[...r];let F=2166136261;const D=String(P||"");for(let J=0;J<D.length;J+=1)F^=D.charCodeAt(J),F=Math.imul(F,16777619);for(let J=W.length-1;J>0;J-=1){F=Math.imul(F^F>>>15,2246822519);const G=Math.abs(F)%(J+1);[W[J],W[G]]=[W[G],W[J]]}return W}const ft=`Hay tao 1 bo Quiz IELTS dang JSON thuan (khong kem giai thich ben ngoai code block) dung cho tinh nang Import JSON cua Teacher Space.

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
- Chi dung dau gach ngang chuan "-", khong dung em-dash hoac en-dash.`,$t=`Generate a pure JSON IELTS Quiz (no prose outside the JSON block) ready for Teacher Space's Import JSON feature.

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
- Use standard ASCII "-" hyphens only; never use em-dash or en-dash.`,yt=JSON.stringify({version:1,title:"Sample IELTS Mini Check",subtitle:"All 7 supported question types",questions:[{id:"q-1",type:"mcq_single",instruction:"Choose ONE correct answer (A, B, C, or D).",questionText:"She ____ in Da Nang since 2019.",points:1,options:[{id:"opt-a",label:"A",text:"has lived",isCorrect:!0,explanation:"Use present perfect with since + start point."},{id:"opt-b",label:"B",text:"lived",isCorrect:!1,explanation:"Past simple is for finished actions."},{id:"opt-c",label:"C",text:"lives",isCorrect:!1,explanation:""},{id:"opt-d",label:"D",text:"is living",isCorrect:!1,explanation:""}],generalExplanation:"Present perfect connects a past starting point to the present."},{id:"q-2",type:"mcq_multi",instruction:"Choose ALL correct answers.",questionText:"Which TWO features strengthen a Task 2 body paragraph?",points:1,options:[{id:"opt-a",label:"A",text:"Clear topic sentence",isCorrect:!0,explanation:""},{id:"opt-b",label:"B",text:"Memorized filler idioms",isCorrect:!1,explanation:""},{id:"opt-c",label:"C",text:"Logical example and result",isCorrect:!0,explanation:""}],generalExplanation:""},{id:"q-3",type:"true_false",instruction:"Decide whether the statement is TRUE or FALSE.",questionText:"Direct contradiction in IELTS Reading should be marked FALSE.",points:1,options:[{id:"true",label:"T",text:"True",isCorrect:!0,explanation:""},{id:"false",label:"F",text:"False",isCorrect:!1,explanation:""}],generalExplanation:""},{id:"q-4",type:"matching",instruction:"Match Column A with Column B.",questionText:"Match each essay part to its role.",points:1,matching:{shuffleRight:!0,columnA:[{id:"a1",text:"Thesis statement"},{id:"a2",text:"Topic sentence"}],columnB:[{id:"b1",text:"States central position in introduction"},{id:"b2",text:"States main idea of a body paragraph"}],pairs:[{leftId:"a1",rightId:"b1",explanation:""},{leftId:"a2",rightId:"b2",explanation:""}]},generalExplanation:""},{id:"q-5",type:"fill_blank",instruction:"Fill in each blank [1], [2].",questionText:"Public transport can [1] traffic congestion if people [2] buses.",points:1,blanks:[{id:"b1",label:"1",acceptedAnswers:["reduce","ease"],caseSensitive:!1,explanation:""},{id:"b2",label:"2",acceptedAnswers:["use","take"],caseSensitive:!1,explanation:""}],generalExplanation:""},{id:"q-6",type:"short_answer",instruction:"Write ONE WORD only.",questionText:"What noun describes a person who travels regularly between home and work?",points:1,shortAnswer:{acceptedAnswers:["commuter"],caseSensitive:!1,maxWords:1,placeholder:"Type answer..."},generalExplanation:""},{id:"q-7",type:"free_text",instruction:"Write a short response (max 400 words).",questionText:"Why do cities invest in metro lines?",points:1,writing:{minWords:20,maxWords:400,sampleAnswer:"Metro rail moves more passengers reliably while reducing per-capita emissions.",rubricNotes:"Mention passenger capacity and congestion relief."},generalExplanation:""}]},null,2);function Kt(r,P,{onBackToLauncher:W,apolloCopilot:F=null}){let D=!1,J=bt(_t("du-kich"));Mt();let G="editor",nt="questions",it="batch",Z=0,V="",R=null,v=null,L=0,O=0,dt=Date.now(),K=!1,rt=!1,at="saved",X=null;const T=new Map,I=new Map,ct=new Set;function ut(e,a=""){at=e;const c=r.querySelector("#quiz-save-badge");c&&(c.className=`quiz-save-badge ${e==="dirty"?"is-dirty":e==="error"?"is-error":""}`,c.textContent=e==="saving"?s("saving"):e==="dirty"?s("unsaved"):e==="error"?`${s("saveError")}${a?`: ${a}`:""}`:s("saved"))}async function st(){if(!(!v||D)){X&&(clearTimeout(X),X=null),ut("saving");try{const e=await Wt(P,v);if(D)return;e!=null&&e.quiz&&(v=e.quiz),ut("saved");const a=r.querySelector("#quiz-topbar-title");a&&(a.textContent=v.title||P);const c=r.querySelector("#quiz-topbar-count");c&&(c.textContent=s("quizQuestionsCount",{n:v.questions.length}))}catch(e){D||ut("error",(e==null?void 0:e.message)||"")}}}function z(){ut("dirty"),X&&clearTimeout(X),X=setTimeout(()=>{st()},1100)}function tt(e){var g;const a=(g=v==null?void 0:v.questions)==null?void 0:g[e];if(!a)return;const c=r.querySelector(`.quiz-q-item[data-q-idx="${e}"]`);if(!c)return;const u=c.querySelector(".quiz-q-snippet");u&&(u.textContent=a.questionText||s("quizFieldPromptPh"));const o=ht(a);let f=c.querySelector(".quiz-q-warn-dot");const y=c.querySelector(".quiz-q-item-top-right");o.length>0&&!f&&y?(f=document.createElement("span"),f.className="quiz-q-warn-dot",y.prepend(f)):o.length===0&&f&&f.remove();const l=r.querySelector("#quiz-editor-warn-box");l&&e===L&&(o.length===0?l.hidden=!0:(l.hidden=!1,l.innerHTML=`<ul>${o.map(w=>`<li>${t(s(w))}</li>`).join("")}</ul>`))}function zt(){return`
      <header class="quiz-topbar">
        <div class="quiz-topbar-left">
          <button type="button" class="ctrl-btn" data-action="back-library">${t(s("backDecks"))}</button>
          <div class="quiz-title-pill">
            <span class="quiz-title-pill-name" id="quiz-topbar-title">${t(v.title)}</span>
            <span class="quiz-count-chip" id="quiz-topbar-count">${t(s("quizQuestionsCount",{n:v.questions.length}))}</span>
          </div>
          <span class="quiz-save-badge ${at==="dirty"?"is-dirty":at==="error"?"is-error":""}" id="quiz-save-badge">
            ${t(at==="saving"?s("saving"):at==="dirty"?s("unsaved"):at==="error"?s("saveError"):s("saved"))}
          </span>
        </div>

        <div class="quiz-topbar-center">
          <div class="quiz-mode-switch" role="tablist">
            <button type="button" class="quiz-mode-btn ${G==="editor"?"is-active":""}" data-quiz-mode="editor">${t(s("quizModeEditor"))}</button>
            <button type="button" class="quiz-mode-btn ${G==="preview"?"is-active":""}" data-quiz-mode="preview">${t(s("quizModePreview"))}</button>
          </div>
        </div>

        <div class="quiz-topbar-right">
          <button type="button" class="ctrl-btn" data-action="save-now">${t(s("save"))}</button>
          <label class="ctrl-btn" style="cursor:pointer;">
            <span>${t(s("quizImportJson"))}</span>
            <input type="file" id="quiz-import-input" accept="application/json,.json" hidden>
          </label>
          <button type="button" class="ctrl-btn" data-action="export-json">${t(s("quizExportJson"))}</button>
          <button type="button" class="ctrl-btn ctrl-btn-icon" data-action="open-guide" title="${t(_()==="vi"?"Hướng dẫn Quiz & Prompt AI":"Quiz Guide & AI Prompt")}" aria-label="Quiz Guide">?</button>
          ${Ot({compact:!0,id:"quiz-lang-btn"})}
          <div class="theme-swatch-row" role="group" aria-label="Palette">
            ${Ft.map(e=>`
              <button
                type="button"
                class="theme-swatch-btn ${J===e.id?"is-active":""}"
                data-theme="${e.id}"
                style="--sw-accent: ${e.accent}; --sw-paper: ${e.paper};"
                title="${t(e.label)}"
              ></button>`).join("")}
          </div>
          <button type="button" class="ctrl-btn apollo-trigger-btn" data-action="toggle-apollo">${t(s("apolloShort"))}</button>
        </div>
      </header>
    `}function xt(e){if(e.type==="mcq_single"||e.type==="mcq_multi"){const c=e.type==="mcq_multi",u=Array.isArray(e.options)?e.options:[];return`
        <div class="quiz-subpanel">
          <div class="quiz-field-row">
            <span class="quiz-field-label">${t(c?s("quizMultiRuleHint"):s("quizTrueFalseLabel"))}</span>
            <button type="button" class="ctrl-btn" data-edit-action="add-option">${t(s("quizAddOption"))}</button>
          </div>
          ${u.map((o,f)=>`
              <div class="quiz-opt-card ${o.isCorrect?"is-correct-marked":""}" data-opt-idx="${f}">
                <div class="quiz-opt-main-row">
                  <input
                    type="${c?"checkbox":"radio"}"
                    name="correct-opt-${t(e.id)}"
                    ${o.isCorrect?"checked":""}
                    data-opt-correct="${f}"
                    title="Mark correct"
                  >
                  <span class="quiz-opt-letter">${t(o.label||String.fromCharCode(65+f))}</span>
                  <input
                    type="text"
                    class="quiz-input"
                    value="${t(o.text||"")}"
                    placeholder="Option ${t(o.label||String.fromCharCode(65+f))}"
                    data-opt-text="${f}"
                  >
                  ${u.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-option" data-opt-idx="${f}" title="${t(s("quizRemoveOption"))}">×</button>`:""}
                </div>
                <input
                  type="text"
                  class="quiz-input quiz-opt-expl-input"
                  value="${t(o.explanation||"")}"
                  placeholder="${t(s("quizFieldOptExplPh"))}"
                  data-opt-expl="${f}"
                >
              </div>
            `).join("")}
        </div>
      `}if(e.type==="true_false"){const c=Array.isArray(e.options)?e.options:[];return`
        <div class="quiz-subpanel">
          <span class="quiz-field-label">${t(s("quizTrueFalseLabel"))}</span>
          <div class="quiz-tf-grid">
            ${c.map((u,o)=>`
                <div class="quiz-opt-card ${u.isCorrect?"is-correct-marked":""}">
                  <label class="quiz-check-pill" style="font-weight:600;">
                    <input
                      type="radio"
                      name="tf-correct-${t(e.id)}"
                      ${u.isCorrect?"checked":""}
                      data-opt-correct="${o}"
                    >
                    <span>${t(u.text||(u.id==="true"?"True":"False"))}</span>
                  </label>
                  <input
                    type="text"
                    class="quiz-input quiz-opt-expl-input"
                    value="${t(u.explanation||"")}"
                    placeholder="${t(s("quizFieldOptExplPh"))}"
                    data-opt-expl="${o}"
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
                <span class="quiz-field-label">${t(s("quizMatchColA"))}</span>
                <button type="button" class="quiz-mini-btn" data-edit-action="add-match-a">${t(s("quizMatchAddLeft"))}</button>
              </div>
              ${c.columnA.map((u,o)=>`
                  <div class="quiz-match-row">
                    <span class="quiz-opt-letter">${o+1}</span>
                    <input type="text" class="quiz-input" value="${t(u.text||"")}" data-match-a-text="${o}" placeholder="Column A item ${o+1}">
                    ${c.columnA.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-match-a" data-idx="${o}">×</button>`:""}
                  </div>
                `).join("")}
            </div>

            <div class="quiz-match-col-list">
              <div class="quiz-field-row">
                <span class="quiz-field-label">${t(s("quizMatchColB"))}</span>
                <button type="button" class="quiz-mini-btn" data-edit-action="add-match-b">${t(s("quizMatchAddRight"))}</button>
              </div>
              ${c.columnB.map((u,o)=>`
                  <div class="quiz-match-row">
                    <span class="quiz-opt-letter">${String.fromCharCode(65+o)}</span>
                    <input type="text" class="quiz-input" value="${t(u.text||"")}" data-match-b-text="${o}" placeholder="Column B item ${String.fromCharCode(65+o)}">
                    ${c.columnB.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-match-b" data-idx="${o}">×</button>`:""}
                  </div>
                `).join("")}
            </div>
          </div>

          <label class="quiz-check-pill">
            <input type="checkbox" ${c.shuffleRight!==!1?"checked":""} data-match-shuffle>
            <span>${t(s("quizMatchShuffleRight"))}</span>
          </label>

          <span class="quiz-field-label">${t(s("quizMatchPairs"))}</span>
          ${c.pairs.map((u,o)=>{const f=c.columnA.find(y=>y.id===u.leftId);return`
                <div class="quiz-pair-card">
                  <div class="quiz-pair-map-row">
                    <div style="font-size:13px;font-weight:600;">${o+1}. ${t((f==null?void 0:f.text)||`Item ${o+1}`)}</div>
                    <span style="color:var(--ink-secondary);">-&gt;</span>
                    <select class="quiz-select" data-match-pair-right="${o}">
                      <option value="">${t(s("quizMatchPickRight"))}</option>
                      ${c.columnB.map((y,l)=>`<option value="${t(y.id)}" ${u.rightId===y.id?"selected":""}>${String.fromCharCode(65+l)}. ${t(y.text||`B${l+1}`)}</option>`).join("")}
                    </select>
                  </div>
                  <input
                    type="text"
                    class="quiz-input quiz-opt-expl-input"
                    value="${t(u.explanation||"")}"
                    placeholder="${t(s("quizFieldOptExplPh"))}"
                    data-match-pair-expl="${o}"
                  >
                </div>
              `}).join("")}
        </div>
      `}if(e.type==="fill_blank"){const c=Array.isArray(e.blanks)?e.blanks:[];return`
        <div class="quiz-subpanel">
          <div class="quiz-field-row">
            <span class="quiz-hint-line">${t(s("quizBlankHint"))}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="quiz-mini-btn" data-edit-action="insert-blank">${t(s("quizBlankInsertBtn",{n:c.length+1}))}</button>
              <button type="button" class="ctrl-btn" data-edit-action="add-blank">${t(s("quizBlankAddBtn"))}</button>
            </div>
          </div>
          ${c.map((u,o)=>`
              <div class="quiz-opt-card">
                <div class="quiz-opt-main-row">
                  <span class="quiz-opt-letter">[${t(u.label||String(o+1))}]</span>
                  <input
                    type="text"
                    class="quiz-input"
                    value="${t((u.acceptedAnswers||[]).join("; "))}"
                    placeholder="${t(s("quizBlankAcceptedPh"))}"
                    data-blank-accepted="${o}"
                  >
                  <label class="quiz-check-pill" style="white-space:nowrap;">
                    <input type="checkbox" ${u.caseSensitive?"checked":""} data-blank-case="${o}">
                    <span>Aa</span>
                  </label>
                  ${c.length>1?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-blank" data-idx="${o}">×</button>`:""}
                </div>
                <input
                  type="text"
                  class="quiz-input quiz-opt-expl-input"
                  value="${t(u.explanation||"")}"
                  placeholder="${t(s("quizFieldOptExplPh"))}"
                  data-blank-expl="${o}"
                >
              </div>
            `).join("")}
        </div>
      `}if(e.type==="short_answer"){const c=e.shortAnswer||{acceptedAnswers:[],caseSensitive:!1,maxWords:0,placeholder:""};return`
        <div class="quiz-subpanel">
          <label class="quiz-field">
            <span class="quiz-field-label">${t(s("quizShortAccepted"))}</span>
            <textarea class="quiz-textarea" style="min-height:66px;" placeholder="${t(s("quizShortAcceptedPh"))}" data-short-accepted>${t((c.acceptedAnswers||[]).join(`
`))}</textarea>
          </label>
          <div class="quiz-tf-grid">
            <label class="quiz-field">
              <span class="quiz-field-label">${t(s("quizShortMaxWords"))}</span>
              <input type="number" min="0" max="50" class="quiz-input" value="${Number(c.maxWords)||0}" data-short-maxwords>
            </label>
            <label class="quiz-field">
              <span class="quiz-field-label">${t(s("quizShortPhLabel"))}</span>
              <input type="text" class="quiz-input" value="${t(c.placeholder||"")}" data-short-placeholder>
            </label>
          </div>
          <label class="quiz-check-pill">
            <input type="checkbox" ${c.caseSensitive?"checked":""} data-short-case>
            <span>${t(s("quizCaseSensitive"))}</span>
          </label>
        </div>
      `}const a=e.writing||{maxWords:U,minWords:0,sampleAnswer:"",rubricNotes:""};return`
      <div class="quiz-subpanel">
        <div class="quiz-tf-grid">
          <label class="quiz-field">
            <span class="quiz-field-label">${t(s("quizFreeMaxWords"))}</span>
            <input type="number" min="1" max="400" class="quiz-input" value="${Math.min(U,Number(a.maxWords)||U)}" data-free-maxwords>
          </label>
          <label class="quiz-field">
            <span class="quiz-field-label">${t(s("quizFreeMinWords"))}</span>
            <input type="number" min="0" max="400" class="quiz-input" value="${Number(a.minWords)||0}" data-free-minwords>
          </label>
        </div>
        <label class="quiz-field">
          <span class="quiz-field-label">${t(s("quizFreeSample"))}</span>
          <textarea class="quiz-textarea" rows="4" placeholder="${t(s("quizFreeSamplePh"))}" data-free-sample>${t(a.sampleAnswer||"")}</textarea>
        </label>
        <label class="quiz-field">
          <span class="quiz-field-label">${t(s("quizFreeRubric"))}</span>
          <textarea class="quiz-textarea" rows="2" placeholder="${t(s("quizFreeRubricPh"))}" data-free-rubric>${t(a.rubricNotes||"")}</textarea>
        </label>
      </div>
    `}function wt(e){const a=_(),c=a==="en",o=(v.batchConfig||{mode:"auto"}).mode==="custom",f=ot(v,a,{includeEmptyCustom:o}),y=new Map(e.map((l,g)=>[l.id,g]));return`
      <div class="quiz-batch-mode-row">
        <button type="button" class="quiz-seg-btn ${o?"":"is-active"}" data-batch-mode="auto">${c?"Auto Batch":"Tự gom nhóm"}</button>
        <button type="button" class="quiz-seg-btn ${o?"is-active":""}" data-batch-mode="custom">${c?"Custom Batch":"Chia thủ công"}</button>
      </div>
      <div class="quiz-hint-line" style="font-size:11.5px;margin-bottom:8px;">
        ${t(o?c?"Drag questions between batches of the same type, or split large batches.":"Kéo câu hỏi sang Batch cùng dạng, hoặc bấm Tách để chia nhỏ Batch lớn.":c?"Auto-groups all questions of the same type together.":"Tự động gom tất cả câu chung dạng vào cùng 1 màn hình.")}
      </div>

      <div class="quiz-batch-rail-list">
        ${f.length===0?`<div class="quiz-hint-line">${t(s("quizNoQuestions"))}</div>`:f.map(l=>{const g=Y[l.type]||Y.mcq_single,w=f.filter(A=>A.type===l.type).length;return`
                    <div class="quiz-batch-card" data-batch-drop="${t(l.id)}" data-batch-drop-type="${t(l.type)}">
                      <div class="quiz-batch-card-head">
                        <span class="quiz-type-badge">${t(g.code)}</span>
                        ${o?`<input type="text" class="quiz-batch-title-inp" data-batch-title="${t(l.id)}" value="${t(l.title)}" maxlength="80">`:`<strong class="quiz-batch-card-title">${t(l.title)}</strong>`}
                        <span class="quiz-batch-count-pill">${l.questions.length}</span>
                      </div>

                      ${o?`<div class="quiz-batch-card-tools">
                              ${l.questions.length>=2?`<button type="button" class="quiz-mini-btn" data-batch-split="${t(l.id)}">${c?"Split 1/2":"Tách đôi"}</button>`:""}
                              <button type="button" class="quiz-mini-btn" data-batch-add-same="${t(l.type)}">+ Batch</button>
                              ${w>1?`<button type="button" class="quiz-mini-btn is-danger" data-batch-del="${t(l.id)}" title="${t(s("delete"))}">×</button>`:""}
                            </div>`:""}

                      <div class="quiz-batch-chips">
                        ${l.questions.length===0?`<span class="quiz-batch-empty-drop">${t(c?"Drop matching questions here":"Kéo câu cùng dạng vào đây")}</span>`:l.questions.map(A=>{const C=y.get(A.id)??0,S=C===L,d=(A.questionText||s("quizFieldPromptPh")).slice(0,34);return`
                                    <div
                                      class="quiz-batch-q-chip ${S?"is-selected":""}"
                                      ${o?'draggable="true"':""}
                                      data-batch-q-drag="${t(A.id)}"
                                      data-batch-q-type="${t(A.type)}"
                                      data-batch-from="${t(l.id)}"
                                      data-q-idx="${C}"
                                      title="${t(A.questionText||"")}"
                                    >
                                      <span class="quiz-q-num">#${String(C+1).padStart(2,"0")}</span>
                                      <span class="quiz-batch-q-snip">${t(d)}</span>
                                    </div>
                                  `}).join("")}
                      </div>
                    </div>
                  `}).join("")}
      </div>
    `}function St(){var y;const e=v.questions||[],a=Math.max(0,Math.min(e.length-1,L));L=a;const c=e[a]||null,u=c?ht(c):[],o=_()==="en",f=ot(v,_(),{includeEmptyCustom:((y=v.batchConfig)==null?void 0:y.mode)==="custom"});return`
      <div class="quiz-editor-grid">
        <aside class="quiz-rail" aria-label="Quiz Questions">
          <div class="quiz-meta-box">
            <input type="text" class="quiz-input" id="quiz-meta-title" value="${t(v.title||"")}" placeholder="${t(s("phQuizTitle"))}">
            <input type="text" class="quiz-input" id="quiz-meta-sub" value="${t(v.subtitle||"")}" placeholder="${t(s("phQuizSub"))}" style="font-size:12.5px;padding:7px 10px;">
          </div>

          <div class="quiz-rail-tabs" role="tablist">
            <button type="button" role="tab" class="quiz-rail-tab ${nt==="questions"?"is-active":""}" data-rail-tab="questions">
              ${t(s("quizQuestionsList"))} (${e.length})
            </button>
            <button type="button" role="tab" class="quiz-rail-tab ${nt==="batches"?"is-active":""}" data-rail-tab="batches">
              Batches (${f.length})
            </button>
          </div>

          ${nt==="batches"?wt(e):`
                <div class="quiz-q-list">
                  ${e.length===0?`<div class="quiz-hint-line">${t(s("quizNoQuestions"))}</div>`:e.map((l,g)=>{const w=Y[l.type]||Y.mcq_single,A=ht(l);return`
                              <div class="quiz-q-item ${g===a?"is-selected":""}" data-q-idx="${g}">
                                <div class="quiz-q-item-top">
                                  <span class="quiz-q-num">#${String(g+1).padStart(2,"0")}</span>
                                  <span class="quiz-q-item-top-right" style="display:inline-flex;align-items:center;gap:5px;">
                                    ${A.length>0?'<span class="quiz-q-warn-dot" title="Incomplete"></span>':""}
                                    <span class="quiz-type-badge">${t(w.code)}</span>
                                  </span>
                                </div>
                                <div class="quiz-q-snippet">${t(l.questionText||s("quizFieldPromptPh"))}</div>
                                <div class="quiz-q-item-actions">
                                  <button type="button" class="quiz-mini-btn" data-q-move="-1" data-idx="${g}" ${g===0?"disabled":""} title="${t(s("quizMoveUp"))}">↑</button>
                                  <button type="button" class="quiz-mini-btn" data-q-move="1" data-idx="${g}" ${g===e.length-1?"disabled":""} title="${t(s("quizMoveDown"))}">↓</button>
                                  <button type="button" class="quiz-mini-btn" data-q-dup="${g}" title="${t(s("quizDuplicate"))}">⧉</button>
                                  <button type="button" class="quiz-mini-btn is-danger" data-q-del="${g}" title="${t(s("delete"))}">×</button>
                                </div>
                              </div>
                            `}).join("")}
                </div>

                <div class="quiz-add-picker">
                  <span class="quiz-rail-head">${t(s("quizAddQuestion"))}</span>
                  <div class="quiz-add-grid">
                    ${qt.map(l=>`
                      <button type="button" class="quiz-add-type-btn" data-add-qtype="${l.id}">
                        <span class="quiz-type-badge">${t(l.code)}</span>
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t(o?l.labelEn:l.labelVi)}</span>
                      </button>`).join("")}
                  </div>
                </div>
              `}
        </aside>

        <main class="quiz-editor-main">
          ${c?`
                <div class="quiz-form-header">
                  <div class="quiz-type-pills" role="group" aria-label="${t(s("quizFieldType"))}">
                    ${qt.map(l=>`
                      <button type="button" class="quiz-type-pill-btn ${c.type===l.id?"is-active":""}" data-change-qtype="${l.id}">
                        ${t(l.code)} · ${t(_()==="en"?l.labelEn:l.labelVi)}
                      </button>`).join("")}
                  </div>
                  <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;">
                    <span>${t(s("quizFieldPoints"))}</span>
                    <input type="number" min="0" max="100" step="0.5" class="quiz-input" id="quiz-q-points" value="${Number(c.points)??1}" style="width:74px;padding:6px 8px;">
                  </label>
                </div>

                <div class="quiz-warn-box" id="quiz-editor-warn-box" ${u.length===0?"hidden":""}>
                  <ul>${u.map(l=>`<li>${t(s(l))}</li>`).join("")}</ul>
                </div>

                <label class="quiz-field">
                  <div class="quiz-field-row">
                    <span class="quiz-field-label">${t(s("quizFieldInstruction"))}</span>
                    <button type="button" class="quiz-mini-btn" data-edit-action="reset-instr">${t(s("quizUseDefaultInstr"))}</button>
                  </div>
                  <input type="text" class="quiz-input" id="quiz-q-instruction" value="${t(c.instruction||"")}" placeholder="${t(s("quizFieldInstructionPh"))}">
                </label>

                <label class="quiz-field">
                  <span class="quiz-field-label">${t(s("quizFieldPrompt"))}</span>
                  <textarea class="quiz-textarea" id="quiz-q-prompt" rows="3" placeholder="${t(s("quizFieldPromptPh"))}">${t(c.questionText||"")}</textarea>
                </label>

                ${xt(c)}

                <label class="quiz-field">
                  <span class="quiz-field-label">${t(s("quizFieldGeneralExpl"))}</span>
                  <textarea class="quiz-textarea" id="quiz-q-general-expl" rows="3" placeholder="${t(s("quizFieldGeneralExplPh"))}">${t(c.generalExplanation||"")}</textarea>
                </label>
              `:`<div class="quiz-hint-line">${t(s("quizNoQuestions"))}</div>`}
        </main>
      </div>
    `}function At(e,a,c,u){const o=String(e.questionText||""),f=Array.isArray(e.blanks)?e.blanks:[];let y=0;const l=new Set,w=o.split(/(\[\d+\]|_{3,})/g).map(C=>{var d,m,h,b;const S=C.match(/^\[(\d+)\]$/);if(S){const x=S[1],k=f.find(H=>String(H.label)===x)||f[Number(x)-1];if(!k)return t(C);l.add(k.id);const N=String(a&&a[k.id]||""),B=(m=(d=u==null?void 0:u.details)==null?void 0:d.blankResults)==null?void 0:m[k.id];return`<input type="text" class="quiz-inline-blank ${c?B?"is-correct":"is-incorrect":""}" data-prev-qid="${t(e.id)}" data-prev-blank="${t(k.id)}" value="${t(N)}" placeholder="[${t(k.label)}]" ${c?"disabled":""}>`}if(/^_{3,}$/.test(C)){const x=f[y++];if(!x)return t(C);l.add(x.id);const k=String(a&&a[x.id]||""),N=(b=(h=u==null?void 0:u.details)==null?void 0:h.blankResults)==null?void 0:b[x.id];return`<input type="text" class="quiz-inline-blank ${c?N?"is-correct":"is-incorrect":""}" data-prev-qid="${t(e.id)}" data-prev-blank="${t(x.id)}" value="${t(k)}" placeholder="[${t(x.label)}]" ${c?"disabled":""}>`}return t(C)}),A=f.filter(C=>!l.has(C.id));return{inlineHtml:w.join(""),extraBlanks:A}}function mt(e,{isChecked:a,evalRes:c,batchMode:u=!1}){const o=T.get(e.id),f=`data-prev-qid="${t(e.id)}"`;if(e.type==="mcq_single"||e.type==="mcq_multi"||e.type==="true_false"){const S=e.type==="mcq_multi",d=e.type==="mcq_single"||e.type==="mcq_multi",m=d?pt(e.options||[],`${dt}:${P}:${e.id}`):e.options||[],h=new Set(S?Array.isArray(o)?o:[]:o?[String(o)]:[]);return`
        <div class="quiz-prompt-display">${t(e.questionText)}</div>
        <div class="quiz-preview-options">
          ${m.map((b,x)=>{const k=d?String.fromCharCode(65+x%26):b.label||"",N=h.has(b.id);let B=N?"is-selected":"";a&&(b.isCorrect?B="is-revealed-correct":N&&!b.isCorrect&&(B="is-revealed-wrong"));const M=!u&&a&&String(b.explanation||"").trim().length>0;return`
                <button type="button" class="quiz-choice-btn ${B}" ${f} data-prev-choice="${t(b.id)}" ${a?"disabled":""}>
                  <div class="quiz-choice-row">
                    <span class="quiz-opt-letter">${t(k)}</span>
                    <span>${t(b.text||"")}</span>
                  </div>
                  ${M?`<div class="quiz-sub-expl-note">${t(b.explanation)}</div>`:""}
                </button>
              `}).join("")}
        </div>
      `}if(e.type==="matching"){const S=e.matching||{shuffleRight:!0,columnA:[],columnB:[],pairs:[]},d=S.shuffleRight!==!1?pt(S.columnB,`${P}:${e.id}`):S.columnB,m=o&&typeof o=="object"?o:{};return`
        <div class="quiz-prompt-display">${t(e.questionText)}</div>
        <div class="quiz-match-preview-grid">
          <div class="quiz-match-preview-left">
            ${S.columnA.map((h,b)=>{var n,p;const x=S.pairs.find(q=>q.leftId===h.id),k=m[h.id]||"",N=(p=(n=c==null?void 0:c.details)==null?void 0:n.pairResults)==null?void 0:p[h.id],B=a?N?"is-correct":"is-incorrect":"",M=d.findIndex(q=>q.id===(x==null?void 0:x.rightId)),H=M>=0?d[M]:null,i=!u&&a&&String((x==null?void 0:x.explanation)||"").trim().length>0;return`
                  <div class="quiz-match-slot ${B}">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                      <strong style="font-size:14px;">${b+1}. ${t(h.text)}</strong>
                      <select class="quiz-select" style="max-width:290px;" ${f} data-prev-match="${t(h.id)}" ${a?"disabled":""}>
                        <option value="">${t(s("quizMatchPickRight"))}</option>
                        ${d.map((q,E)=>`<option value="${t(q.id)}" ${k===q.id?"selected":""}>${String.fromCharCode(65+E)}. ${t(q.text)}</option>`).join("")}
                      </select>
                    </div>
                    ${!u&&a&&!N&&H?`<div class="quiz-hint-line" style="color:#15803D;">Correct: ${String.fromCharCode(65+M)}. ${t(H.text)}</div>`:""}
                    ${i?`<div class="quiz-sub-expl-note" style="margin-left:0;">${t(x.explanation)}</div>`:""}
                  </div>
                `}).join("")}
          </div>

          <div class="quiz-match-preview-right">
            <span class="quiz-field-label">${t(s("quizMatchColB"))}</span>
            ${d.map((h,b)=>`
                <div class="quiz-match-bank-card">
                  <span class="quiz-opt-letter">${String.fromCharCode(65+b)}</span>
                  <span>${t(h.text)}</span>
                </div>
              `).join("")}
          </div>
        </div>
      `}if(e.type==="fill_blank"){const S=o&&typeof o=="object"?o:{},{inlineHtml:d,extraBlanks:m}=At(e,S,a,c),h=(e.blanks||[]).filter(()=>!u&&a);return`
        <div class="quiz-prompt-display">${d}</div>
        ${m.length>0?`<div class="quiz-preview-options">
                ${m.map(b=>`
                    <label class="quiz-opt-main-row">
                      <span class="quiz-opt-letter">[${t(b.label)}]</span>
                      <input type="text" class="quiz-input" ${f} data-prev-blank="${t(b.id)}" value="${t(S[b.id]||"")}" ${a?"disabled":""}>
                    </label>
                  `).join("")}
              </div>`:""}
        ${h.length>0?`<div class="quiz-subpanel">
                ${h.map(b=>{var N,B;const x=(B=(N=c==null?void 0:c.details)==null?void 0:N.blankResults)==null?void 0:B[b.id],k=String(b.explanation||"").trim().length>0;return`
                      <div class="quiz-opt-card ${x?"is-correct-marked":""}">
                        <div style="font-size:13px;">
                          <strong>[${t(b.label)}]</strong>
                          ${x?'<span style="color:#15803D;">OK</span>':`<span style="color:#DC2626;">Answer: ${t((b.acceptedAnswers||[]).join(" / "))}</span>`}
                        </div>
                        ${k?`<div class="quiz-hint-line">${t(b.explanation)}</div>`:""}
                      </div>
                    `}).join("")}
              </div>`:""}
      `}if(e.type==="short_answer"){const S=e.shortAnswer||{},d=typeof o=="string"?o:"",m=lt(d),h=Number(S.maxWords)||0,b=h>0&&m>h;return`
        <div class="quiz-prompt-display">${t(e.questionText)}</div>
        <div class="quiz-field">
          <input
            type="text"
            class="quiz-input"
            id="${u?"":"quiz-prev-short-input"}"
            ${f}
            data-prev-short="1"
            value="${t(d)}"
            placeholder="${t(S.placeholder||"Type your answer...")}"
            ${a?"disabled":""}
          >
          ${h>0?`<div class="quiz-word-counter-row">
                  <span class="quiz-word-badge ${b?"is-over":""}" data-prev-word-badge="${t(e.id)}">${t(s("quizWordsCounter",{n:m,max:h}))}</span>
                </div>`:""}
          ${!u&&a&&(c==null?void 0:c.status)!=="correct"?`<div class="quiz-hint-line" style="color:#15803D;">Accepted: ${t((S.acceptedAnswers||[]).join(" / "))}</div>`:""}
        </div>
      `}const y=e.writing||{},l=Math.min(U,Math.max(1,Number(y.maxWords)||U)),g=typeof o=="string"?o:"",w=lt(g),A=w>l,C=!A&&w>=Math.floor(l*.85);return`
      <div class="quiz-prompt-display">${t(e.questionText)}</div>
      <div class="quiz-field">
        <textarea
          class="quiz-textarea"
          id="${u?"":"quiz-prev-freetext-input"}"
          ${f}
          data-prev-freetext="1"
          rows="${u?"5":"7"}"
          placeholder="Write your response here (maximum ${l} words)..."
          ${a?"disabled":""}
        >${t(g)}</textarea>
        <div class="quiz-word-counter-row">
          <span class="quiz-word-badge ${A?"is-over":C?"is-near":""}" data-prev-word-badge="${t(e.id)}">
            ${t(s("quizWordsCounter",{n:w,max:l}))}
          </span>
          ${A?`<span class="quiz-hint-line" style="color:#DC2626;" data-prev-over-msg="${t(e.id)}">${t(s("quizOverLimitWarn",{max:l}))}</span>`:`<span data-prev-over-msg="${t(e.id)}"></span>`}
        </div>
      </div>
      ${!u&&a&&(y.sampleAnswer||y.rubricNotes)?`<div class="quiz-subpanel">
              ${y.sampleAnswer?`<div><strong>${t(s("quizFreeSample"))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13.5px;line-height:1.5;">${t(y.sampleAnswer)}</div></div>`:""}
              ${y.rubricNotes?`<div><strong>${t(s("quizFreeRubric"))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13px;color:var(--ink-secondary);">${t(y.rubricNotes)}</div></div>`:""}
            </div>`:""}
    `}function kt(e,a){var f,y,l;const c=_()==="en",u=V===e.id,o=[];if(e.type==="mcq_single"||e.type==="mcq_multi"||e.type==="true_false")(e.type==="mcq_single"||e.type==="mcq_multi"?pt(e.options||[],`${dt}:${P}:${e.id}`):e.options||[]).forEach((w,A)=>{const C=e.type==="true_false"?w.label:String.fromCharCode(65+A%26);(w.isCorrect||String(w.explanation||"").trim())&&o.push(`<div class="quiz-acc-row ${w.isCorrect?"is-correct":""}">
              <strong>${t(C)}. ${t(w.text||"")}</strong>
              ${w.isCorrect?`<span class="quiz-acc-tag">${c?"Correct":"Đúng"}</span>`:""}
              ${w.explanation?`<div class="quiz-acc-expl">${t(w.explanation)}</div>`:""}
            </div>`)});else if(e.type==="matching"){const g=e.matching||{columnA:[],columnB:[],pairs:[]},w=g.shuffleRight!==!1?pt(g.columnB,`${P}:${e.id}`):g.columnB;g.columnA.forEach((A,C)=>{const S=g.pairs.find(h=>h.leftId===A.id),d=w.findIndex(h=>h.id===(S==null?void 0:S.rightId)),m=d>=0?w[d]:null;o.push(`<div class="quiz-acc-row is-correct">
            <strong>${C+1}. ${t(A.text)} -> ${m?`${String.fromCharCode(65+d)}. ${t(m.text)}`:""}</strong>
            ${S!=null&&S.explanation?`<div class="quiz-acc-expl">${t(S.explanation)}</div>`:""}
          </div>`)})}else e.type==="fill_blank"?(e.blanks||[]).forEach(g=>{var A,C;const w=(C=(A=a==null?void 0:a.details)==null?void 0:A.blankResults)==null?void 0:C[g.id];o.push(`<div class="quiz-acc-row ${w?"is-correct":"is-wrong"}">
            <strong>[${t(g.label)}]</strong> ${c?"Answer:":"Đáp án:"} ${t((g.acceptedAnswers||[]).join(" / "))}
            ${g.explanation?`<div class="quiz-acc-expl">${t(g.explanation)}</div>`:""}
          </div>`)}):e.type==="short_answer"?o.push(`<div class="quiz-acc-row is-correct">
          <strong>${c?"Accepted:":"Đáp án đúng:"}</strong> ${t((((f=e.shortAnswer)==null?void 0:f.acceptedAnswers)||[]).join(" / "))}
        </div>`):e.type==="free_text"&&((y=e.writing)!=null&&y.sampleAnswer&&o.push(`<div class="quiz-acc-row is-correct"><strong>${t(s("quizFreeSample"))}:</strong><div class="quiz-acc-expl" style="white-space:pre-wrap;">${t(e.writing.sampleAnswer)}</div></div>`),(l=e.writing)!=null&&l.rubricNotes&&o.push(`<div class="quiz-acc-row"><strong>${t(s("quizFreeRubric"))}:</strong><div class="quiz-acc-expl" style="white-space:pre-wrap;">${t(e.writing.rubricNotes)}</div></div>`));return String(e.generalExplanation||"").trim()&&o.push(`<div class="quiz-acc-general"><strong>${t(s("quizFieldGeneralExpl"))}:</strong> ${t(e.generalExplanation)}</div>`),`
      <div class="quiz-acc-wrap ${u?"is-open":""}">
        <button type="button" class="quiz-acc-trigger" data-batch-acc="${t(e.id)}" aria-expanded="${u}">
          <span>${c?u?"Hide Answer & Explanation":"View Answer & Explanation":u?"Ẩn Đáp án & Giải thích":"Xem Đáp án & Giải thích"}</span>
          <span class="quiz-acc-chev">${u?"▲":"▼"}</span>
        </button>
        ${u?`<div class="quiz-acc-body">${o.length>0?o.join(""):`<div class="quiz-hint-line">${c?"No extra explanation.":"Chưa có giải thích thêm."}</div>`}</div>`:""}
      </div>
    `}function Ct(){var C;const e=v.questions||[],a=_()==="en";if(e.length===0)return`
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <p>${t(s("quizNoQuestions"))}</p>
            <button type="button" class="ctrl-btn is-active" data-quiz-mode="editor">${t(s("quizBackToEditor"))}</button>
          </div>
        </div>
      `;if(K){let S=0,d=0,m=0;for(const h of e){if(h.type==="free_text"){m+=1;continue}const b=Number(h.points)>0?Number(h.points):1;d+=b;const x=I.get(h.id);x&&(S+=Number(x.score)||0)}return`
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <span class="quiz-type-badge">QUIZ SUMMARY</span>
            <h2 style="margin:0;font-family:var(--font-serif);font-size:28px;">${t(s("quizSummaryTitle"))}</h2>
            <div class="quiz-summary-score">${S} / ${d}</div>
            <div class="quiz-hint-line">${t(s("quizSummaryAutoScore"))}</div>
            ${m>0?`<div class="quiz-hint-line">${t(s("quizSummaryWritingCount",{n:m}))}</div>`:""}
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              <button type="button" class="ctrl-btn is-active" data-prev-action="retry-all">${t(s("quizRetryAll"))}</button>
              <button type="button" class="ctrl-btn" data-quiz-mode="editor">${t(s("quizBackToEditor"))}</button>
            </div>
          </div>
        </div>
      `}const c=`
      <div class="quiz-preview-layout-bar">
        <div class="quiz-mode-switch" role="group" aria-label="Preview Layout">
          <button type="button" class="quiz-mode-btn ${it==="batch"?"is-active":""}" data-prev-layout="batch">${a?"Batch View":"Làm theo Batch"}</button>
          <button type="button" class="quiz-mode-btn ${it==="single"?"is-active":""}" data-prev-layout="single">${a?"Single View":"Từng câu"}</button>
        </div>
      </div>
    `;if(it==="batch"){const S=ot(v,_(),{includeEmptyCustom:!1}),d=Math.max(0,Math.min(S.length-1,Z));Z=d;const m=S[d];if(!m)return`<div class="quiz-preview-wrap">${c}</div>`;const h=m.questions||[],b=ct.has(m.id)||h.every(i=>I.has(i.id));let x=0,k=0,N=0;for(const i of h){const n=Number(i.points)>0?Number(i.points):1;i.type!=="free_text"&&(k+=n);const p=I.get(i.id);p&&(x+=Number(p.score)||0,p.status==="correct"&&(N+=1))}const B=Y[m.type]||Y.mcq_single,M=(i,n,{hideInstruction:p=!1}={})=>{const q=I.get(i.id)||null,E=!!q,Q=Number(i.points)>0?Number(i.points):1,j=E?q.status==="correct"?s("quizStatusCorrect"):q.status==="review"?s("quizStatusReview"):s("quizStatusIncorrect"):"";return`
          <article class="quiz-batch-q-card ${p?"is-grouped-item":""} ${E?`is-${q.status}`:""}">
            <div class="quiz-batch-q-top">
              <span class="quiz-batch-q-num">${a?`Question ${n+1}`:`Câu ${n+1}`}</span>
              <div style="display:inline-flex;align-items:center;gap:8px;">
                <span class="quiz-count-chip" style="border-left:0;">${Q} pt</span>
                ${E?`<span class="quiz-verdict-pill is-${q.status}">${t(j)}</span>`:""}
              </div>
            </div>
            ${!p&&i.instruction?`<div class="quiz-instruction-banner is-compact">${t(i.instruction)}</div>`:""}
            ${mt(i,{isChecked:E,evalRes:q,batchMode:!0})}
            ${E?kt(i,q):""}
          </article>
        `},H=Ut(h);return`
        <div class="quiz-preview-wrap is-batch">
          <div class="quiz-progress-bar">
            <div class="quiz-batch-nav-pills">
              ${S.map((i,n)=>{const p=ct.has(i.id)||i.questions.every(q=>I.has(q.id));return`
                    <button type="button" class="quiz-batch-nav-pill ${n===d?"is-current":""} ${p?"is-checked":""}" data-prev-batch="${n}">
                      <span>Batch ${n+1}: ${t(i.title)}</span>
                      <small>${i.questions.length}</small>
                    </button>
                  `}).join("")}
            </div>
            ${c}
          </div>

          <section class="quiz-batch-paper">
            <div class="quiz-batch-paper-head">
              <div>
                <div class="quiz-stage-meta" style="margin-bottom:6px;">
                  <span class="quiz-type-badge">${t(B.code)} · ${t(a?B.labelEn:B.labelVi)}</span>
                  <span class="quiz-count-chip" style="border-left:0;">${h.length} ${a?"questions":"câu"} · ${k} pt</span>
                </div>
                <h2 class="quiz-batch-paper-title">${t(m.title)}</h2>
              </div>
              <div class="quiz-batch-head-acts">
                ${b?`<button type="button" class="ctrl-btn" data-batch-action="reset-batch">${a?"Reset Batch":"Làm lại Batch"}</button>`:`<button type="button" class="ctrl-btn is-active" data-batch-action="check-batch">${a?"Check Batch":"Chấm Batch"}</button>`}
              </div>
            </div>

            ${b?`<div class="quiz-batch-score-banner">
                    <strong>${a?`Batch Result: ${N}/${h.length} correct`:`Kết quả Batch: đúng ${N}/${h.length} câu`}</strong>
                    ${k>0?`<span class="quiz-batch-score-pill">${x} / ${k} pt</span>`:""}
                  </div>`:""}

            <div class="quiz-batch-q-list">
              ${H.map(i=>{if(i.items.length>1&&i.instruction){const p=i.items[0].index+1,q=i.items[i.items.length-1].index+1,E=a?`Q${p}-${q}`:`Câu ${p}-${q}`;return`
                      <section class="quiz-batch-inst-group">
                        <div class="quiz-batch-inst-head">
                          <div class="quiz-batch-inst-text">${t(i.instruction)}</div>
                          <span class="quiz-batch-inst-range">${t(E)}</span>
                        </div>
                        <div class="quiz-batch-inst-items">
                          ${i.items.map(Q=>M(Q.q,Q.index,{hideInstruction:!0})).join("")}
                        </div>
                      </section>
                    `}const n=i.items[0];return M(n.q,n.index,{hideInstruction:!1})}).join("")}
            </div>

            <div class="quiz-stage-footer">
              <div style="display:flex;gap:8px;">
                ${b?`<button type="button" class="ctrl-btn" data-batch-action="reset-batch">${a?"Reset Batch":"Làm lại Batch"}</button>`:`<button type="button" class="ctrl-btn is-active" data-batch-action="check-batch">${a?"Check Batch":"Chấm Batch"}</button>`}
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="ctrl-btn" data-batch-action="prev-batch" ${d===0?"disabled":""}>${a?"Prev Batch":"Batch trước"}</button>
                ${d<S.length-1?`<button type="button" class="ctrl-btn is-active" data-batch-action="next-batch">${a?"Next Batch":"Batch tiếp theo"}</button>`:`<button type="button" class="ctrl-btn is-active" data-prev-action="summary">${t(s("quizFinishSummary"))}</button>`}
              </div>
            </div>
          </section>
        </div>
      `}const u=Math.max(0,Math.min(e.length-1,O));O=u;const o=e[u],f=T.get(o.id),y=I.get(o.id)||null,l=!!y,g=Number(o.points)>0?Number(o.points):1,w=mt(o,{isChecked:l,evalRes:y,batchMode:!1}),A=o.type==="free_text"&&lt(typeof f=="string"?f:"")>Math.min(U,Math.max(1,Number((C=o.writing)==null?void 0:C.maxWords)||U));return`
      <div class="quiz-preview-wrap">
        <div class="quiz-progress-bar">
          <div class="quiz-progress-dots">
            ${e.map((S,d)=>{const m=I.get(S.id),h=m?m.status==="correct"?"is-correct":m.status==="incorrect"?"is-incorrect":"":"";return`<button type="button" class="quiz-dot-btn ${d===u?"is-current":""} ${h}" data-prev-jump="${d}">${d+1}</button>`}).join("")}
          </div>
          <div style="display:inline-flex;align-items:center;gap:10px;">
            <span class="quiz-count-chip" style="border-left:0;">${u+1} / ${e.length}</span>
            ${c}
          </div>
        </div>

        <article class="quiz-stage-card">
          <div class="quiz-stage-meta">
            <span class="quiz-type-badge">${t(Gt(o.type))}</span>
            <span class="quiz-count-chip" style="border-left:0;">${g} pt</span>
          </div>

          ${o.instruction?`<div class="quiz-instruction-banner">${t(o.instruction)}</div>`:""}

          ${w}

          ${l?`<div class="quiz-verdict-banner is-${y.status}">
                  <span>${t(y.status==="correct"?s("quizStatusCorrect"):y.status==="review"?s("quizStatusReview"):s("quizStatusIncorrect"))}</span>
                  ${y.status!=="review"?`<span>${t(s("quizScoreLabel",{s:y.score,m:y.maxScore}))}</span>`:""}
                </div>`:""}

          ${l&&String(o.generalExplanation||"").trim()?`<div class="quiz-general-expl-card">
                  <strong>${t(s("quizFieldGeneralExpl"))}</strong>
                  <div>${t(o.generalExplanation)}</div>
                </div>`:""}

          <div class="quiz-stage-footer">
            <div style="display:flex;gap:8px;">
              ${l?`<button type="button" class="ctrl-btn" data-prev-action="reset-q">${t(s("quizResetAnswer"))}</button>`:`<button type="button" class="ctrl-btn is-active" id="quiz-prev-check-btn" data-prev-action="check" ${A?"disabled":""}>${t(s("quizCheckAnswer"))}</button>`}
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ctrl-btn" data-prev-action="prev-q" ${u===0?"disabled":""}>${t(s("quizPrevQuestion"))}</button>
              ${u<e.length-1?`<button type="button" class="ctrl-btn is-active" data-prev-action="next-q">${t(s("quizNextQuestion"))}</button>`:`<button type="button" class="ctrl-btn is-active" data-prev-action="summary">${t(s("quizFinishSummary"))}</button>`}
            </div>
          </div>
        </article>
      </div>
    `}function Et(){var e,a,c,u,o,f,y;(e=r.querySelector('[data-action="back-library"]'))==null||e.addEventListener("click",()=>{W==null||W()}),(a=r.querySelector('[data-action="save-now"]'))==null||a.addEventListener("click",()=>{st()}),(c=r.querySelector('[data-action="export-json"]'))==null||c.addEventListener("click",()=>{if(!v)return;const l=new Blob([JSON.stringify(v,null,2)+`
`],{type:"application/json"}),g=URL.createObjectURL(l),w=document.createElement("a");w.href=g,w.download=`${P||"quiz"}.json`,w.click(),setTimeout(()=>URL.revokeObjectURL(g),1e3)}),(u=r.querySelector("#quiz-import-input"))==null||u.addEventListener("change",async l=>{var w;const g=(w=l.currentTarget.files)==null?void 0:w[0];if(l.currentTarget.value="",!!g)try{const A=await g.text(),C=JSON.parse(A);if(!C||typeof C!="object"||!Array.isArray(C.questions)){window.alert(s("quizImportError"));return}v=jt(C,v.title||P),L=0,O=0,T.clear(),I.clear(),await st(),$(),window.alert(s("quizImportedOk"))}catch{window.alert(s("quizImportError"))}}),(o=r.querySelector('[data-action="toggle-lang"]'))==null||o.addEventListener("click",()=>{Dt()}),(f=r.querySelector('[data-action="open-guide"]'))==null||f.addEventListener("click",()=>{rt=!0,$()}),r.querySelectorAll('[data-action="close-guide"]').forEach(l=>{l.addEventListener("click",g=>{g.target===l&&(rt=!1,$())})}),r.querySelectorAll("[data-guide-copy]").forEach(l=>{l.addEventListener("click",async()=>{const w=l.dataset.guideCopy==="prompt"?_()==="vi"?ft:$t:yt;try{await navigator.clipboard.writeText(w);const A=l.textContent;l.textContent=_()==="vi"?"Đã sao chép!":"Copied!",setTimeout(()=>{D||(l.textContent=A)},1400)}catch{window.alert(w)}})}),r.querySelectorAll("[data-theme]").forEach(l=>{l.addEventListener("click",()=>{J=bt(l.dataset.theme),$()})}),(y=r.querySelector('[data-action="toggle-apollo"]'))==null||y.addEventListener("click",()=>{F==null||F.toggle()}),r.querySelectorAll("[data-quiz-mode]").forEach(l=>{l.addEventListener("click",()=>{const g=l.dataset.quizMode;g!==G&&(G=g,g==="preview"&&(dt=Date.now(),Z=0,V=""),K=!1,O=L,$())})}),G==="editor"?Lt():Bt()}function Lt(){var c,u,o,f,y,l,g,w,A,C,S,d,m,h,b,x,k,N,B,M,H;const e=v.questions||[],a=e[L];if((c=r.querySelector("#quiz-meta-title"))==null||c.addEventListener("input",i=>{v.title=i.target.value;const n=r.querySelector("#quiz-topbar-title");n&&(n.textContent=v.title||P),z()}),(u=r.querySelector("#quiz-meta-sub"))==null||u.addEventListener("input",i=>{v.subtitle=i.target.value,z()}),r.querySelectorAll("[data-rail-tab]").forEach(i=>{i.addEventListener("click",()=>{nt=i.dataset.railTab==="batches"?"batches":"questions",$()})}),nt==="batches"){const i=()=>{if((!v.batchConfig||typeof v.batchConfig!="object")&&(v.batchConfig={mode:"auto",customBatches:[]}),!Array.isArray(v.batchConfig.customBatches)||v.batchConfig.customBatches.length===0)v.batchConfig.customBatches=Ht(e,_());else{const n=ot(v,_(),{includeEmptyCustom:!0});v.batchConfig.customBatches=n.map(p=>({id:p.id,title:p.title,type:p.type,questionIds:[...p.questionIds]}))}};r.querySelectorAll("[data-batch-mode]").forEach(n=>{n.addEventListener("click",()=>{(n.dataset.batchMode==="custom"?"custom":"auto")==="custom"?(i(),v.batchConfig.mode="custom"):(v.batchConfig||(v.batchConfig={mode:"auto",customBatches:[]}),v.batchConfig.mode="auto"),z(),$()})}),r.querySelectorAll("[data-batch-title]").forEach(n=>{n.addEventListener("input",()=>{i();const p=v.batchConfig.customBatches.find(q=>q.id===n.dataset.batchTitle);p&&(p.title=n.value,z())})}),r.querySelectorAll("[data-batch-split]").forEach(n=>{n.addEventListener("click",()=>{i();const p=v.batchConfig.customBatches.findIndex(It=>It.id===n.dataset.batchSplit);if(p<0)return;const q=v.batchConfig.customBatches[p];if(q.questionIds.length<2)return;const E=Math.ceil(q.questionIds.length/2),Q=q.questionIds.slice(0,E),j=q.questionIds.slice(E),et=q.title.replace(/\s*\(\d+\)\s*$/,"").trim();q.questionIds=Q,q.title=`${et} (1)`,v.batchConfig.customBatches.splice(p+1,0,{id:`batch-${q.type}-${Date.now().toString(36)}`,title:`${et} (2)`,type:q.type,questionIds:j}),z(),$()})}),r.querySelectorAll("[data-batch-add-same]").forEach(n=>{n.addEventListener("click",()=>{i();const p=n.dataset.batchAddSame||"mcq_single",q=Y[p]||Y.mcq_single,E=_()==="en"?q.labelEn:q.labelVi,Q=v.batchConfig.customBatches.filter(j=>j.type===p).length+1;v.batchConfig.customBatches.push({id:`batch-${p}-${Date.now().toString(36)}`,title:`${E} (${Q})`,type:p,questionIds:[]}),z(),$()})}),r.querySelectorAll("[data-batch-del]").forEach(n=>{n.addEventListener("click",()=>{i();const p=n.dataset.batchDel,q=v.batchConfig.customBatches.findIndex(j=>j.id===p);if(q<0)return;const E=v.batchConfig.customBatches[q],Q=v.batchConfig.customBatches.find(j=>j.id!==p&&j.type===E.type);Q&&(Q.questionIds.push(...E.questionIds),v.batchConfig.customBatches.splice(q,1),z(),$())})}),r.querySelectorAll("[data-batch-q-drag]").forEach(n=>{n.addEventListener("click",()=>{const p=Number(n.dataset.qIdx);Number.isInteger(p)&&p!==L&&(L=p,$())}),n.addEventListener("dragstart",p=>{R={qid:n.dataset.batchQDrag||"",type:n.dataset.batchQType||"",fromBatchId:n.dataset.batchFrom||""},p.dataTransfer&&(p.dataTransfer.effectAllowed="move",p.dataTransfer.setData("text/plain",R.qid)),n.classList.add("is-dragging")}),n.addEventListener("dragend",()=>{R=null,n.classList.remove("is-dragging"),r.querySelectorAll(".quiz-batch-card").forEach(p=>{p.classList.remove("is-drop-valid","is-drop-invalid")})})}),r.querySelectorAll("[data-batch-drop]").forEach(n=>{const p=n.dataset.batchDropType||"",q=n.dataset.batchDrop||"";n.addEventListener("dragover",E=>{R&&(R.type===p?(E.preventDefault(),n.classList.add("is-drop-valid"),n.classList.remove("is-drop-invalid")):(n.classList.add("is-drop-invalid"),n.classList.remove("is-drop-valid")))}),n.addEventListener("dragleave",()=>{n.classList.remove("is-drop-valid","is-drop-invalid")}),n.addEventListener("drop",E=>{if(n.classList.remove("is-drop-valid","is-drop-invalid"),!R||R.type!==p||R.fromBatchId===q)return;E.preventDefault(),i();const Q=v.batchConfig.customBatches.find(et=>et.id===R.fromBatchId),j=v.batchConfig.customBatches.find(et=>et.id===q);!Q||!j||(Q.questionIds=Q.questionIds.filter(et=>et!==R.qid),j.questionIds.includes(R.qid)||j.questionIds.push(R.qid),R=null,z(),$())})})}r.querySelectorAll(".quiz-q-item").forEach(i=>{i.addEventListener("click",n=>{if(n.target.closest("button"))return;const p=Number(i.dataset.qIdx);Number.isInteger(p)&&p!==L&&(L=p,$())})}),r.querySelectorAll("[data-q-move]").forEach(i=>{i.addEventListener("click",n=>{n.stopPropagation();const p=Number(i.dataset.idx),q=Number(i.dataset.qMove),E=p+q;if(E<0||E>=e.length)return;const[Q]=e.splice(p,1);e.splice(E,0,Q),L=E,z(),$()})}),r.querySelectorAll("[data-q-dup]").forEach(i=>{i.addEventListener("click",n=>{n.stopPropagation();const p=Number(i.dataset.qDup),q=e[p];if(!q)return;const E=JSON.parse(JSON.stringify(q));E.id=`q-${Date.now().toString(36)}`,e.splice(p+1,0,E),L=p+1,z(),$()})}),r.querySelectorAll("[data-q-del]").forEach(i=>{i.addEventListener("click",n=>{n.stopPropagation();const p=Number(i.dataset.qDel);e.splice(p,1),L>=e.length&&(L=Math.max(0,e.length-1)),z(),$()})}),r.querySelectorAll("[data-add-qtype]").forEach(i=>{i.addEventListener("click",()=>{const n=Rt(i.dataset.addQtype,_());e.push(n),L=e.length-1,z(),$()})}),a&&(r.querySelectorAll("[data-change-qtype]").forEach(i=>{i.addEventListener("click",()=>{const n=i.dataset.changeQtype;n!==a.type&&(e[L]=Jt(a,n,_()),z(),$())})}),(o=r.querySelector("#quiz-q-points"))==null||o.addEventListener("input",i=>{a.points=Math.max(0,Number(i.target.value)||0),z()}),(f=r.querySelector('[data-edit-action="reset-instr"]'))==null||f.addEventListener("click",()=>{const i=Y[a.type];a.instruction=_()==="en"?i.defaultInstructionEn:i.defaultInstructionVi,z(),$()}),(y=r.querySelector("#quiz-q-instruction"))==null||y.addEventListener("input",i=>{a.instruction=i.target.value,z()}),(l=r.querySelector("#quiz-q-prompt"))==null||l.addEventListener("input",i=>{a.questionText=i.target.value,tt(L),z()}),(g=r.querySelector("#quiz-q-general-expl"))==null||g.addEventListener("input",i=>{a.generalExplanation=i.target.value,z()}),r.querySelectorAll("[data-opt-correct]").forEach(i=>{i.addEventListener("change",()=>{const n=Number(i.dataset.optCorrect);a.type==="mcq_multi"?a.options[n].isCorrect=i.checked:a.options.forEach((p,q)=>{p.isCorrect=q===n}),z(),$()})}),r.querySelectorAll("[data-opt-text]").forEach(i=>{i.addEventListener("input",()=>{const n=Number(i.dataset.optText);a.options[n].text=i.value,tt(L),z()})}),r.querySelectorAll("[data-opt-expl]").forEach(i=>{i.addEventListener("input",()=>{const n=Number(i.dataset.optExpl);a.options[n].explanation=i.value,z()})}),(w=r.querySelector('[data-edit-action="add-option"]'))==null||w.addEventListener("click",()=>{const i=a.options.length;a.options.push({id:`opt-${Date.now().toString(36)}`,label:String.fromCharCode(65+i%26),text:"",isCorrect:!1,explanation:""}),z(),$()}),r.querySelectorAll('[data-edit-action="remove-option"]').forEach(i=>{i.addEventListener("click",()=>{const n=Number(i.dataset.optIdx);a.options.length<=2||(a.options.splice(n,1),a.options.forEach((p,q)=>{p.label=String.fromCharCode(65+q%26)}),z(),$())})}),r.querySelectorAll("[data-match-a-text]").forEach(i=>{i.addEventListener("input",()=>{const n=Number(i.dataset.matchAText);a.matching.columnA[n].text=i.value,tt(L),z()})}),r.querySelectorAll("[data-match-b-text]").forEach(i=>{i.addEventListener("input",()=>{const n=Number(i.dataset.matchBText);a.matching.columnB[n].text=i.value,tt(L),z()})}),(A=r.querySelector("[data-match-shuffle]"))==null||A.addEventListener("change",i=>{a.matching.shuffleRight=i.target.checked,z()}),(C=r.querySelector('[data-edit-action="add-match-a"]'))==null||C.addEventListener("click",()=>{var n;const i=`a-${Date.now().toString(36)}`;a.matching.columnA.push({id:i,text:""}),a.matching.pairs.push({leftId:i,rightId:((n=a.matching.columnB[0])==null?void 0:n.id)||"",explanation:""}),z(),$()}),r.querySelectorAll('[data-edit-action="remove-match-a"]').forEach(i=>{i.addEventListener("click",()=>{const n=Number(i.dataset.idx),p=a.matching.columnA.splice(n,1)[0];p&&(a.matching.pairs=a.matching.pairs.filter(q=>q.leftId!==p.id)),z(),$()})}),(S=r.querySelector('[data-edit-action="add-match-b"]'))==null||S.addEventListener("click",()=>{a.matching.columnB.push({id:`b-${Date.now().toString(36)}`,text:""}),z(),$()}),r.querySelectorAll('[data-edit-action="remove-match-b"]').forEach(i=>{i.addEventListener("click",()=>{const n=Number(i.dataset.idx),p=a.matching.columnB.splice(n,1)[0];p&&a.matching.pairs.forEach(q=>{q.rightId===p.id&&(q.rightId="")}),z(),$()})}),r.querySelectorAll("[data-match-pair-right]").forEach(i=>{i.addEventListener("change",()=>{const n=Number(i.dataset.matchPairRight);a.matching.pairs[n].rightId=i.value,tt(L),z()})}),r.querySelectorAll("[data-match-pair-expl]").forEach(i=>{i.addEventListener("input",()=>{const n=Number(i.dataset.matchPairExpl);a.matching.pairs[n].explanation=i.value,z()})}),(d=r.querySelector('[data-edit-action="insert-blank"]'))==null||d.addEventListener("click",()=>{const i=a.blanks.length+1;a.blanks.push({id:`blk-${Date.now().toString(36)}`,label:String(i),acceptedAnswers:[""],caseSensitive:!1,explanation:""}),a.questionText=`${a.questionText?`${a.questionText} `:""}[${i}]`,z(),$()}),(m=r.querySelector('[data-edit-action="add-blank"]'))==null||m.addEventListener("click",()=>{const i=a.blanks.length+1;a.blanks.push({id:`blk-${Date.now().toString(36)}`,label:String(i),acceptedAnswers:[""],caseSensitive:!1,explanation:""}),z(),$()}),r.querySelectorAll('[data-edit-action="remove-blank"]').forEach(i=>{i.addEventListener("click",()=>{const n=Number(i.dataset.idx);a.blanks.length<=1||(a.blanks.splice(n,1),a.blanks.forEach((p,q)=>{p.label=String(q+1)}),z(),$())})}),r.querySelectorAll("[data-blank-accepted]").forEach(i=>{i.addEventListener("input",()=>{const n=Number(i.dataset.blankAccepted);a.blanks[n].acceptedAnswers=i.value.split(/[;|]+/).map(p=>p.trim()).filter(Boolean),tt(L),z()})}),r.querySelectorAll("[data-blank-case]").forEach(i=>{i.addEventListener("change",()=>{const n=Number(i.dataset.blankCase);a.blanks[n].caseSensitive=i.checked,z()})}),r.querySelectorAll("[data-blank-expl]").forEach(i=>{i.addEventListener("input",()=>{const n=Number(i.dataset.blankExpl);a.blanks[n].explanation=i.value,z()})}),(h=r.querySelector("[data-short-accepted]"))==null||h.addEventListener("input",i=>{a.shortAnswer.acceptedAnswers=i.target.value.split(/[;\n|]+/).map(n=>n.trim()).filter(Boolean),tt(L),z()}),(b=r.querySelector("[data-short-maxwords]"))==null||b.addEventListener("input",i=>{a.shortAnswer.maxWords=Math.max(0,Math.min(50,Math.round(Number(i.target.value)||0))),z()}),(x=r.querySelector("[data-short-placeholder]"))==null||x.addEventListener("input",i=>{a.shortAnswer.placeholder=i.target.value,z()}),(k=r.querySelector("[data-short-case]"))==null||k.addEventListener("change",i=>{a.shortAnswer.caseSensitive=i.target.checked,z()}),(N=r.querySelector("[data-free-maxwords]"))==null||N.addEventListener("input",i=>{const n=Math.max(1,Math.min(U,Math.round(Number(i.target.value)||U)));a.writing.maxWords=n,tt(L),z()}),(B=r.querySelector("[data-free-minwords]"))==null||B.addEventListener("input",i=>{const n=a.writing.maxWords||U;a.writing.minWords=Math.max(0,Math.min(n,Math.round(Number(i.target.value)||0))),z()}),(M=r.querySelector("[data-free-sample]"))==null||M.addEventListener("input",i=>{a.writing.sampleAnswer=i.target.value,z()}),(H=r.querySelector("[data-free-rubric]"))==null||H.addEventListener("input",i=>{a.writing.rubricNotes=i.target.value,z()}))}function Bt(){var o,f,y,l,g,w,A,C,S;const e=v.questions||[],a=new Map(e.map(d=>[d.id,d])),c=()=>{const d=r.querySelector(".quiz-stage-scroll")||r.querySelector(".quiz-preview-wrap"),m=d?d.scrollTop:0;$();const h=r.querySelector(".quiz-stage-scroll")||r.querySelector(".quiz-preview-wrap");h&&m>0&&(h.scrollTop=m)};if(r.querySelectorAll("[data-prev-layout]").forEach(d=>{d.addEventListener("click",()=>{const m=d.dataset.prevLayout==="single"?"single":"batch";m!==it&&(it=m,K=!1,V="",$())})}),r.querySelectorAll("[data-prev-jump]").forEach(d=>{d.addEventListener("click",()=>{K=!1,O=Number(d.dataset.prevJump)||0,$()})}),r.querySelectorAll("[data-prev-batch]").forEach(d=>{d.addEventListener("click",()=>{K=!1,Z=Number(d.dataset.prevBatch)||0,V="",$()})}),(o=r.querySelector('[data-prev-action="retry-all"]'))==null||o.addEventListener("click",()=>{T.clear(),I.clear(),ct.clear(),dt=Date.now(),K=!1,O=0,Z=0,V="",$()}),K)return;if(r.querySelectorAll("[data-prev-choice]").forEach(d=>{d.addEventListener("click",()=>{const m=d.dataset.prevQid,h=a.get(m);if(!h||I.has(h.id))return;const b=d.dataset.prevChoice;if(h.type==="mcq_multi"){const x=Array.isArray(T.get(h.id))?[...T.get(h.id)]:[],k=x.indexOf(b);k>=0?x.splice(k,1):x.push(b),T.set(h.id,x)}else T.set(h.id,b);c()})}),r.querySelectorAll("[data-prev-match]").forEach(d=>{d.addEventListener("change",()=>{const m=a.get(d.dataset.prevQid);if(!m||I.has(m.id))return;const h=T.get(m.id),b=h&&typeof h=="object"?{...h}:{};b[d.dataset.prevMatch]=d.value,T.set(m.id,b)})}),r.querySelectorAll("[data-prev-blank]").forEach(d=>{d.addEventListener("input",()=>{const m=a.get(d.dataset.prevQid);if(!m||I.has(m.id))return;const h=T.get(m.id),b=h&&typeof h=="object"?{...h}:{};b[d.dataset.prevBlank]=d.value,T.set(m.id,b)})}),r.querySelectorAll("[data-prev-short]").forEach(d=>{d.addEventListener("input",()=>{var x;const m=a.get(d.dataset.prevQid);if(!m||I.has(m.id))return;T.set(m.id,d.value);const h=Number((x=m.shortAnswer)==null?void 0:x.maxWords)||0,b=r.querySelector(`[data-prev-word-badge="${CSS.escape(m.id)}"]`);if(h>0&&b){const k=lt(d.value);b.className=`quiz-word-badge ${k>h?"is-over":""}`,b.textContent=s("quizWordsCounter",{n:k,max:h})}})}),r.querySelectorAll("[data-prev-freetext]").forEach(d=>{d.addEventListener("input",()=>{var H;const m=a.get(d.dataset.prevQid);if(!m||I.has(m.id))return;const h=d.value;T.set(m.id,h);const b=Math.min(U,Math.max(1,Number((H=m.writing)==null?void 0:H.maxWords)||U)),x=lt(h),k=x>b,N=!k&&x>=Math.floor(b*.85),B=r.querySelector(`[data-prev-word-badge="${CSS.escape(m.id)}"]`);B&&(B.className=`quiz-word-badge ${k?"is-over":N?"is-near":""}`,B.textContent=s("quizWordsCounter",{n:x,max:b}));const M=r.querySelector(`[data-prev-over-msg="${CSS.escape(m.id)}"]`);if(M&&(M.textContent=k?s("quizOverLimitWarn",{max:b}):"",M.className=k?"quiz-hint-line":"",M.style.color=k?"#DC2626":""),it==="single"){const i=r.querySelector("#quiz-prev-check-btn");i&&(i.disabled=k)}})}),it==="batch"){const d=ot(v,_(),{includeEmptyCustom:!1}),m=d[Z];m&&(r.querySelectorAll('[data-batch-action="check-batch"]').forEach(h=>{h.addEventListener("click",()=>{for(const b of m.questions){const x=gt(b,T.get(b.id));I.set(b.id,x)}ct.add(m.id),V="",c()})}),r.querySelectorAll('[data-batch-action="reset-batch"]').forEach(h=>{h.addEventListener("click",()=>{for(const b of m.questions)T.delete(b.id),I.delete(b.id);ct.delete(m.id),V="",c()})})),(f=r.querySelector('[data-batch-action="prev-batch"]'))==null||f.addEventListener("click",()=>{Z>0&&(Z-=1,V="",$())}),(y=r.querySelector('[data-batch-action="next-batch"]'))==null||y.addEventListener("click",()=>{Z<d.length-1&&(Z+=1,V="",$())}),(l=r.querySelector('[data-prev-action="summary"]'))==null||l.addEventListener("click",()=>{K=!0,$()}),r.querySelectorAll("[data-batch-acc]").forEach(h=>{h.addEventListener("click",()=>{const b=h.dataset.batchAcc||"";V=V===b?"":b,c()})});return}const u=e[O];u&&((g=r.querySelector('[data-prev-action="check"]'))==null||g.addEventListener("click",()=>{var m;const d=gt(u,T.get(u.id));if(u.type==="free_text"&&((m=d.details)!=null&&m.overWordLimit)){window.alert(s("quizOverLimitWarn",{max:d.details.maxWords}));return}I.set(u.id,d),$()}),(w=r.querySelector('[data-prev-action="reset-q"]'))==null||w.addEventListener("click",()=>{T.delete(u.id),I.delete(u.id),$()}),(A=r.querySelector('[data-prev-action="prev-q"]'))==null||A.addEventListener("click",()=>{O>0&&(O-=1,$())}),(C=r.querySelector('[data-prev-action="next-q"]'))==null||C.addEventListener("click",()=>{O<e.length-1&&(O+=1,$())}),(S=r.querySelector('[data-prev-action="summary"]'))==null||S.addEventListener("click",()=>{K=!0,$()}))}function Nt(){if(!rt)return"";const e=_()==="vi",a=e?ft:$t;return`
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
              <pre class="quiz-guide-code">${t(a)}</pre>
            </section>

            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${t(e?"3. JSON mẫu chuẩn (Import JSON)":"3. Sample JSON (Import JSON)")}</h4>
                <button type="button" class="ctrl-btn" data-guide-copy="json">${t("Copy JSON")}</button>
              </div>
              <pre class="quiz-guide-code">${t(yt)}</pre>
            </section>
          </div>
        </div>
      </div>
    `}function $(){var o,f;if(D)return;if(!v){r.innerHTML='<div class="quiz-shell paper-grid"><div class="quiz-loading">Loading quiz...</div></div>';return}const e=((o=r.querySelector(".quiz-q-list"))==null?void 0:o.scrollTop)??0,a=((f=r.querySelector(".quiz-batch-rail-list"))==null?void 0:f.scrollTop)??0,c=window.scrollY||0;document.title=`${v.title} - Quiz`,r.innerHTML=`
      <div class="quiz-shell paper-grid">
        ${zt()}
        ${G==="editor"?St():Ct()}
        ${Nt()}
      </div>
    `;const u=()=>{if(D)return;const y=r.querySelector(".quiz-q-list");y&&e>0&&(y.scrollTop=e);const l=r.querySelector(".quiz-batch-rail-list");l&&a>0&&(l.scrollTop=a)};u(),G==="editor"&&c>0&&window.scrollTo(0,c),requestAnimationFrame(u),Et()}function vt(e){var a;if(e.key==="Escape"&&rt){rt=!1,$();return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault(),st();return}if(G==="preview"&&!K){const c=(a=document.activeElement)==null?void 0:a.tagName;if(c==="INPUT"||c==="TEXTAREA"||c==="SELECT")return;e.key==="ArrowLeft"&&O>0?(O-=1,$()):e.key==="ArrowRight"&&v&&O<v.questions.length-1&&(O+=1,$())}}$(),window.addEventListener("keydown",vt);const Tt=Qt(()=>{D||$()});return Pt(P).then(e=>{if(!D){if(!e||!e.quiz){W==null||W();return}v=e.quiz,F==null||F.setContext({kind:"quiz",label:`Quiz · ${v.title}`,getSnapshot:()=>({mode:"quiz",slug:P,title:v.title,questionCount:v.questions.length,activeQuestion:v.questions[L]||null,questions:v.questions.map((a,c)=>({index:c+1,type:a.type,questionText:String(a.questionText||"").slice(0,120)}))}),onApplyAction:async a=>{if(!v||!a||!Array.isArray(a.questions))return!1;if(a.type==="replace_quiz_questions")return v.questions=a.questions.map(c=>JSON.parse(JSON.stringify(c))),L=0,O=0,K=!1,T.clear(),I.clear(),await st(),$(),!0;if(a.type==="append_quiz_questions"){const c=v.questions.length;return v.questions.push(...a.questions.map(u=>JSON.parse(JSON.stringify(u)))),L=c,await st(),$(),!0}return!1}}),$()}}).catch(()=>{D||W==null||W()}),function(){D=!0,X&&clearTimeout(X),window.removeEventListener("keydown",vt),Tt()}}export{Kt as mountQuizPresenter};
