const folderGlosses = import.meta.glob('../../decks/*/glosses.json', { eager: true, import: 'default' });
const wordPattern = /-?[\p{L}\p{M}]+(?:[’'][\p{L}\p{M}]+)*(?:-[\p{L}\p{M}\d]+)*\d*/gu;
const blockSelector = 'h1, h2, h3, p, li, .grid-sub, .closing-point-text, .q-tf-badge, .q-blank-val, .q-wording, .q-mcq-text, .toc-item-title';
const revealSelector = '.ex-ans';
const ignoredSelector = 'svg, .ex-mask, .kicker, .q-actions, .q-num, .q-sealed-label, .cover-meta, .ghost-num, [data-gloss-word]';

function cleanWord(word) {
  return word.toLowerCase().replaceAll('’', "'");
}

function makePhraseIndex(sentences) {
  const index = new Map();
  for (const [text, meaning] of Object.entries(sentences)) {
    const words = [...text.matchAll(wordPattern)].map(([word]) => cleanWord(word));
    if (words.length < 2) continue;
    const list = index.get(words[0]) || [];
    list.push({ words, meaning });
    index.set(words[0], list);
  }
  for (const list of index.values()) list.sort((a, b) => b.words.length - a.words.length);
  return index;
}

const glossaries = new Map(Object.entries(folderGlosses).map(([path, data]) => [
  path.split('/').at(-2),
  { ...data, phrases: makePhraseIndex(data.sentences) }
]));

function annotatePhrases(tokens, phrases) {
  for (let start = 0; start < tokens.length; start++) {
    const token = tokens[start];
    const match = phrases.get(token.word)?.find(({ words }) =>
      words.every((word, offset) => word === tokens[start + offset]?.word)
    );
    if (!match) continue;
    const parts = tokens.slice(start, start + match.words.length);
    const hiddenParts = [...new Set(parts.map(part => part.reveal).filter(Boolean))];
    for (const part of parts) part.phrase = { meaning: match.meaning, hiddenParts };
    start += parts.length - 1;
  }
}

function renderGlosses(node, tokens, wordMeanings) {
  const fragment = node.ownerDocument.createDocumentFragment();
  let end = 0;
  for (const { value, offset, word, phrase } of tokens) {
    const meaning = Object.hasOwn(wordMeanings, word) ? wordMeanings[word] : '';
    if (!meaning && !phrase) continue;
    fragment.append(node.data.slice(end, offset));
    const span = node.ownerDocument.createElement('span');
    span.dataset.glossWord = '';
    span.textContent = value;
    const showTitle = () => {
      const translation = phrase?.hiddenParts.every(part => part.closest('.is-revealed')) ? phrase.meaning : '';
      span.title = [meaning, translation && `Cụm/câu: ${translation}`].filter(Boolean).join('\n');
    };
    showTitle();
    if (phrase?.hiddenParts.length) span.addEventListener('mouseenter', showTitle);
    fragment.append(span);
    end = offset + value.length;
  }
  if (end) {
    fragment.append(node.data.slice(end));
    node.replaceWith(fragment);
  }
}

export function addSlideGlosses(root, deck) {
  const glossary = glossaries.get(deck.folder);
  if (!root || !glossary?.decks.includes(deck.slug)) return;

  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const groups = new Map();
  const textNodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (parent.closest(ignoredSelector)) continue;
    const block = parent.closest(blockSelector) || parent;
    const tokens = [...node.data.matchAll(wordPattern)].map(({ 0: value, index: offset }) => ({
      value, offset, word: cleanWord(value), reveal: parent.closest(revealSelector)
    }));
    if (!tokens.length) continue;
    if (!groups.has(block)) groups.set(block, []);
    groups.get(block).push(...tokens);
    textNodes.push({ node, tokens });
  }
  for (const tokens of groups.values()) annotatePhrases(tokens, glossary.phrases);
  for (const { node, tokens } of textNodes) renderGlosses(node, tokens, glossary.words);
}
