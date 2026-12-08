import{a as ne,g as ye,b as xe,o as $e,l as we,s as Se,t as s,e,c as B,r as ke,T as Ae,v as ie,Q as X,d as se,n as Ce,f as Ee,F as Q,h as Ne,i as Le,j as K,k as Te}from"./index-DyEvoS_L.js";function _e(r){const M=X[r]||X.mcq_single;return B()==="en"?M.labelEn:M.labelVi}function re(r,M){const C=[...r];let P=2166136261;const W=String(M||"");for(let O=0;O<W.length;O+=1)P^=W.charCodeAt(O),P=Math.imul(P,16777619);for(let O=C.length-1;O>0;O-=1){P=Math.imul(P^P>>>15,2246822519);const j=Math.abs(P)%(O+1);[C[O],C[j]]=[C[j],C[O]]}return C}const le=`Hay tao 1 bo Quiz dang JSON thuan (khong kem giai thich ben ngoai code block) dung cho tinh nang Import JSON cua Teacher Space.

Yeu cau schema bat buoc:
- Root object gom: "version": 1, "title", "subtitle", "questions": [...].
- Ho tro 7 gia tri "type":
  1. "mcq_single": dung 1 dap an ("isCorrect": true cho 1 option A/B/C/D).
  2. "mcq_multi": chon 2+ dap an dung ("isCorrect": true cho nhieu options).
  3. "true_false": 2 options id "true" (label "T") va "false" (label "F").
  4. "matching": "matching": { "shuffleRight": true, "columnA": [{ "id": "a1", "text": "..." }], "columnB": [{ "id": "b1", "text": "..." }], "pairs": [{ "leftId": "a1", "rightId": "b1", "explanation": "..." }] }.
  5. "fill_blank": "questionText" chua [1], [2]... kem "blanks": [{ "id": "b1", "label": "1", "acceptedAnswers": ["..."], "caseSensitive": false, "explanation": "..." }].
  6. "short_answer": "shortAnswer": { "acceptedAnswers": ["..."], "caseSensitive": false, "maxWords": 2, "placeholder": "..." }.
  7. "free_text": "writing": { "minWords": 20, "maxWords": 400, "sampleAnswer": "...", "rubricNotes": "..." }.
- Moi cau hoi co: "id", "type", "instruction", "questionText", "points" (mac dinh 1), "generalExplanation".`,oe=`Generate a pure JSON Quiz (no prose outside the JSON block) ready for Teacher Space's Import JSON feature.

Required schema:
- Root object: { "version": 1, "title": "...", "subtitle": "...", "questions": [...] }.
- Supported "type" values (7 types):
  1. "mcq_single": 4 options (A-D), exactly one "isCorrect": true.
  2. "mcq_multi": options (A-D), two or more "isCorrect": true.
  3. "true_false": options with id "true" ("T") and "false" ("F").
  4. "matching": "matching": { "shuffleRight": true, "columnA": [{ "id": "a1", "text": "..." }], "columnB": [{ "id": "b1", "text": "..." }], "pairs": [{ "leftId": "a1", "rightId": "b1", "explanation": "..." }] }.
  5. "fill_blank": "questionText" uses [1], [2]... with "blanks": [{ "id": "b1", "label": "1", "acceptedAnswers": ["..."], "caseSensitive": false, "explanation": "..." }].
  6. "short_answer": "shortAnswer": { "acceptedAnswers": ["..."], "caseSensitive": false, "maxWords": 2, "placeholder": "..." }.
  7. "free_text": "writing": { "minWords": 20, "maxWords": 400, "sampleAnswer": "...", "rubricNotes": "..." }.
- Every question includes: "id", "type", "instruction", "questionText", "points", "generalExplanation".`,ce=JSON.stringify({version:1,title:"Sample Mini Check",subtitle:"All 7 supported question types",questions:[{id:"q-1",type:"mcq_single",instruction:"Choose ONE correct answer (A, B, C, or D).",questionText:"She ____ in Da Nang since 2019.",points:1,options:[{id:"opt-a",label:"A",text:"has lived",isCorrect:!0,explanation:"Use present perfect with since + start point."},{id:"opt-b",label:"B",text:"lived",isCorrect:!1,explanation:"Past simple is for finished actions."},{id:"opt-c",label:"C",text:"lives",isCorrect:!1,explanation:""},{id:"opt-d",label:"D",text:"is living",isCorrect:!1,explanation:""}],generalExplanation:"Present perfect connects a past starting point to the present."},{id:"q-2",type:"mcq_multi",instruction:"Choose ALL correct answers.",questionText:"Which TWO features strengthen a Task 2 body paragraph?",points:1,options:[{id:"opt-a",label:"A",text:"Clear topic sentence",isCorrect:!0,explanation:""},{id:"opt-b",label:"B",text:"Memorized filler idioms",isCorrect:!1,explanation:""},{id:"opt-c",label:"C",text:"Logical example and result",isCorrect:!0,explanation:""}],generalExplanation:""},{id:"q-3",type:"true_false",instruction:"Decide whether the statement is TRUE or FALSE.",questionText:"Direct contradiction in Academic Reading should be marked FALSE.",points:1,options:[{id:"true",label:"T",text:"True",isCorrect:!0,explanation:""},{id:"false",label:"F",text:"False",isCorrect:!1,explanation:""}],generalExplanation:""},{id:"q-4",type:"matching",instruction:"Match Column A with Column B.",questionText:"Match each essay part to its role.",points:1,matching:{shuffleRight:!0,columnA:[{id:"a1",text:"Thesis statement"},{id:"a2",text:"Topic sentence"}],columnB:[{id:"b1",text:"States central position in introduction"},{id:"b2",text:"States main idea of a body paragraph"}],pairs:[{leftId:"a1",rightId:"b1",explanation:""},{leftId:"a2",rightId:"b2",explanation:""}]},generalExplanation:""},{id:"q-5",type:"fill_blank",instruction:"Fill in each blank [1], [2].",questionText:"Public transport can [1] traffic congestion if people [2] buses.",points:1,blanks:[{id:"b1",label:"1",acceptedAnswers:["reduce","ease"],caseSensitive:!1,explanation:""},{id:"b2",label:"2",acceptedAnswers:["use","take"],caseSensitive:!1,explanation:""}],generalExplanation:""},{id:"q-6",type:"short_answer",instruction:"Write ONE WORD only.",questionText:"What noun describes a person who travels regularly between home and work?",points:1,shortAnswer:{acceptedAnswers:["commuter"],caseSensitive:!1,maxWords:1,placeholder:"Type answer..."},generalExplanation:""},{id:"q-7",type:"free_text",instruction:"Write a short response (max 400 words).",questionText:"Why do cities invest in metro lines?",points:1,writing:{minWords:20,maxWords:400,sampleAnswer:"Metro rail moves more passengers reliably while reducing per-capita emissions.",rubricNotes:"Mention passenger capacity and congestion relief."},generalExplanation:""}]},null,2);function Pe(r,M,{onBackToLauncher:C,apolloCopilot:P=null}){let W=!1,O=ne(ye("lucky-charm"));xe();let j="editor",z=null,x=0,E=0,te=Date.now(),F=!1,Z=!1,G="saved",R=null;const N=new Map,I=new Map;function ee(a,t=""){G=a;const n=r.querySelector("#quiz-save-badge");n&&(n.className=`quiz-save-badge ${a==="dirty"?"is-dirty":a==="error"?"is-error":""}`,n.textContent=a==="saving"?s("saving"):a==="dirty"?s("unsaved"):a==="error"?`${s("saveError")}${t?`: ${t}`:""}`:s("saved"))}async function V(){if(!(!z||W)){R&&(clearTimeout(R),R=null),ee("saving");try{const a=await Se(M,z);if(W)return;a!=null&&a.quiz&&(z=a.quiz),ee("saved");const t=r.querySelector("#quiz-topbar-title");t&&(t.textContent=z.title||M);const n=r.querySelector("#quiz-topbar-count");n&&(n.textContent=s("quizQuestionsCount",{n:z.questions.length}))}catch(a){W||ee("error",(a==null?void 0:a.message)||"")}}}function b(){ee("dirty"),R&&clearTimeout(R),R=setTimeout(()=>{V()},1100)}function D(a){var w;const t=(w=z==null?void 0:z.questions)==null?void 0:w[a];if(!t)return;const n=r.querySelector(`.quiz-q-item[data-q-idx="${a}"]`);if(!n)return;const c=n.querySelector(".quiz-q-snippet");c&&(c.textContent=t.questionText||s("quizFieldPromptPh"));const l=ie(t);let d=n.querySelector(".quiz-q-warn-dot");const S=n.querySelector(".quiz-q-item-top-right");l.length>0&&!d&&S?(d=document.createElement("span"),d.className="quiz-q-warn-dot",S.prepend(d)):l.length===0&&d&&d.remove();const m=r.querySelector("#quiz-editor-warn-box");m&&a===x&&(l.length===0?m.hidden=!0:(m.hidden=!1,m.innerHTML=`<ul>${l.map(A=>`<li>${e(s(A))}</li>`).join("")}</ul>`))}function de(){return`
      <header class="quiz-topbar">
        <div class="quiz-topbar-left">
          <button type="button" class="ctrl-btn" data-action="back-library">${e(s("backDecks"))}</button>
          <div class="quiz-title-pill">
            <span class="quiz-title-pill-name" id="quiz-topbar-title">${e(z.title)}</span>
            <span class="quiz-count-chip" id="quiz-topbar-count">${e(s("quizQuestionsCount",{n:z.questions.length}))}</span>
          </div>
          <span class="quiz-save-badge ${G==="dirty"?"is-dirty":G==="error"?"is-error":""}" id="quiz-save-badge">
            ${e(G==="saving"?s("saving"):G==="dirty"?s("unsaved"):G==="error"?s("saveError"):s("saved"))}
          </span>
        </div>

        <div class="quiz-topbar-center">
          <div class="quiz-mode-switch" role="tablist">
            <button type="button" class="quiz-mode-btn ${j==="editor"?"is-active":""}" data-quiz-mode="editor">${e(s("quizModeEditor"))}</button>
            <button type="button" class="quiz-mode-btn ${j==="preview"?"is-active":""}" data-quiz-mode="preview">${e(s("quizModePreview"))}</button>
          </div>
        </div>

        <div class="quiz-topbar-right">
          <button type="button" class="ctrl-btn" data-action="save-now">${e(s("save"))}</button>
          <label class="ctrl-btn" style="cursor:pointer;">
            <span>${e(s("quizImportJson"))}</span>
            <input type="file" id="quiz-import-input" accept="application/json,.json" hidden>
          </label>
          <button type="button" class="ctrl-btn" data-action="export-json">${e(s("quizExportJson"))}</button>
          <button type="button" class="ctrl-btn ctrl-btn-icon" data-action="open-guide" title="${e(B()==="vi"?"Hướng dẫn Quiz & Prompt AI":"Quiz Guide & AI Prompt")}" aria-label="Quiz Guide">?</button>
          ${ke({compact:!0,id:"quiz-lang-btn"})}
          <div class="theme-swatch-row" role="group" aria-label="Palette">
            ${Ae.map(a=>`
              <button
                type="button"
                class="theme-swatch-btn ${O===a.id?"is-active":""}"
                data-theme="${a.id}"
                style="--sw-accent: ${a.accent}; --sw-paper: ${a.paper};"
                title="${e(a.label)}"
              ></button>`).join("")}
          </div>
          <button type="button" class="ctrl-btn apollo-trigger-btn" data-action="toggle-apollo">${e(s("apolloShort"))}</button>
        </div>
      </header>
    `}function ue(a){if(a.type==="mcq_single"||a.type==="mcq_multi"){const n=a.type==="mcq_multi",c=Array.isArray(a.options)?a.options:[];return`
        <div class="quiz-subpanel">
          <div class="quiz-field-row">
            <span class="quiz-field-label">${e(n?s("quizMultiRuleHint"):s("quizTrueFalseLabel"))}</span>
            <button type="button" class="ctrl-btn" data-edit-action="add-option">${e(s("quizAddOption"))}</button>
          </div>
          ${c.map((l,d)=>`
              <div class="quiz-opt-card ${l.isCorrect?"is-correct-marked":""}" data-opt-idx="${d}">
                <div class="quiz-opt-main-row">
                  <input
                    type="${n?"checkbox":"radio"}"
                    name="correct-opt-${e(a.id)}"
                    ${l.isCorrect?"checked":""}
                    data-opt-correct="${d}"
                    title="Mark correct"
                  >
                  <span class="quiz-opt-letter">${e(l.label||String.fromCharCode(65+d))}</span>
                  <input
                    type="text"
                    class="quiz-input"
                    value="${e(l.text||"")}"
                    placeholder="Option ${e(l.label||String.fromCharCode(65+d))}"
                    data-opt-text="${d}"
                  >
                  ${c.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-option" data-opt-idx="${d}" title="${e(s("quizRemoveOption"))}">×</button>`:""}
                </div>
                <input
                  type="text"
                  class="quiz-input quiz-opt-expl-input"
                  value="${e(l.explanation||"")}"
                  placeholder="${e(s("quizFieldOptExplPh"))}"
                  data-opt-expl="${d}"
                >
              </div>
            `).join("")}
        </div>
      `}if(a.type==="true_false"){const n=Array.isArray(a.options)?a.options:[];return`
        <div class="quiz-subpanel">
          <span class="quiz-field-label">${e(s("quizTrueFalseLabel"))}</span>
          <div class="quiz-tf-grid">
            ${n.map((c,l)=>`
                <div class="quiz-opt-card ${c.isCorrect?"is-correct-marked":""}">
                  <label class="quiz-check-pill" style="font-weight:600;">
                    <input
                      type="radio"
                      name="tf-correct-${e(a.id)}"
                      ${c.isCorrect?"checked":""}
                      data-opt-correct="${l}"
                    >
                    <span>${e(c.text||(c.id==="true"?"True":"False"))}</span>
                  </label>
                  <input
                    type="text"
                    class="quiz-input quiz-opt-expl-input"
                    value="${e(c.explanation||"")}"
                    placeholder="${e(s("quizFieldOptExplPh"))}"
                    data-opt-expl="${l}"
                  >
                </div>
              `).join("")}
          </div>
        </div>
      `}if(a.type==="matching"){const n=a.matching||{shuffleRight:!0,columnA:[],columnB:[],pairs:[]};return`
        <div class="quiz-subpanel">
          <div class="quiz-match-columns">
            <div class="quiz-match-col-list">
              <div class="quiz-field-row">
                <span class="quiz-field-label">${e(s("quizMatchColA"))}</span>
                <button type="button" class="quiz-mini-btn" data-edit-action="add-match-a">${e(s("quizMatchAddLeft"))}</button>
              </div>
              ${n.columnA.map((c,l)=>`
                  <div class="quiz-match-row">
                    <span class="quiz-opt-letter">${l+1}</span>
                    <input type="text" class="quiz-input" value="${e(c.text||"")}" data-match-a-text="${l}" placeholder="Column A item ${l+1}">
                    ${n.columnA.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-match-a" data-idx="${l}">×</button>`:""}
                  </div>
                `).join("")}
            </div>

            <div class="quiz-match-col-list">
              <div class="quiz-field-row">
                <span class="quiz-field-label">${e(s("quizMatchColB"))}</span>
                <button type="button" class="quiz-mini-btn" data-edit-action="add-match-b">${e(s("quizMatchAddRight"))}</button>
              </div>
              ${n.columnB.map((c,l)=>`
                  <div class="quiz-match-row">
                    <span class="quiz-opt-letter">${String.fromCharCode(65+l)}</span>
                    <input type="text" class="quiz-input" value="${e(c.text||"")}" data-match-b-text="${l}" placeholder="Column B item ${String.fromCharCode(65+l)}">
                    ${n.columnB.length>2?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-match-b" data-idx="${l}">×</button>`:""}
                  </div>
                `).join("")}
            </div>
          </div>

          <label class="quiz-check-pill">
            <input type="checkbox" ${n.shuffleRight!==!1?"checked":""} data-match-shuffle>
            <span>${e(s("quizMatchShuffleRight"))}</span>
          </label>

          <span class="quiz-field-label">${e(s("quizMatchPairs"))}</span>
          ${n.pairs.map((c,l)=>{const d=n.columnA.find(S=>S.id===c.leftId);return`
                <div class="quiz-pair-card">
                  <div class="quiz-pair-map-row">
                    <div style="font-size:13px;font-weight:600;">${l+1}. ${e((d==null?void 0:d.text)||`Item ${l+1}`)}</div>
                    <span style="color:var(--ink-secondary);">-&gt;</span>
                    <select class="quiz-select" data-match-pair-right="${l}">
                      <option value="">${e(s("quizMatchPickRight"))}</option>
                      ${n.columnB.map((S,m)=>`<option value="${e(S.id)}" ${c.rightId===S.id?"selected":""}>${String.fromCharCode(65+m)}. ${e(S.text||`B${m+1}`)}</option>`).join("")}
                    </select>
                  </div>
                  <input
                    type="text"
                    class="quiz-input quiz-opt-expl-input"
                    value="${e(c.explanation||"")}"
                    placeholder="${e(s("quizFieldOptExplPh"))}"
                    data-match-pair-expl="${l}"
                  >
                </div>
              `}).join("")}
        </div>
      `}if(a.type==="fill_blank"){const n=Array.isArray(a.blanks)?a.blanks:[];return`
        <div class="quiz-subpanel">
          <div class="quiz-field-row">
            <span class="quiz-hint-line">${e(s("quizBlankHint"))}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="quiz-mini-btn" data-edit-action="insert-blank">${e(s("quizBlankInsertBtn",{n:n.length+1}))}</button>
              <button type="button" class="ctrl-btn" data-edit-action="add-blank">${e(s("quizBlankAddBtn"))}</button>
            </div>
          </div>
          ${n.map((c,l)=>`
              <div class="quiz-opt-card">
                <div class="quiz-opt-main-row">
                  <span class="quiz-opt-letter">[${e(c.label||String(l+1))}]</span>
                  <input
                    type="text"
                    class="quiz-input"
                    value="${e((c.acceptedAnswers||[]).join("; "))}"
                    placeholder="${e(s("quizBlankAcceptedPh"))}"
                    data-blank-accepted="${l}"
                  >
                  <label class="quiz-check-pill" style="white-space:nowrap;">
                    <input type="checkbox" ${c.caseSensitive?"checked":""} data-blank-case="${l}">
                    <span>Aa</span>
                  </label>
                  ${n.length>1?`<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-blank" data-idx="${l}">×</button>`:""}
                </div>
                <input
                  type="text"
                  class="quiz-input quiz-opt-expl-input"
                  value="${e(c.explanation||"")}"
                  placeholder="${e(s("quizFieldOptExplPh"))}"
                  data-blank-expl="${l}"
                >
              </div>
            `).join("")}
        </div>
      `}if(a.type==="short_answer"){const n=a.shortAnswer||{acceptedAnswers:[],caseSensitive:!1,maxWords:0,placeholder:""};return`
        <div class="quiz-subpanel">
          <label class="quiz-field">
            <span class="quiz-field-label">${e(s("quizShortAccepted"))}</span>
            <textarea class="quiz-textarea" style="min-height:66px;" placeholder="${e(s("quizShortAcceptedPh"))}" data-short-accepted>${e((n.acceptedAnswers||[]).join(`
`))}</textarea>
          </label>
          <div class="quiz-tf-grid">
            <label class="quiz-field">
              <span class="quiz-field-label">${e(s("quizShortMaxWords"))}</span>
              <input type="number" min="0" max="50" class="quiz-input" value="${Number(n.maxWords)||0}" data-short-maxwords>
            </label>
            <label class="quiz-field">
              <span class="quiz-field-label">${e(s("quizShortPhLabel"))}</span>
              <input type="text" class="quiz-input" value="${e(n.placeholder||"")}" data-short-placeholder>
            </label>
          </div>
          <label class="quiz-check-pill">
            <input type="checkbox" ${n.caseSensitive?"checked":""} data-short-case>
            <span>${e(s("quizCaseSensitive"))}</span>
          </label>
        </div>
      `}const t=a.writing||{maxWords:Q,minWords:0,sampleAnswer:"",rubricNotes:""};return`
      <div class="quiz-subpanel">
        <div class="quiz-tf-grid">
          <label class="quiz-field">
            <span class="quiz-field-label">${e(s("quizFreeMaxWords"))}</span>
            <input type="number" min="1" max="400" class="quiz-input" value="${Math.min(Q,Number(t.maxWords)||Q)}" data-free-maxwords>
          </label>
          <label class="quiz-field">
            <span class="quiz-field-label">${e(s("quizFreeMinWords"))}</span>
            <input type="number" min="0" max="400" class="quiz-input" value="${Number(t.minWords)||0}" data-free-minwords>
          </label>
        </div>
        <label class="quiz-field">
          <span class="quiz-field-label">${e(s("quizFreeSample"))}</span>
          <textarea class="quiz-textarea" rows="4" placeholder="${e(s("quizFreeSamplePh"))}" data-free-sample>${e(t.sampleAnswer||"")}</textarea>
        </label>
        <label class="quiz-field">
          <span class="quiz-field-label">${e(s("quizFreeRubric"))}</span>
          <textarea class="quiz-textarea" rows="2" placeholder="${e(s("quizFreeRubricPh"))}" data-free-rubric>${e(t.rubricNotes||"")}</textarea>
        </label>
      </div>
    `}function pe(){const a=z.questions||[],t=Math.max(0,Math.min(a.length-1,x));x=t;const n=a[t]||null,c=n?ie(n):[];return`
      <div class="quiz-editor-grid">
        <aside class="quiz-rail" aria-label="Quiz Questions">
          <div class="quiz-meta-box">
            <input type="text" class="quiz-input" id="quiz-meta-title" value="${e(z.title||"")}" placeholder="${e(s("phQuizTitle"))}">
            <input type="text" class="quiz-input" id="quiz-meta-sub" value="${e(z.subtitle||"")}" placeholder="${e(s("phQuizSub"))}" style="font-size:12.5px;padding:7px 10px;">
          </div>

          <div class="quiz-rail-head">
            <span>${e(s("quizQuestionsList"))}</span>
            <span>${a.length}</span>
          </div>

          <div class="quiz-q-list">
            ${a.length===0?`<div class="quiz-hint-line">${e(s("quizNoQuestions"))}</div>`:a.map((l,d)=>{const S=X[l.type]||X.mcq_single,m=ie(l);return`
                        <div class="quiz-q-item ${d===t?"is-selected":""}" data-q-idx="${d}">
                          <div class="quiz-q-item-top">
                            <span class="quiz-q-num">#${String(d+1).padStart(2,"0")}</span>
                            <span class="quiz-q-item-top-right" style="display:inline-flex;align-items:center;gap:5px;">
                              ${m.length>0?'<span class="quiz-q-warn-dot" title="Incomplete"></span>':""}
                              <span class="quiz-type-badge">${e(S.code)}</span>
                            </span>
                          </div>
                          <div class="quiz-q-snippet">${e(l.questionText||s("quizFieldPromptPh"))}</div>
                          <div class="quiz-q-item-actions">
                            <button type="button" class="quiz-mini-btn" data-q-move="-1" data-idx="${d}" ${d===0?"disabled":""} title="${e(s("quizMoveUp"))}">↑</button>
                            <button type="button" class="quiz-mini-btn" data-q-move="1" data-idx="${d}" ${d===a.length-1?"disabled":""} title="${e(s("quizMoveDown"))}">↓</button>
                            <button type="button" class="quiz-mini-btn" data-q-dup="${d}" title="${e(s("quizDuplicate"))}">⧉</button>
                            <button type="button" class="quiz-mini-btn is-danger" data-q-del="${d}" title="${e(s("delete"))}">×</button>
                          </div>
                        </div>
                      `}).join("")}
          </div>

          <div class="quiz-add-picker">
            <span class="quiz-rail-head">${e(s("quizAddQuestion"))}</span>
            <div class="quiz-add-grid">
              ${se.map(l=>`
                <button type="button" class="quiz-add-type-btn" data-add-qtype="${l.id}">
                  <span class="quiz-type-badge">${e(l.code)}</span>
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${e(B()==="en"?l.labelEn:l.labelVi)}</span>
                </button>`).join("")}
            </div>
          </div>
        </aside>

        <main class="quiz-editor-main">
          ${n?`
                <div class="quiz-form-header">
                  <div class="quiz-type-pills" role="group" aria-label="${e(s("quizFieldType"))}">
                    ${se.map(l=>`
                      <button type="button" class="quiz-type-pill-btn ${n.type===l.id?"is-active":""}" data-change-qtype="${l.id}">
                        ${e(l.code)} · ${e(B()==="en"?l.labelEn:l.labelVi)}
                      </button>`).join("")}
                  </div>
                  <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;">
                    <span>${e(s("quizFieldPoints"))}</span>
                    <input type="number" min="0" max="100" step="0.5" class="quiz-input" id="quiz-q-points" value="${Number(n.points)??1}" style="width:74px;padding:6px 8px;">
                  </label>
                </div>

                <div class="quiz-warn-box" id="quiz-editor-warn-box" ${c.length===0?"hidden":""}>
                  <ul>${c.map(l=>`<li>${e(s(l))}</li>`).join("")}</ul>
                </div>

                <label class="quiz-field">
                  <div class="quiz-field-row">
                    <span class="quiz-field-label">${e(s("quizFieldInstruction"))}</span>
                    <button type="button" class="quiz-mini-btn" data-edit-action="reset-instr">${e(s("quizUseDefaultInstr"))}</button>
                  </div>
                  <input type="text" class="quiz-input" id="quiz-q-instruction" value="${e(n.instruction||"")}" placeholder="${e(s("quizFieldInstructionPh"))}">
                </label>

                <label class="quiz-field">
                  <span class="quiz-field-label">${e(s("quizFieldPrompt"))}</span>
                  <textarea class="quiz-textarea" id="quiz-q-prompt" rows="3" placeholder="${e(s("quizFieldPromptPh"))}">${e(n.questionText||"")}</textarea>
                </label>

                ${ue(n)}

                <label class="quiz-field">
                  <span class="quiz-field-label">${e(s("quizFieldGeneralExpl"))}</span>
                  <textarea class="quiz-textarea" id="quiz-q-general-expl" rows="3" placeholder="${e(s("quizFieldGeneralExplPh"))}">${e(n.generalExplanation||"")}</textarea>
                </label>
              `:`<div class="quiz-hint-line">${e(s("quizNoQuestions"))}</div>`}
        </main>
      </div>
    `}function qe(a,t,n,c){const l=String(a.questionText||""),d=Array.isArray(a.blanks)?a.blanks:[];let S=0;const m=new Set,A=l.split(/(\[\d+\]|_{3,})/g).map(o=>{var h,q,$,L;const v=o.match(/^\[(\d+)\]$/);if(v){const y=v[1],k=d.find(H=>String(H.label)===y)||d[Number(y)-1];if(!k)return e(o);m.add(k.id);const T=String(t&&t[k.id]||""),J=(q=(h=c==null?void 0:c.details)==null?void 0:h.blankResults)==null?void 0:q[k.id];return`<input type="text" class="quiz-inline-blank ${n?J?"is-correct":"is-incorrect":""}" data-prev-blank="${e(k.id)}" value="${e(T)}" placeholder="[${e(k.label)}]" ${n?"disabled":""}>`}if(/^_{3,}$/.test(o)){const y=d[S++];if(!y)return e(o);m.add(y.id);const k=String(t&&t[y.id]||""),T=(L=($=c==null?void 0:c.details)==null?void 0:$.blankResults)==null?void 0:L[y.id];return`<input type="text" class="quiz-inline-blank ${n?T?"is-correct":"is-incorrect":""}" data-prev-blank="${e(y.id)}" value="${e(k)}" placeholder="[${e(y.label)}]" ${n?"disabled":""}>`}return e(o)}),p=d.filter(o=>!m.has(o.id));return{inlineHtml:A.join(""),extraBlanks:p}}function me(){var A;const a=z.questions||[];if(a.length===0)return`
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <p>${e(s("quizNoQuestions"))}</p>
            <button type="button" class="ctrl-btn is-active" data-quiz-mode="editor">${e(s("quizBackToEditor"))}</button>
          </div>
        </div>
      `;if(F){let p=0,o=0,v=0;for(const h of a){if(h.type==="free_text"){v+=1;continue}const q=Number(h.points)>0?Number(h.points):1;o+=q;const $=I.get(h.id);$&&(p+=Number($.score)||0)}return`
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <span class="quiz-type-badge">QUIZ SUMMARY</span>
            <h2 style="margin:0;font-family:var(--font-serif);font-size:28px;">${e(s("quizSummaryTitle"))}</h2>
            <div class="quiz-summary-score">${p} / ${o}</div>
            <div class="quiz-hint-line">${e(s("quizSummaryAutoScore"))}</div>
            ${v>0?`<div class="quiz-hint-line">${e(s("quizSummaryWritingCount",{n:v}))}</div>`:""}
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              <button type="button" class="ctrl-btn is-active" data-prev-action="retry-all">${e(s("quizRetryAll"))}</button>
              <button type="button" class="ctrl-btn" data-quiz-mode="editor">${e(s("quizBackToEditor"))}</button>
            </div>
          </div>
        </div>
      `}const t=Math.max(0,Math.min(a.length-1,E));E=t;const n=a[t],c=N.get(n.id),l=I.get(n.id)||null,d=!!l,S=Number(n.points)>0?Number(n.points):1;let m="";if(n.type==="mcq_single"||n.type==="mcq_multi"||n.type==="true_false"){const p=n.type==="mcq_multi",o=n.type==="mcq_single"||n.type==="mcq_multi",v=o?re(n.options||[],`${te}:${M}:${n.id}`):n.options||[],h=new Set(p?Array.isArray(c)?c:[]:c?[String(c)]:[]);m=`
        <div class="quiz-prompt-display">${e(n.questionText)}</div>
        <div class="quiz-preview-options">
          ${v.map((q,$)=>{const L=o?String.fromCharCode(65+$%26):q.label||"",y=h.has(q.id);let k=y?"is-selected":"";d&&(q.isCorrect?k="is-revealed-correct":y&&!q.isCorrect&&(k="is-revealed-wrong"));const T=d&&String(q.explanation||"").trim().length>0;return`
                <button type="button" class="quiz-choice-btn ${k}" data-prev-choice="${e(q.id)}" ${d?"disabled":""}>
                  <div class="quiz-choice-row">
                    <span class="quiz-opt-letter">${e(L)}</span>
                    <span>${e(q.text||"")}</span>
                  </div>
                  ${T?`<div class="quiz-sub-expl-note">${e(q.explanation)}</div>`:""}
                </button>
              `}).join("")}
        </div>
      `}else if(n.type==="matching"){const p=n.matching||{shuffleRight:!0,columnA:[],columnB:[],pairs:[]},o=p.shuffleRight!==!1?re(p.columnB,`${M}:${n.id}`):p.columnB,v=c&&typeof c=="object"?c:{};m=`
        <div class="quiz-prompt-display">${e(n.questionText)}</div>
        <div class="quiz-match-preview-grid">
          <div class="quiz-match-preview-left">
            ${p.columnA.map((h,q)=>{var H,i;const $=p.pairs.find(u=>u.leftId===h.id),L=v[h.id]||"",y=(i=(H=l==null?void 0:l.details)==null?void 0:H.pairResults)==null?void 0:i[h.id],k=d?y?"is-correct":"is-incorrect":"",T=o.findIndex(u=>u.id===($==null?void 0:$.rightId)),J=T>=0?o[T]:null,Y=d&&String(($==null?void 0:$.explanation)||"").trim().length>0;return`
                  <div class="quiz-match-slot ${k}">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                      <strong style="font-size:14px;">${q+1}. ${e(h.text)}</strong>
                      <select class="quiz-select" style="max-width:290px;" data-prev-match="${e(h.id)}" ${d?"disabled":""}>
                        <option value="">${e(s("quizMatchPickRight"))}</option>
                        ${o.map((u,f)=>`<option value="${e(u.id)}" ${L===u.id?"selected":""}>${String.fromCharCode(65+f)}. ${e(u.text)}</option>`).join("")}
                      </select>
                    </div>
                    ${d&&!y&&J?`<div class="quiz-hint-line" style="color:#15803D;">Correct: ${String.fromCharCode(65+T)}. ${e(J.text)}</div>`:""}
                    ${Y?`<div class="quiz-sub-expl-note" style="margin-left:0;">${e($.explanation)}</div>`:""}
                  </div>
                `}).join("")}
          </div>

          <div class="quiz-match-preview-right">
            <span class="quiz-field-label">${e(s("quizMatchColB"))}</span>
            ${o.map((h,q)=>`
                <div class="quiz-match-bank-card">
                  <span class="quiz-opt-letter">${String.fromCharCode(65+q)}</span>
                  <span>${e(h.text)}</span>
                </div>
              `).join("")}
          </div>
        </div>
      `}else if(n.type==="fill_blank"){const p=c&&typeof c=="object"?c:{},{inlineHtml:o,extraBlanks:v}=qe(n,p,d,l),h=(n.blanks||[]).filter(q=>d);m=`
        <div class="quiz-prompt-display">${o}</div>
        ${v.length>0?`<div class="quiz-preview-options">
                ${v.map(q=>`
                    <label class="quiz-opt-main-row">
                      <span class="quiz-opt-letter">[${e(q.label)}]</span>
                      <input type="text" class="quiz-input" data-prev-blank="${e(q.id)}" value="${e(p[q.id]||"")}" ${d?"disabled":""}>
                    </label>
                  `).join("")}
              </div>`:""}
        ${d?`<div class="quiz-subpanel">
                ${h.map(q=>{var y,k;const $=(k=(y=l==null?void 0:l.details)==null?void 0:y.blankResults)==null?void 0:k[q.id],L=String(q.explanation||"").trim().length>0;return`
                      <div class="quiz-opt-card ${$?"is-correct-marked":""}">
                        <div style="font-size:13px;">
                          <strong>[${e(q.label)}]</strong>
                          ${$?'<span style="color:#15803D;">OK</span>':`<span style="color:#DC2626;">Answer: ${e((q.acceptedAnswers||[]).join(" / "))}</span>`}
                        </div>
                        ${L?`<div class="quiz-hint-line">${e(q.explanation)}</div>`:""}
                      </div>
                    `}).join("")}
              </div>`:""}
      `}else if(n.type==="short_answer"){const p=n.shortAnswer||{},o=typeof c=="string"?c:"",v=K(o),h=Number(p.maxWords)||0,q=h>0&&v>h;m=`
        <div class="quiz-prompt-display">${e(n.questionText)}</div>
        <div class="quiz-field">
          <input
            type="text"
            class="quiz-input"
            id="quiz-prev-short-input"
            value="${e(o)}"
            placeholder="${e(p.placeholder||"Type your answer...")}"
            ${d?"disabled":""}
          >
          ${h>0?`<div class="quiz-word-counter-row">
                  <span class="quiz-word-badge ${q?"is-over":""}" id="quiz-prev-word-badge">${e(s("quizWordsCounter",{n:v,max:h}))}</span>
                </div>`:""}
          ${d&&l.status!=="correct"?`<div class="quiz-hint-line" style="color:#15803D;">Accepted: ${e((p.acceptedAnswers||[]).join(" / "))}</div>`:""}
        </div>
      `}else if(n.type==="free_text"){const p=n.writing||{},o=Math.min(Q,Math.max(1,Number(p.maxWords)||Q)),v=typeof c=="string"?c:"",h=K(v),q=h>o,$=!q&&h>=Math.floor(o*.85);m=`
        <div class="quiz-prompt-display">${e(n.questionText)}</div>
        <div class="quiz-field">
          <textarea
            class="quiz-textarea"
            id="quiz-prev-freetext-input"
            rows="7"
            placeholder="Write your response here (maximum ${o} words)..."
            ${d?"disabled":""}
          >${e(v)}</textarea>
          <div class="quiz-word-counter-row">
            <span class="quiz-word-badge ${q?"is-over":$?"is-near":""}" id="quiz-prev-word-badge">
              ${e(s("quizWordsCounter",{n:h,max:o}))}
            </span>
            ${q?`<span class="quiz-hint-line" style="color:#DC2626;" id="quiz-prev-over-msg">${e(s("quizOverLimitWarn",{max:o}))}</span>`:'<span id="quiz-prev-over-msg"></span>'}
          </div>
        </div>
        ${d&&(p.sampleAnswer||p.rubricNotes)?`<div class="quiz-subpanel">
                ${p.sampleAnswer?`<div><strong>${e(s("quizFreeSample"))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13.5px;line-height:1.5;">${e(p.sampleAnswer)}</div></div>`:""}
                ${p.rubricNotes?`<div><strong>${e(s("quizFreeRubric"))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13px;color:var(--ink-secondary);">${e(p.rubricNotes)}</div></div>`:""}
              </div>`:""}
      `}const w=n.type==="free_text"&&K(typeof c=="string"?c:"")>Math.min(Q,Math.max(1,Number((A=n.writing)==null?void 0:A.maxWords)||Q));return`
      <div class="quiz-preview-wrap">
        <div class="quiz-progress-bar">
          <div class="quiz-progress-dots">
            ${a.map((p,o)=>{const v=I.get(p.id),h=v?v.status==="correct"?"is-correct":v.status==="incorrect"?"is-incorrect":"":"";return`<button type="button" class="quiz-dot-btn ${o===t?"is-current":""} ${h}" data-prev-jump="${o}">${o+1}</button>`}).join("")}
          </div>
          <span class="quiz-count-chip" style="border-left:0;">${t+1} / ${a.length}</span>
        </div>

        <article class="quiz-stage-card">
          <div class="quiz-stage-meta">
            <span class="quiz-type-badge">${e(_e(n.type))}</span>
            <span class="quiz-count-chip" style="border-left:0;">${S} pt</span>
          </div>

          ${n.instruction?`<div class="quiz-instruction-banner">${e(n.instruction)}</div>`:""}

          ${m}

          ${d?`<div class="quiz-verdict-banner is-${l.status}">
                  <span>${e(l.status==="correct"?s("quizStatusCorrect"):l.status==="review"?s("quizStatusReview"):s("quizStatusIncorrect"))}</span>
                  ${l.status!=="review"?`<span>${e(s("quizScoreLabel",{s:l.score,m:l.maxScore}))}</span>`:""}
                </div>`:""}

          ${d&&String(n.generalExplanation||"").trim()?`<div class="quiz-general-expl-card">
                  <strong>${e(s("quizFieldGeneralExpl"))}</strong>
                  <div>${e(n.generalExplanation)}</div>
                </div>`:""}

          <div class="quiz-stage-footer">
            <div style="display:flex;gap:8px;">
              ${d?`<button type="button" class="ctrl-btn" data-prev-action="reset-q">${e(s("quizResetAnswer"))}</button>`:`<button type="button" class="ctrl-btn is-active" id="quiz-prev-check-btn" data-prev-action="check" ${w?"disabled":""}>${e(s("quizCheckAnswer"))}</button>`}
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ctrl-btn" data-prev-action="prev-q" ${t===0?"disabled":""}>${e(s("quizPrevQuestion"))}</button>
              ${t<a.length-1?`<button type="button" class="ctrl-btn is-active" data-prev-action="next-q">${e(s("quizNextQuestion"))}</button>`:`<button type="button" class="ctrl-btn is-active" data-prev-action="summary">${e(s("quizFinishSummary"))}</button>`}
            </div>
          </div>
        </article>
      </div>
    `}function ve(){var a,t,n,c,l,d,S;(a=r.querySelector('[data-action="back-library"]'))==null||a.addEventListener("click",()=>{C==null||C()}),(t=r.querySelector('[data-action="save-now"]'))==null||t.addEventListener("click",()=>{V()}),(n=r.querySelector('[data-action="export-json"]'))==null||n.addEventListener("click",()=>{if(!z)return;const m=new Blob([JSON.stringify(z,null,2)+`
`],{type:"application/json"}),w=URL.createObjectURL(m),A=document.createElement("a");A.href=w,A.download=`${M||"quiz"}.json`,A.click(),setTimeout(()=>URL.revokeObjectURL(w),1e3)}),(c=r.querySelector("#quiz-import-input"))==null||c.addEventListener("change",async m=>{var A;const w=(A=m.currentTarget.files)==null?void 0:A[0];if(m.currentTarget.value="",!!w)try{const p=await w.text(),o=JSON.parse(p);if(!o||typeof o!="object"||!Array.isArray(o.questions)){window.alert(s("quizImportError"));return}z=Ce(o,z.title||M),x=0,E=0,N.clear(),I.clear(),await V(),g(),window.alert(s("quizImportedOk"))}catch{window.alert(s("quizImportError"))}}),(l=r.querySelector('[data-action="toggle-lang"]'))==null||l.addEventListener("click",()=>{Ee()}),(d=r.querySelector('[data-action="open-guide"]'))==null||d.addEventListener("click",()=>{Z=!0,g()}),r.querySelectorAll('[data-action="close-guide"]').forEach(m=>{m.addEventListener("click",w=>{w.target===m&&(Z=!1,g())})}),r.querySelectorAll("[data-guide-copy]").forEach(m=>{m.addEventListener("click",async()=>{const A=m.dataset.guideCopy==="prompt"?B()==="vi"?le:oe:ce;try{await navigator.clipboard.writeText(A);const p=m.textContent;m.textContent=B()==="vi"?"Đã sao chép!":"Copied!",setTimeout(()=>{W||(m.textContent=p)},1400)}catch{window.alert(A)}})}),r.querySelectorAll("[data-theme]").forEach(m=>{m.addEventListener("click",()=>{O=ne(m.dataset.theme),g()})}),(S=r.querySelector('[data-action="toggle-apollo"]'))==null||S.addEventListener("click",()=>{P==null||P.toggle()}),r.querySelectorAll("[data-quiz-mode]").forEach(m=>{m.addEventListener("click",()=>{const w=m.dataset.quizMode;w!==j&&(j=w,w==="preview"&&(te=Date.now()),F=!1,E=x,g())})}),j==="editor"?he():be()}function he(){var n,c,l,d,S,m,w,A,p,o,v,h,q,$,L,y,k,T,J,Y,H;const a=z.questions||[],t=a[x];(n=r.querySelector("#quiz-meta-title"))==null||n.addEventListener("input",i=>{z.title=i.target.value;const u=r.querySelector("#quiz-topbar-title");u&&(u.textContent=z.title||M),b()}),(c=r.querySelector("#quiz-meta-sub"))==null||c.addEventListener("input",i=>{z.subtitle=i.target.value,b()}),r.querySelectorAll(".quiz-q-item").forEach(i=>{i.addEventListener("click",u=>{if(u.target.closest("button"))return;const f=Number(i.dataset.qIdx);Number.isInteger(f)&&f!==x&&(x=f,g())})}),r.querySelectorAll("[data-q-move]").forEach(i=>{i.addEventListener("click",u=>{u.stopPropagation();const f=Number(i.dataset.idx),_=Number(i.dataset.qMove),U=f+_;if(U<0||U>=a.length)return;const[fe]=a.splice(f,1);a.splice(U,0,fe),x=U,b(),g()})}),r.querySelectorAll("[data-q-dup]").forEach(i=>{i.addEventListener("click",u=>{u.stopPropagation();const f=Number(i.dataset.qDup),_=a[f];if(!_)return;const U=JSON.parse(JSON.stringify(_));U.id=`q-${Date.now().toString(36)}`,a.splice(f+1,0,U),x=f+1,b(),g()})}),r.querySelectorAll("[data-q-del]").forEach(i=>{i.addEventListener("click",u=>{u.stopPropagation();const f=Number(i.dataset.qDel);a.splice(f,1),x>=a.length&&(x=Math.max(0,a.length-1)),b(),g()})}),r.querySelectorAll("[data-add-qtype]").forEach(i=>{i.addEventListener("click",()=>{const u=Ne(i.dataset.addQtype,B());a.push(u),x=a.length-1,b(),g()})}),t&&(r.querySelectorAll("[data-change-qtype]").forEach(i=>{i.addEventListener("click",()=>{const u=i.dataset.changeQtype;u!==t.type&&(a[x]=Le(t,u,B()),b(),g())})}),(l=r.querySelector("#quiz-q-points"))==null||l.addEventListener("input",i=>{t.points=Math.max(0,Number(i.target.value)||0),b()}),(d=r.querySelector('[data-edit-action="reset-instr"]'))==null||d.addEventListener("click",()=>{const i=X[t.type];t.instruction=B()==="en"?i.defaultInstructionEn:i.defaultInstructionVi,b(),g()}),(S=r.querySelector("#quiz-q-instruction"))==null||S.addEventListener("input",i=>{t.instruction=i.target.value,b()}),(m=r.querySelector("#quiz-q-prompt"))==null||m.addEventListener("input",i=>{t.questionText=i.target.value,D(x),b()}),(w=r.querySelector("#quiz-q-general-expl"))==null||w.addEventListener("input",i=>{t.generalExplanation=i.target.value,b()}),r.querySelectorAll("[data-opt-correct]").forEach(i=>{i.addEventListener("change",()=>{const u=Number(i.dataset.optCorrect);t.type==="mcq_multi"?t.options[u].isCorrect=i.checked:t.options.forEach((f,_)=>{f.isCorrect=_===u}),b(),g()})}),r.querySelectorAll("[data-opt-text]").forEach(i=>{i.addEventListener("input",()=>{const u=Number(i.dataset.optText);t.options[u].text=i.value,D(x),b()})}),r.querySelectorAll("[data-opt-expl]").forEach(i=>{i.addEventListener("input",()=>{const u=Number(i.dataset.optExpl);t.options[u].explanation=i.value,b()})}),(A=r.querySelector('[data-edit-action="add-option"]'))==null||A.addEventListener("click",()=>{const i=t.options.length;t.options.push({id:`opt-${Date.now().toString(36)}`,label:String.fromCharCode(65+i%26),text:"",isCorrect:!1,explanation:""}),b(),g()}),r.querySelectorAll('[data-edit-action="remove-option"]').forEach(i=>{i.addEventListener("click",()=>{const u=Number(i.dataset.optIdx);t.options.length<=2||(t.options.splice(u,1),t.options.forEach((f,_)=>{f.label=String.fromCharCode(65+_%26)}),b(),g())})}),r.querySelectorAll("[data-match-a-text]").forEach(i=>{i.addEventListener("input",()=>{const u=Number(i.dataset.matchAText);t.matching.columnA[u].text=i.value,D(x),b()})}),r.querySelectorAll("[data-match-b-text]").forEach(i=>{i.addEventListener("input",()=>{const u=Number(i.dataset.matchBText);t.matching.columnB[u].text=i.value,D(x),b()})}),(p=r.querySelector("[data-match-shuffle]"))==null||p.addEventListener("change",i=>{t.matching.shuffleRight=i.target.checked,b()}),(o=r.querySelector('[data-edit-action="add-match-a"]'))==null||o.addEventListener("click",()=>{var u;const i=`a-${Date.now().toString(36)}`;t.matching.columnA.push({id:i,text:""}),t.matching.pairs.push({leftId:i,rightId:((u=t.matching.columnB[0])==null?void 0:u.id)||"",explanation:""}),b(),g()}),r.querySelectorAll('[data-edit-action="remove-match-a"]').forEach(i=>{i.addEventListener("click",()=>{const u=Number(i.dataset.idx),f=t.matching.columnA.splice(u,1)[0];f&&(t.matching.pairs=t.matching.pairs.filter(_=>_.leftId!==f.id)),b(),g()})}),(v=r.querySelector('[data-edit-action="add-match-b"]'))==null||v.addEventListener("click",()=>{t.matching.columnB.push({id:`b-${Date.now().toString(36)}`,text:""}),b(),g()}),r.querySelectorAll('[data-edit-action="remove-match-b"]').forEach(i=>{i.addEventListener("click",()=>{const u=Number(i.dataset.idx),f=t.matching.columnB.splice(u,1)[0];f&&t.matching.pairs.forEach(_=>{_.rightId===f.id&&(_.rightId="")}),b(),g()})}),r.querySelectorAll("[data-match-pair-right]").forEach(i=>{i.addEventListener("change",()=>{const u=Number(i.dataset.matchPairRight);t.matching.pairs[u].rightId=i.value,D(x),b()})}),r.querySelectorAll("[data-match-pair-expl]").forEach(i=>{i.addEventListener("input",()=>{const u=Number(i.dataset.matchPairExpl);t.matching.pairs[u].explanation=i.value,b()})}),(h=r.querySelector('[data-edit-action="insert-blank"]'))==null||h.addEventListener("click",()=>{const i=t.blanks.length+1;t.blanks.push({id:`blk-${Date.now().toString(36)}`,label:String(i),acceptedAnswers:[""],caseSensitive:!1,explanation:""}),t.questionText=`${t.questionText?`${t.questionText} `:""}[${i}]`,b(),g()}),(q=r.querySelector('[data-edit-action="add-blank"]'))==null||q.addEventListener("click",()=>{const i=t.blanks.length+1;t.blanks.push({id:`blk-${Date.now().toString(36)}`,label:String(i),acceptedAnswers:[""],caseSensitive:!1,explanation:""}),b(),g()}),r.querySelectorAll('[data-edit-action="remove-blank"]').forEach(i=>{i.addEventListener("click",()=>{const u=Number(i.dataset.idx);t.blanks.length<=1||(t.blanks.splice(u,1),t.blanks.forEach((f,_)=>{f.label=String(_+1)}),b(),g())})}),r.querySelectorAll("[data-blank-accepted]").forEach(i=>{i.addEventListener("input",()=>{const u=Number(i.dataset.blankAccepted);t.blanks[u].acceptedAnswers=i.value.split(/[;|]+/).map(f=>f.trim()).filter(Boolean),D(x),b()})}),r.querySelectorAll("[data-blank-case]").forEach(i=>{i.addEventListener("change",()=>{const u=Number(i.dataset.blankCase);t.blanks[u].caseSensitive=i.checked,b()})}),r.querySelectorAll("[data-blank-expl]").forEach(i=>{i.addEventListener("input",()=>{const u=Number(i.dataset.blankExpl);t.blanks[u].explanation=i.value,b()})}),($=r.querySelector("[data-short-accepted]"))==null||$.addEventListener("input",i=>{t.shortAnswer.acceptedAnswers=i.target.value.split(/[;\n|]+/).map(u=>u.trim()).filter(Boolean),D(x),b()}),(L=r.querySelector("[data-short-maxwords]"))==null||L.addEventListener("input",i=>{t.shortAnswer.maxWords=Math.max(0,Math.min(50,Math.round(Number(i.target.value)||0))),b()}),(y=r.querySelector("[data-short-placeholder]"))==null||y.addEventListener("input",i=>{t.shortAnswer.placeholder=i.target.value,b()}),(k=r.querySelector("[data-short-case]"))==null||k.addEventListener("change",i=>{t.shortAnswer.caseSensitive=i.target.checked,b()}),(T=r.querySelector("[data-free-maxwords]"))==null||T.addEventListener("input",i=>{const u=Math.max(1,Math.min(Q,Math.round(Number(i.target.value)||Q)));t.writing.maxWords=u,D(x),b()}),(J=r.querySelector("[data-free-minwords]"))==null||J.addEventListener("input",i=>{const u=t.writing.maxWords||Q;t.writing.minWords=Math.max(0,Math.min(u,Math.round(Number(i.target.value)||0))),b()}),(Y=r.querySelector("[data-free-sample]"))==null||Y.addEventListener("input",i=>{t.writing.sampleAnswer=i.target.value,b()}),(H=r.querySelector("[data-free-rubric]"))==null||H.addEventListener("input",i=>{t.writing.rubricNotes=i.target.value,b()}))}function be(){var n,c,l,d,S,m,w,A;const a=z.questions||[],t=a[E];r.querySelectorAll("[data-prev-jump]").forEach(p=>{p.addEventListener("click",()=>{F=!1,E=Number(p.dataset.prevJump)||0,g()})}),(n=r.querySelector('[data-prev-action="retry-all"]'))==null||n.addEventListener("click",()=>{N.clear(),I.clear(),te=Date.now(),F=!1,E=0,g()}),!(!t||F)&&(r.querySelectorAll("[data-prev-choice]").forEach(p=>{p.addEventListener("click",()=>{if(I.has(t.id))return;const o=p.dataset.prevChoice;if(t.type==="mcq_multi"){const v=Array.isArray(N.get(t.id))?[...N.get(t.id)]:[],h=v.indexOf(o);h>=0?v.splice(h,1):v.push(o),N.set(t.id,v)}else N.set(t.id,o);g()})}),r.querySelectorAll("[data-prev-match]").forEach(p=>{p.addEventListener("change",()=>{if(I.has(t.id))return;const o=N.get(t.id),v=o&&typeof o=="object"?{...o}:{};v[p.dataset.prevMatch]=p.value,N.set(t.id,v)})}),r.querySelectorAll("[data-prev-blank]").forEach(p=>{p.addEventListener("input",()=>{if(I.has(t.id))return;const o=N.get(t.id),v=o&&typeof o=="object"?{...o}:{};v[p.dataset.prevBlank]=p.value,N.set(t.id,v)})}),(c=r.querySelector("#quiz-prev-short-input"))==null||c.addEventListener("input",p=>{var h;if(I.has(t.id))return;N.set(t.id,p.target.value);const o=Number((h=t.shortAnswer)==null?void 0:h.maxWords)||0,v=r.querySelector("#quiz-prev-word-badge");if(o>0&&v){const q=K(p.target.value);v.className=`quiz-word-badge ${q>o?"is-over":""}`,v.textContent=s("quizWordsCounter",{n:q,max:o})}}),(l=r.querySelector("#quiz-prev-freetext-input"))==null||l.addEventListener("input",p=>{var T;if(I.has(t.id))return;const o=p.target.value;N.set(t.id,o);const v=Math.min(Q,Math.max(1,Number((T=t.writing)==null?void 0:T.maxWords)||Q)),h=K(o),q=h>v,$=!q&&h>=Math.floor(v*.85),L=r.querySelector("#quiz-prev-word-badge");L&&(L.className=`quiz-word-badge ${q?"is-over":$?"is-near":""}`,L.textContent=s("quizWordsCounter",{n:h,max:v}));const y=r.querySelector("#quiz-prev-over-msg");y&&(y.textContent=q?s("quizOverLimitWarn",{max:v}):"",y.className=q?"quiz-hint-line":"",y.style.color=q?"#DC2626":"");const k=r.querySelector("#quiz-prev-check-btn");k&&(k.disabled=q)}),(d=r.querySelector('[data-prev-action="check"]'))==null||d.addEventListener("click",()=>{var o;const p=Te(t,N.get(t.id));if(t.type==="free_text"&&((o=p.details)!=null&&o.overWordLimit)){window.alert(s("quizOverLimitWarn",{max:p.details.maxWords}));return}I.set(t.id,p),g()}),(S=r.querySelector('[data-prev-action="reset-q"]'))==null||S.addEventListener("click",()=>{N.delete(t.id),I.delete(t.id),g()}),(m=r.querySelector('[data-prev-action="prev-q"]'))==null||m.addEventListener("click",()=>{E>0&&(E-=1,g())}),(w=r.querySelector('[data-prev-action="next-q"]'))==null||w.addEventListener("click",()=>{E<a.length-1&&(E+=1,g())}),(A=r.querySelector('[data-prev-action="summary"]'))==null||A.addEventListener("click",()=>{F=!0,g()}))}function ge(){if(!Z)return"";const a=B()==="vi",t=a?le:oe;return`
      <div class="quiz-guide-backdrop" data-action="close-guide">
        <div class="quiz-guide-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-guide-title">
          <div class="quiz-guide-head">
            <h3 id="quiz-guide-title">${e(a?"Hướng dẫn Quiz & Nhập nhanh bằng AI":"Quiz Guide & AI Import")}</h3>
            <button type="button" class="quiz-guide-close" data-action="close-guide" aria-label="Close">×</button>
          </div>
          <div class="quiz-guide-body">
            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${e(a?"1. Cơ chế hoạt động":"1. How Quizzes Work")}</h4>
              </div>
              <ul class="quiz-guide-list">
                ${a?`<li><strong>7 dạng câu hỏi:</strong> Trắc nghiệm 1 đáp án (<code>mcq_single</code>), Trắc nghiệm nhiều đáp án (<code>mcq_multi</code>), Đúng/Sai (<code>true_false</code>), Ghép cặp (<code>matching</code>), Điền chỗ trống <code>[1]</code>, <code>[2]</code> (<code>fill_blank</code>), Trả lời ngắn (<code>short_answer</code>) và Viết tự do tối đa 400 từ (<code>free_text</code>).</li>
                       <li><strong>Editor vs Preview &amp; Practice:</strong> Bên Editor dùng để soạn câu hỏi, đặt điểm và giải thích. Chuyển sang Preview để làm thử, chấm điểm tự động và xem giải thích từng lựa chọn.</li>
                       <li><strong>Lưu &amp; Import JSON:</strong> Tự động lưu sau khi chỉnh sửa; dùng nút <strong>Import JSON</strong> trên header để nạp nguyên bộ đề từ AI hoặc file sao lưu <strong>Export JSON</strong>.</li>`:`<li><strong>7 question types:</strong> Single MCQ (<code>mcq_single</code>), Multi MCQ (<code>mcq_multi</code>), True/False (<code>true_false</code>), Matching (<code>matching</code>), Fill in the Blank <code>[1]</code>, <code>[2]</code> (<code>fill_blank</code>), Short Answer (<code>short_answer</code>), and Free Text writing up to 400 words (<code>free_text</code>).</li>
                       <li><strong>Editor vs Preview &amp; Practice:</strong> Build questions, points, and explanations in Editor; switch to Preview to test auto-grading and per-option feedback.</li>
                       <li><strong>Auto-save &amp; Import JSON:</strong> Edits auto-save cleanly; use <strong>Import JSON</strong> in the header to load an AI-generated quiz or an exported JSON backup.</li>`}
              </ul>
            </section>

            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${e(a?"2. Prompt mẫu cho AI":"2. AI Prompt Template")}</h4>
                <button type="button" class="ctrl-btn" data-guide-copy="prompt">${e("Copy Prompt")}</button>
              </div>
              <pre class="quiz-guide-code">${e(t)}</pre>
            </section>

            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${e(a?"3. JSON mẫu chuẩn (Import JSON)":"3. Sample JSON (Import JSON)")}</h4>
                <button type="button" class="ctrl-btn" data-guide-copy="json">${e("Copy JSON")}</button>
              </div>
              <pre class="quiz-guide-code">${e(ce)}</pre>
            </section>
          </div>
        </div>
      </div>
    `}function g(){var n;if(W)return;if(!z){r.innerHTML='<div class="quiz-shell paper-grid"><div class="quiz-loading">Loading quiz...</div></div>';return}const a=((n=r.querySelector(".quiz-q-list"))==null?void 0:n.scrollTop)??0;document.title=`${z.title} - Quiz`,r.innerHTML=`
      <div class="quiz-shell paper-grid">
        ${de()}
        ${j==="editor"?pe():me()}
        ${ge()}
      </div>
    `;const t=r.querySelector(".quiz-q-list");t&&a>0&&(t.scrollTop=a),ve()}function ae(a){var t;if(a.key==="Escape"&&Z){Z=!1,g();return}if((a.ctrlKey||a.metaKey)&&a.key.toLowerCase()==="s"){a.preventDefault(),V();return}if(j==="preview"&&!F){const n=(t=document.activeElement)==null?void 0:t.tagName;if(n==="INPUT"||n==="TEXTAREA"||n==="SELECT")return;a.key==="ArrowLeft"&&E>0?(E-=1,g()):a.key==="ArrowRight"&&z&&E<z.questions.length-1&&(E+=1,g())}}g(),window.addEventListener("keydown",ae);const ze=$e(()=>{W||g()});return we(M).then(a=>{if(!W){if(!a||!a.quiz){C==null||C();return}z=a.quiz,P==null||P.setContext({kind:"quiz",label:`Quiz · ${z.title}`,getSnapshot:()=>({mode:"quiz",slug:M,title:z.title,questionCount:z.questions.length,activeQuestion:z.questions[x]||null,questions:z.questions.map((t,n)=>({index:n+1,type:t.type,questionText:String(t.questionText||"").slice(0,120)}))}),onApplyAction:async t=>{if(!z||!t||!Array.isArray(t.questions))return!1;if(t.type==="replace_quiz_questions")return z.questions=t.questions.map(n=>JSON.parse(JSON.stringify(n))),x=0,E=0,F=!1,N.clear(),I.clear(),await V(),g(),!0;if(t.type==="append_quiz_questions"){const n=z.questions.length;return z.questions.push(...t.questions.map(c=>JSON.parse(JSON.stringify(c)))),x=n,await V(),g(),!0}return!1}}),g()}}).catch(()=>{W||C==null||C()}),function(){W=!0,R&&clearTimeout(R),window.removeEventListener("keydown",ae),ze()}}export{Pe as mountQuizPresenter};
