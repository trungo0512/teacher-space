import { getLang } from '../lib/i18n.js';
import {
  DIAGRAM_TYPES, diagramPngFile, diagramSvgBlob, generateDiagram, listDiagrams,
  recommendDiagram, saveDiagram, validPreferences
} from '../lib/diagrams.js';
import '../styles/diagrams.css';

export const diagramText = (vi, en) => getLang() === 'vi' ? vi : en;
const tr = diagramText;
const changed = 'dk-diagram-library-change';
let activeDialog;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, onClick, primary = false) {
  const node = element('button', text, primary ? 'ctrl-btn is-active' : 'ctrl-btn');
  node.type = onClick ? 'button' : 'submit';
  if (onClick) node.addEventListener('click', onClick);
  return node;
}

function selectQuestion(form, label, name, items, current) {
  const field = element('label', label, 'dk-diagram-question');
  const select = document.createElement('select');
  select.name = name;
  select.required = true;
  select.add(new Option(tr('Chọn một mục', 'Choose an option'), ''));
  items.forEach(([value, title]) => select.add(new Option(title, value)));
  select.value = current;
  field.append(select);
  form.append(field);
  return select;
}

function download(blob, extension) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `diagram.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mountDiagramLibrary(container, query = '') {
  container.classList.add('dk-diagram-library');
  const refresh = () => {
    const heading = element('header', '', 'dk-diagram-actions');
    heading.append(element('h2', tr('Sơ đồ', 'Diagrams')),
      button(tr('Tạo sơ đồ', 'Create diagram'), () => openDiagramLibrary(), true));
    container.replaceChildren(heading);
    renderEntries(container, query, (entry) => openDiagramLibrary({ entry }));
  };
  refresh();
  window.addEventListener(changed, refresh);
  return () => window.removeEventListener(changed, refresh);
}

function renderEntries(container, query, onSelect) {
  let entries;
  try {
    const search = query.trim().toLocaleLowerCase();
    entries = listDiagrams().filter(({ diagram }) => diagram.title.toLocaleLowerCase().includes(search));
  } catch {
    container.append(element('p', tr('Không đọc được thư viện sơ đồ.', 'Could not read the diagram library.')));
    return;
  }
  if (!entries.length) {
    container.append(element('p', query
      ? tr('Không tìm thấy sơ đồ.', 'No matching diagrams.')
      : tr('Chưa có sơ đồ nào được lưu.', 'No saved diagrams yet.')));
    return;
  }
  const list = element('ul', '', 'dk-diagram-list');
  entries.forEach((entry) => {
    const li = element('li');
    const { diagram } = entry;
    const type = DIAGRAM_TYPES[diagram.type]?.[getLang()] || diagram.type;
    li.append(button(diagram.title, () => onSelect(entry)), element('small', `${type} · ${diagram.language.toUpperCase()}`));
    list.append(li);
  });
  container.append(list);
}

export function openDiagramLibrary({ target, initialSource = '', entry, pick = false, recommendOnOpen = false } = {}) {
  if (activeDialog?.open) {
    activeDialog.focus();
    return;
  }
  const dialog = element('dialog', '', 'dk-diagram-dialog');
  const header = element('header', '', 'dk-diagram-actions');
  const heading = element('h2', tr('Thư viện học liệu', 'Teaching Library'));
  heading.id = 'dk-diagram-heading';
  dialog.setAttribute('aria-labelledby', heading.id);
  header.append(heading, button(tr('Đóng', 'Close'), () => dialog.close()));
  const body = element('div', '', 'dk-diagram-body');
  const status = element('p', '', 'dk-diagram-status');
  status.setAttribute('role', 'status');
  dialog.append(header, body, status);
  document.body.append(dialog);
  activeDialog = dialog;
  let request;
  let previewUrl;
  let source = entry?.source || initialSource;
  let saved = entry;
  let draft = entry?.diagram;
  let preferences = draft || {};
  let recommendations;
  let needsSave = false;
  let busy = false;

  dialog.addEventListener('close', () => {
    request?.abort();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    dialog.remove();
    if (activeDialog === dialog) activeDialog = undefined;
  }, { once: true });
  dialog.showModal();

  function run(message, operation) {
    if (busy) return;
    busy = true;
    body.inert = true;
    status.textContent = message;
    request = new AbortController();
    const { signal } = request;
    void (async () => {
      try {
        await operation(signal);
        if (!signal.aborted && dialog.open) status.textContent = '';
      } catch (error) {
        if (!signal.aborted && dialog.open) status.textContent = error.message;
      } finally {
        body.inert = false;
        busy = false;
      }
    })();
  }

  function showList() {
    body.replaceChildren(button(tr('Tạo sơ đồ với Apollo', 'Create diagram with Apollo'), () => {
      saved = undefined;
      draft = undefined;
      source = initialSource;
      preferences = {};
      recommendations = undefined;
      needsSave = false;
      showSource();
    }, true));
    renderEntries(body, '', (item) => {
      saved = item;
      draft = item.diagram;
      source = item.source;
      preferences = draft;
      recommendations = undefined;
      needsSave = false;
      showPreview();
    });
  }

  function loadRecommendations(nextSource) {
    run(tr('Apollo đang đọc nội dung...', 'Apollo is reviewing the source...'), async (signal) => {
      const result = await recommendDiagram(nextSource, getLang(), signal);
      if (signal.aborted) return;
      const prior = nextSource === source ? preferences : {};
      source = nextSource;
      recommendations = result;
      preferences = {
        type: result.options.some(({ type }) => type === prior.type) ? prior.type : result.stated.type,
        level: prior.level || result.stated.level,
        language: prior.language || result.stated.language
      };
      showQuestions();
    });
  }

  function showSource() {
    const form = element('form', '', 'dk-diagram-form');
    const label = element('label', tr('Anh chị muốn vẽ nội dung gì?', 'What should the diagram show?'));
    const input = document.createElement('textarea');
    input.required = true;
    input.maxLength = 8000;
    input.rows = 7;
    input.value = source;
    label.append(input);
    const submit = button(tr('Xem đề xuất của Apollo', 'See Apollo’s suggestions'), null, true);
    form.append(label, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const nextSource = input.value.trim();
      if (!nextSource) return input.focus();
      loadRecommendations(nextSource);
    });
    body.replaceChildren(form);
  }

  function showQuestions() {
    const form = element('form', '', 'dk-diagram-form');
    const kinds = recommendations.options.map(({ type, reason }, index) => [
      type, `${DIAGRAM_TYPES[type][getLang()]}${index === 0 ? tr(' (Apollo đề xuất)', ' (Recommended)') : ''} · ${reason}`
    ]);
    selectQuestion(form, tr('Anh chị muốn dùng dạng sơ đồ nào?', 'Which diagram type would you like?'),
      'type', kinds, preferences.type);
    selectQuestion(form, tr('Sơ đồ cần chi tiết đến đâu?', 'How detailed should it be?'), 'level', [
      ['summary', tr('Tóm tắt · Chỉ lấy ý chính', 'Summary · Main ideas')],
      ['standard', tr('Tiêu chuẩn · Giữ các nhánh và bước cần thiết', 'Standard · Essential branches and steps')],
      ['detailed', tr('Chi tiết · Thêm điều kiện và ngoại lệ có trong nguồn', 'Detailed · Include documented conditions and exceptions')]
    ], preferences.level);
    selectQuestion(form, tr('Sơ đồ dùng ngôn ngữ nào?', 'What language should the diagram use?'),
      'language', [['en', 'English'], ['vi', 'Tiếng Việt']], preferences.language);
    const submit = button(tr('Xác nhận và vẽ', 'Confirm and draw'), null, true);
    const actions = element('div', '', 'dk-diagram-actions');
    actions.append(button(tr('Sửa nội dung', 'Edit source'), showSource), submit);
    form.append(actions);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const choices = Object.fromEntries(new FormData(form));
      if (!validPreferences(choices)) return;
      run(tr('Apollo đang tạo sơ đồ...', 'Apollo is creating the diagram...'), async (signal) => {
        const result = await generateDiagram(source, choices, signal);
        if (signal.aborted) return;
        preferences = choices;
        draft = result;
        needsSave = true;
        showPreview();
      });
    });
    body.replaceChildren(form);
  }

  function persist() {
    if (!saved || needsSave) {
      saved = saveDiagram(draft, source, saved?.id);
      needsSave = false;
      window.dispatchEvent(new Event(changed));
    }
  }

  function showPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(diagramSvgBlob(draft));
    const preview = element('div', '', 'dk-diagram-preview');
    const image = document.createElement('img');
    image.src = previewUrl;
    image.alt = draft.title;
    preview.append(image);
    const actions = element('div', '', 'dk-diagram-actions');
    const editLabel = recommendations
      ? tr('Đổi lựa chọn', 'Change preferences')
      : tr('Chỉnh với Apollo', 'Edit with Apollo');
    actions.append(
      button(tr('Thư viện', 'Library'), showList),
      button(editLabel, recommendations ? showQuestions : showSource),
      button('SVG', () => download(diagramSvgBlob(draft), 'svg')),
      button('PNG', () => run(tr('Đang tạo PNG...', 'Preparing PNG...'),
        async () => download(await diagramPngFile(draft), 'png')))
    );
    if (needsSave) actions.append(button(tr('Lưu vào thư viện', 'Save to library'), () => {
      try {
        persist();
        showPreview();
        status.textContent = tr('Đã lưu vào thư viện.', 'Saved to the library.');
      } catch (error) {
        status.textContent = error.message;
      }
    }, !target));
    if (target) {
      const insertTitle = needsSave
        ? `${tr('Lưu và chèn', 'Save and insert')} · ${target.label}`
        : `${tr('Chèn', 'Insert')} · ${target.label}`;
      actions.append(button(insertTitle, () => {
        run(tr('Đang chèn sơ đồ...', 'Inserting the diagram...'), async (signal) => {
          const file = await diagramPngFile(draft);
          if (signal.aborted) return;
          persist();
          showPreview();
          await target.insert(file, draft.title, signal);
          if (!signal.aborted) dialog.close();
        });
      }, true));
    }
    body.replaceChildren(preview, actions);
  }

  if (entry) showPreview();
  else if (pick) showList();
  else {
    showSource();
    if (recommendOnOpen && source.trim()) loadRecommendations(source);
  }
}
