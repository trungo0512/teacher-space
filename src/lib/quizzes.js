import { dkFetch } from './apiClient.js';
import { planQuizBlanks } from './quizBlankSlots.js';

const quizMetaModules = import.meta.glob(
  ['../../decks/quizzes/*/meta.json', '../../decks/quizzes/*/*/meta.json'],
  { eager: true }
);
const quizSubfolderModules = import.meta.glob('../../decks/quizzes/*/folder.json', { eager: true });
const quizDocLoaders = import.meta.glob([
  '../../decks/quizzes/*/quiz.json',
  '../../decks/quizzes/*/*/quiz.json'
]);

export const FREE_TEXT_MAX_WORDS = 400;

export const QUIZ_TYPE_META = [
  {
    id: 'mcq_single',
    code: 'MCQ-1',
    labelVi: 'Trắc nghiệm (1 đáp án)',
    labelEn: 'MCQ (Single Answer)',
    defaultInstructionVi: 'Chọn MỘT đáp án đúng nhất.',
    defaultInstructionEn: 'Choose ONE correct answer.'
  },
  {
    id: 'mcq_multi',
    code: 'MCQ-2+',
    labelVi: 'Trắc nghiệm (2+ đáp án)',
    labelEn: 'MCQ (2+ Answers)',
    defaultInstructionVi: 'Chọn TẤT CẢ các đáp án đúng (1 câu 1 điểm).',
    defaultInstructionEn: 'Choose ALL correct answers (1 point total).'
  },
  {
    id: 'true_false',
    code: 'T/F',
    labelVi: 'Đúng / Sai (True / False)',
    labelEn: 'True / False',
    defaultInstructionVi: 'Xác định nhận định sau là Đúng (True) hay Sai (False).',
    defaultInstructionEn: 'Decide whether the statement is TRUE or FALSE.'
  },
  {
    id: 'matching',
    code: 'MATCH',
    labelVi: 'Ghép cặp (Cột A - Cột B)',
    labelEn: 'Matching (Col A to Col B)',
    defaultInstructionVi: 'Ghép từng mục ở Cột A với mục tương ứng ở Cột B.',
    defaultInstructionEn: 'Match each item in Column A with Column B.'
  },
  {
    id: 'fill_blank',
    code: 'BLANK',
    labelVi: 'Điền vào chỗ trống',
    labelEn: 'Fill in the Blank',
    defaultInstructionVi: 'Điền từ thích hợp vào từng chỗ trống [1], [2]...',
    defaultInstructionEn: 'Fill in each numbered blank [1], [2]...'
  },
  {
    id: 'short_answer',
    code: 'SHORT',
    labelVi: 'Trả lời ngắn',
    labelEn: 'Short Answer',
    defaultInstructionVi: 'Viết câu trả lời ngắn gọn đúng trọng tâm.',
    defaultInstructionEn: 'Write a concise short answer.'
  },
  {
    id: 'free_text',
    code: 'TEXT',
    labelVi: 'Viết tự do (<= 400 từ)',
    labelEn: 'Free Text Writing (<= 400 words)',
    defaultInstructionVi: 'Viết đoạn văn trả lời (tối đa 400 từ).',
    defaultInstructionEn: 'Write a response (maximum 400 words).'
  }
];

export const QUIZ_TYPE_BY_ID = Object.fromEntries(QUIZ_TYPE_META.map((item) => [item.id, item]));

export function formatQuizDate(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (/^\d{2}\/\d{2}\/\d{2}$/.test(s)) return s;
  const t = Date.parse(s);
  if (Number.isNaN(t)) return '';
  const d = new Date(t);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

function parseQuizDateSortVal(val) {
  const formatted = formatQuizDate(val);
  const m = formatted.match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
  if (m) return Number(`20${m[3]}${m[2]}${m[1]}`);
  return 0;
}

export function countWords(text) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function stripSpecialDashes(str) {
  return String(str ?? '').replace(/[\u2013\u2014]/g, '-');
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyQuestion(type = 'mcq_single', lang = 'vi') {
  const meta = QUIZ_TYPE_BY_ID[type] || QUIZ_TYPE_BY_ID.mcq_single;
  const instruction = lang === 'en' ? meta.defaultInstructionEn : meta.defaultInstructionVi;
  const base = {
    id: uid('q'),
    type: meta.id,
    instruction,
    questionText: '',
    points: 1,
    timeLimitSec: 0,
    generalExplanation: ''
  };

  if (meta.id === 'mcq_single') {
    base.options = [
      { id: uid('opt'), label: 'A', text: '', isCorrect: true, explanation: '' },
      { id: uid('opt'), label: 'B', text: '', isCorrect: false, explanation: '' },
      { id: uid('opt'), label: 'C', text: '', isCorrect: false, explanation: '' },
      { id: uid('opt'), label: 'D', text: '', isCorrect: false, explanation: '' }
    ];
  } else if (meta.id === 'mcq_multi') {
    base.options = [
      { id: uid('opt'), label: 'A', text: '', isCorrect: true, explanation: '' },
      { id: uid('opt'), label: 'B', text: '', isCorrect: true, explanation: '' },
      { id: uid('opt'), label: 'C', text: '', isCorrect: false, explanation: '' },
      { id: uid('opt'), label: 'D', text: '', isCorrect: false, explanation: '' }
    ];
  } else if (meta.id === 'true_false') {
    base.options = [
      { id: 'true', label: 'T', text: 'True', isCorrect: true, explanation: '' },
      { id: 'false', label: 'F', text: 'False', isCorrect: false, explanation: '' }
    ];
  } else if (meta.id === 'matching') {
    const a1 = uid('a');
    const a2 = uid('a');
    const b1 = uid('b');
    const b2 = uid('b');
    base.matching = {
      shuffleRight: true,
      columnA: [
        { id: a1, text: '' },
        { id: a2, text: '' }
      ],
      columnB: [
        { id: b1, text: '' },
        { id: b2, text: '' }
      ],
      pairs: [
        { leftId: a1, rightId: b1, explanation: '' },
        { leftId: a2, rightId: b2, explanation: '' }
      ]
    };
  } else if (meta.id === 'fill_blank') {
    base.questionText = 'Example sentence with [1] and [2].';
    base.blanks = [
      { id: uid('blk'), label: '1', acceptedAnswers: [''], caseSensitive: false, explanation: '' },
      { id: uid('blk'), label: '2', acceptedAnswers: [''], caseSensitive: false, explanation: '' }
    ];
  } else if (meta.id === 'short_answer') {
    base.shortAnswer = {
      acceptedAnswers: [],
      caseSensitive: false,
      maxWords: 0,
      placeholder: ''
    };
  } else if (meta.id === 'free_text') {
    base.writing = {
      maxWords: FREE_TEXT_MAX_WORDS,
      minWords: 0,
      sampleAnswer: '',
      rubricNotes: ''
    };
  }

  return base;
}

export function convertQuestionType(oldQ, nextType, lang = 'vi') {
  const fresh = createEmptyQuestion(nextType, lang);
  const oldMeta = QUIZ_TYPE_BY_ID[oldQ?.type];
  const wasDefaultInstr =
    !oldQ?.instruction ||
    oldQ.instruction === oldMeta?.defaultInstructionVi ||
    oldQ.instruction === oldMeta?.defaultInstructionEn;

  fresh.id = oldQ?.id || fresh.id;
  fresh.questionText = stripSpecialDashes(oldQ?.questionText || '');
  if (nextType === 'fill_blank' && !/\[1\]|___/.test(fresh.questionText)) {
    fresh.questionText = fresh.questionText ? `${fresh.questionText} [1]` : 'Complete [1] cleanly.';
    fresh.blanks = [{ id: uid('blk'), label: '1', acceptedAnswers: [], caseSensitive: false, explanation: '' }];
  }
  if (!wasDefaultInstr) {
    fresh.instruction = stripSpecialDashes(oldQ?.instruction || fresh.instruction);
  }
  fresh.points = Number(oldQ?.points) > 0 ? Number(oldQ.points) : 1;
  fresh.generalExplanation = stripSpecialDashes(oldQ?.generalExplanation || '');

  if (
    (oldQ?.type === 'mcq_single' || oldQ?.type === 'mcq_multi') &&
    (nextType === 'mcq_single' || nextType === 'mcq_multi') &&
    Array.isArray(oldQ.options) &&
    oldQ.options.length >= 2
  ) {
    fresh.options = oldQ.options.map((opt, idx) => ({
      ...opt,
      label: String.fromCharCode(65 + (idx % 26))
    }));
    if (nextType === 'mcq_single') {
      let seen = false;
      fresh.options = fresh.options.map((opt) => {
        if (opt.isCorrect && !seen) {
          seen = true;
          return opt;
        }
        return { ...opt, isCorrect: false };
      });
      if (!seen && fresh.options[0]) fresh.options[0].isCorrect = true;
    } else if (fresh.options.filter((o) => o.isCorrect).length < 2 && fresh.options.length >= 2) {
      fresh.options[0].isCorrect = true;
      fresh.options[1].isCorrect = true;
    }
  }

  return fresh;
}

function normalizeClientBatchConfig(rawBatch, questions = []) {
  const src = rawBatch && typeof rawBatch === 'object' ? rawBatch : {};
  const mode = src.mode === 'custom' ? 'custom' : 'auto';
  const qById = new Map((questions || []).map((q) => [q.id, q]));
  const used = new Set();
  const rawList = Array.isArray(src.customBatches) ? src.customBatches : [];
  const customBatches = [];

  for (let i = 0; i < rawList.length && customBatches.length < 40; i += 1) {
    const b = rawList[i];
    if (!b || typeof b !== 'object') continue;
    const type = QUIZ_TYPE_BY_ID[b.type] ? b.type : 'mcq_single';
    const id = String(b.id || `batch-${i + 1}`).trim().slice(0, 64);
    const title = stripSpecialDashes(b.title || `Batch ${i + 1}`).trim().slice(0, 80) || `Batch ${i + 1}`;
    const questionIds = [];
    for (const qidRaw of Array.isArray(b.questionIds) ? b.questionIds : []) {
      const qid = String(qidRaw || '').trim();
      const qObj = qById.get(qid);
      if (!qObj || qObj.type !== type || used.has(qid)) continue;
      used.add(qid);
      questionIds.push(qid);
    }
    customBatches.push({ id, title, type, questionIds });
  }

  return { mode, customBatches };
}

function normalizeInstructionKey(text) {
  return String(text || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function buildAutoBatchesForCustom(questions = [], lang = 'vi') {
  const groups = new Map();
  for (const q of questions) {
    if (!q || !q.id) continue;
    if (!groups.has(q.type)) groups.set(q.type, []);
    groups.get(q.type).push(q);
  }
  const out = [];
  let idx = 0;
  for (const [type, typeQuestions] of groups.entries()) {
    idx += 1;
    const meta = QUIZ_TYPE_BY_ID[type] || QUIZ_TYPE_BY_ID.mcq_single;
    const label = lang === 'en' ? meta.labelEn : meta.labelVi;

    const clusters = [];
    const clusterByInst = new Map();
    for (const q of typeQuestions) {
      const instKey = normalizeInstructionKey(q.instruction);
      if (instKey) {
        let bucket = clusterByInst.get(instKey);
        if (!bucket) {
          bucket = [];
          clusterByInst.set(instKey, bucket);
          clusters.push(bucket);
        }
        bucket.push(q.id);
      } else {
        clusters.push([q.id]);
      }
    }

    out.push({
      id: `batch-${type}-${idx}`,
      title: label,
      type,
      questionIds: clusters.flat()
    });
  }
  return out;
}

export function groupBatchQuestionsByInstruction(questions = []) {
  const out = [];
  let currentKey = '';
  for (let index = 0; index < questions.length; index += 1) {
    const q = questions[index];
    if (!q) continue;
    const instText = String(q.instruction || '').trim();
    const instKey = normalizeInstructionKey(instText);
    if (instKey && out.length > 0 && currentKey === instKey) {
      out[out.length - 1].items.push({ q, index });
    } else {
      out.push({
        instruction: instText,
        items: [{ q, index }]
      });
      currentKey = instKey;
    }
  }
  return out;
}

export function resolveQuizBatches(quiz, lang = 'vi', { includeEmptyCustom = false } = {}) {
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  const cfg = quiz?.batchConfig || { mode: 'auto', customBatches: [] };

  if (cfg.mode !== 'custom' || !Array.isArray(cfg.customBatches) || cfg.customBatches.length === 0) {
    const autoList = buildAutoBatchesForCustom(questions, lang);
    const qMap = new Map(questions.map((q) => [q.id, q]));
    return autoList.map((b) => ({
      ...b,
      questions: b.questionIds.map((id) => qMap.get(id)).filter(Boolean)
    }));
  }

  const qMap = new Map(questions.map((q) => [q.id, q]));
  const assigned = new Set();
  const resolved = cfg.customBatches.map((b) => {
    const qs = [];
    for (const qid of b.questionIds || []) {
      const qObj = qMap.get(qid);
      if (!qObj || qObj.type !== b.type || assigned.has(qid)) continue;
      assigned.add(qid);
      qs.push(qObj);
    }
    return {
      id: b.id,
      title: b.title,
      type: b.type,
      questionIds: qs.map((x) => x.id),
      questions: qs
    };
  });

  // Auto-attach any unassigned questions to a matching-type batch (or create one)
  for (const q of questions) {
    if (!q || assigned.has(q.id)) continue;
    assigned.add(q.id);
    const existing = resolved.find((b) => b.type === q.type);
    if (existing) {
      existing.questionIds.push(q.id);
      existing.questions.push(q);
    } else {
      const meta = QUIZ_TYPE_BY_ID[q.type] || QUIZ_TYPE_BY_ID.mcq_single;
      const label = lang === 'en' ? meta.labelEn : meta.labelVi;
      resolved.push({
        id: `batch-${q.type}-extra`,
        title: label,
        type: q.type,
        questionIds: [q.id],
        questions: [q]
      });
    }
  }

  return includeEmptyCustom ? resolved : resolved.filter((b) => b.questions.length > 0);
}

export function normalizeClientQuizData(raw, fallbackTitle = 'Untitled Quiz') {
  const src = raw && typeof raw === 'object' ? raw : {};
  const title = stripSpecialDashes(src.title || fallbackTitle).trim() || 'Untitled Quiz';
  const subtitle = stripSpecialDashes(src.subtitle || '').trim();
  const questions = Array.isArray(src.questions)
    ? src.questions.map((q, idx) => {
        const type = QUIZ_TYPE_BY_ID[q?.type] ? q.type : 'mcq_single';
        const base = createEmptyQuestion(type);
        const normalized = {
          ...base,
          ...q,
          id: String(q?.id || `q-${idx + 1}`),
          type,
          instruction: stripSpecialDashes(q?.instruction ?? ''),
          questionText: stripSpecialDashes(q?.questionText ?? ''),
          points: Number(q?.points) >= 0 ? Number(q.points) : 1,
          generalExplanation: stripSpecialDashes(q?.generalExplanation ?? '')
        };
        if (type === 'free_text') {
          const maxW = Math.min(FREE_TEXT_MAX_WORDS, Math.max(1, Number(q?.writing?.maxWords) || FREE_TEXT_MAX_WORDS));
          const minW = Math.min(maxW, Math.max(0, Number(q?.writing?.minWords) || 0));
          normalized.writing = {
            maxWords: maxW,
            minWords: minW,
            sampleAnswer: stripSpecialDashes(q?.writing?.sampleAnswer ?? ''),
            rubricNotes: stripSpecialDashes(q?.writing?.rubricNotes ?? '')
          };
        }
        return normalized;
      })
    : [];

  return {
    version: 1,
    id: String(src.id || 'quiz'),
    title,
    subtitle,
    settings: {
      shuffleQuestions: Boolean(src.settings?.shuffleQuestions),
      defaultTimerSec: Number(src.settings?.defaultTimerSec) || 0
    },
    batchConfig: normalizeClientBatchConfig(src.batchConfig, questions),
    questions
  };
}

export function validateQuestion(q) {
  const warnings = [];
  if (!q || typeof q !== 'object') return ['quizWarnEmptyQuestion'];
  if (!String(q.questionText || '').trim()) {
    warnings.push('quizWarnNoPrompt');
  }

  if (q.type === 'mcq_single') {
    const opts = Array.isArray(q.options) ? q.options : [];
    const filled = opts.filter((o) => String(o?.text || '').trim().length > 0);
    const correctCount = opts.filter((o) => o?.isCorrect).length;
    if (filled.length < 2) warnings.push('quizWarnNeedTwoOptions');
    if (correctCount !== 1) warnings.push('quizWarnNeedOneCorrect');
  } else if (q.type === 'mcq_multi') {
    const opts = Array.isArray(q.options) ? q.options : [];
    const filled = opts.filter((o) => String(o?.text || '').trim().length > 0);
    const correctCount = opts.filter((o) => o?.isCorrect).length;
    if (filled.length < 3) warnings.push('quizWarnNeedThreeOptions');
    if (correctCount < 2) warnings.push('quizWarnNeedTwoCorrect');
  } else if (q.type === 'true_false') {
    const opts = Array.isArray(q.options) ? q.options : [];
    if (opts.filter((o) => o?.isCorrect).length !== 1) warnings.push('quizWarnNeedOneCorrect');
  } else if (q.type === 'matching') {
    const colA = q.matching?.columnA || [];
    const colB = q.matching?.columnB || [];
    const pairs = q.matching?.pairs || [];
    const validRight = new Set(colB.map((b) => b.id));
    if (colA.length < 2 || colB.length < 2) warnings.push('quizWarnNeedTwoPairs');
    if (colA.some((a) => !String(a.text || '').trim()) || colB.some((b) => !String(b.text || '').trim())) {
      warnings.push('quizWarnEmptyMatchItem');
    }
    if (pairs.some((p) => !validRight.has(p.rightId))) {
      warnings.push('quizWarnMissingMatchPair');
    }
  } else if (q.type === 'fill_blank') {
    const { active: blanks, invalid, overflow } = planQuizBlanks(q);
    if (invalid) warnings.push('quizWarnBlankMarkerRange');
    if (overflow) warnings.push('quizWarnTooManyBlanks');
    if (blanks.length === 0) warnings.push('quizWarnNeedBlank');
    if (blanks.some((b) => !Array.isArray(b.acceptedAnswers) || b.acceptedAnswers.filter((a) => String(a).trim()).length === 0)) {
      warnings.push('quizWarnBlankNeedsAnswer');
    }
  } else if (q.type === 'short_answer') {
    const acc = q.shortAnswer?.acceptedAnswers || [];
    if (!Array.isArray(acc) || acc.filter((a) => String(a).trim()).length === 0) {
      warnings.push('quizWarnShortNeedsAnswer');
    }
  } else if (q.type === 'free_text') {
    const maxW = Number(q.writing?.maxWords) || FREE_TEXT_MAX_WORDS;
    if (maxW < 1 || maxW > FREE_TEXT_MAX_WORDS) {
      warnings.push('quizWarnFreeTextCap');
    }
  }

  return warnings;
}

function normalizeAnswerCompare(raw, caseSensitive = false) {
  const collapsed = String(raw ?? '').trim().replace(/\s+/g, ' ');
  return caseSensitive ? collapsed : collapsed.toLowerCase();
}

export function evaluateQuestionResponse(q, response) {
  const maxScore = Number(q?.points) > 0 ? Number(q.points) : 1;
  if (!q) return { status: 'incorrect', score: 0, maxScore, details: {} };

  if (q.type === 'mcq_single' || q.type === 'true_false') {
    const chosenId = typeof response === 'string' ? response : '';
    const correctOpt = (q.options || []).find((o) => o.isCorrect);
    const isCorrect = Boolean(chosenId && correctOpt && chosenId === correctOpt.id);
    return {
      status: isCorrect ? 'correct' : 'incorrect',
      score: isCorrect ? maxScore : 0,
      maxScore,
      details: { chosenId, correctIds: correctOpt ? [correctOpt.id] : [] }
    };
  }

  if (q.type === 'mcq_multi') {
    const chosenSet = new Set(Array.isArray(response) ? response.map(String) : []);
    const correctIds = (q.options || []).filter((o) => o.isCorrect).map((o) => o.id);
    const isCorrect =
      correctIds.length > 0 &&
      chosenSet.size === correctIds.length &&
      correctIds.every((id) => chosenSet.has(id));
    return {
      status: isCorrect ? 'correct' : 'incorrect',
      score: isCorrect ? maxScore : 0,
      maxScore,
      details: { chosenIds: Array.from(chosenSet), correctIds }
    };
  }

  if (q.type === 'matching') {
    const mapIn = response && typeof response === 'object' ? response : {};
    const pairs = q.matching?.pairs || [];
    const pairResults = {};
    let hitCount = 0;
    for (const p of pairs) {
      const selectedRight = String(mapIn[p.leftId] || '');
      const ok = Boolean(selectedRight && p.rightId && selectedRight === p.rightId);
      pairResults[p.leftId] = ok;
      if (ok) hitCount += 1;
    }
    const allCorrect = pairs.length > 0 && hitCount === pairs.length;
    return {
      status: allCorrect ? 'correct' : 'incorrect',
      score: allCorrect ? maxScore : 0,
      maxScore,
      details: { pairResults, hitCount, totalPairs: pairs.length }
    };
  }

  if (q.type === 'fill_blank') {
    const mapIn = response && typeof response === 'object' ? response : {};
    const { active: blanks, invalid, overflow } = planQuizBlanks(q);
    if (invalid || overflow) return { status: 'review', score: 0, maxScore: 0, details: { invalidBlankSetup: true } };
    const blankResults = {};
    let hitCount = 0;
    for (const b of blanks) {
      const userVal = normalizeAnswerCompare(mapIn[b.id] || '', b.caseSensitive);
      const accepted = (b.acceptedAnswers || [])
        .map((a) => normalizeAnswerCompare(a, b.caseSensitive))
        .filter(Boolean);
      const ok = Boolean(userVal && accepted.includes(userVal));
      blankResults[b.id] = ok;
      if (ok) hitCount += 1;
    }
    const allCorrect = blanks.length > 0 && hitCount === blanks.length;
    return {
      status: allCorrect ? 'correct' : 'incorrect',
      score: allCorrect ? maxScore : 0,
      maxScore,
      details: { blankResults, hitCount, totalBlanks: blanks.length }
    };
  }

  if (q.type === 'short_answer') {
    const sa = q.shortAnswer || {};
    const rawStr = typeof response === 'string' ? response : '';
    const userNorm = normalizeAnswerCompare(rawStr, sa.caseSensitive);
    const words = countWords(rawStr);
    const underLimit = !sa.maxWords || words <= sa.maxWords;
    const accepted = (sa.acceptedAnswers || [])
      .map((a) => normalizeAnswerCompare(a, sa.caseSensitive))
      .filter(Boolean);
    const ok = Boolean(underLimit && userNorm && accepted.includes(userNorm));
    return {
      status: ok ? 'correct' : 'incorrect',
      score: ok ? maxScore : 0,
      maxScore,
      details: { wordCount: words, maxWords: Number(sa.maxWords) || 0, overWordLimit: !underLimit }
    };
  }

  if (q.type === 'free_text') {
    const text = typeof response === 'string' ? response : '';
    const maxWords = Math.min(FREE_TEXT_MAX_WORDS, Math.max(1, Number(q.writing?.maxWords) || FREE_TEXT_MAX_WORDS));
    const minWords = Math.max(0, Number(q.writing?.minWords) || 0);
    const words = countWords(text);
    const overWordLimit = words > maxWords;
    const underMinWords = minWords > 0 && words < minWords;
    return {
      status: 'review',
      score: 0,
      maxScore,
      details: { wordCount: words, maxWords, minWords, overWordLimit, underMinWords }
    };
  }

  return { status: 'incorrect', score: 0, maxScore, details: {} };
}

function buildStaticQuizSubfolders() {
  const list = [];
  for (const [p, mod] of Object.entries(quizSubfolderModules)) {
    const match = p.match(/decks\/quizzes\/([^/]+)\/folder\.json$/);
    if (!match) continue;
    const id = match[1];
    const data = mod.default || mod || {};
    list.push({
      id,
      title: String(data.title || '').trim() || id.replace(/-/g, ' '),
      sub: String(data.sub || '').trim(),
      code: String(data.code || id.slice(0, 4)).trim().toUpperCase()
    });
  }
  list.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  return list;
}

function buildStaticQuizzes() {
  const list = [];
  for (const [p, mod] of Object.entries(quizMetaModules)) {
    const nested = p.match(/decks\/quizzes\/([^/]+\/[^/]+)\/meta\.json$/);
    const root = !nested ? p.match(/decks\/quizzes\/([^/]+)\/meta\.json$/) : null;
    const match = nested || root;
    if (!match) continue;
    const slug = match[1];
    const subfolder = slug.includes('/') ? slug.split('/')[0] : '';
    const leaf = subfolder ? slug.split('/')[1] : slug;
    const data = mod.default || mod || {};
    list.push({
      slug,
      subfolder,
      title: data.title || leaf.replace(/-/g, ' '),
      subtitle: data.subtitle || '',
      questionCount: Number(data.questionCount) || 0,
      types: Array.isArray(data.types) ? data.types : [],
      createdAt: formatQuizDate(data.createdAt),
      updatedAt: formatQuizDate(data.updatedAt || data.createdAt)
    });
  }
  list.sort((a, b) => {
    const ta = parseQuizDateSortVal(a.updatedAt || a.createdAt);
    const tb = parseQuizDateSortVal(b.updatedAt || b.createdAt);
    if (tb !== ta) return tb - ta;
    return a.slug.localeCompare(b.slug, undefined, { numeric: true });
  });
  return list;
}

let cachedQuizzes = buildStaticQuizzes();
let cachedQuizSubfolders = buildStaticQuizSubfolders();

export function getAllQuizzes() {
  return cachedQuizzes;
}

export function getQuizSubfolders() {
  return cachedQuizSubfolders;
}

export function getQuizBySlug(slug) {
  return cachedQuizzes.find((q) => q.slug === slug) || null;
}

export async function fetchAllQuizzes() {
  try {
    const resp = await dkFetch('/@api/quizzes/list', { cache: 'no-store' });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok && Array.isArray(data.quizzes)) {
        cachedQuizzes = data.quizzes.map((q) => ({
          ...q,
          subfolder: q.subfolder || (String(q.slug || '').includes('/') ? String(q.slug).split('/')[0] : ''),
          questionCount: Number(q.questionCount) || 0,
          types: Array.isArray(q.types) ? q.types : [],
          createdAt: formatQuizDate(q.createdAt),
          updatedAt: formatQuizDate(q.updatedAt || q.createdAt)
        }));
        if (Array.isArray(data.subfolders)) {
          cachedQuizSubfolders = data.subfolders;
        }
        return cachedQuizzes;
      }
    }
  } catch {
    // Fallback to static build list
  }
  return cachedQuizzes;
}

export async function loadQuiz(slug) {
  try {
    const resp = await dkFetch(`/@api/quizzes/read?slug=${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok && data.quiz) {
        return {
          meta: data.meta || getQuizBySlug(slug) || { slug, title: slug },
          quiz: normalizeClientQuizData(data.quiz, data.meta?.title || slug)
        };
      }
    }
  } catch {
    // Fallback to static JSON
  }

  const key = `../../decks/quizzes/${slug}/quiz.json`;
  const loader = quizDocLoaders[key];
  const meta = getQuizBySlug(slug) || { slug, title: slug };
  if (loader) {
    try {
      const mod = await loader();
      const rawQuiz = mod.default || mod;
      return { meta, quiz: normalizeClientQuizData(rawQuiz, meta.title || slug) };
    } catch {}
  }
  return null;
}

export async function createQuiz({ title, subtitle = '', withSample = false, subfolder = '' }) {
  const resp = await dkFetch('/@api/quizzes/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, subtitle, withSample: Boolean(withSample), subfolder })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Cannot create Quiz.');
  }
  await fetchAllQuizzes();
  return data;
}

export async function saveQuiz(slug, quizData) {
  const resp = await dkFetch('/@api/quizzes/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, quiz: quizData })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Cannot save Quiz.');
  }
  await fetchAllQuizzes();
  return data;
}

export async function renameQuiz(slug, title, subtitle) {
  const resp = await dkFetch('/@api/quizzes/rename', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, title, subtitle })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Cannot rename Quiz.');
  }
  await fetchAllQuizzes();
  return data;
}

export async function deleteQuiz(slug) {
  const resp = await dkFetch('/@api/quizzes/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Cannot delete Quiz.');
  }
  await fetchAllQuizzes();
  return data;
}
