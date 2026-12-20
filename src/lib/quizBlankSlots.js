// Numbered markers belong to their labels, never to an answer row index.
export const MAX_ACTIVE_BLANKS = 15;
export const MAX_BLANK_LABEL = 999;

const labelOf = (value) => {
  const text = String(value ?? '').trim();
  if (!/^\d+$/.test(text)) return '';
  const n = Number(text);
  return Number.isInteger(n) && n >= 1 && n <= MAX_BLANK_LABEL ? String(n) : '';
};

export function hasStoredBlankAnswer(blank) {
  const filled = (value) => String(value ?? '').trim() !== '';
  return Boolean(blank?.caseSensitive || filled(blank?.explanation) ||
    (blank?.acceptedAnswers || []).some(filled));
}

export function planQuizBlanks(question) {
  const bank = Array.isArray(question?.blanks) ? question.blanks.filter(Boolean) : [];
  const chunks = String(question?.questionText ?? '').split(/(\[\d+\]|_{3,})/g);
  const numbered = new Set();
  let invalid = false;
  for (let i = 1; i < chunks.length; i += 2) {
    if (chunks[i][0] !== '[') continue;
    const label = labelOf(chunks[i].slice(1, -1));
    if (label) numbered.add(label);
    else invalid = true;
  }
  const tracked = Boolean(question?.blankMarkerMode || chunks.length > 1);
  if (!tracked) {
    return {
      active: bank, chunks, slotsByChunk: new Map(), tracked, invalid: false,
      overflow: false, retained: [], nextLabel: bank.length < MAX_ACTIVE_BLANKS ? String(bank.length + 1) : ''
    };
  }

  const byLabel = new Map();
  const ids = new Set(bank.map((blank) => blank.id).filter(Boolean));
  for (const blank of bank) {
    const label = labelOf(blank.label);
    if (label && !byLabel.has(label)) byLabel.set(label, blank);
  }
  const active = [];
  const activeByLabel = new Map();
  const slotsByChunk = new Map();
  let candidate = 1;
  let overflow = false;
  for (let i = 1; i < chunks.length; i += 2) {
    let label = '';
    if (chunks[i][0] === '[') {
      label = labelOf(chunks[i].slice(1, -1));
    } else {
      // Older quizzes use ___ instead of numbered markers. Reserve explicit
      // labels first so a mixed prompt cannot silently reuse their answers.
      while (numbered.has(String(candidate)) || activeByLabel.has(String(candidate))) candidate += 1;
      label = labelOf(candidate++);
    }
    if (!label) continue;
    if (!activeByLabel.has(label)) {
      if (active.length >= MAX_ACTIVE_BLANKS) {
        overflow = true;
        continue;
      }
      let blank = byLabel.get(label);
      if (!blank) {
        let id = 'marker-' + label;
        let suffix = 2;
        while (ids.has(id)) id = 'marker-' + label + '-' + suffix++;
        blank = { id, label, acceptedAnswers: [], caseSensitive: false, explanation: '' };
        ids.add(id);
      }
      activeByLabel.set(label, blank);
      active.push(blank);
    }
    slotsByChunk.set(i, activeByLabel.get(label));
  }

  const highest = Math.max(0, ...activeByLabel.keys());
  let next = highest + 1;
  while (next <= MAX_BLANK_LABEL && byLabel.has(String(next))) next += 1;
  const activeSet = new Set(active);
  return {
    active, chunks, slotsByChunk, tracked, invalid, overflow,
    retained: bank.filter((blank) => !activeSet.has(blank) && hasStoredBlankAnswer(blank)),
    nextLabel: active.length < MAX_ACTIVE_BLANKS ? labelOf(next) : ''
  };
}

export function syncQuizBlankSlots(question) {
  const plan = planQuizBlanks(question);
  if (plan.tracked) {
    question.blankMarkerMode = true;
    question.blanks = [...plan.active, ...plan.retained];
  }
  return plan;
}
