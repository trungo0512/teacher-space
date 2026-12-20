import { escapeHtml } from '../lib/markdown.js';
import { bindDkDropdowns, closeDkDropdownsOutside, renderDkDropdown } from './dkDropdown.js';
import { getLang, onLangChange, renderLangToggleButton, t, toggleLang } from '../lib/i18n.js';
import { THEMES, applyGrid, applyTheme, getSavedGrid, getSavedTheme } from '../lib/themes.js';
import {
  FREE_TEXT_MAX_WORDS,
  QUIZ_TYPE_BY_ID,
  QUIZ_TYPE_META,
  buildAutoBatchesForCustom,
  convertQuestionType,
  countWords,
  createEmptyQuestion,
  evaluateQuestionResponse,
  groupBatchQuestionsByInstruction,
  loadQuiz,
  normalizeClientQuizData,
  resolveQuizBatches,
  saveQuiz,
  validateQuestion
} from '../lib/quizzes.js';
import { MAX_ACTIVE_BLANKS, MAX_BLANK_LABEL, planQuizBlanks, syncQuizBlankSlots } from '../lib/quizBlankSlots.js';

function typeLabel(type) {
  const info = QUIZ_TYPE_BY_ID[type] || QUIZ_TYPE_BY_ID.mcq_single;
  return getLang() === 'en' ? info.labelEn : info.labelVi;
}

const editorLabel = (en, vi) => getLang() === 'en' ? en : vi;
const hasText = (value) => Boolean(String(value ?? '').trim());
const tfAnswerLabel = (opt) => opt?.id === 'true' ? editorLabel('True', 'Đúng')
  : opt?.id === 'false' ? editorLabel('False', 'Sai') : String(opt?.text || '');
const matchLeftLabel = (idx, text) => `${idx < 0 ? '?' : idx + 1}. ${text || editorLabel('Column A item', 'Mục cột A')}`;
const matchRightLabel = (idx, text) => `${String.fromCharCode(65 + idx)}. ${text || editorLabel('Column B item', 'Mục cột B')}`;

function editorWarning(key) {
  if (key === 'quizWarnTooManyBlanks') {
    return editorLabel(`Use at most ${MAX_ACTIVE_BLANKS} different blanks in one question.`, `Mỗi câu chỉ dùng tối đa ${MAX_ACTIVE_BLANKS} chỗ trống khác nhau.`);
  }
  if (key === 'quizWarnBlankMarkerRange') {
    return editorLabel(`Number each blank from [1] to [${MAX_BLANK_LABEL}].`, `Đánh số chỗ trống từ [1] đến [${MAX_BLANK_LABEL}].`);
  }
  return t(key);
}

function insertBlankLabel(plan) {
  return plan.nextLabel ? t('quizBlankInsertBtn', { n: plan.nextLabel }) : editorLabel('Insert blank', 'Chèn chỗ trống');
}

function wouldDiscardQuizAnswer(q, converted) {
  if (!q || q.type === converted.type) return false;
  if (q.type === 'mcq_single' || q.type === 'mcq_multi' || q.type === 'true_false') {
    const options = q.options || [];
    const isTf = q.type === 'true_false';
    const authored = options.some((opt, i) =>
      hasText(opt.explanation) || (isTf ? opt.text !== (i === 0 ? 'True' : 'False') : hasText(opt.text))
    );
    const hasChangedSelection = options.some((opt, i) => Boolean(opt.isCorrect) !== (i < (q.type === 'mcq_multi' ? 2 : 1)));
    if (converted.type.startsWith('mcq_') && !isTf && options.length >= 2) {
      return (authored || hasChangedSelection) && options.some((opt, i) =>
        Boolean(opt.isCorrect) !== Boolean(converted.options[i]?.isCorrect));
    }
    return authored || hasChangedSelection;
  }
  if (q.type === 'fill_blank') {
    return (q.blanks || []).some((blank) => blank.caseSensitive || hasText(blank.explanation) || (blank.acceptedAnswers || []).some(hasText));
  }
  if (q.type === 'matching' && q.matching) {
    const { columnA = [], columnB = [], pairs = [], shuffleRight } = q.matching;
    return shuffleRight === false || [...columnA, ...columnB].some((item) => hasText(item.text)) ||
      pairs.some((pair, i) => hasText(pair.explanation) || pair.rightId !== columnB[i]?.id);
  }
  if (q.type === 'short_answer' && q.shortAnswer) {
    const answer = q.shortAnswer;
    return (answer.acceptedAnswers || []).some(hasText) || Boolean(answer.caseSensitive || answer.maxWords) || hasText(answer.placeholder);
  }
  if (q.type === 'free_text' && q.writing) {
    const writing = q.writing;
    return Boolean(writing.minWords || (writing.maxWords && writing.maxWords !== FREE_TEXT_MAX_WORDS)) ||
      hasText(writing.sampleAnswer) || hasText(writing.rubricNotes);
  }
  return false;
}

function renderQuizTypeDropdown(action, currentType = '') {
  const adding = action === 'add';
  const title = adding ? editorLabel('+ Add Question', '+ Thêm câu hỏi') : editorLabel('Change question type', 'Đổi dạng câu hỏi');
  return `<div class="quiz-type-dropdown${adding ? ' is-add' : ''}">${renderDkDropdown({
    id: adding ? 'quiz-add-type' : 'quiz-change-type',
    value: currentType,
    placeholder: adding ? title : '',
    options: QUIZ_TYPE_META.map(({ id }) => ({ value: id, label: typeLabel(id) })),
    accessibleLabel: adding ? title : `${title}: ${typeLabel(currentType)}`,
    compact: true,
    small: true,
    openOnHover: true,
    showAllOptions: true,
    inlineMenu: adding
  })}</div>`;
}

function deterministicShuffle(items, seedStr) {
  const arr = [...items];
  let seed = 2166136261;
  const s = String(seedStr || '');
  for (let i = 0; i < s.length; i += 1) {
    seed ^= s.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519);
    const j = Math.abs(seed) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const QUIZ_AI_PROMPT_VI = `Hay tao 1 bo Quiz IELTS dang JSON thuan (khong kem giai thich ben ngoai code block) dung cho tinh nang Import JSON cua Du Kich Studio.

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
- Chi dung dau gach ngang chuan "-", khong dung em-dash hoac en-dash.`;

const QUIZ_AI_PROMPT_EN = `Generate a pure JSON IELTS Quiz (no prose outside the JSON block) ready for Du Kich Studio's Import JSON feature.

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
- Use standard ASCII "-" hyphens only; never use em-dash or en-dash.`;

const QUIZ_SAMPLE_JSON = JSON.stringify(
  {
    version: 1,
    title: 'Sample IELTS Mini Check',
    subtitle: 'All 7 supported question types',
    questions: [
      {
        id: 'q-1',
        type: 'mcq_single',
        instruction: 'Choose ONE correct answer (A, B, C, or D).',
        questionText: 'She ____ in Da Nang since 2019.',
        points: 1,
        options: [
          { id: 'opt-a', label: 'A', text: 'has lived', isCorrect: true, explanation: 'Use present perfect with since + start point.' },
          { id: 'opt-b', label: 'B', text: 'lived', isCorrect: false, explanation: 'Past simple is for finished actions.' },
          { id: 'opt-c', label: 'C', text: 'lives', isCorrect: false, explanation: '' },
          { id: 'opt-d', label: 'D', text: 'is living', isCorrect: false, explanation: '' }
        ],
        generalExplanation: 'Present perfect connects a past starting point to the present.'
      },
      {
        id: 'q-2',
        type: 'mcq_multi',
        instruction: 'Choose ALL correct answers.',
        questionText: 'Which TWO features strengthen a Task 2 body paragraph?',
        points: 1,
        options: [
          { id: 'opt-a', label: 'A', text: 'Clear topic sentence', isCorrect: true, explanation: '' },
          { id: 'opt-b', label: 'B', text: 'Memorized filler idioms', isCorrect: false, explanation: '' },
          { id: 'opt-c', label: 'C', text: 'Logical example and result', isCorrect: true, explanation: '' }
        ],
        generalExplanation: ''
      },
      {
        id: 'q-3',
        type: 'true_false',
        instruction: 'Decide whether the statement is TRUE or FALSE.',
        questionText: 'Direct contradiction in IELTS Reading should be marked FALSE.',
        points: 1,
        options: [
          { id: 'true', label: 'T', text: 'True', isCorrect: true, explanation: '' },
          { id: 'false', label: 'F', text: 'False', isCorrect: false, explanation: '' }
        ],
        generalExplanation: ''
      },
      {
        id: 'q-4',
        type: 'matching',
        instruction: 'Match Column A with Column B.',
        questionText: 'Match each essay part to its role.',
        points: 1,
        matching: {
          shuffleRight: true,
          columnA: [
            { id: 'a1', text: 'Thesis statement' },
            { id: 'a2', text: 'Topic sentence' }
          ],
          columnB: [
            { id: 'b1', text: 'States central position in introduction' },
            { id: 'b2', text: 'States main idea of a body paragraph' }
          ],
          pairs: [
            { leftId: 'a1', rightId: 'b1', explanation: '' },
            { leftId: 'a2', rightId: 'b2', explanation: '' }
          ]
        },
        generalExplanation: ''
      },
      {
        id: 'q-5',
        type: 'fill_blank',
        instruction: 'Fill in each blank [1], [2].',
        questionText: 'Public transport can [1] traffic congestion if people [2] buses.',
        points: 1,
        blanks: [
          { id: 'b1', label: '1', acceptedAnswers: ['reduce', 'ease'], caseSensitive: false, explanation: '' },
          { id: 'b2', label: '2', acceptedAnswers: ['use', 'take'], caseSensitive: false, explanation: '' }
        ],
        generalExplanation: ''
      },
      {
        id: 'q-6',
        type: 'short_answer',
        instruction: 'Write ONE WORD only.',
        questionText: 'What noun describes a person who travels regularly between home and work?',
        points: 1,
        shortAnswer: {
          acceptedAnswers: ['commuter'],
          caseSensitive: false,
          maxWords: 1,
          placeholder: 'Type answer...'
        },
        generalExplanation: ''
      },
      {
        id: 'q-7',
        type: 'free_text',
        instruction: 'Write a short response (max 400 words).',
        questionText: 'Why do cities invest in metro lines?',
        points: 1,
        writing: {
          minWords: 20,
          maxWords: 400,
          sampleAnswer: 'Metro rail moves more passengers reliably while reducing per-capita emissions.',
          rubricNotes: 'Mention passenger capacity and congestion relief.'
        },
        generalExplanation: ''
      }
    ]
  },
  null,
  2
);

export function mountQuizPresenter(rootEl, slug, { onBackToLauncher, apolloCopilot = null }) {
  let destroyed = false;
  let activeTheme = applyTheme(getSavedTheme('du-kich'));
  applyGrid(true);
  let mode = 'editor'; // 'editor' | 'preview'
  let railTab = 'questions'; // 'questions' | 'batches'
  let railSearchQuery = '';
  let previewLayout = 'batch'; // 'batch' | 'single'
  let previewBatchIdx = 0;
  let openAccordionQid = '';
  let draggedBatchQ = null;
  let quiz = null;
  let selectedIdx = 0;
  let previewIdx = 0;
  let previewShuffleSeed = Date.now();
  let showSummary = false;
  let guideOpen = false;
  let saveState = 'saved'; // 'saved' | 'dirty' | 'saving' | 'error'
  let saveErrorMsg = '';
  let saveTimer = null;

  const responsesByQid = new Map();
  const checkedByQid = new Map();
  const checkedBatchIds = new Set();

  function setSaveState(next, errMsg = '') {
    saveState = next;
    saveErrorMsg = errMsg;
    const badge = rootEl.querySelector('#quiz-save-badge');
    if (badge) {
      badge.className = `quiz-save-badge ${next === 'dirty' ? 'is-dirty' : next === 'error' ? 'is-error' : ''}`;
      badge.textContent =
        next === 'saving'
          ? t('saving')
          : next === 'dirty'
            ? t('unsaved')
            : next === 'error'
              ? `${t('saveError')}${errMsg ? `: ${errMsg}` : ''}`
              : t('saved');
    }
  }

  async function persistQuizNow() {
    if (!quiz || destroyed) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    setSaveState('saving');
    try {
      const saved = await saveQuiz(slug, quiz);
      if (destroyed) return;
      if (saved?.quiz) quiz = saved.quiz;
      setSaveState('saved');
      const titleEl = rootEl.querySelector('#quiz-topbar-title');
      if (titleEl) titleEl.textContent = quiz.title || slug;
      const cntEl = rootEl.querySelector('#quiz-topbar-count');
      if (cntEl) cntEl.textContent = t('quizQuestionsCount', { n: quiz.questions.length });
    } catch (err) {
      if (!destroyed) setSaveState('error', err?.message || '');
    }
  }

  function scheduleSave() {
    setSaveState('dirty');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persistQuizNow();
    }, 1100);
  }

  function syncRailItemSnippet(idx) {
    const q = quiz?.questions?.[idx];
    if (!q) return;
    const card = rootEl.querySelector(`.quiz-q-item[data-q-idx="${idx}"]`);
    const snip = card?.querySelector('.quiz-q-snippet');
    if (snip) snip.textContent = q.questionText || t('quizFieldPromptPh');
    const warns = validateQuestion(q);
    let dot = card?.querySelector('.quiz-q-warn-dot');
    const topRight = card?.querySelector('.quiz-q-item-top-right');
    if (warns.length > 0 && !dot && topRight) {
      dot = document.createElement('span');
      dot.className = 'quiz-q-warn-dot';
      topRight.prepend(dot);
    } else if (warns.length === 0 && dot) {
      dot.remove();
    }
    const warnBox = rootEl.querySelector('#quiz-editor-warn-box');
    if (warnBox && idx === selectedIdx) {
      if (warns.length === 0) {
        warnBox.hidden = true;
      } else {
        warnBox.hidden = false;
        warnBox.innerHTML = `<ul>${warns.map((w) => `<li>${escapeHtml(editorWarning(w))}</li>`).join('')}</ul>`;
      }
    }
  }

  function syncTopbarHtml() {
    return `
      <header class="quiz-topbar">
        <div class="quiz-topbar-left">
          <button type="button" class="ctrl-btn" data-action="back-library">${escapeHtml(t('backDecks'))}</button>
          <div class="quiz-title-pill">
            <span class="quiz-title-pill-name" id="quiz-topbar-title">${escapeHtml(quiz.title)}</span>
            <span class="quiz-count-chip" id="quiz-topbar-count">${escapeHtml(t('quizQuestionsCount', { n: quiz.questions.length }))}</span>
          </div>
          <span class="quiz-save-badge ${saveState === 'dirty' ? 'is-dirty' : saveState === 'error' ? 'is-error' : ''}" id="quiz-save-badge">
            ${escapeHtml(saveState === 'saving' ? t('saving') : saveState === 'dirty' ? t('unsaved') : saveState === 'error' ? t('saveError') : t('saved'))}
          </span>
        </div>

        <div class="quiz-topbar-center">
          <div class="quiz-mode-switch" role="tablist">
            <button type="button" class="quiz-mode-btn ${mode === 'editor' ? 'is-active' : ''}" data-quiz-mode="editor">${escapeHtml(t('quizModeEditor'))}</button>
            <button type="button" class="quiz-mode-btn ${mode === 'preview' ? 'is-active' : ''}" data-quiz-mode="preview">${escapeHtml(t('quizModePreview'))}</button>
          </div>
        </div>

        <div class="quiz-topbar-right">
          <button type="button" class="ctrl-btn" data-action="save-now">${escapeHtml(t('save'))}</button>
          <label class="ctrl-btn" style="cursor:pointer;">
            <span>${escapeHtml(t('quizImportJson'))}</span>
            <input type="file" id="quiz-import-input" accept="application/json,.json" hidden>
          </label>
          <button type="button" class="ctrl-btn" data-action="export-json">${escapeHtml(t('quizExportJson'))}</button>
          <button type="button" class="ctrl-btn ctrl-btn-icon" data-action="open-guide" title="${escapeHtml(getLang() === 'vi' ? 'Hướng dẫn Quiz & Prompt AI' : 'Quiz Guide & AI Prompt')}" aria-label="Quiz Guide">?</button>
          ${renderLangToggleButton({ compact: true, id: 'quiz-lang-btn' })}
          <div class="theme-swatch-row" role="group" aria-label="Palette">
            ${THEMES.map(
              (th) => `
              <button
                type="button"
                class="theme-swatch-btn ${activeTheme === th.id ? 'is-active' : ''}"
                data-theme="${th.id}"
                style="--sw-accent: ${th.accent}; --sw-paper: ${th.paper};"
                title="${escapeHtml(th.label)}"
              ></button>`
            ).join('')}
          </div>
          <button type="button" class="ctrl-btn apollo-trigger-btn" data-action="toggle-apollo">${escapeHtml(t('apolloShort'))}</button>
        </div>
      </header>
    `;
  }

  function renderTypeEditorSection(q) {
    if (q.type === 'mcq_single' || q.type === 'mcq_multi') {
      const isMulti = q.type === 'mcq_multi';
      const opts = Array.isArray(q.options) ? q.options : [];
      return `
        <div class="quiz-answer-stack quiz-answer-mcq">
          ${isMulti ? `
          <div class="quiz-field-row">
            <span class="quiz-hint-line">${escapeHtml(t('quizMultiRuleHint'))}</span>
            <button type="button" class="quiz-text-action" data-edit-action="add-option">${escapeHtml(t('quizAddOption'))}</button>
          </div>
          ` : ''}
          ${opts
            .map(
              (opt, oIdx) => `
              <div class="quiz-opt-card ${opt.isCorrect ? 'is-correct-marked' : ''}" data-opt-idx="${oIdx}">
                <div class="quiz-opt-main-row">
                  <input
                    type="${isMulti ? 'checkbox' : 'radio'}"
                    name="correct-opt-${escapeHtml(q.id)}"
                    ${opt.isCorrect ? 'checked' : ''}
                    data-opt-correct="${oIdx}"
                    aria-label="${escapeHtml(editorLabel('Mark option', 'Chọn phương án'))} ${escapeHtml(opt.label || String.fromCharCode(65 + oIdx))} ${escapeHtml(editorLabel('as correct', 'làm đáp án đúng'))}"
                  >
                  <span class="quiz-opt-letter">${escapeHtml(opt.label || String.fromCharCode(65 + oIdx))}</span>
                  <input
                    type="text"
                    class="quiz-input"
                    value="${escapeHtml(opt.text || '')}"
                    placeholder="Option ${escapeHtml(opt.label || String.fromCharCode(65 + oIdx))}"
                    aria-label="${escapeHtml(editorLabel('Option', 'Phương án'))} ${escapeHtml(opt.label || String.fromCharCode(65 + oIdx))}"
                    data-opt-text="${oIdx}"
                  >
                  ${
                    opts.length > 2
                      ? `<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-option" data-opt-idx="${oIdx}" title="${escapeHtml(t('quizRemoveOption'))}">×</button>`
                      : ''
                  }
                </div>
                <input
                  type="text"
                  class="quiz-input quiz-opt-expl-input"
                  value="${escapeHtml(opt.explanation || '')}"
                  placeholder="${escapeHtml(t('quizFieldOptExplPh'))}"
                  aria-label="${escapeHtml(editorLabel('Explanation for option', 'Giải thích cho phương án'))} ${escapeHtml(opt.label || String.fromCharCode(65 + oIdx))}"
                  data-opt-expl="${oIdx}"
                >
              </div>
            `
            )
            .join('')}
        </div>
      `;
    }

    if (q.type === 'true_false') {
      return `
        <fieldset class="quiz-answer-stack quiz-answer-tf">
          <legend class="quiz-hint-line">${escapeHtml(t('quizTrueFalseLabel'))}</legend>
          <div class="quiz-tf-choices">
            ${(q.options || []).map((opt, idx) => `
              <label class="quiz-tf-choice${opt.isCorrect ? ' is-correct-marked' : ''}">
                <input type="radio" name="tf-correct-${escapeHtml(q.id)}" ${opt.isCorrect ? 'checked' : ''} data-opt-correct="${idx}">
                <span>${escapeHtml(tfAnswerLabel(opt))}</span>
              </label>
            `).join('')}
          </div>
        </fieldset>
      `;
    }

    if (q.type === 'matching') {
      const m = q.matching || { columnA: [], columnB: [], pairs: [], shuffleRight: true };
      const renderColumn = (side, items) => {
        const right = side === 'b';
        const columnLabel = t(right ? 'quizMatchColB' : 'quizMatchColA');
        return `
          <div class="quiz-match-col-list">
            <div class="quiz-field-row">
              <span class="quiz-field-label">${escapeHtml(columnLabel)}</span>
              <button type="button" class="quiz-text-action" data-edit-action="add-match-${side}">${escapeHtml(t(right ? 'quizMatchAddRight' : 'quizMatchAddLeft'))}</button>
            </div>
            ${items.map((item, idx) => {
              const key = right ? String.fromCharCode(65 + idx) : idx + 1;
              const name = `${columnLabel} ${key}`;
              return `
                <div class="quiz-match-row">
                  <span class="quiz-opt-letter">${key}</span>
                  <input type="text" class="quiz-input" value="${escapeHtml(item.text || '')}"
                    data-match-${side}-text="${idx}" aria-label="${escapeHtml(name)}" placeholder="${escapeHtml(name)}">
                  ${items.length > 2 ? `<button type="button" class="quiz-mini-btn is-danger" data-edit-action="remove-match-${side}" data-idx="${idx}" aria-label="${escapeHtml(t('delete'))} ${escapeHtml(name)}">×</button>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `;
      };
      return `
        <div class="quiz-answer-stack quiz-answer-match">
          <div class="quiz-match-columns">
            ${renderColumn('a', m.columnA)}
            ${renderColumn('b', m.columnB)}
          </div>
          <label class="quiz-match-case">
            <input type="checkbox" ${m.shuffleRight !== false ? 'checked' : ''} data-match-shuffle>
            <span>${escapeHtml(t('quizMatchShuffleRight'))}</span>
          </label>
          <h4>${escapeHtml(t('quizMatchPairs'))}</h4>
          <div class="quiz-answer-stack">
            ${m.pairs.map((pair, pIdx) => {
              const leftIdx = m.columnA.findIndex((item) => item.id === pair.leftId);
              const left = m.columnA[leftIdx];
              return `
                <label class="quiz-pair-map-row">
                  <span class="quiz-pair-label" data-match-left-label="${leftIdx}">${escapeHtml(matchLeftLabel(leftIdx, left?.text))}</span>
                  <span aria-hidden="true">→</span>
                  <select class="quiz-select" data-match-pair-right="${pIdx}">
                    <option value="">${escapeHtml(t('quizMatchPickRight'))}</option>
                    ${m.columnB.map((item, idx) => `
                      <option value="${escapeHtml(item.id)}" data-match-right-label="${idx}" ${pair.rightId === item.id ? 'selected' : ''}>${escapeHtml(matchRightLabel(idx, item.text))}</option>
                    `).join('')}
                  </select>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (q.type === 'fill_blank') {
      return `<div class="quiz-blanks-host">${renderBlankAnswerRows(planQuizBlanks(q))}</div>`;
    }

    if (q.type === 'short_answer') {
      const sa = q.shortAnswer || { acceptedAnswers: [], caseSensitive: false, maxWords: 0, placeholder: '' };
      return `
        <div class="quiz-answer-stack quiz-answer-short">
          <label class="quiz-field">
            <span class="quiz-field-label">${escapeHtml(t('quizShortAccepted'))}</span>
            <textarea class="quiz-textarea" rows="3" placeholder="${escapeHtml(t('quizShortAcceptedPh'))}" data-short-accepted>${escapeHtml((sa.acceptedAnswers || []).join('\n'))}</textarea>
            <span class="quiz-hint-line">${escapeHtml(editorLabel('Put one accepted answer on each line.', 'Mỗi đáp án được chấp nhận để trên một dòng.'))}</span>
          </label>
          <div class="quiz-answer-settings">
            <label class="quiz-field">
              <span class="quiz-field-label">${escapeHtml(t('quizShortMaxWords'))}</span>
              <input type="number" min="0" max="50" class="quiz-input" value="${Number(sa.maxWords) || 0}" data-short-maxwords>
              <span class="quiz-hint-line">${escapeHtml(editorLabel('0 means no word limit.', 'Nhập 0 nếu không giới hạn số từ.'))}</span>
            </label>
            <label class="quiz-field">
              <span class="quiz-field-label">${escapeHtml(t('quizShortPhLabel'))}</span>
              <input type="text" class="quiz-input" value="${escapeHtml(sa.placeholder || '')}" data-short-placeholder>
            </label>
          </div>
          <label class="quiz-match-case">
            <input type="checkbox" ${sa.caseSensitive ? 'checked' : ''} data-short-case>
            <span>${escapeHtml(t('quizCaseSensitive'))}</span>
          </label>
        </div>
      `;
    }

    const w = q.writing || {};
    return `
      <div class="quiz-answer-stack quiz-answer-writing">
        <span class="quiz-hint-line">${escapeHtml(editorLabel('Free text does not have an automatic correct answer.', 'Bài viết tự do không có đáp án chấm đúng tự động.'))}</span>
        <div class="quiz-answer-settings">
          <label class="quiz-field">
            <span class="quiz-field-label">${escapeHtml(t('quizFreeMinWords'))}</span>
            <input type="number" min="0" max="${FREE_TEXT_MAX_WORDS}" class="quiz-input" value="${Number(w.minWords) || 0}" data-free-minwords>
          </label>
          <label class="quiz-field">
            <span class="quiz-field-label">${escapeHtml(t('quizFreeMaxWords'))}</span>
            <input type="number" min="1" max="${FREE_TEXT_MAX_WORDS}" class="quiz-input" value="${Math.min(FREE_TEXT_MAX_WORDS, Number(w.maxWords) || FREE_TEXT_MAX_WORDS)}" data-free-maxwords>
          </label>
        </div>
      </div>
    `;
  }

  function renderTypeFeedback(q) {
    if (q.type === 'true_false') {
      return `<div class="quiz-answer-settings">
        ${(q.options || []).map((opt, idx) => `
          <label class="quiz-field">
            <span class="quiz-field-label">${escapeHtml(editorLabel('Why', 'Vì sao'))} ${escapeHtml(tfAnswerLabel(opt))}?</span>
            <input type="text" class="quiz-input" value="${escapeHtml(opt.explanation || '')}"
              placeholder="${escapeHtml(t('quizFieldOptExplPh'))}" data-opt-expl="${idx}">
          </label>
        `).join('')}
      </div>`;
    }
    if (q.type === 'matching') {
      const m = q.matching || { columnA: [], pairs: [] };
      if (!m.pairs.length) return '';
      return `<div class="quiz-answer-stack">
        <span class="quiz-hint-line">${escapeHtml(editorLabel('Explain a pair when learners need more context.', 'Thêm giải thích cho cặp cần làm rõ.'))}</span>
        ${m.pairs.map((pair, idx) => {
          const leftIdx = m.columnA.findIndex((item) => item.id === pair.leftId);
          return `<label class="quiz-field">
            <span class="quiz-field-label" data-match-left-label="${leftIdx}">${escapeHtml(matchLeftLabel(leftIdx, m.columnA[leftIdx]?.text))}</span>
            <input type="text" class="quiz-input" value="${escapeHtml(pair.explanation || '')}"
              placeholder="${escapeHtml(t('quizFieldOptExplPh'))}" data-match-pair-expl="${idx}">
          </label>`;
        }).join('')}
      </div>`;
    }
    if (q.type === 'free_text') {
      const w = q.writing || {};
      return `
        <label class="quiz-field">
          <span class="quiz-field-label">${escapeHtml(t('quizFreeSample'))}</span>
          <textarea class="quiz-textarea" rows="4" placeholder="${escapeHtml(t('quizFreeSamplePh'))}" data-free-sample>${escapeHtml(w.sampleAnswer || '')}</textarea>
        </label>
        <label class="quiz-field">
          <span class="quiz-field-label">${escapeHtml(t('quizFreeRubric'))}</span>
          <textarea class="quiz-textarea" rows="2" placeholder="${escapeHtml(t('quizFreeRubricPh'))}" data-free-rubric>${escapeHtml(w.rubricNotes || '')}</textarea>
        </label>
      `;
    }
    return '';
  }

  function renderBlankAnswerRows(plan) {
    return `
      <div class="quiz-answer-stack quiz-answer-blanks">
        <span class="quiz-hint-line">${escapeHtml(editorLabel('Separate accepted answers with a semicolon.', 'Phân cách các đáp án được chấp nhận bằng dấu chấm phẩy.'))}</span>
        ${plan.active.length ? '' : `<span class="quiz-hint-line">${escapeHtml(editorLabel('Type a marker like [1] in the question to add its answer here.', 'Gõ ký hiệu như [1] trong câu hỏi để thêm ô đáp án ở đây.'))}</span>`}
        ${plan.active.map((blank) => {
          const label = escapeHtml(blank.label);
          const id = escapeHtml(blank.id);
          return `
            <div class="quiz-opt-card">
              <div class="quiz-opt-main-row">
                <span class="quiz-opt-letter">[${label}]</span>
                <input type="text" class="quiz-input" value="${escapeHtml((blank.acceptedAnswers || []).join('; '))}"
                  placeholder="${escapeHtml(t('quizBlankAcceptedPh'))}"
                  aria-label="${escapeHtml(editorLabel('Accepted answers for blank', 'Đáp án cho ô'))} [${label}]"
                  data-blank-accepted="${id}">
                <label class="quiz-match-case">
                  <input type="checkbox" ${blank.caseSensitive ? 'checked' : ''} data-blank-case="${id}">
                  <span>${escapeHtml(editorLabel('Match case', 'Phân biệt hoa thường'))}</span>
                </label>
              </div>
              <input type="text" class="quiz-input quiz-opt-expl-input" value="${escapeHtml(blank.explanation || '')}"
                placeholder="${escapeHtml(t('quizFieldOptExplPh'))}"
                aria-label="${escapeHtml(editorLabel('Explanation for blank', 'Giải thích cho ô'))} [${label}]" data-blank-expl="${id}">
            </div>
          `;
        }).join('')}
        ${plan.retained.length ? `<span class="quiz-hint-line">${escapeHtml(editorLabel(
          'Saved answers for removed markers are hidden. Type the same number to restore an answer.',
          'Đáp án của các ký hiệu đã bỏ vẫn được giữ. Gõ lại đúng số để khôi phục.'
        ))}</span>` : ''}
      </div>
    `;
  }

  function renderBatchesRailContent(questions) {
    const lang = getLang();
    const isEn = lang === 'en';
    const bCfg = quiz.batchConfig || { mode: 'auto', customBatches: [] };
    const isCustom = bCfg.mode === 'custom';
    const batches = resolveQuizBatches(quiz, lang, { includeEmptyCustom: isCustom });
    const qGlobalIdx = new Map(questions.map((item, idx) => [item.id, idx]));

    return `
      <div class="quiz-batch-mode-row">
        <button type="button" class="quiz-seg-btn ${!isCustom ? 'is-active' : ''}" data-batch-mode="auto">${isEn ? 'Auto Batch' : 'Tự gom nhóm'}</button>
        <button type="button" class="quiz-seg-btn ${isCustom ? 'is-active' : ''}" data-batch-mode="custom">${isEn ? 'Custom Batch' : 'Chia thủ công'}</button>
      </div>
      <div class="quiz-hint-line" style="font-size:11.5px;margin-bottom:8px;">
        ${escapeHtml(
          isCustom
            ? (isEn ? 'Drag questions between batches of the same type, or split large batches.' : 'Kéo câu hỏi sang Batch cùng dạng, hoặc bấm Tách để chia nhỏ Batch lớn.')
            : (isEn ? 'Auto-groups all questions of the same type together.' : 'Tự động gom tất cả câu chung dạng vào cùng 1 màn hình.')
        )}
      </div>

      <div class="quiz-batch-rail-list">
        ${
          batches.length === 0
            ? `<div class="quiz-hint-line">${escapeHtml(t('quizNoQuestions'))}</div>`
            : batches
                .map((b) => {
                  const typeMeta = QUIZ_TYPE_BY_ID[b.type] || QUIZ_TYPE_BY_ID.mcq_single;
                  const sameTypeCount = batches.filter((x) => x.type === b.type).length;
                  return `
                    <div class="quiz-batch-card" data-batch-drop="${escapeHtml(b.id)}" data-batch-drop-type="${escapeHtml(b.type)}">
                      <div class="quiz-batch-card-head">
                        <span class="quiz-type-badge">${escapeHtml(typeMeta.code)}</span>
                        ${
                          isCustom
                            ? `<input type="text" class="quiz-batch-title-inp" data-batch-title="${escapeHtml(b.id)}" value="${escapeHtml(b.title)}" maxlength="80">`
                            : `<strong class="quiz-batch-card-title">${escapeHtml(b.title)}</strong>`
                        }
                        <span class="quiz-batch-count-pill">${b.questions.length}</span>
                      </div>

                      ${
                        isCustom
                          ? `<div class="quiz-batch-card-tools">
                              ${b.questions.length >= 2 ? `<button type="button" class="quiz-mini-btn" data-batch-split="${escapeHtml(b.id)}">${isEn ? 'Split 1/2' : 'Tách đôi'}</button>` : ''}
                              <button type="button" class="quiz-mini-btn" data-batch-add-same="${escapeHtml(b.type)}">+ Batch</button>
                              ${sameTypeCount > 1 ? `<button type="button" class="quiz-mini-btn is-danger" data-batch-del="${escapeHtml(b.id)}" title="${escapeHtml(t('delete'))}">×</button>` : ''}
                            </div>`
                          : ''
                      }

                      <div class="quiz-batch-chips">
                        ${
                          b.questions.length === 0
                            ? `<span class="quiz-batch-empty-drop">${escapeHtml(isEn ? 'Drop matching questions here' : 'Kéo câu cùng dạng vào đây')}</span>`
                            : b.questions
                                .map((qItem) => {
                                  const gIdx = qGlobalIdx.get(qItem.id) ?? 0;
                                  const isSel = gIdx === selectedIdx;
                                  const snip = (qItem.questionText || t('quizFieldPromptPh')).slice(0, 34);
                                  return `
                                    <div
                                      class="quiz-batch-q-chip ${isSel ? 'is-selected' : ''}"
                                      ${isCustom ? 'draggable="true"' : ''}
                                      data-batch-q-drag="${escapeHtml(qItem.id)}"
                                      data-batch-q-type="${escapeHtml(qItem.type)}"
                                      data-batch-from="${escapeHtml(b.id)}"
                                      data-q-idx="${gIdx}"
                                      title="${escapeHtml(qItem.questionText || '')}"
                                    >
                                      <span class="quiz-q-num">#${String(gIdx + 1).padStart(2, '0')}</span>
                                      <span class="quiz-batch-q-snip">${escapeHtml(snip)}</span>
                                    </div>
                                  `;
                                })
                                .join('')
                        }
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </div>
    `;
  }

  function matchesRailSearch(item, idx, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return true;
    const numMatch = q.match(/^#?q?-?(\d+)$/i);
    if (numMatch) {
      return (
        idx + 1 === Number(numMatch[1]) ||
        String(idx + 1).includes(numMatch[1]) ||
        String(item.id || '').toLowerCase() === q
      );
    }
    const haystack = [
      item.questionText,
      item.instruction,
      item.generalExplanation,
      (item.options || []).map((o) => o?.text || '').join(' '),
      (item.blanks || []).flatMap((b) => b?.acceptedAnswers || []).join(' '),
      (item.shortAnswer?.acceptedAnswers || []).join(' ')
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }

  function renderQuestionRailItemsHtml(questions, safeIdx) {
    if (!questions || questions.length === 0) {
      return `<div class="quiz-hint-line">${escapeHtml(t('quizNoQuestions'))}</div>`;
    }
    const matched = questions
      .map((item, idx) => ({ item, idx }))
      .filter(({ item, idx }) => matchesRailSearch(item, idx, railSearchQuery));
    if (matched.length === 0) {
      return `<div class="quiz-hint-line">${escapeHtml(editorLabel('No matching questions.', 'Không tìm thấy câu hỏi phù hợp.'))}</div>`;
    }
    return matched.map(({ item, idx }) => {
      const info = QUIZ_TYPE_BY_ID[item.type] || QUIZ_TYPE_BY_ID.mcq_single;
      const itemWarns = validateQuestion(item);
      const num = String(idx + 1).padStart(2, '0');
      return `
        <div class="quiz-q-item ${idx === safeIdx ? 'is-selected' : ''}" data-q-idx="${idx}">
          <button type="button" class="quiz-q-select" data-select-q="${idx}" ${idx === safeIdx ? 'aria-current="true"' : ''}>
            <span class="quiz-q-item-top">
              <span class="quiz-q-num">#${num}</span>
              <span class="quiz-q-item-top-right">
                ${itemWarns.length > 0 ? `<span class="quiz-q-warn-dot" title="${escapeHtml(editorLabel('Incomplete', 'Chưa hoàn chỉnh'))}"></span>` : ''}
                <span class="quiz-type-badge" title="${escapeHtml(typeLabel(item.type))}">${escapeHtml(info.code)}</span>
              </span>
            </span>
            <span class="quiz-q-snippet">${escapeHtml(item.questionText || t('quizFieldPromptPh'))}</span>
          </button>
          <details class="quiz-q-disclosure" data-quiz-disclosure>
            <summary class="quiz-q-more" aria-label="${escapeHtml(editorLabel('Actions for question', 'Thao tác cho câu'))} ${num}" title="${escapeHtml(editorLabel('Question actions', 'Thao tác với câu hỏi'))}">⋯</summary>
            <div class="quiz-q-item-actions">
              <button type="button" class="quiz-text-action" data-q-move="-1" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>${escapeHtml(t('quizMoveUp'))}</button>
              <button type="button" class="quiz-text-action" data-q-move="1" data-idx="${idx}" ${idx === questions.length - 1 ? 'disabled' : ''}>${escapeHtml(t('quizMoveDown'))}</button>
              <button type="button" class="quiz-text-action" data-q-dup="${idx}">${escapeHtml(t('quizDuplicate'))}</button>
              <button type="button" class="quiz-text-action is-danger" data-q-del="${idx}">${escapeHtml(t('delete'))}</button>
            </div>
          </details>
        </div>
      `;
    }).join('');
  }

  function renderEditorWorkspace() {
    const questions = quiz.questions || [];
    const safeIdx = Math.max(0, Math.min(questions.length - 1, selectedIdx));
    selectedIdx = safeIdx;
    const q = questions[safeIdx] || null;
    const warns = q ? validateQuestion(q) : [];
    const blankPlan = q?.type === 'fill_blank' ? planQuizBlanks(q) : null;
    const isEn = getLang() === 'en';
    const resolvedBatches = resolveQuizBatches(quiz, getLang(), {
      includeEmptyCustom: quiz.batchConfig?.mode === 'custom'
    });

    return `
      <div class="quiz-editor-grid">
        <aside class="quiz-rail" aria-label="Quiz Questions">
          <div class="quiz-meta-box">
            <input type="text" class="quiz-input" id="quiz-meta-title" value="${escapeHtml(quiz.title || '')}" placeholder="${escapeHtml(t('phQuizTitle'))}">
            <input type="text" class="quiz-input" id="quiz-meta-sub" value="${escapeHtml(quiz.subtitle || '')}" placeholder="${escapeHtml(t('phQuizSub'))}" style="font-size:12.5px;padding:7px 10px;">
          </div>

          <div class="quiz-rail-tabs" role="tablist">
            <button type="button" role="tab" class="quiz-rail-tab ${railTab === 'questions' ? 'is-active' : ''}" data-rail-tab="questions">
              ${escapeHtml(t('quizQuestionsList'))} (${questions.length})
            </button>
            <button type="button" role="tab" class="quiz-rail-tab ${railTab === 'batches' ? 'is-active' : ''}" data-rail-tab="batches">
              Batches (${resolvedBatches.length})
            </button>
          </div>

          ${
            railTab === 'batches'
              ? renderBatchesRailContent(questions)
              : `
                <div class="quiz-rail-search-wrap">
                  <input
                    type="text"
                    class="quiz-rail-search-input"
                    id="quiz-rail-search"
                    value="${escapeHtml(railSearchQuery)}"
                    placeholder="${escapeHtml(isEn ? 'Search #number or keyword...' : 'Tìm số câu (#12) hoặc từ khóa...')}"
                    autocomplete="off"
                  >
                  <button type="button" class="quiz-rail-search-clear" id="quiz-rail-search-clear" ${railSearchQuery ? '' : 'hidden'} aria-label="Clear search">×</button>
                </div>

                ${renderQuizTypeDropdown('add')}

                <div class="quiz-q-list" id="quiz-q-list">
                  ${renderQuestionRailItemsHtml(questions, safeIdx)}
                </div>
              `
          }
        </aside>

        <main class="quiz-editor-main">
          ${
            !q
              ? `<div class="quiz-hint-line">${escapeHtml(t('quizNoQuestions'))}</div>`
              : `
                <div class="quiz-form-header">
                  <div class="quiz-current-question">
                    <h2>${escapeHtml(editorLabel('Question', 'Câu hỏi'))} #${String(safeIdx + 1).padStart(2, '0')}</h2>
                    ${renderQuizTypeDropdown('change', q.type)}
                  </div>
                  <label class="quiz-points-field">
                    <span>${escapeHtml(t('quizFieldPoints'))}</span>
                    <input type="number" min="0" max="100" step="0.5" class="quiz-input" id="quiz-q-points" value="${Number(q.points) || 0}">
                  </label>
                </div>

                <div class="quiz-warn-box" id="quiz-editor-warn-box" ${warns.length === 0 ? 'hidden' : ''}>
                  <ul>${warns.map((w) => `<li>${escapeHtml(editorWarning(w))}</li>`).join('')}</ul>
                </div>

                <section class="quiz-editor-section" aria-labelledby="quiz-prompt-heading">
                  <h3 id="quiz-prompt-heading">${escapeHtml(editorLabel('Prompt', 'Nội dung câu hỏi'))}</h3>
                  <div class="quiz-field">
                    <div class="quiz-field-row" style="justify-content:flex-end;">
                      <button type="button" class="quiz-text-action" data-edit-action="reset-instr">${escapeHtml(t('quizUseDefaultInstr'))}</button>
                    </div>
                    <input type="text" class="quiz-input" id="quiz-q-instruction" value="${escapeHtml(q.instruction || '')}" aria-label="${escapeHtml(t('quizFieldInstruction'))}" placeholder="${escapeHtml(t('quizFieldInstruction'))}">
                  </div>

                  <div class="quiz-field">
                    ${blankPlan ? `<div class="quiz-field-row" style="justify-content:flex-end;">
                      <button type="button" class="quiz-text-action" data-edit-action="insert-blank" ${blankPlan.nextLabel ? '' : 'disabled'}>${escapeHtml(insertBlankLabel(blankPlan))}</button>
                    </div>` : ''}
                    <textarea class="quiz-textarea" id="quiz-q-prompt" rows="3" aria-label="${escapeHtml(t('quizFieldPrompt'))}" placeholder="${escapeHtml(t('quizFieldPrompt'))}">${escapeHtml(q.questionText || '')}</textarea>
                    ${q.type === 'fill_blank' ? `<span class="quiz-hint-line">${escapeHtml(editorLabel('Use [1], [2]… where learners should fill in an answer.', 'Đặt [1], [2]… vào chỗ học viên cần điền đáp án.'))}</span>` : ''}
                  </div>
                </section>

                <section class="quiz-editor-section" aria-labelledby="quiz-answers-heading">
                  ${q.type === 'mcq_single' ? `
                    <div class="quiz-field-row" style="flex-wrap:wrap;">
                      <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;">
                        <h3 id="quiz-answers-heading">${escapeHtml(editorLabel('Answers', 'Đáp án'))}</h3>
                        <span class="quiz-hint-line">- ${escapeHtml(editorLabel('Mark the correct option.', 'Chọn một đáp án đúng.'))}</span>
                      </div>
                      <button type="button" class="quiz-text-action" data-edit-action="add-option">${escapeHtml(t('quizAddOption'))}</button>
                    </div>
                  ` : `<h3 id="quiz-answers-heading">${escapeHtml(editorLabel('Answers', 'Đáp án'))}</h3>`}
                  ${renderTypeEditorSection(q)}
                </section>

                <section class="quiz-editor-section" aria-labelledby="quiz-feedback-heading">
                  <h3 id="quiz-feedback-heading">${escapeHtml(editorLabel('Feedback', 'Giải thích'))}</h3>
                  ${renderTypeFeedback(q)}
                  <textarea class="quiz-textarea" id="quiz-q-general-expl" rows="3" aria-label="${escapeHtml(t('quizFieldGeneralExpl'))}" placeholder="${escapeHtml(t('quizFieldGeneralExpl'))}">${escapeHtml(q.generalExplanation || '')}</textarea>
                </section>
              `
          }
        </main>
      </div>
    `;
  }

  function renderFillBlankInlinePrompt(q, respMap, isChecked, evalRes) {
    const plan = planQuizBlanks(q);
    const inlineHtml = plan.chunks.map((part, i) => {
      const blank = plan.slotsByChunk.get(i);
      if (!blank) return escapeHtml(part);
      const val = String((respMap && respMap[blank.id]) || '');
      const ok = evalRes?.details?.blankResults?.[blank.id];
      const cls = isChecked && !evalRes?.details?.invalidBlankSetup ? (ok ? 'is-correct' : 'is-incorrect') : '';
      return `<input type="text" class="quiz-inline-blank ${cls}" data-prev-qid="${escapeHtml(q.id)}" data-prev-blank="${escapeHtml(blank.id)}" value="${escapeHtml(val)}" aria-label="Blank ${escapeHtml(blank.label)}" ${isChecked ? 'disabled' : ''}>`;
    }).join('');
    return { inlineHtml, extraBlanks: plan.tracked ? [] : plan.active, plan };
  }

  function renderQuestionBodyHtml(q, { isChecked, evalRes, batchMode = false }) {
    const response = responsesByQid.get(q.id);
    const qidAttr = `data-prev-qid="${escapeHtml(q.id)}"`;

    if (q.type === 'mcq_single' || q.type === 'mcq_multi' || q.type === 'true_false') {
      const isMulti = q.type === 'mcq_multi';
      const isShuffleMcq = q.type === 'mcq_single' || q.type === 'mcq_multi';
      const displayOptions = isShuffleMcq
        ? deterministicShuffle(q.options || [], `${previewShuffleSeed}:${slug}:${q.id}`)
        : q.options || [];
      const chosenSet = new Set(
        isMulti ? (Array.isArray(response) ? response : []) : response ? [String(response)] : []
      );
      return `
        <div class="quiz-prompt-display">${escapeHtml(q.questionText)}</div>
        <div class="quiz-preview-options">
          ${displayOptions
            .map((opt, idx) => {
              const displayLetter = isShuffleMcq ? String.fromCharCode(65 + (idx % 26)) : opt.label || '';
              const isChosen = chosenSet.has(opt.id);
              let cls = isChosen ? 'is-selected' : '';
              if (isChecked) {
                if (opt.isCorrect) cls = 'is-revealed-correct';
                else if (isChosen && !opt.isCorrect) cls = 'is-revealed-wrong';
              }
              const showOptExpl = !batchMode && isChecked && String(opt.explanation || '').trim().length > 0;
              return `
                <button type="button" class="quiz-choice-btn ${cls}" ${qidAttr} data-prev-choice="${escapeHtml(opt.id)}" ${isChecked ? 'disabled' : ''}>
                  <div class="quiz-choice-row">
                    <span class="quiz-opt-letter">${escapeHtml(displayLetter)}</span>
                    <span>${escapeHtml(opt.text || '')}</span>
                  </div>
                  ${showOptExpl ? `<div class="quiz-sub-expl-note">${escapeHtml(opt.explanation)}</div>` : ''}
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    }

    if (q.type === 'matching') {
      const m = q.matching || { shuffleRight: true, columnA: [], columnB: [], pairs: [] };
      const colBOrdered = m.shuffleRight !== false ? deterministicShuffle(m.columnB, `${slug}:${q.id}`) : m.columnB;
      const respMap = response && typeof response === 'object' ? response : {};
      return `
        <div class="quiz-prompt-display">${escapeHtml(q.questionText)}</div>
        <div class="quiz-match-preview-grid">
          <div class="quiz-match-preview-left">
            ${m.columnA
              .map((aItem, idx) => {
                const pair = m.pairs.find((p) => p.leftId === aItem.id);
                const selectedRight = respMap[aItem.id] || '';
                const pairOk = evalRes?.details?.pairResults?.[aItem.id];
                const slotCls = isChecked ? (pairOk ? 'is-correct' : 'is-incorrect') : '';
                const correctBIdx = colBOrdered.findIndex((b) => b.id === pair?.rightId);
                const correctB = correctBIdx >= 0 ? colBOrdered[correctBIdx] : null;
                const showPairExpl = !batchMode && isChecked && String(pair?.explanation || '').trim().length > 0;
                return `
                  <div class="quiz-match-slot ${slotCls}">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                      <strong style="font-size:14px;">${idx + 1}. ${escapeHtml(aItem.text)}</strong>
                      <select class="quiz-select" style="max-width:290px;" ${qidAttr} data-prev-match="${escapeHtml(aItem.id)}" ${isChecked ? 'disabled' : ''}>
                        <option value="">${escapeHtml(t('quizMatchPickRight'))}</option>
                        ${colBOrdered
                          .map(
                            (bItem, bIdx) =>
                              `<option value="${escapeHtml(bItem.id)}" ${selectedRight === bItem.id ? 'selected' : ''}>${String.fromCharCode(65 + bIdx)}. ${escapeHtml(bItem.text)}</option>`
                          )
                          .join('')}
                      </select>
                    </div>
                    ${
                      !batchMode && isChecked && !pairOk && correctB
                        ? `<div class="quiz-hint-line" style="color:#15803D;">Correct: ${String.fromCharCode(65 + correctBIdx)}. ${escapeHtml(correctB.text)}</div>`
                        : ''
                    }
                    ${showPairExpl ? `<div class="quiz-sub-expl-note" style="margin-left:0;">${escapeHtml(pair.explanation)}</div>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="quiz-match-preview-right">
            <span class="quiz-field-label">${escapeHtml(t('quizMatchColB'))}</span>
            ${colBOrdered
              .map(
                (bItem, bIdx) => `
                <div class="quiz-match-bank-card">
                  <span class="quiz-opt-letter">${String.fromCharCode(65 + bIdx)}</span>
                  <span>${escapeHtml(bItem.text)}</span>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (q.type === 'fill_blank') {
      const respMap = response && typeof response === 'object' ? response : {};
      const { inlineHtml, extraBlanks, plan } = renderFillBlankInlinePrompt(q, respMap, isChecked, evalRes);
      const blanksWithDetails = !batchMode && isChecked && !plan.invalid && !plan.overflow ? plan.active : [];
      return `
        <div class="quiz-prompt-display">${inlineHtml}</div>
        ${plan.invalid || plan.overflow ? `<p class="quiz-hint-line" role="status">${escapeHtml(editorWarning(plan.invalid ? 'quizWarnBlankMarkerRange' : 'quizWarnTooManyBlanks'))}</p>` : ''}
        ${
          extraBlanks.length > 0
            ? `<div class="quiz-preview-options">
                ${extraBlanks
                  .map(
                    (bObj) => `
                    <label class="quiz-opt-main-row">
                      <span class="quiz-opt-letter">[${escapeHtml(bObj.label)}]</span>
                      <input type="text" class="quiz-input" ${qidAttr} data-prev-blank="${escapeHtml(bObj.id)}" value="${escapeHtml(respMap[bObj.id] || '')}" ${isChecked ? 'disabled' : ''}>
                    </label>
                  `
                  )
                  .join('')}
              </div>`
            : ''
        }
        ${
          blanksWithDetails.length > 0
            ? `<div class="quiz-subpanel">
                ${blanksWithDetails
                  .map((bObj) => {
                    const ok = evalRes?.details?.blankResults?.[bObj.id];
                    const hasExpl = String(bObj.explanation || '').trim().length > 0;
                    return `
                      <div class="quiz-opt-card ${ok ? 'is-correct-marked' : ''}">
                        <div style="font-size:13px;">
                          <strong>[${escapeHtml(bObj.label)}]</strong>
                          ${ok ? '<span style="color:#15803D;">OK</span>' : `<span style="color:#DC2626;">Answer: ${escapeHtml((bObj.acceptedAnswers || []).join(' / '))}</span>`}
                        </div>
                        ${hasExpl ? `<div class="quiz-hint-line">${escapeHtml(bObj.explanation)}</div>` : ''}
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
            : ''
        }
      `;
    }

    if (q.type === 'short_answer') {
      const sa = q.shortAnswer || {};
      const val = typeof response === 'string' ? response : '';
      const words = countWords(val);
      const maxW = Number(sa.maxWords) || 0;
      const overLimit = maxW > 0 && words > maxW;
      return `
        <div class="quiz-prompt-display">${escapeHtml(q.questionText)}</div>
        <div class="quiz-field">
          <input
            type="text"
            class="quiz-input"
            id="${batchMode ? '' : 'quiz-prev-short-input'}"
            ${qidAttr}
            data-prev-short="1"
            value="${escapeHtml(val)}"
            placeholder="${escapeHtml(sa.placeholder || 'Type your answer...')}"
            ${isChecked ? 'disabled' : ''}
          >
          ${
            maxW > 0
              ? `<div class="quiz-word-counter-row">
                  <span class="quiz-word-badge ${overLimit ? 'is-over' : ''}" data-prev-word-badge="${escapeHtml(q.id)}">${escapeHtml(t('quizWordsCounter', { n: words, max: maxW }))}</span>
                </div>`
              : ''
          }
          ${
            !batchMode && isChecked && evalRes?.status !== 'correct'
              ? `<div class="quiz-hint-line" style="color:#15803D;">Accepted: ${escapeHtml((sa.acceptedAnswers || []).join(' / '))}</div>`
              : ''
          }
        </div>
      `;
    }

    const w = q.writing || {};
    const maxW = Math.min(FREE_TEXT_MAX_WORDS, Math.max(1, Number(w.maxWords) || FREE_TEXT_MAX_WORDS));
    const val = typeof response === 'string' ? response : '';
    const words = countWords(val);
    const overLimit = words > maxW;
    const nearLimit = !overLimit && words >= Math.floor(maxW * 0.85);
    return `
      <div class="quiz-prompt-display">${escapeHtml(q.questionText)}</div>
      <div class="quiz-field">
        <textarea
          class="quiz-textarea"
          id="${batchMode ? '' : 'quiz-prev-freetext-input'}"
          ${qidAttr}
          data-prev-freetext="1"
          rows="${batchMode ? '5' : '7'}"
          placeholder="Write your response here (maximum ${maxW} words)..."
          ${isChecked ? 'disabled' : ''}
        >${escapeHtml(val)}</textarea>
        <div class="quiz-word-counter-row">
          <span class="quiz-word-badge ${overLimit ? 'is-over' : nearLimit ? 'is-near' : ''}" data-prev-word-badge="${escapeHtml(q.id)}">
            ${escapeHtml(t('quizWordsCounter', { n: words, max: maxW }))}
          </span>
          ${overLimit ? `<span class="quiz-hint-line" style="color:#DC2626;" data-prev-over-msg="${escapeHtml(q.id)}">${escapeHtml(t('quizOverLimitWarn', { max: maxW }))}</span>` : `<span data-prev-over-msg="${escapeHtml(q.id)}"></span>`}
        </div>
      </div>
      ${
        !batchMode && isChecked && (w.sampleAnswer || w.rubricNotes)
          ? `<div class="quiz-subpanel">
              ${w.sampleAnswer ? `<div><strong>${escapeHtml(t('quizFreeSample'))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13.5px;line-height:1.5;">${escapeHtml(w.sampleAnswer)}</div></div>` : ''}
              ${w.rubricNotes ? `<div><strong>${escapeHtml(t('quizFreeRubric'))}:</strong><div style="margin-top:4px;white-space:pre-wrap;font-size:13px;color:var(--ink-secondary);">${escapeHtml(w.rubricNotes)}</div></div>` : ''}
            </div>`
          : ''
      }
    `;
  }

  function renderBatchAccordionHtml(q, evalRes) {
    const isEn = getLang() === 'en';
    const isOpen = openAccordionQid === q.id;
    const details = [];

    if (q.type === 'mcq_single' || q.type === 'mcq_multi' || q.type === 'true_false') {
      const displayOptions =
        q.type === 'mcq_single' || q.type === 'mcq_multi'
          ? deterministicShuffle(q.options || [], `${previewShuffleSeed}:${slug}:${q.id}`)
          : q.options || [];
      displayOptions.forEach((opt, idx) => {
        const letter = q.type === 'true_false' ? opt.label : String.fromCharCode(65 + (idx % 26));
        if (opt.isCorrect || String(opt.explanation || '').trim()) {
          details.push(
            `<div class="quiz-acc-row ${opt.isCorrect ? 'is-correct' : ''}">
              <strong>${escapeHtml(letter)}. ${escapeHtml(opt.text || '')}</strong>
              ${opt.isCorrect ? `<span class="quiz-acc-tag">${isEn ? 'Correct' : 'Đúng'}</span>` : ''}
              ${opt.explanation ? `<div class="quiz-acc-expl">${escapeHtml(opt.explanation)}</div>` : ''}
            </div>`
          );
        }
      });
    } else if (q.type === 'matching') {
      const m = q.matching || { columnA: [], columnB: [], pairs: [] };
      const colBOrdered = m.shuffleRight !== false ? deterministicShuffle(m.columnB, `${slug}:${q.id}`) : m.columnB;
      m.columnA.forEach((aItem, idx) => {
        const pair = m.pairs.find((p) => p.leftId === aItem.id);
        const bIdx = colBOrdered.findIndex((b) => b.id === pair?.rightId);
        const bItem = bIdx >= 0 ? colBOrdered[bIdx] : null;
        details.push(
          `<div class="quiz-acc-row is-correct">
            <strong>${idx + 1}. ${escapeHtml(aItem.text)} -> ${bItem ? `${String.fromCharCode(65 + bIdx)}. ${escapeHtml(bItem.text)}` : ''}</strong>
            ${pair?.explanation ? `<div class="quiz-acc-expl">${escapeHtml(pair.explanation)}</div>` : ''}
          </div>`
        );
      });
    } else if (q.type === 'fill_blank') {
      const plan = planQuizBlanks(q);
      (plan.invalid || plan.overflow ? [] : plan.active).forEach((bObj) => {
        const ok = evalRes?.details?.blankResults?.[bObj.id];
        details.push(
          `<div class="quiz-acc-row ${ok ? 'is-correct' : 'is-wrong'}">
            <strong>[${escapeHtml(bObj.label)}]</strong> ${isEn ? 'Answer:' : 'Đáp án:'} ${escapeHtml((bObj.acceptedAnswers || []).join(' / '))}
            ${bObj.explanation ? `<div class="quiz-acc-expl">${escapeHtml(bObj.explanation)}</div>` : ''}
          </div>`
        );
      });
    } else if (q.type === 'short_answer') {
      details.push(
        `<div class="quiz-acc-row is-correct">
          <strong>${isEn ? 'Accepted:' : 'Đáp án đúng:'}</strong> ${escapeHtml((q.shortAnswer?.acceptedAnswers || []).join(' / '))}
        </div>`
      );
    } else if (q.type === 'free_text') {
      if (q.writing?.sampleAnswer) {
        details.push(
          `<div class="quiz-acc-row is-correct"><strong>${escapeHtml(t('quizFreeSample'))}:</strong><div class="quiz-acc-expl" style="white-space:pre-wrap;">${escapeHtml(q.writing.sampleAnswer)}</div></div>`
        );
      }
      if (q.writing?.rubricNotes) {
        details.push(
          `<div class="quiz-acc-row"><strong>${escapeHtml(t('quizFreeRubric'))}:</strong><div class="quiz-acc-expl" style="white-space:pre-wrap;">${escapeHtml(q.writing.rubricNotes)}</div></div>`
        );
      }
    }

    if (String(q.generalExplanation || '').trim()) {
      details.push(
        `<div class="quiz-acc-general"><strong>${escapeHtml(t('quizFieldGeneralExpl'))}:</strong> ${escapeHtml(q.generalExplanation)}</div>`
      );
    }

    return `
      <div class="quiz-acc-wrap ${isOpen ? 'is-open' : ''}">
        <button type="button" class="quiz-acc-trigger" data-batch-acc="${escapeHtml(q.id)}" aria-expanded="${isOpen}">
          <span>${isEn ? (isOpen ? 'Hide Answer & Explanation' : 'View Answer & Explanation') : (isOpen ? 'Ẩn Đáp án & Giải thích' : 'Xem Đáp án & Giải thích')}</span>
          <span class="quiz-acc-chev">${isOpen ? '▲' : '▼'}</span>
        </button>
        ${
          isOpen
            ? `<div class="quiz-acc-body">${details.length > 0 ? details.join('') : `<div class="quiz-hint-line">${isEn ? 'No extra explanation.' : 'Chưa có giải thích thêm.'}</div>`}</div>`
            : ''
        }
      </div>
    `;
  }

  function renderPreviewWorkspace() {
    const questions = quiz.questions || [];
    const isEn = getLang() === 'en';
    if (questions.length === 0) {
      return `
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <p>${escapeHtml(t('quizNoQuestions'))}</p>
            <button type="button" class="ctrl-btn is-active" data-quiz-mode="editor">${escapeHtml(t('quizBackToEditor'))}</button>
          </div>
        </div>
      `;
    }

    if (showSummary) {
      let earned = 0;
      let possible = 0;
      let writingCount = 0;
      for (const qItem of questions) {
        if (qItem.type === 'free_text') {
          writingCount += 1;
          continue;
        }
        const mPts = Number(qItem.points) > 0 ? Number(qItem.points) : 1;
        possible += mPts;
        const checked = checkedByQid.get(qItem.id);
        if (checked) earned += Number(checked.score) || 0;
      }
      return `
        <div class="quiz-preview-wrap">
          <div class="quiz-summary-card">
            <span class="quiz-type-badge">QUIZ SUMMARY</span>
            <h2 style="margin:0;font-family:var(--font-serif);font-size:28px;">${escapeHtml(t('quizSummaryTitle'))}</h2>
            <div class="quiz-summary-score">${earned} / ${possible}</div>
            <div class="quiz-hint-line">${escapeHtml(t('quizSummaryAutoScore'))}</div>
            ${writingCount > 0 ? `<div class="quiz-hint-line">${escapeHtml(t('quizSummaryWritingCount', { n: writingCount }))}</div>` : ''}
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              <button type="button" class="ctrl-btn is-active" data-prev-action="retry-all">${escapeHtml(t('quizRetryAll'))}</button>
              <button type="button" class="ctrl-btn" data-quiz-mode="editor">${escapeHtml(t('quizBackToEditor'))}</button>
            </div>
          </div>
        </div>
      `;
    }

    const layoutSwitchHtml = `
      <div class="quiz-preview-layout-bar">
        <div class="quiz-mode-switch" role="group" aria-label="Preview Layout">
          <button type="button" class="quiz-mode-btn ${previewLayout === 'batch' ? 'is-active' : ''}" data-prev-layout="batch">${isEn ? 'Batch View' : 'Làm theo Batch'}</button>
          <button type="button" class="quiz-mode-btn ${previewLayout === 'single' ? 'is-active' : ''}" data-prev-layout="single">${isEn ? 'Single View' : 'Từng câu'}</button>
        </div>
      </div>
    `;

    if (previewLayout === 'batch') {
      const batches = resolveQuizBatches(quiz, getLang(), { includeEmptyCustom: false });
      const safeBIdx = Math.max(0, Math.min(batches.length - 1, previewBatchIdx));
      previewBatchIdx = safeBIdx;
      const activeBatch = batches[safeBIdx];
      if (!activeBatch) {
        return `<div class="quiz-preview-wrap">${layoutSwitchHtml}</div>`;
      }

      const bQuestions = activeBatch.questions || [];
      const bChecked = checkedBatchIds.has(activeBatch.id) || bQuestions.every((item) => checkedByQid.has(item.id));
      let bEarned = 0;
      let bPossible = 0;
      let bCorrect = 0;
      for (const item of bQuestions) {
        const mPts = Number(item.points) > 0 ? Number(item.points) : 1;
        if (item.type !== 'free_text') bPossible += mPts;
        const ev = checkedByQid.get(item.id);
        if (ev) {
          bEarned += Number(ev.score) || 0;
          if (ev.status === 'correct') bCorrect += 1;
        }
      }
      const typeMeta = QUIZ_TYPE_BY_ID[activeBatch.type] || QUIZ_TYPE_BY_ID.mcq_single;

      const renderBatchQCard = (qItem, qIdx, { hideInstruction = false } = {}) => {
        const evalRes = checkedByQid.get(qItem.id) || null;
        const isQChecked = Boolean(evalRes);
        const maxPts = Number(qItem.points) > 0 ? Number(qItem.points) : 1;
        const statusLabel = isQChecked
          ? (evalRes.status === 'correct'
              ? t('quizStatusCorrect')
              : evalRes.status === 'review'
                ? t('quizStatusReview')
                : t('quizStatusIncorrect'))
          : '';
        return `
          <article class="quiz-batch-q-card ${hideInstruction ? 'is-grouped-item' : ''} ${isQChecked ? `is-${evalRes.status}` : ''}">
            <div class="quiz-batch-q-top">
              <span class="quiz-batch-q-num">${isEn ? `Question ${qIdx + 1}` : `Câu ${qIdx + 1}`}</span>
              <div style="display:inline-flex;align-items:center;gap:8px;">
                <span class="quiz-count-chip" style="border-left:0;">${maxPts} pt</span>
                ${isQChecked ? `<span class="quiz-verdict-pill is-${evalRes.status}">${escapeHtml(statusLabel)}</span>` : ''}
              </div>
            </div>
            ${!hideInstruction && qItem.instruction ? `<div class="quiz-instruction-banner is-compact">${escapeHtml(qItem.instruction)}</div>` : ''}
            ${renderQuestionBodyHtml(qItem, { isChecked: isQChecked, evalRes, batchMode: true })}
            ${isQChecked ? renderBatchAccordionHtml(qItem, evalRes) : ''}
          </article>
        `;
      };

      const instGroups = groupBatchQuestionsByInstruction(bQuestions);

      return `
        <div class="quiz-preview-wrap is-batch">
          <div class="quiz-progress-bar is-batch-nav">
            <div class="quiz-preview-top-row">
              <span class="quiz-count-chip" style="border-left:0;">Batch ${safeBIdx + 1} / ${batches.length}</span>
              ${layoutSwitchHtml}
            </div>
            <div class="quiz-batch-nav-pills">
              ${batches
                .map((bItem, bIdx) => {
                  const done = checkedBatchIds.has(bItem.id) || bItem.questions.every((x) => checkedByQid.has(x.id));
                  return `
                    <button type="button" class="quiz-batch-nav-pill ${bIdx === safeBIdx ? 'is-current' : ''} ${done ? 'is-checked' : ''}" data-prev-batch="${bIdx}">
                      <span class="quiz-batch-nav-label">Batch ${bIdx + 1}: ${escapeHtml(bItem.title)}</span>
                      <small>${bItem.questions.length}</small>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <section class="quiz-batch-paper">
            <div class="quiz-batch-paper-head">
              <div>
                <div class="quiz-stage-meta" style="margin-bottom:6px;">
                  <span class="quiz-type-badge">${escapeHtml(typeMeta.code)} · ${escapeHtml(isEn ? typeMeta.labelEn : typeMeta.labelVi)}</span>
                  <span class="quiz-count-chip" style="border-left:0;">${bQuestions.length} ${isEn ? 'questions' : 'câu'} · ${bPossible} pt</span>
                </div>
                <h2 class="quiz-batch-paper-title">${escapeHtml(activeBatch.title)}</h2>
              </div>
              <div class="quiz-batch-head-acts">
                ${
                  !bChecked
                    ? `<button type="button" class="ctrl-btn is-active" data-batch-action="check-batch">${isEn ? 'Check Batch' : 'Chấm Batch'}</button>`
                    : `<button type="button" class="ctrl-btn" data-batch-action="reset-batch">${isEn ? 'Reset Batch' : 'Làm lại Batch'}</button>`
                }
              </div>
            </div>

            ${
              bChecked
                ? `<div class="quiz-batch-score-banner">
                    <strong>${isEn ? `Batch Result: ${bCorrect}/${bQuestions.length} correct` : `Kết quả Batch: đúng ${bCorrect}/${bQuestions.length} câu`}</strong>
                    ${bPossible > 0 ? `<span class="quiz-batch-score-pill">${bEarned} / ${bPossible} pt</span>` : ''}
                  </div>`
                : ''
            }

            <div class="quiz-batch-q-list">
              ${instGroups
                .map((grp) => {
                  if (grp.items.length > 1 && grp.instruction) {
                    const firstNum = grp.items[0].index + 1;
                    const lastNum = grp.items[grp.items.length - 1].index + 1;
                    const rangeLabel = isEn ? `Q${firstNum}-${lastNum}` : `Câu ${firstNum}-${lastNum}`;
                    return `
                      <section class="quiz-batch-inst-group">
                        <div class="quiz-batch-inst-head">
                          <div class="quiz-batch-inst-text">${escapeHtml(grp.instruction)}</div>
                          <span class="quiz-batch-inst-range">${escapeHtml(rangeLabel)}</span>
                        </div>
                        <div class="quiz-batch-inst-items">
                          ${grp.items.map((item) => renderBatchQCard(item.q, item.index, { hideInstruction: true })).join('')}
                        </div>
                      </section>
                    `;
                  }
                  const single = grp.items[0];
                  return renderBatchQCard(single.q, single.index, { hideInstruction: false });
                })
                .join('')}
            </div>

            <div class="quiz-stage-footer">
              <div style="display:flex;gap:8px;">
                ${
                  !bChecked
                    ? `<button type="button" class="ctrl-btn is-active" data-batch-action="check-batch">${isEn ? 'Check Batch' : 'Chấm Batch'}</button>`
                    : `<button type="button" class="ctrl-btn" data-batch-action="reset-batch">${isEn ? 'Reset Batch' : 'Làm lại Batch'}</button>`
                }
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="ctrl-btn" data-batch-action="prev-batch" ${safeBIdx === 0 ? 'disabled' : ''}>${isEn ? 'Prev Batch' : 'Batch trước'}</button>
                ${
                  safeBIdx < batches.length - 1
                    ? `<button type="button" class="ctrl-btn is-active" data-batch-action="next-batch">${isEn ? 'Next Batch' : 'Batch tiếp theo'}</button>`
                    : `<button type="button" class="ctrl-btn is-active" data-prev-action="summary">${escapeHtml(t('quizFinishSummary'))}</button>`
                }
              </div>
            </div>
          </section>
        </div>
      `;
    }

    const safeIdx = Math.max(0, Math.min(questions.length - 1, previewIdx));
    previewIdx = safeIdx;
    const q = questions[safeIdx];
    const response = responsesByQid.get(q.id);
    const evalRes = checkedByQid.get(q.id) || null;
    const isChecked = Boolean(evalRes);
    const maxPts = Number(q.points) > 0 ? Number(q.points) : 1;
    const bodyHtml = renderQuestionBodyHtml(q, { isChecked, evalRes, batchMode: false });

    const freeOverBlocked =
      q.type === 'free_text' &&
      countWords(typeof response === 'string' ? response : '') >
        Math.min(FREE_TEXT_MAX_WORDS, Math.max(1, Number(q.writing?.maxWords) || FREE_TEXT_MAX_WORDS));

    return `
      <div class="quiz-preview-wrap">
        <div class="quiz-progress-bar">
          <div class="quiz-progress-dots">
            ${questions
              .map((qItem, idx) => {
                const c = checkedByQid.get(qItem.id);
                const statusCls = c ? (c.status === 'correct' ? 'is-correct' : c.status === 'incorrect' ? 'is-incorrect' : '') : '';
                return `<button type="button" class="quiz-dot-btn ${idx === safeIdx ? 'is-current' : ''} ${statusCls}" data-prev-jump="${idx}">${idx + 1}</button>`;
              })
              .join('')}
          </div>
          <div style="display:inline-flex;align-items:center;gap:10px;">
            <span class="quiz-count-chip" style="border-left:0;">${safeIdx + 1} / ${questions.length}</span>
            ${layoutSwitchHtml}
          </div>
        </div>

        <article class="quiz-stage-card">
          <div class="quiz-stage-meta">
            <span class="quiz-type-badge">${escapeHtml(typeLabel(q.type))}</span>
            <span class="quiz-count-chip" style="border-left:0;">${maxPts} pt</span>
          </div>

          ${q.instruction ? `<div class="quiz-instruction-banner">${escapeHtml(q.instruction)}</div>` : ''}

          ${bodyHtml}

          ${
            isChecked
              ? `<div class="quiz-verdict-banner is-${evalRes.status}">
                  <span>${escapeHtml(
                    evalRes.status === 'correct'
                      ? t('quizStatusCorrect')
                      : evalRes.status === 'review'
                        ? t('quizStatusReview')
                        : t('quizStatusIncorrect')
                  )}</span>
                  ${evalRes.status !== 'review' ? `<span>${escapeHtml(t('quizScoreLabel', { s: evalRes.score, m: evalRes.maxScore }))}</span>` : ''}
                </div>`
              : ''
          }

          ${
            isChecked && String(q.generalExplanation || '').trim()
              ? `<div class="quiz-general-expl-card">
                  <strong>${escapeHtml(t('quizFieldGeneralExpl'))}</strong>
                  <div>${escapeHtml(q.generalExplanation)}</div>
                </div>`
              : ''
          }

          <div class="quiz-stage-footer">
            <div style="display:flex;gap:8px;">
              ${
                !isChecked
                  ? `<button type="button" class="ctrl-btn is-active" id="quiz-prev-check-btn" data-prev-action="check" ${freeOverBlocked ? 'disabled' : ''}>${escapeHtml(t('quizCheckAnswer'))}</button>`
                  : `<button type="button" class="ctrl-btn" data-prev-action="reset-q">${escapeHtml(t('quizResetAnswer'))}</button>`
              }
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ctrl-btn" data-prev-action="prev-q" ${safeIdx === 0 ? 'disabled' : ''}>${escapeHtml(t('quizPrevQuestion'))}</button>
              ${
                safeIdx < questions.length - 1
                  ? `<button type="button" class="ctrl-btn is-active" data-prev-action="next-q">${escapeHtml(t('quizNextQuestion'))}</button>`
                  : `<button type="button" class="ctrl-btn is-active" data-prev-action="summary">${escapeHtml(t('quizFinishSummary'))}</button>`
              }
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function bindTopbarAndWorkspaceEvents() {
    rootEl.querySelector('[data-action="back-library"]')?.addEventListener('click', () => {
      onBackToLauncher?.();
    });
    rootEl.querySelector('[data-action="save-now"]')?.addEventListener('click', () => {
      persistQuizNow();
    });
    rootEl.querySelector('[data-action="export-json"]')?.addEventListener('click', () => {
      if (!quiz) return;
      const blob = new Blob([JSON.stringify(quiz, null, 2) + '\n'], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug || 'quiz'}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    rootEl.querySelector('#quiz-import-input')?.addEventListener('change', async (e) => {
      const file = e.currentTarget.files?.[0];
      e.currentTarget.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.questions)) {
          window.alert(t('quizImportError'));
          return;
        }
        quiz = normalizeClientQuizData(parsed, quiz.title || slug);
        selectedIdx = 0;
        previewIdx = 0;
        responsesByQid.clear();
        checkedByQid.clear();
        await persistQuizNow();
        render();
        window.alert(t('quizImportedOk'));
      } catch {
        window.alert(t('quizImportError'));
      }
    });
    rootEl.querySelector('[data-action="toggle-lang"]')?.addEventListener('click', () => {
      toggleLang();
    });
    rootEl.querySelector('[data-action="open-guide"]')?.addEventListener('click', () => {
      guideOpen = true;
      render();
    });
    rootEl.querySelectorAll('[data-action="close-guide"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target !== el) return;
        guideOpen = false;
        render();
      });
    });
    rootEl.querySelectorAll('[data-guide-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const kind = btn.dataset.guideCopy;
        const text =
          kind === 'prompt'
            ? getLang() === 'vi'
              ? QUIZ_AI_PROMPT_VI
              : QUIZ_AI_PROMPT_EN
            : QUIZ_SAMPLE_JSON;
        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = getLang() === 'vi' ? 'Đã sao chép!' : 'Copied!';
          setTimeout(() => {
            if (!destroyed) btn.textContent = orig;
          }, 1400);
        } catch {
          window.alert(text);
        }
      });
    });
    rootEl.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTheme = applyTheme(btn.dataset.theme);
        render();
      });
    });
    rootEl.querySelector('[data-action="toggle-apollo"]')?.addEventListener('click', () => {
      apolloCopilot?.toggle();
    });
    rootEl.querySelectorAll('[data-quiz-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.quizMode;
        if (nextMode === mode) return;
        mode = nextMode;
        if (nextMode === 'preview') {
          previewShuffleSeed = Date.now();
          previewBatchIdx = 0;
          openAccordionQid = '';
        }
        showSummary = false;
        previewIdx = selectedIdx;
        render();
      });
    });

    if (mode === 'editor') {
      bindEditorEvents();
    } else {
      bindPreviewEvents();
    }
  }

  function bindEditorEvents() {
    const questions = quiz.questions || [];
    const q = questions[selectedIdx];

    rootEl.querySelector('#quiz-meta-title')?.addEventListener('input', (e) => {
      quiz.title = e.target.value;
      const topTitle = rootEl.querySelector('#quiz-topbar-title');
      if (topTitle) topTitle.textContent = quiz.title || slug;
      scheduleSave();
    });
    rootEl.querySelector('#quiz-meta-sub')?.addEventListener('input', (e) => {
      quiz.subtitle = e.target.value;
      scheduleSave();
    });

    rootEl.querySelectorAll('[data-rail-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        railTab = btn.dataset.railTab === 'batches' ? 'batches' : 'questions';
        render();
      });
    });

    if (railTab === 'batches') {
      const ensureCustom = () => {
        if (!quiz.batchConfig || typeof quiz.batchConfig !== 'object') {
          quiz.batchConfig = { mode: 'auto', customBatches: [] };
        }
        if (!Array.isArray(quiz.batchConfig.customBatches) || quiz.batchConfig.customBatches.length === 0) {
          quiz.batchConfig.customBatches = buildAutoBatchesForCustom(questions, getLang());
        } else {
          const synced = resolveQuizBatches(quiz, getLang(), { includeEmptyCustom: true });
          quiz.batchConfig.customBatches = synced.map((b) => ({
            id: b.id,
            title: b.title,
            type: b.type,
            questionIds: [...b.questionIds]
          }));
        }
      };

      rootEl.querySelectorAll('[data-batch-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.batchMode === 'custom' ? 'custom' : 'auto';
          if (nextMode === 'custom') {
            ensureCustom();
            quiz.batchConfig.mode = 'custom';
          } else {
            if (!quiz.batchConfig) quiz.batchConfig = { mode: 'auto', customBatches: [] };
            quiz.batchConfig.mode = 'auto';
          }
          scheduleSave();
          render();
        });
      });

      rootEl.querySelectorAll('[data-batch-title]').forEach((inp) => {
        inp.addEventListener('input', () => {
          ensureCustom();
          const b = quiz.batchConfig.customBatches.find((x) => x.id === inp.dataset.batchTitle);
          if (b) {
            b.title = inp.value;
            scheduleSave();
          }
        });
      });

      rootEl.querySelectorAll('[data-batch-split]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ensureCustom();
          const idx = quiz.batchConfig.customBatches.findIndex((x) => x.id === btn.dataset.batchSplit);
          if (idx < 0) return;
          const b = quiz.batchConfig.customBatches[idx];
          if (b.questionIds.length < 2) return;
          const mid = Math.ceil(b.questionIds.length / 2);
          const firstIds = b.questionIds.slice(0, mid);
          const secondIds = b.questionIds.slice(mid);
          const cleanBase = b.title.replace(/\s*\(\d+\)\s*$/, '').trim();
          b.questionIds = firstIds;
          b.title = `${cleanBase} (1)`;
          quiz.batchConfig.customBatches.splice(idx + 1, 0, {
            id: `batch-${b.type}-${Date.now().toString(36)}`,
            title: `${cleanBase} (2)`,
            type: b.type,
            questionIds: secondIds
          });
          scheduleSave();
          render();
        });
      });

      rootEl.querySelectorAll('[data-batch-add-same]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ensureCustom();
          const tp = btn.dataset.batchAddSame || 'mcq_single';
          const meta = QUIZ_TYPE_BY_ID[tp] || QUIZ_TYPE_BY_ID.mcq_single;
          const label = getLang() === 'en' ? meta.labelEn : meta.labelVi;
          const countSame = quiz.batchConfig.customBatches.filter((x) => x.type === tp).length + 1;
          quiz.batchConfig.customBatches.push({
            id: `batch-${tp}-${Date.now().toString(36)}`,
            title: `${label} (${countSame})`,
            type: tp,
            questionIds: []
          });
          scheduleSave();
          render();
        });
      });

      rootEl.querySelectorAll('[data-batch-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ensureCustom();
          const delId = btn.dataset.batchDel;
          const targetIdx = quiz.batchConfig.customBatches.findIndex((x) => x.id === delId);
          if (targetIdx < 0) return;
          const rem = quiz.batchConfig.customBatches[targetIdx];
          const sibling = quiz.batchConfig.customBatches.find((x) => x.id !== delId && x.type === rem.type);
          if (!sibling) return;
          sibling.questionIds.push(...rem.questionIds);
          quiz.batchConfig.customBatches.splice(targetIdx, 1);
          scheduleSave();
          render();
        });
      });

      rootEl.querySelectorAll('[data-batch-q-drag]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const idx = Number(chip.dataset.qIdx);
          if (Number.isInteger(idx) && idx !== selectedIdx) {
            selectedIdx = idx;
            render();
          }
        });
        chip.addEventListener('dragstart', (e) => {
          draggedBatchQ = {
            qid: chip.dataset.batchQDrag || '',
            type: chip.dataset.batchQType || '',
            fromBatchId: chip.dataset.batchFrom || ''
          };
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', draggedBatchQ.qid);
          }
          chip.classList.add('is-dragging');
        });
        chip.addEventListener('dragend', () => {
          draggedBatchQ = null;
          chip.classList.remove('is-dragging');
          rootEl.querySelectorAll('.quiz-batch-card').forEach((c) => {
            c.classList.remove('is-drop-valid', 'is-drop-invalid');
          });
        });
      });

      rootEl.querySelectorAll('[data-batch-drop]').forEach((card) => {
        const dropType = card.dataset.batchDropType || '';
        const dropId = card.dataset.batchDrop || '';
        card.addEventListener('dragover', (e) => {
          if (!draggedBatchQ) return;
          if (draggedBatchQ.type === dropType) {
            e.preventDefault();
            card.classList.add('is-drop-valid');
            card.classList.remove('is-drop-invalid');
          } else {
            card.classList.add('is-drop-invalid');
            card.classList.remove('is-drop-valid');
          }
        });
        card.addEventListener('dragleave', () => {
          card.classList.remove('is-drop-valid', 'is-drop-invalid');
        });
        card.addEventListener('drop', (e) => {
          card.classList.remove('is-drop-valid', 'is-drop-invalid');
          if (!draggedBatchQ || draggedBatchQ.type !== dropType || draggedBatchQ.fromBatchId === dropId) return;
          e.preventDefault();
          ensureCustom();
          const fromB = quiz.batchConfig.customBatches.find((x) => x.id === draggedBatchQ.fromBatchId);
          const toB = quiz.batchConfig.customBatches.find((x) => x.id === dropId);
          if (!fromB || !toB) return;
          fromB.questionIds = fromB.questionIds.filter((id) => id !== draggedBatchQ.qid);
          if (!toB.questionIds.includes(draggedBatchQ.qid)) {
            toB.questionIds.push(draggedBatchQ.qid);
          }
          draggedBatchQ = null;
          scheduleSave();
          render();
        });
      });
    }

    const bindQuestionListItemEvents = () => {
      rootEl.querySelectorAll('[data-select-q]').forEach((button) => {
        button.addEventListener('click', () => {
          const idx = Number(button.dataset.selectQ);
          if (Number.isInteger(idx) && idx !== selectedIdx) {
            selectedIdx = idx;
            render();
            rootEl.querySelector(`[data-select-q="${idx}"]`)?.focus({ preventScroll: true });
          }
        });
      });

      rootEl.querySelectorAll('[data-q-move]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.idx);
          const dir = Number(btn.dataset.qMove);
          const target = idx + dir;
          if (target < 0 || target >= questions.length) return;
          const [item] = questions.splice(idx, 1);
          questions.splice(target, 0, item);
          selectedIdx = target;
          scheduleSave();
          render();
        });
      });

      rootEl.querySelectorAll('[data-q-dup]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.qDup);
          const src = questions[idx];
          if (!src) return;
          const copy = JSON.parse(JSON.stringify(src));
          copy.id = `q-${Date.now().toString(36)}`;
          questions.splice(idx + 1, 0, copy);
          selectedIdx = idx + 1;
          scheduleSave();
          render();
        });
      });

      rootEl.querySelectorAll('[data-q-del]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.qDel);
          questions.splice(idx, 1);
          if (selectedIdx >= questions.length) selectedIdx = Math.max(0, questions.length - 1);
          scheduleSave();
          render();
        });
      });
    };

    bindQuestionListItemEvents();

    const railSearchInput = rootEl.querySelector('#quiz-rail-search');
    const railSearchClear = rootEl.querySelector('#quiz-rail-search-clear');
    const railQList = rootEl.querySelector('#quiz-q-list');
    railSearchInput?.addEventListener('input', () => {
      railSearchQuery = railSearchInput.value;
      if (railSearchClear) railSearchClear.hidden = !railSearchQuery;
      if (railQList) {
        railQList.innerHTML = renderQuestionRailItemsHtml(questions, selectedIdx);
        railQList.scrollTop = 0;
        bindQuestionListItemEvents();
      }
    });
    railSearchClear?.addEventListener('click', () => {
      railSearchQuery = '';
      if (railSearchInput) railSearchInput.value = '';
      railSearchClear.hidden = true;
      if (railQList) {
        railQList.innerHTML = renderQuestionRailItemsHtml(questions, selectedIdx);
        bindQuestionListItemEvents();
      }
      railSearchInput?.focus();
    });

    bindDkDropdowns(rootEl, (pickerId, nextType) => {
      if (!QUIZ_TYPE_BY_ID[nextType]) return false;
      if (pickerId === 'quiz-add-type') {
        questions.push(createEmptyQuestion(nextType, getLang()));
        selectedIdx = questions.length - 1;
        railSearchQuery = '';
        scheduleSave();
        render();
        rootEl.querySelector('#quiz-q-prompt')?.focus({ preventScroll: true });
        return true;
      }
      if (pickerId !== 'quiz-change-type' || !q) return false;
      if (nextType === q.type) return true;
      const converted = convertQuestionType(q, nextType, getLang());
      if (Number.isFinite(q.points)) converted.points = q.points;
      if (Number.isFinite(q.timeLimitSec)) converted.timeLimitSec = q.timeLimitSec;
      if (wouldDiscardQuizAnswer(q, converted) && !window.confirm(editorLabel(
        'Changing the question type will change or remove existing answers or scoring options. Continue?',
        'Đổi dạng câu hỏi sẽ thay đổi hoặc xóa đáp án hoặc thiết lập chấm điểm hiện tại. Bạn muốn tiếp tục?'
      ))) return false;
      questions[selectedIdx] = converted;
      scheduleSave();
      render();
      rootEl.querySelector('[data-dd-trigger="quiz-change-type"]')?.focus({ preventScroll: true });
      return true;
    });

    if (!q) return;

    rootEl.querySelector('#quiz-q-points')?.addEventListener('input', (e) => {
      q.points = Math.max(0, Number(e.target.value) || 0);
      scheduleSave();
    });
    rootEl.querySelector('[data-edit-action="reset-instr"]')?.addEventListener('click', () => {
      const meta = QUIZ_TYPE_BY_ID[q.type];
      q.instruction = getLang() === 'en' ? meta.defaultInstructionEn : meta.defaultInstructionVi;
      scheduleSave();
      render();
    });
    rootEl.querySelector('#quiz-q-instruction')?.addEventListener('input', (e) => {
      q.instruction = e.target.value;
      scheduleSave();
    });
    const promptInput = rootEl.querySelector('#quiz-q-prompt');
    const blankHost = rootEl.querySelector('.quiz-blanks-host');
    const insertBlank = rootEl.querySelector('[data-edit-action="insert-blank"]');
    let promptWasFocused = false;
    let composingPrompt = false;
    const slotSignature = (plan) => JSON.stringify([plan.active.map((b) => b.id), plan.retained.length]);
    let blankSignature = q.type === 'fill_blank' ? slotSignature(planQuizBlanks(q)) : '';
    function updatePrompt() {
      if (!promptInput) return;
      q.questionText = promptInput.value;
      if (blankHost) {
        const plan = syncQuizBlankSlots(q);
        const nextSignature = slotSignature(plan);
        if (nextSignature !== blankSignature) {
          blankHost.innerHTML = renderBlankAnswerRows(plan);
          blankSignature = nextSignature;
        }
        if (insertBlank) {
          insertBlank.disabled = !plan.nextLabel;
          insertBlank.textContent = insertBlankLabel(plan);
        }
      }
      syncRailItemSnippet(selectedIdx);
      scheduleSave();
    }
    promptInput?.addEventListener('focus', () => { promptWasFocused = true; });
    promptInput?.addEventListener('compositionstart', () => { composingPrompt = true; });
    promptInput?.addEventListener('compositionend', () => { composingPrompt = false; updatePrompt(); });
    promptInput?.addEventListener('input', (e) => {
      if (!e.isComposing && !composingPrompt) updatePrompt();
    });
    rootEl.querySelector('#quiz-q-general-expl')?.addEventListener('input', (e) => {
      q.generalExplanation = e.target.value;
      scheduleSave();
    });

    // MCQ & True/False
    rootEl.querySelectorAll('[data-opt-correct]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const oIdx = Number(inp.dataset.optCorrect);
        if (q.type === 'mcq_multi') {
          q.options[oIdx].isCorrect = inp.checked;
        } else {
          q.options.forEach((opt, i) => {
            opt.isCorrect = i === oIdx;
          });
        }
        scheduleSave();
        render();
      });
    });
    rootEl.querySelectorAll('[data-opt-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const oIdx = Number(inp.dataset.optText);
        q.options[oIdx].text = inp.value;
        syncRailItemSnippet(selectedIdx);
        scheduleSave();
      });
    });
    rootEl.querySelectorAll('[data-opt-expl]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const oIdx = Number(inp.dataset.optExpl);
        q.options[oIdx].explanation = inp.value;
        scheduleSave();
      });
    });
    rootEl.querySelector('[data-edit-action="add-option"]')?.addEventListener('click', () => {
      const nextIdx = q.options.length;
      q.options.push({
        id: `opt-${Date.now().toString(36)}`,
        label: String.fromCharCode(65 + (nextIdx % 26)),
        text: '',
        isCorrect: false,
        explanation: ''
      });
      scheduleSave();
      render();
    });
    rootEl.querySelectorAll('[data-edit-action="remove-option"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oIdx = Number(btn.dataset.optIdx);
        if (q.options.length <= 2) return;
        q.options.splice(oIdx, 1);
        q.options.forEach((opt, i) => {
          opt.label = String.fromCharCode(65 + (i % 26));
        });
        scheduleSave();
        render();
      });
    });

    // Matching
    rootEl.querySelectorAll('[data-match-a-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.matchAText);
        q.matching.columnA[idx].text = inp.value;
        for (const label of rootEl.querySelectorAll(`[data-match-left-label="${idx}"]`)) label.textContent = matchLeftLabel(idx, inp.value);
        syncRailItemSnippet(selectedIdx);
        scheduleSave();
      });
    });
    rootEl.querySelectorAll('[data-match-b-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.matchBText);
        q.matching.columnB[idx].text = inp.value;
        for (const option of rootEl.querySelectorAll(`[data-match-right-label="${idx}"]`)) option.textContent = matchRightLabel(idx, inp.value);
        syncRailItemSnippet(selectedIdx);
        scheduleSave();
      });
    });
    rootEl.querySelector('[data-match-shuffle]')?.addEventListener('change', (e) => {
      q.matching.shuffleRight = e.target.checked;
      scheduleSave();
    });
    rootEl.querySelector('[data-edit-action="add-match-a"]')?.addEventListener('click', () => {
      const newId = `a-${Date.now().toString(36)}`;
      q.matching.columnA.push({ id: newId, text: '' });
      q.matching.pairs.push({ leftId: newId, rightId: q.matching.columnB[0]?.id || '', explanation: '' });
      scheduleSave();
      render();
    });
    rootEl.querySelectorAll('[data-edit-action="remove-match-a"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const removed = q.matching.columnA.splice(idx, 1)[0];
        if (removed) {
          q.matching.pairs = q.matching.pairs.filter((p) => p.leftId !== removed.id);
        }
        scheduleSave();
        render();
      });
    });
    rootEl.querySelector('[data-edit-action="add-match-b"]')?.addEventListener('click', () => {
      q.matching.columnB.push({ id: `b-${Date.now().toString(36)}`, text: '' });
      scheduleSave();
      render();
    });
    rootEl.querySelectorAll('[data-edit-action="remove-match-b"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const removed = q.matching.columnB.splice(idx, 1)[0];
        if (removed) {
          q.matching.pairs.forEach((p) => {
            if (p.rightId === removed.id) p.rightId = '';
          });
        }
        scheduleSave();
        render();
      });
    });
    rootEl.querySelectorAll('[data-match-pair-right]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const pIdx = Number(sel.dataset.matchPairRight);
        q.matching.pairs[pIdx].rightId = sel.value;
        syncRailItemSnippet(selectedIdx);
        scheduleSave();
      });
    });
    rootEl.querySelectorAll('[data-match-pair-expl]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const pIdx = Number(inp.dataset.matchPairExpl);
        q.matching.pairs[pIdx].explanation = inp.value;
        scheduleSave();
      });
    });

    // The prompt owns numbered slots. The answer pane updates in place so
    // typing or pasting markers never interrupts the caret or an IME session.
    insertBlank?.addEventListener('click', () => {
      const { nextLabel } = planQuizBlanks(q);
      if (!nextLabel || !promptInput) return;
      const end = promptInput.value.length;
      const start = promptWasFocused ? promptInput.selectionStart : end;
      const stop = promptWasFocused ? promptInput.selectionEnd : end;
      const gap = !promptWasFocused && end && !/\s$/.test(promptInput.value) ? ' ' : '';
      promptInput.setRangeText(`${gap}[${nextLabel}]`, start, stop, 'end');
      promptInput.focus({ preventScroll: true });
      updatePrompt();
    });
    blankHost?.addEventListener('input', (e) => {
      const { blankAccepted, blankExpl } = e.target.dataset;
      if (!blankAccepted && !blankExpl) return;
      const active = planQuizBlanks(q).active.find((blank) => blank.id === (blankAccepted || blankExpl));
      if (!active) return;
      // Imported numbered prompts can show a virtual row without saving on
      // read. Materialise that row only when the user edits the answer.
      const blank = syncQuizBlankSlots(q).active.find((slot) => slot.id === active.id);
      if (!blank) return;
      if (blankAccepted) blank.acceptedAnswers = e.target.value.split(/[;|]+/).map((s) => s.trim()).filter(Boolean);
      else blank.explanation = e.target.value;
      syncRailItemSnippet(selectedIdx);
      scheduleSave();
    });
    blankHost?.addEventListener('change', (e) => {
      const { blankCase } = e.target.dataset;
      if (!blankCase) return;
      const blank = syncQuizBlankSlots(q).active.find((slot) => slot.id === blankCase);
      if (!blank) return;
      blank.caseSensitive = e.target.checked;
      scheduleSave();
    });

    // Short Answer
    rootEl.querySelector('[data-short-accepted]')?.addEventListener('input', (e) => {
      q.shortAnswer.acceptedAnswers = e.target.value
        .split(/[;\n|]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      syncRailItemSnippet(selectedIdx);
      scheduleSave();
    });
    rootEl.querySelector('[data-short-maxwords]')?.addEventListener('input', (e) => {
      q.shortAnswer.maxWords = Math.max(0, Math.min(50, Math.round(Number(e.target.value) || 0)));
      scheduleSave();
    });
    rootEl.querySelector('[data-short-placeholder]')?.addEventListener('input', (e) => {
      q.shortAnswer.placeholder = e.target.value;
      scheduleSave();
    });
    rootEl.querySelector('[data-short-case]')?.addEventListener('change', (e) => {
      q.shortAnswer.caseSensitive = e.target.checked;
      scheduleSave();
    });

    // Free Text
    rootEl.querySelector('[data-free-maxwords]')?.addEventListener('input', (e) => {
      const clamped = Math.max(1, Math.min(FREE_TEXT_MAX_WORDS, Math.round(Number(e.target.value) || FREE_TEXT_MAX_WORDS)));
      q.writing.maxWords = clamped;
      syncRailItemSnippet(selectedIdx);
      scheduleSave();
    });
    rootEl.querySelector('[data-free-minwords]')?.addEventListener('input', (e) => {
      const maxW = q.writing.maxWords || FREE_TEXT_MAX_WORDS;
      q.writing.minWords = Math.max(0, Math.min(maxW, Math.round(Number(e.target.value) || 0)));
      scheduleSave();
    });
    rootEl.querySelector('[data-free-sample]')?.addEventListener('input', (e) => {
      q.writing.sampleAnswer = e.target.value;
      scheduleSave();
    });
    rootEl.querySelector('[data-free-rubric]')?.addEventListener('input', (e) => {
      q.writing.rubricNotes = e.target.value;
      scheduleSave();
    });
  }

  function bindPreviewEvents() {
    const questions = quiz.questions || [];
    const qMap = new Map(questions.map((item) => [item.id, item]));
    const preserveScrollRender = () => {
      const wrap = rootEl.querySelector('.quiz-stage-scroll') || rootEl.querySelector('.quiz-preview-wrap');
      const st = wrap ? wrap.scrollTop : 0;
      render();
      const wrapAfter = rootEl.querySelector('.quiz-stage-scroll') || rootEl.querySelector('.quiz-preview-wrap');
      if (wrapAfter && st > 0) wrapAfter.scrollTop = st;
    };

    rootEl.querySelectorAll('[data-prev-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLayout = btn.dataset.prevLayout === 'single' ? 'single' : 'batch';
        if (nextLayout === previewLayout) return;
        previewLayout = nextLayout;
        showSummary = false;
        openAccordionQid = '';
        render();
      });
    });

    rootEl.querySelectorAll('[data-prev-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showSummary = false;
        previewIdx = Number(btn.dataset.prevJump) || 0;
        render();
      });
    });

    rootEl.querySelectorAll('[data-prev-batch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showSummary = false;
        previewBatchIdx = Number(btn.dataset.prevBatch) || 0;
        openAccordionQid = '';
        render();
      });
    });

    rootEl.querySelector('[data-prev-action="retry-all"]')?.addEventListener('click', () => {
      responsesByQid.clear();
      checkedByQid.clear();
      checkedBatchIds.clear();
      previewShuffleSeed = Date.now();
      showSummary = false;
      previewIdx = 0;
      previewBatchIdx = 0;
      openAccordionQid = '';
      render();
    });

    if (showSummary) return;

    rootEl.querySelectorAll('[data-prev-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.prevQid;
        const targetQ = qMap.get(qid);
        if (!targetQ || checkedByQid.has(targetQ.id)) return;
        const optId = btn.dataset.prevChoice;
        if (targetQ.type === 'mcq_multi') {
          const prev = Array.isArray(responsesByQid.get(targetQ.id)) ? [...responsesByQid.get(targetQ.id)] : [];
          const i = prev.indexOf(optId);
          if (i >= 0) prev.splice(i, 1);
          else prev.push(optId);
          responsesByQid.set(targetQ.id, prev);
        } else {
          responsesByQid.set(targetQ.id, optId);
        }
        preserveScrollRender();
      });
    });

    rootEl.querySelectorAll('[data-prev-match]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const targetQ = qMap.get(sel.dataset.prevQid);
        if (!targetQ || checkedByQid.has(targetQ.id)) return;
        const prev = responsesByQid.get(targetQ.id);
        const map = prev && typeof prev === 'object' ? { ...prev } : {};
        map[sel.dataset.prevMatch] = sel.value;
        responsesByQid.set(targetQ.id, map);
      });
    });

    rootEl.querySelectorAll('[data-prev-blank]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const targetQ = qMap.get(inp.dataset.prevQid);
        if (!targetQ || checkedByQid.has(targetQ.id)) return;
        const prev = responsesByQid.get(targetQ.id);
        const map = prev && typeof prev === 'object' ? { ...prev } : {};
        map[inp.dataset.prevBlank] = inp.value;
        responsesByQid.set(targetQ.id, map);
        const peerSelector = `[data-prev-qid="${CSS.escape(targetQ.id)}"][data-prev-blank="${CSS.escape(inp.dataset.prevBlank)}"]`;
        rootEl.querySelectorAll(peerSelector).forEach((peer) => {
          if (peer !== inp) peer.value = inp.value;
        });
      });
    });

    rootEl.querySelectorAll('[data-prev-short]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const targetQ = qMap.get(inp.dataset.prevQid);
        if (!targetQ || checkedByQid.has(targetQ.id)) return;
        responsesByQid.set(targetQ.id, inp.value);
        const maxW = Number(targetQ.shortAnswer?.maxWords) || 0;
        const badge = rootEl.querySelector(`[data-prev-word-badge="${CSS.escape(targetQ.id)}"]`);
        if (maxW > 0 && badge) {
          const w = countWords(inp.value);
          badge.className = `quiz-word-badge ${w > maxW ? 'is-over' : ''}`;
          badge.textContent = t('quizWordsCounter', { n: w, max: maxW });
        }
      });
    });

    rootEl.querySelectorAll('[data-prev-freetext]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const targetQ = qMap.get(ta.dataset.prevQid);
        if (!targetQ || checkedByQid.has(targetQ.id)) return;
        const val = ta.value;
        responsesByQid.set(targetQ.id, val);
        const maxW = Math.min(FREE_TEXT_MAX_WORDS, Math.max(1, Number(targetQ.writing?.maxWords) || FREE_TEXT_MAX_WORDS));
        const words = countWords(val);
        const over = words > maxW;
        const near = !over && words >= Math.floor(maxW * 0.85);
        const badge = rootEl.querySelector(`[data-prev-word-badge="${CSS.escape(targetQ.id)}"]`);
        if (badge) {
          badge.className = `quiz-word-badge ${over ? 'is-over' : near ? 'is-near' : ''}`;
          badge.textContent = t('quizWordsCounter', { n: words, max: maxW });
        }
        const overMsg = rootEl.querySelector(`[data-prev-over-msg="${CSS.escape(targetQ.id)}"]`);
        if (overMsg) {
          overMsg.textContent = over ? t('quizOverLimitWarn', { max: maxW }) : '';
          overMsg.className = over ? 'quiz-hint-line' : '';
          overMsg.style.color = over ? '#DC2626' : '';
        }
        if (previewLayout === 'single') {
          const checkBtn = rootEl.querySelector('#quiz-prev-check-btn');
          if (checkBtn) checkBtn.disabled = over;
        }
      });
    });

    if (previewLayout === 'batch') {
      const batches = resolveQuizBatches(quiz, getLang(), { includeEmptyCustom: false });
      const activeBatch = batches[previewBatchIdx];
      if (activeBatch) {
        rootEl.querySelectorAll('[data-batch-action="check-batch"]').forEach((btn) => {
          btn.addEventListener('click', () => {
            for (const qItem of activeBatch.questions) {
              const result = evaluateQuestionResponse(qItem, responsesByQid.get(qItem.id));
              checkedByQid.set(qItem.id, result);
            }
            checkedBatchIds.add(activeBatch.id);
            openAccordionQid = '';
            preserveScrollRender();
          });
        });

        rootEl.querySelectorAll('[data-batch-action="reset-batch"]').forEach((btn) => {
          btn.addEventListener('click', () => {
            for (const qItem of activeBatch.questions) {
              responsesByQid.delete(qItem.id);
              checkedByQid.delete(qItem.id);
            }
            checkedBatchIds.delete(activeBatch.id);
            openAccordionQid = '';
            preserveScrollRender();
          });
        });
      }

      rootEl.querySelector('[data-batch-action="prev-batch"]')?.addEventListener('click', () => {
        if (previewBatchIdx > 0) {
          previewBatchIdx -= 1;
          openAccordionQid = '';
          render();
        }
      });
      rootEl.querySelector('[data-batch-action="next-batch"]')?.addEventListener('click', () => {
        if (previewBatchIdx < batches.length - 1) {
          previewBatchIdx += 1;
          openAccordionQid = '';
          render();
        }
      });
      rootEl.querySelector('[data-prev-action="summary"]')?.addEventListener('click', () => {
        showSummary = true;
        render();
      });

      rootEl.querySelectorAll('[data-batch-acc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const qid = btn.dataset.batchAcc || '';
          openAccordionQid = openAccordionQid === qid ? '' : qid;
          preserveScrollRender();
        });
      });
      return;
    }

    const q = questions[previewIdx];
    if (!q) return;

    rootEl.querySelector('[data-prev-action="check"]')?.addEventListener('click', () => {
      const result = evaluateQuestionResponse(q, responsesByQid.get(q.id));
      if (q.type === 'free_text' && result.details?.overWordLimit) {
        window.alert(t('quizOverLimitWarn', { max: result.details.maxWords }));
        return;
      }
      checkedByQid.set(q.id, result);
      render();
    });

    rootEl.querySelector('[data-prev-action="reset-q"]')?.addEventListener('click', () => {
      responsesByQid.delete(q.id);
      checkedByQid.delete(q.id);
      render();
    });

    rootEl.querySelector('[data-prev-action="prev-q"]')?.addEventListener('click', () => {
      if (previewIdx > 0) {
        previewIdx -= 1;
        render();
      }
    });
    rootEl.querySelector('[data-prev-action="next-q"]')?.addEventListener('click', () => {
      if (previewIdx < questions.length - 1) {
        previewIdx += 1;
        render();
      }
    });
    rootEl.querySelector('[data-prev-action="summary"]')?.addEventListener('click', () => {
      showSummary = true;
      render();
    });
  }

  function renderGuideModal() {
    if (!guideOpen) return '';
    const isVi = getLang() === 'vi';
    const promptText = isVi ? QUIZ_AI_PROMPT_VI : QUIZ_AI_PROMPT_EN;
    return `
      <div class="quiz-guide-backdrop" data-action="close-guide">
        <div class="quiz-guide-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-guide-title">
          <div class="quiz-guide-head">
            <h3 id="quiz-guide-title">${escapeHtml(isVi ? 'Hướng dẫn Quiz & Nhập nhanh bằng AI' : 'Quiz Guide & AI Import')}</h3>
            <button type="button" class="quiz-guide-close" data-action="close-guide" aria-label="Close">×</button>
          </div>
          <div class="quiz-guide-body">
            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${escapeHtml(isVi ? '1. Cơ chế hoạt động' : '1. How Quizzes Work')}</h4>
              </div>
              <ul class="quiz-guide-list">
                ${
                  isVi
                    ? `<li><strong>7 dạng câu hỏi:</strong> Trắc nghiệm 1 đáp án (<code>mcq_single</code>), Trắc nghiệm nhiều đáp án (<code>mcq_multi</code>), Đúng/Sai (<code>true_false</code>), Ghép cặp (<code>matching</code>), Điền chỗ trống <code>[1]</code>, <code>[2]</code> (<code>fill_blank</code>), Trả lời ngắn (<code>short_answer</code>) và Viết tự do tối đa 400 từ (<code>free_text</code>).</li>
                       <li><strong>Editor vs Preview &amp; Practice:</strong> Bên Editor dùng để soạn câu hỏi, đặt điểm và giải thích. Chuyển sang Preview để làm thử, chấm điểm tự động và xem giải thích từng lựa chọn.</li>
                       <li><strong>Lưu &amp; Import JSON:</strong> Tự động lưu sau khi chỉnh sửa; dùng nút <strong>Import JSON</strong> trên header để nạp nguyên bộ đề từ AI hoặc file sao lưu <strong>Export JSON</strong>.</li>`
                    : `<li><strong>7 question types:</strong> Single MCQ (<code>mcq_single</code>), Multi MCQ (<code>mcq_multi</code>), True/False (<code>true_false</code>), Matching (<code>matching</code>), Fill in the Blank <code>[1]</code>, <code>[2]</code> (<code>fill_blank</code>), Short Answer (<code>short_answer</code>), and Free Text writing up to 400 words (<code>free_text</code>).</li>
                       <li><strong>Editor vs Preview &amp; Practice:</strong> Build questions, points, and explanations in Editor; switch to Preview to test auto-grading and per-option feedback.</li>
                       <li><strong>Auto-save &amp; Import JSON:</strong> Edits auto-save cleanly; use <strong>Import JSON</strong> in the header to load an AI-generated quiz or an exported JSON backup.</li>`
                }
              </ul>
            </section>

            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${escapeHtml(isVi ? '2. Prompt mẫu cho AI' : '2. AI Prompt Template')}</h4>
                <button type="button" class="ctrl-btn" data-guide-copy="prompt">${escapeHtml(isVi ? 'Copy Prompt' : 'Copy Prompt')}</button>
              </div>
              <pre class="quiz-guide-code">${escapeHtml(promptText)}</pre>
            </section>

            <section class="quiz-guide-section">
              <div class="quiz-guide-section-head">
                <h4>${escapeHtml(isVi ? '3. JSON mẫu chuẩn (Import JSON)' : '3. Sample JSON (Import JSON)')}</h4>
                <button type="button" class="ctrl-btn" data-guide-copy="json">${escapeHtml(isVi ? 'Copy JSON' : 'Copy JSON')}</button>
              </div>
              <pre class="quiz-guide-code">${escapeHtml(QUIZ_SAMPLE_JSON)}</pre>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    if (destroyed) return;
    if (!quiz) {
      rootEl.innerHTML = `<div class="quiz-shell paper-grid"><div class="quiz-loading">Loading quiz...</div></div>`;
      return;
    }
    const prevRailScroll = rootEl.querySelector('.quiz-q-list')?.scrollTop ?? 0;
    const prevBatchRailScroll = rootEl.querySelector('.quiz-batch-rail-list')?.scrollTop ?? 0;
    const prevWindowScroll = window.scrollY || 0;
    document.title = `${quiz.title} - Quiz`;
    rootEl.innerHTML = `
      <div class="quiz-shell paper-grid">
        ${syncTopbarHtml()}
        ${mode === 'editor' ? renderEditorWorkspace() : renderPreviewWorkspace()}
        ${renderGuideModal()}
      </div>
    `;
    const restoreScroll = () => {
      if (destroyed) return;
      const nextRailList = rootEl.querySelector('.quiz-q-list');
      if (nextRailList && prevRailScroll > 0) {
        nextRailList.scrollTop = prevRailScroll;
      }
      const nextBatchRailList = rootEl.querySelector('.quiz-batch-rail-list');
      if (nextBatchRailList && prevBatchRailScroll > 0) {
        nextBatchRailList.scrollTop = prevBatchRailScroll;
      }
    };
    restoreScroll();
    if (mode === 'editor' && prevWindowScroll > 0) {
      window.scrollTo(0, prevWindowScroll);
    }
    requestAnimationFrame(restoreScroll);
    bindTopbarAndWorkspaceEvents();
  }

  function closeOtherEditorDisclosures(target) {
    if (mode !== 'editor') return;
    rootEl.querySelectorAll('[data-quiz-disclosure][open]').forEach((menu) => {
      if (!menu.contains(target)) menu.open = false;
    });
  }

  function onEditorClickAway(e) {
    closeOtherEditorDisclosures(e.target);
    if (mode === 'editor') closeDkDropdownsOutside(rootEl, e);
  }

  function handleKeydown(e) {
    if (e.key === 'Escape' && mode === 'editor' && !guideOpen) {
      const menu = document.activeElement?.closest?.('[data-quiz-disclosure][open]');
      if (menu && rootEl.contains(menu)) {
        e.preventDefault();
        menu.open = false;
        menu.querySelector('summary')?.focus({ preventScroll: true });
        return;
      }
    }
    if (e.key === 'Escape' && guideOpen) {
      guideOpen = false;
      render();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      persistQuizNow();
      return;
    }
    if (mode === 'preview' && !showSummary) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' && previewIdx > 0) {
        previewIdx -= 1;
        render();
      } else if (e.key === 'ArrowRight' && quiz && previewIdx < quiz.questions.length - 1) {
        previewIdx += 1;
        render();
      }
    }
  }

  render();
  document.addEventListener('click', onEditorClickAway);
  document.addEventListener('focusin', onEditorClickAway);
  window.addEventListener('keydown', handleKeydown);
  const unsubLang = onLangChange(() => {
    if (!destroyed) render();
  });

  loadQuiz(slug)
    .then((loaded) => {
      if (destroyed) return;
      if (!loaded || !loaded.quiz) {
        onBackToLauncher?.();
        return;
      }
      quiz = loaded.quiz;
      apolloCopilot?.setContext({
        kind: 'quiz',
        label: `Quiz · ${quiz.title}`,
        getSnapshot: () => ({
          mode: 'quiz',
          slug,
          title: quiz.title,
          questionCount: quiz.questions.length,
          activeQuestion: quiz.questions[selectedIdx] || null,
          questions: quiz.questions.map((item, idx) => ({
            index: idx + 1,
            type: item.type,
            questionText: String(item.questionText || '').slice(0, 120)
          }))
        }),
        onApplyAction: async (action) => {
          if (!quiz || !action || !Array.isArray(action.questions)) return false;
          if (action.type === 'replace_quiz_questions') {
            quiz.questions = action.questions.map((item) => JSON.parse(JSON.stringify(item)));
            selectedIdx = 0;
            previewIdx = 0;
            showSummary = false;
            responsesByQid.clear();
            checkedByQid.clear();
            await persistQuizNow();
            render();
            return true;
          }
          if (action.type === 'append_quiz_questions') {
            const startIdx = quiz.questions.length;
            quiz.questions.push(...action.questions.map((item) => JSON.parse(JSON.stringify(item))));
            selectedIdx = startIdx;
            await persistQuizNow();
            render();
            return true;
          }
          return false;
        }
      });
      render();
    })
    .catch(() => {
      if (!destroyed) onBackToLauncher?.();
    });

  return function unmountQuizPresenter() {
    destroyed = true;
    if (saveTimer) clearTimeout(saveTimer);
    document.removeEventListener('click', onEditorClickAway);
    document.removeEventListener('focusin', onEditorClickAway);
    window.removeEventListener('keydown', handleKeydown);
    unsubLang();
  };
}
