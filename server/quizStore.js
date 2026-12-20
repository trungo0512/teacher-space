import fs from 'node:fs';
import path from 'node:path';
import { resolveSafeChildPath } from './securityGuard.js';
import { syncQuizBlankSlots, MAX_ACTIVE_BLANKS } from '../src/lib/quizBlankSlots.js';

export const QUIZ_QUESTION_TYPES = [
  'mcq_single',
  'mcq_multi',
  'true_false',
  'matching',
  'fill_blank',
  'short_answer',
  'free_text'
];

export const FREE_TEXT_MAX_WORDS = 400;

export function isValidSubfolderId(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,95}$/i.test(id.trim());
}

export function isValidQuizSlug(slug) {
  return (
    typeof slug === 'string' &&
    /^[a-z0-9][a-z0-9_-]{0,95}(\/[a-z0-9][a-z0-9_-]{0,95})?$/i.test(slug.trim())
  );
}

export function getQuizSubfolderFromSlug(slug) {
  const s = String(slug || '').trim();
  const slashIdx = s.indexOf('/');
  return slashIdx > 0 ? s.slice(0, slashIdx) : '';
}

export function isQuizSubfolderDir(dirPath) {
  return (
    fs.existsSync(path.join(dirPath, 'folder.json')) &&
    !fs.existsSync(path.join(dirPath, 'quiz.json'))
  );
}

function resolveQuizDir(quizzesRoot, slug) {
  const parts = String(slug || '').trim().split('/').filter(Boolean);
  if (parts.length === 0 || parts.length > 2) return null;
  return resolveSafeChildPath(quizzesRoot, ...parts);
}

export function slugifyQuizTitle(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function formatQuizDateDDMMYY(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

export function parseQuizDateSortVal(val) {
  const s = String(val || '').trim();
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
  if (m) return Number(`20${m[3]}${m[2]}${m[1]}`);
  const t = Date.parse(s);
  if (!Number.isNaN(t)) {
    const dt = new Date(t);
    return Number(
      `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}`
    );
  }
  return 0;
}

export function countWords(text) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function cleanStr(val, maxLen = 4000) {
  return String(val ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .trim()
    .slice(0, maxLen);
}

function clampPoints(val, fallback = 1) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(100, Math.round(n * 100) / 100);
}

function clampInt(val, min, max, fallback) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function makeOptionLabel(idx) {
  const code = 65 + (idx % 26);
  return String.fromCharCode(code);
}

function normalizeMcqOptions(rawOptions, multi = false) {
  const list = Array.isArray(rawOptions) ? rawOptions : [];
  const base =
    list.length >= 2
      ? list
      : [
          { id: 'opt-a', label: 'A', text: '', isCorrect: true, explanation: '' },
          { id: 'opt-b', label: 'B', text: '', isCorrect: multi, explanation: '' },
          { id: 'opt-c', label: 'C', text: '', isCorrect: false, explanation: '' },
          { id: 'opt-d', label: 'D', text: '', isCorrect: false, explanation: '' }
        ];

  let seenFirstCorrect = false;
  const normalized = base.slice(0, 12).map((opt, idx) => {
    const id = cleanStr(opt?.id, 48) || `opt-${idx + 1}`;
    const text = cleanStr(opt?.text, 800);
    const explanation = cleanStr(opt?.explanation, 1500);
    let isCorrect = Boolean(opt?.isCorrect);
    if (!multi) {
      if (isCorrect && !seenFirstCorrect) {
        seenFirstCorrect = true;
      } else {
        isCorrect = false;
      }
    }
    return {
      id,
      label: cleanStr(opt?.label, 8) || makeOptionLabel(idx),
      text,
      isCorrect,
      explanation
    };
  });

  if (!multi && !normalized.some((o) => o.isCorrect) && normalized.length > 0) {
    normalized[0].isCorrect = true;
  }
  return normalized;
}

function normalizeTrueFalseOptions(rawOptions) {
  const list = Array.isArray(rawOptions) ? rawOptions : [];
  const rawTrue = list.find((o) => o?.id === 'true' || /^true$/i.test(String(o?.text || ''))) || list[0] || {};
  const rawFalse = list.find((o) => o?.id === 'false' || /^false$/i.test(String(o?.text || ''))) || list[1] || {};
  const trueIsCorrect = rawFalse.isCorrect && !rawTrue.isCorrect ? false : Boolean(rawTrue.isCorrect || !rawFalse.isCorrect);

  return [
    {
      id: 'true',
      label: 'T',
      text: cleanStr(rawTrue.text, 120) || 'True',
      isCorrect: trueIsCorrect,
      explanation: cleanStr(rawTrue.explanation, 1500)
    },
    {
      id: 'false',
      label: 'F',
      text: cleanStr(rawFalse.text, 120) || 'False',
      isCorrect: !trueIsCorrect,
      explanation: cleanStr(rawFalse.explanation, 1500)
    }
  ];
}

function normalizeMatching(rawMatching) {
  const m = rawMatching && typeof rawMatching === 'object' ? rawMatching : {};
  const colAIn = Array.isArray(m.columnA) && m.columnA.length > 0
    ? m.columnA
    : [
        { id: 'a1', text: '' },
        { id: 'a2', text: '' }
      ];
  const colBIn = Array.isArray(m.columnB) && m.columnB.length > 0
    ? m.columnB
    : [
        { id: 'b1', text: '' },
        { id: 'b2', text: '' }
      ];

  const columnA = colAIn.slice(0, 12).map((item, idx) => ({
    id: cleanStr(item?.id, 48) || `a${idx + 1}`,
    text: cleanStr(item?.text, 500)
  }));
  const columnB = colBIn.slice(0, 16).map((item, idx) => ({
    id: cleanStr(item?.id, 48) || `b${idx + 1}`,
    text: cleanStr(item?.text, 500)
  }));

  const validLeftIds = new Set(columnA.map((x) => x.id));
  const validRightIds = new Set(columnB.map((x) => x.id));
  const rawPairs = Array.isArray(m.pairs) ? m.pairs : [];
  const pairByLeft = new Map();

  for (const p of rawPairs) {
    const leftId = cleanStr(p?.leftId, 48);
    if (!validLeftIds.has(leftId)) continue;
    const rightId = validRightIds.has(cleanStr(p?.rightId, 48)) ? cleanStr(p?.rightId, 48) : '';
    pairByLeft.set(leftId, {
      leftId,
      rightId,
      explanation: cleanStr(p?.explanation, 1500)
    });
  }

  const pairs = columnA.map((aItem, idx) => {
    const existing = pairByLeft.get(aItem.id);
    if (existing) return existing;
    return {
      leftId: aItem.id,
      rightId: columnB[idx]?.id || '',
      explanation: ''
    };
  });

  return {
    shuffleRight: m.shuffleRight !== false,
    columnA,
    columnB,
    pairs
  };
}

function normalizeAcceptedList(rawAccepted) {
  if (Array.isArray(rawAccepted)) {
    return rawAccepted.map((x) => cleanStr(x, 240)).filter(Boolean).slice(0, 20);
  }
  return String(rawAccepted ?? '')
    .split(/[;\n|]+/)
    .map((x) => cleanStr(x, 240))
    .filter(Boolean)
    .slice(0, 20);
}

function normalizeFillBlanks(rawBlanks, markerDriven) {
  const list = Array.isArray(rawBlanks) && rawBlanks.length > 0
    ? rawBlanks
    : markerDriven ? [] : [{ id: 'b1', label: '1', acceptedAnswers: [], caseSensitive: false, explanation: '' }];
  // Numbered quizzes may also have answered slots parked for recovery. Only
  // the active marker count is limited to 15; do not clip parked answers.
  return (markerDriven ? list : list.slice(0, MAX_ACTIVE_BLANKS)).map((b, idx) => ({
    id: cleanStr(b?.id, 48) || `b${idx + 1}`,
    label: cleanStr(b?.label, 12) || String(idx + 1),
    acceptedAnswers: normalizeAcceptedList(b?.acceptedAnswers),
    caseSensitive: Boolean(b?.caseSensitive),
    explanation: cleanStr(b?.explanation, 1500)
  }));
}

function normalizeShortAnswer(rawShort) {
  const sa = rawShort && typeof rawShort === 'object' ? rawShort : {};
  return {
    acceptedAnswers: normalizeAcceptedList(sa.acceptedAnswers),
    caseSensitive: Boolean(sa.caseSensitive),
    maxWords: clampInt(sa.maxWords, 0, 50, 0),
    placeholder: cleanStr(sa.placeholder, 160)
  };
}

function normalizeWritingConfig(rawWriting) {
  const w = rawWriting && typeof rawWriting === 'object' ? rawWriting : {};
  const maxWords = clampInt(w.maxWords, 1, FREE_TEXT_MAX_WORDS, FREE_TEXT_MAX_WORDS);
  const minWords = clampInt(w.minWords, 0, maxWords, 0);
  return {
    maxWords,
    minWords,
    sampleAnswer: cleanStr(w.sampleAnswer, 6000),
    rubricNotes: cleanStr(w.rubricNotes, 2500)
  };
}

export function normalizeQuestion(raw, idx = 0) {
  const q = raw && typeof raw === 'object' ? raw : {};
  const type = QUIZ_QUESTION_TYPES.includes(q.type) ? q.type : 'mcq_single';
  const id = cleanStr(q.id, 48) || `q-${idx + 1}`;
  const instruction = cleanStr(q.instruction, 400);
  const questionText = cleanStr(q.questionText, 4000);
  const points = clampPoints(q.points, 1);
  const timeLimitSec = clampInt(q.timeLimitSec, 0, 3600, 0);
  const generalExplanation = cleanStr(q.generalExplanation, 4000);

  const base = {
    id,
    type,
    instruction,
    questionText,
    points,
    timeLimitSec,
    generalExplanation
  };

  if (type === 'mcq_single') {
    base.options = normalizeMcqOptions(q.options, false);
  } else if (type === 'mcq_multi') {
    base.options = normalizeMcqOptions(q.options, true);
  } else if (type === 'true_false') {
    base.options = normalizeTrueFalseOptions(q.options);
  } else if (type === 'matching') {
    base.matching = normalizeMatching(q.matching);
  } else if (type === 'fill_blank') {
    const markerDriven = q.blankMarkerMode === true || /\[\d+\]|_{3,}/.test(questionText);
    base.blanks = normalizeFillBlanks(q.blanks, markerDriven);
    if (markerDriven) {
      base.blankMarkerMode = true;
      syncQuizBlankSlots(base);
    }
  } else if (type === 'short_answer') {
    base.shortAnswer = normalizeShortAnswer(q.shortAnswer);
  } else if (type === 'free_text') {
    base.writing = normalizeWritingConfig(q.writing);
  }

  return base;
}

function normalizeBatchConfig(rawBatch, questions = []) {
  const src = rawBatch && typeof rawBatch === 'object' ? rawBatch : {};
  const mode = src.mode === 'custom' ? 'custom' : 'auto';
  const qById = new Map((questions || []).map((q) => [q.id, q]));
  const usedQids = new Set();
  const rawList = Array.isArray(src.customBatches) ? src.customBatches : [];
  const customBatches = [];

  for (let i = 0; i < rawList.length && customBatches.length < 40; i += 1) {
    const item = rawList[i];
    if (!item || typeof item !== 'object') continue;
    const type = QUIZ_QUESTION_TYPES.includes(item.type) ? item.type : 'mcq_single';
    const id = cleanStr(item.id, 64) || `batch-${i + 1}`;
    const title = cleanStr(item.title, 80) || `Batch ${i + 1}`;
    const rawIds = Array.isArray(item.questionIds) ? item.questionIds : [];
    const questionIds = [];
    for (const qidRaw of rawIds) {
      const qid = cleanStr(qidRaw, 64);
      const qObj = qById.get(qid);
      if (!qObj || qObj.type !== type || usedQids.has(qid)) continue;
      usedQids.add(qid);
      questionIds.push(qid);
    }
    customBatches.push({ id, title, type, questionIds });
  }

  return { mode, customBatches };
}

export function normalizeQuizData(raw, fallbackTitle = 'Untitled Quiz') {
  const src = raw && typeof raw === 'object' ? raw : {};
  const title = cleanStr(src.title, 140) || cleanStr(fallbackTitle, 140) || 'Untitled Quiz';
  const subtitle = cleanStr(src.subtitle, 220);
  const rawQuestions = Array.isArray(src.questions) ? src.questions : [];
  const questions = rawQuestions.slice(0, 120).map((q, idx) => normalizeQuestion(q, idx));
  const settings = src.settings && typeof src.settings === 'object' ? src.settings : {};

  return {
    version: 1,
    id: cleanStr(src.id, 96) || slugifyQuizTitle(title) || 'quiz',
    title,
    subtitle,
    settings: {
      shuffleQuestions: Boolean(settings.shuffleQuestions),
      defaultTimerSec: clampInt(settings.defaultTimerSec, 0, 3600, 0)
    },
    batchConfig: normalizeBatchConfig(src.batchConfig, questions),
    questions
  };
}

export function buildQuizMeta(slug, quizData, existingMeta = null, todayStr = formatQuizDateDDMMYY()) {
  const types = Array.from(new Set((quizData.questions || []).map((q) => q.type)));
  return {
    slug,
    subfolder: getQuizSubfolderFromSlug(slug),
    title: quizData.title || existingMeta?.title || slug,
    subtitle: quizData.subtitle ?? existingMeta?.subtitle ?? '',
    questionCount: Array.isArray(quizData.questions) ? quizData.questions.length : 0,
    types,
    createdAt: existingMeta?.createdAt || todayStr,
    updatedAt: todayStr
  };
}

export function createStarterQuizData(title, subtitle = '', withSampleQuestions = false) {
  const safeTitle = cleanStr(title, 140) || 'Untitled Quiz';
  const safeSub = cleanStr(subtitle, 220);

  if (!withSampleQuestions) {
    return normalizeQuizData(
      {
        version: 1,
        id: slugifyQuizTitle(safeTitle) || 'quiz',
        title: safeTitle,
        subtitle: safeSub,
        questions: [
          normalizeQuestion(
            {
              id: 'q-1',
              type: 'mcq_single',
              instruction: 'Choose ONE correct answer (A, B, C, or D).',
              questionText: 'Sample question: Replace this text with your first question.',
              points: 1,
              options: [
                { id: 'opt-a', label: 'A', text: 'Option A (correct)', isCorrect: true, explanation: '' },
                { id: 'opt-b', label: 'B', text: 'Option B', isCorrect: false, explanation: '' },
                { id: 'opt-c', label: 'C', text: 'Option C', isCorrect: false, explanation: '' },
                { id: 'opt-d', label: 'D', text: 'Option D', isCorrect: false, explanation: '' }
              ],
              generalExplanation: ''
            },
            0
          )
        ]
      },
      safeTitle
    );
  }

  return normalizeQuizData(
    {
      version: 1,
      id: slugifyQuizTitle(safeTitle) || 'quiz',
      title: safeTitle,
      subtitle: safeSub,
      questions: [
        {
          id: 'q-1',
          type: 'mcq_single',
          instruction: 'Choose ONE correct answer (A, B, C, or D).',
          questionText: 'Which sentence uses the present perfect accurately?',
          points: 1,
          options: [
            { id: 'opt-a', label: 'A', text: 'She has lived in Da Nang since 2019.', isCorrect: true, explanation: 'Correct: "since + start point in time" pairs with present perfect.' },
            { id: 'opt-b', label: 'B', text: 'She lived in Da Nang since 2019.', isCorrect: false, explanation: 'Past simple does not combine with "since" for an action continuing to now.' },
            { id: 'opt-c', label: 'C', text: 'She has lived in Da Nang five years ago.', isCorrect: false, explanation: '"ago" marks a finished time and requires past simple.' },
            { id: 'opt-d', label: 'D', text: 'She is living in Da Nang since 2019.', isCorrect: false, explanation: '' }
          ],
          generalExplanation: 'Use present perfect (have/has + V3) with "since + start point" or "for + duration" to show a state continuing up to the present.'
        },
        {
          id: 'q-2',
          type: 'mcq_multi',
          instruction: 'Choose TWO correct options.',
          questionText: 'Which TWO features strengthen an IELTS Task 2 body paragraph?',
          points: 1,
          options: [
            { id: 'opt-a', label: 'A', text: 'A clear topic sentence linked to the thesis', isCorrect: true, explanation: 'Signals the main point of the paragraph immediately.' },
            { id: 'opt-b', label: 'B', text: 'Memorized idioms dropped into every line', isCorrect: false, explanation: 'Forced idioms hurt lexical naturalness and tone.' },
            { id: 'opt-c', label: 'C', text: 'Specific cause-and-effect explanation with an example', isCorrect: true, explanation: 'Develops the idea logically for higher Task Response.' },
            { id: 'opt-d', label: 'D', text: 'Repeating the essay prompt word for word', isCorrect: false, explanation: '' }
          ],
          generalExplanation: 'Examiners reward clear paragraph focus (topic sentence) and full logical extension with concrete evidence.'
        },
        {
          id: 'q-3',
          type: 'true_false',
          instruction: 'Decide whether the statement is TRUE or FALSE.',
          questionText: 'In IELTS Reading, if the passage directly contradicts the claim, you should choose FALSE (not NOT GIVEN).',
          points: 1,
          options: [
            { id: 'true', label: 'T', text: 'True', isCorrect: true, explanation: 'Correct: direct contradiction means FALSE.' },
            { id: 'false', label: 'F', text: 'False', isCorrect: false, explanation: 'NOT GIVEN is only for claims neither confirmed nor contradicted.' }
          ],
          generalExplanation: 'Distinguish FALSE (the opposite fact is stated) from NOT GIVEN (the information is absent).'
        },
        {
          id: 'q-4',
          type: 'matching',
          instruction: 'Match each item in Column A with its correct role in Column B.',
          questionText: 'Match each academic writing component to its function.',
          points: 1,
          matching: {
            shuffleRight: true,
            columnA: [
              { id: 'a1', text: 'Task 1 Overview' },
              { id: 'a2', text: 'Thesis Statement' },
              { id: 'a3', text: 'Topic Sentence' }
            ],
            columnB: [
              { id: 'b1', text: 'Summarizes major trends or stages without raw numbers' },
              { id: 'b2', text: 'States your central position in the introduction' },
              { id: 'b3', text: 'Introduces the single controlling idea of a body paragraph' }
            ],
            pairs: [
              { leftId: 'a1', rightId: 'b1', explanation: 'Key Task 1 Academic requirement for Band 6+.' },
              { leftId: 'a2', rightId: 'b2', explanation: 'Guides the reader through your overall argument.' },
              { leftId: 'a3', rightId: 'b3', explanation: '' }
            ]
          },
          generalExplanation: 'Clear structural signposting improves Coherence & Cohesion across both IELTS Writing tasks.'
        },
        {
          id: 'q-5',
          type: 'fill_blank',
          instruction: 'Complete the sentence by filling each numbered blank with ONE suitable word.',
          questionText: 'Public transport systems [1] urban congestion because fewer commuters [2] private cars.',
          points: 1,
          blanks: [
            { id: 'b1', label: '1', acceptedAnswers: ['reduce', 'ease', 'alleviate'], caseSensitive: false, explanation: 'Plural subject "systems" takes a base plural verb.' },
            { id: 'b2', label: '2', acceptedAnswers: ['drive', 'use'], caseSensitive: false, explanation: '"commuters" is plural, so use "drive" or "use".' }
          ],
          generalExplanation: 'Check subject-verb agreement and academic collocation with "congestion" and "private cars".'
        },
        {
          id: 'q-6',
          type: 'short_answer',
          instruction: 'Write NO MORE THAN TWO WORDS for your answer.',
          questionText: 'What single noun refers to a person who travels regularly between home and work?',
          points: 1,
          shortAnswer: {
            acceptedAnswers: ['commuter', 'a commuter'],
            caseSensitive: false,
            maxWords: 2,
            placeholder: 'Type short answer...'
          },
          generalExplanation: '"Commuter" (from the verb "to commute") is high-frequency vocabulary in IELTS Listening Section 2 and Reading.'
        },
        {
          id: 'q-7',
          type: 'free_text',
          instruction: 'Write a short paragraph (maximum 400 words).',
          questionText: 'Why do many cities invest in metro lines instead of widening roads?',
          points: 1,
          writing: {
            maxWords: 400,
            minWords: 20,
            sampleAnswer: 'Investing in metro rail addresses long-term congestion more sustainably than expanding highways. Wider roads often trigger induced demand, encouraging more residents to buy private vehicles until lanes fill up again. By contrast, a high-capacity metro network moves thousands of commuters on fixed schedules with lower per-capita emissions.',
            rubricNotes: 'Look for: (1) induced demand on roads, (2) higher passenger capacity of rail, (3) clear academic linking.'
          },
          generalExplanation: 'Strong responses compare induced traffic demand against scalable mass transit capacity within the 400-word ceiling.'
        }
      ]
    },
    safeTitle
  );
}

function readSingleQuizMeta(quizDir, slug, subfolder = '') {
  const metaFile = path.join(quizDir, 'meta.json');
  const quizFile = path.join(quizDir, 'quiz.json');
  const leafName = slug.includes('/') ? slug.split('/')[1] : slug;
  let meta = {
    slug,
    subfolder,
    title: leafName.replace(/-/g, ' '),
    subtitle: '',
    questionCount: 0,
    types: [],
    createdAt: '',
    updatedAt: ''
  };
  if (fs.existsSync(metaFile)) {
    try {
      meta = { ...meta, ...JSON.parse(fs.readFileSync(metaFile, 'utf8')), slug, subfolder };
    } catch {}
  } else if (fs.existsSync(quizFile)) {
    try {
      const parsed = normalizeQuizData(JSON.parse(fs.readFileSync(quizFile, 'utf8')), slug);
      meta = buildQuizMeta(slug, parsed, meta);
    } catch {}
  }
  return meta;
}

export function listQuizSubfolders(quizzesRoot) {
  const out = [];
  if (!fs.existsSync(quizzesRoot)) return out;
  const entries = fs.readdirSync(quizzesRoot, { withFileTypes: true });
  for (const ent of entries) {
    if (!ent.isDirectory() || !isValidSubfolderId(ent.name)) continue;
    const subDir = resolveSafeChildPath(quizzesRoot, ent.name);
    if (!subDir || !isQuizSubfolderDir(subDir)) continue;
    let folderMeta = {};
    try {
      folderMeta = JSON.parse(fs.readFileSync(path.join(subDir, 'folder.json'), 'utf8')) || {};
    } catch {}
    out.push({
      id: ent.name,
      title: cleanStr(folderMeta.title, 120) || ent.name.replace(/-/g, ' '),
      sub: cleanStr(folderMeta.sub, 160),
      code: cleanStr(folderMeta.code, 16).toUpperCase() || ent.name.slice(0, 4).toUpperCase()
    });
  }
  out.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  return out;
}

export function listQuizzes(quizzesRoot) {
  const out = [];
  if (!fs.existsSync(quizzesRoot)) return out;
  const entries = fs.readdirSync(quizzesRoot, { withFileTypes: true });
  for (const ent of entries) {
    if (!ent.isDirectory() || !isValidSubfolderId(ent.name)) continue;
    const entDir = resolveSafeChildPath(quizzesRoot, ent.name);
    if (!entDir) continue;

    if (isQuizSubfolderDir(entDir)) {
      const children = fs.readdirSync(entDir, { withFileTypes: true });
      for (const child of children) {
        if (!child.isDirectory() || !isValidSubfolderId(child.name)) continue;
        const childDir = resolveSafeChildPath(entDir, child.name);
        if (!childDir) continue;
        const fullSlug = `${ent.name}/${child.name}`;
        out.push(readSingleQuizMeta(childDir, fullSlug, ent.name));
      }
      continue;
    }

    out.push(readSingleQuizMeta(entDir, ent.name, ''));
  }
  out.sort((a, b) => {
    const ta = parseQuizDateSortVal(a.updatedAt || a.createdAt);
    const tb = parseQuizDateSortVal(b.updatedAt || b.createdAt);
    if (tb !== ta) return tb - ta;
    return a.slug.localeCompare(b.slug, undefined, { numeric: true });
  });
  return out;
}

export function readQuizFromDisk(quizzesRoot, slug) {
  if (!isValidQuizSlug(slug)) return null;
  const quizDir = resolveQuizDir(quizzesRoot, slug);
  if (!quizDir || !fs.existsSync(quizDir)) return null;
  const subfolder = getQuizSubfolderFromSlug(slug);
  const metaFile = path.join(quizDir, 'meta.json');
  const quizFile = path.join(quizDir, 'quiz.json');
  let existingMeta = { slug, subfolder, title: slug, subtitle: '', questionCount: 0, types: [] };
  if (fs.existsSync(metaFile)) {
    try {
      existingMeta = { ...existingMeta, ...JSON.parse(fs.readFileSync(metaFile, 'utf8')), slug, subfolder };
    } catch {}
  }
  let quiz;
  if (fs.existsSync(quizFile)) {
    const parsed = JSON.parse(fs.readFileSync(quizFile, 'utf8'));
    quiz = normalizeQuizData(parsed, existingMeta.title || slug);
  } else {
    quiz = createStarterQuizData(existingMeta.title || slug, existingMeta.subtitle || '', false);
  }
  const meta = buildQuizMeta(slug, quiz, existingMeta, existingMeta.updatedAt || formatQuizDateDDMMYY());
  return { meta, quiz };
}

export function createQuizOnDisk(quizzesRoot, { title, subtitle = '', withSample = false, subfolder = '' }) {
  const safeTitle = cleanStr(title, 140);
  if (!safeTitle) {
    return { ok: false, status: 400, error: 'Please enter a Quiz title.' };
  }
  const cleanSub = String(subfolder || '').trim();
  if (cleanSub && !isValidSubfolderId(cleanSub)) {
    return { ok: false, status: 400, error: 'Invalid quiz subfolder.' };
  }
  fs.mkdirSync(quizzesRoot, { recursive: true });
  const targetParentDir = cleanSub ? resolveSafeChildPath(quizzesRoot, cleanSub) : quizzesRoot;
  if (!targetParentDir) {
    return { ok: false, status: 400, error: 'Invalid quiz parent path.' };
  }
  fs.mkdirSync(targetParentDir, { recursive: true });
  const baseSlug = slugifyQuizTitle(safeTitle) || `quiz-${Date.now()}`;
  let leafSlug = baseSlug;
  let n = 2;
  while (fs.existsSync(path.join(targetParentDir, leafSlug))) {
    leafSlug = `${baseSlug}-${n++}`;
  }
  const slug = cleanSub ? `${cleanSub}/${leafSlug}` : leafSlug;
  const quizDir = resolveQuizDir(quizzesRoot, slug);
  if (!quizDir) {
    return { ok: false, status: 400, error: 'Invalid quiz path.' };
  }
  fs.mkdirSync(quizDir, { recursive: true });
  const todayStr = formatQuizDateDDMMYY();
  const quiz = createStarterQuizData(safeTitle, subtitle, Boolean(withSample));
  const meta = buildQuizMeta(slug, quiz, { createdAt: todayStr }, todayStr);
  fs.writeFileSync(path.join(quizDir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(quizDir, 'quiz.json'), JSON.stringify(quiz, null, 2) + '\n', 'utf8');
  return { ok: true, slug, meta, quiz };
}

export function saveQuizOnDisk(quizzesRoot, slug, rawQuiz) {
  if (!isValidQuizSlug(slug)) {
    return { ok: false, status: 400, error: 'Invalid quiz slug.' };
  }
  const quizDir = resolveQuizDir(quizzesRoot, slug);
  if (!quizDir) {
    return { ok: false, status: 400, error: 'Invalid quiz path.' };
  }
  fs.mkdirSync(quizDir, { recursive: true });
  const metaFile = path.join(quizDir, 'meta.json');
  let existingMeta = null;
  if (fs.existsSync(metaFile)) {
    try {
      existingMeta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
    } catch {}
  }
  const todayStr = formatQuizDateDDMMYY();
  const quiz = normalizeQuizData(rawQuiz, existingMeta?.title || slug);
  const meta = buildQuizMeta(slug, quiz, existingMeta, todayStr);
  fs.writeFileSync(path.join(quizDir, 'quiz.json'), JSON.stringify(quiz, null, 2) + '\n', 'utf8');
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  return { ok: true, meta, quiz };
}

export function renameQuizOnDisk(quizzesRoot, { slug, title, subtitle }) {
  const safeTitle = cleanStr(title, 140);
  if (!isValidQuizSlug(slug) || !safeTitle) {
    return { ok: false, status: 400, error: 'Invalid quiz rename parameters.' };
  }
  const quizDir = resolveQuizDir(quizzesRoot, slug);
  if (!quizDir || !fs.existsSync(quizDir)) {
    return { ok: false, status: 404, error: 'Quiz not found.' };
  }
  const metaFile = path.join(quizDir, 'meta.json');
  const quizFile = path.join(quizDir, 'quiz.json');
  const existing = readQuizFromDisk(quizzesRoot, slug);
  const quiz = existing ? { ...existing.quiz, title: safeTitle } : createStarterQuizData(safeTitle, '', false);
  if (typeof subtitle === 'string') {
    quiz.subtitle = cleanStr(subtitle, 220);
  }
  const todayStr = formatQuizDateDDMMYY();
  const meta = buildQuizMeta(slug, quiz, existing?.meta, todayStr);
  fs.writeFileSync(quizFile, JSON.stringify(quiz, null, 2) + '\n', 'utf8');
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  return { ok: true, meta };
}

export function deleteQuizOnDisk(quizzesRoot, slug) {
  if (!isValidQuizSlug(slug)) {
    return { ok: false, status: 400, error: 'Invalid quiz slug.' };
  }
  const quizDir = resolveQuizDir(quizzesRoot, slug);
  if (!quizDir || !fs.existsSync(quizDir)) {
    return { ok: false, status: 404, error: 'Quiz not found.' };
  }
  fs.rmSync(quizDir, { recursive: true, force: true });
  return { ok: true };
}
