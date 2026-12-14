import { getLang } from '../lib/i18n.js';
import { escapeHtml } from '../lib/markdown.js';

const rules = [
  ['*text*', 'In nghiêng', 'Italic'],
  ['**text**', 'In đậm', 'Bold'],
  ['==text==', 'Tô sáng', 'Highlight'],
  ['__text__', 'Gạch chân', 'Underline'],
  ['~~text~~', 'Gạch ngang', 'Strikethrough'],
  ['`hardly`', 'Kiểu chữ ví dụ', 'Monospace example'],
  ['`hardly|hầu như không`', 'Rê chuột để xem nghĩa', 'Hover to see the meaning'],
  ['`??hardly`', 'Bấm để hiện đáp án', 'Click to reveal the answer'],
  ['`I ??hardly?? work.`', 'Chỉ giấu từ giữa hai cặp ??', 'Hide only the words between the two ?? markers']
];

export function renderSlideSyntaxGuide({ studySpace = false } = {}) {
  const vietnamese = getLang() === 'vi';
  const heading = vietnamese ? 'Cú pháp soạn slide' : 'Slide formatting';
  const note = studySpace
    ? (vietnamese ? 'Dùng các cú pháp này khi soạn slide trong Teacher Space.' : 'Use these formats in the Teacher Space slide editor.')
    : (vietnamese ? 'Gõ trong ô nội dung của Slide Studio.' : 'Type these in a Slide Studio text field.');

  return `
    <section class="dash-sec dash-sec-d lib-shortcuts-ref" aria-label="${heading}">
      <div class="lib-shortcuts-head"><span>${heading}</span></div>
      <p class="lib-sc-group">${note}</p>
      <div class="lib-shortcuts-grid">
        ${[0, 3, 6].map(start => `
          <div class="lib-sc-col">
            ${rules.slice(start, start + 3).map(([code, vi, en]) => `
              <div class="lib-sc-row" style="grid-template-columns:minmax(0, 1.2fr) minmax(0, 1fr)">
                <kbd style="white-space:normal;overflow-wrap:anywhere">${escapeHtml(code)}</kbd><span>${vietnamese ? vi : en}</span>
              </div>`).join('')}
          </div>`).join('')}
      </div>
    </section>`;
}
