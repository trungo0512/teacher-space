import { installSameOriginApiGuard } from './lib/apiClient.js';
installSameOriginApiGuard();

import './styles/themes.css';
import './styles/dkDropdown.css';
import './styles/engine.css';
import './styles/quiz.css';
import './styles/visual-fonts.css';
import './styles/visual.css';
import './styles/apollo-workspace.css';
import { getDeckBySlug, hydrateDecksFromServer } from './lib/decks.js';
import { getCourseBookById, fetchCourseBookById } from './lib/books.js';
import { mountLauncher } from './components/launcher.js';
import { mountPresenter } from './components/presenter.js';
import { mountDocumentSession } from './components/documentSession.js';
import { closeWhiteboardOverlay } from './components/whiteboardOverlay.js';
import { createApolloCopilot } from './components/apolloCopilot.js';
import { mountStudyCalendar } from './components/calendar/studyCalendar.js';
import { startReminderScheduler } from './lib/notifications.js';
import { startDesktopUpdateCheck } from './components/desktopUpdaterBanner.js';

const appRoot = document.getElementById('app');
let cleanupCurrent = null;
let mountedKey = null;

const apolloCopilot = createApolloCopilot({
  onOpenDeck: (slug, slideNum = 1) => navigateToDeck(slug, slideNum),
  onOpenNote: (slug, pageNum = 1) => navigateToNote(slug, pageNum),
  onOpenQuiz: (slug) => navigateToQuiz(slug)
});

function getParamsFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    deck: params.get('deck'),
    book: params.get('book'),
    board: params.get('board'),
    note: params.get('note'),
    quiz: params.get('quiz'),
    visual: params.get('visual'),
    classes: params.get('classes'),
    classId: params.get('class'),
    app: params.get('app'),
    folder: params.get('folder')
  };
}

function navigateToLauncher(folderId = '') {
  const url = folderId
    ? `${window.location.pathname}?folder=${encodeURIComponent(folderId)}`
    : window.location.pathname;
  window.history.pushState(null, '', url);
  route();
}

function navigateBackToLibrary(fallbackFolder = 'dashboard') {
  let prev = '';
  try {
    prev = sessionStorage.getItem('dk_active_launcher_folder_v1') || '';
  } catch {}
  const target = prev && prev !== 'mail' ? prev : fallbackFolder;
  navigateToLauncher(target);
}

function navigateToCalendar() {
  const url = `${window.location.pathname}?app=calendar`;
  window.history.pushState(null, '', url);
  route();
}

function navigateToDeck(slug, slideNum = 1) {
  const url = `${window.location.pathname}?deck=${encodeURIComponent(slug)}#${slideNum}`;
  window.history.pushState(null, '', url);
  route();
}

function navigateToBook(bookId, pageNum = 1) {
  const url = `${window.location.pathname}?book=${encodeURIComponent(bookId)}#${pageNum}`;
  window.history.pushState(null, '', url);
  route();
}

function navigateToBoard(slug) {
  const url = `${window.location.pathname}?board=${encodeURIComponent(slug)}`;
  window.history.pushState(null, '', url);
  route();
}

function navigateToNote(slug, pageNum = 1) {
  const url = `${window.location.pathname}?note=${encodeURIComponent(slug)}#${pageNum}`;
  window.history.pushState(null, '', url);
  route();
}

function navigateToQuiz(slug) {
  const url = `${window.location.pathname}?quiz=${encodeURIComponent(slug)}`;
  window.history.pushState(null, '', url);
  route();
}

function navigateToVisual(slug) {
  const url = `${window.location.pathname}?visual=${encodeURIComponent(slug)}`;
  window.history.pushState(null, '', url);
  route();
}

function navigateToClasses(classId = '') {
  const q = classId ? `?classes=1&class=${encodeURIComponent(classId)}` : '?classes=1';
  window.history.pushState(null, '', `${window.location.pathname}${q}`);
  route();
}

async function openLocalDocFile(file) {
  if (cleanupCurrent) {
    cleanupCurrent();
    cleanupCurrent = null;
  }
  const lower = (file.name || '').toLowerCase();
  const ext = lower.endsWith('.docx')
    ? 'docx'
    : lower.endsWith('.doc')
      ? 'doc'
      : lower.endsWith('.pptx')
        ? 'pptx'
        : lower.endsWith('.ppt')
          ? 'ppt'
          : 'pdf';
  const title = file.name.replace(/\.(pdf|docx|doc|pptx|ppt)$/i, '');
  const openToken = `local:${ext}:${title}:${Date.now()}`;
  mountedKey = openToken;

  if (ext === 'pdf') {
    const blobUrl = URL.createObjectURL(file);
    cleanupCurrent = mountDocumentSession(
      appRoot,
      { id: 'local', title, file, format: 'pdf', url: blobUrl, isLocalFile: true },
      { onBackToLauncher: () => navigateBackToLibrary('documents') }
    );
    return;
  }

  // Show clean loading screen while localhost Office/LibreOffice converts to 100% original-font PDF
  document.body.className = 'paper-grid mode-presenter mode-pdf';
  appRoot.innerHTML = `
    <div class="pdf-presenter-shell paper-grid">
      <div class="pdf-stage">
        <div class="pdf-scroll-area" style="display:flex;align-items:center;justify-content:center;">
          <div class="pdf-loading">Opening...</div>
        </div>
      </div>
    </div>
  `;

  try {
    const resp = await fetch('/@api/documents/convert-temp', {
      method: 'POST',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'X-Doc-Filename': encodeURIComponent(file.name)
      },
      body: file
    });
    if (mountedKey !== openToken) return;
    if (resp.ok && (resp.headers.get('content-type') || '').includes('application/pdf')) {
      const pdfBlob = await resp.blob();
      if (mountedKey !== openToken) return;
      const blobUrl = URL.createObjectURL(pdfBlob);
      cleanupCurrent = mountDocumentSession(
        appRoot,
        { id: `local-${ext}`, title, file, format: 'pdf', sourceFormat: ext, url: blobUrl, isLocalFile: true },
        { onBackToLauncher: () => navigateBackToLibrary('documents') }
      );
      return;
    }
  } catch {}

  if (mountedKey !== openToken) return;

  if (ext === 'doc' || ext === 'ppt') {
    window.alert('File định dạng cũ (.doc/.ppt) cần Microsoft Office hoặc LibreOffice để mở. Vui lòng lưu sang .docx/.pptx hoặc .pdf.');
    navigateBackToLibrary('documents');
    return;
  }

  // Seamless fallback to single-page lazy JS viewer if machine has no MS Office / LibreOffice
  cleanupCurrent = mountDocumentSession(
    appRoot,
    { id: `local-${ext}`, title, format: ext, file, isLocalFile: true },
    { onBackToLauncher: () => navigateBackToLibrary('documents') }
  );
}

function route() {
  const { deck: deckSlug, book: bookId, board: boardSlug, note: noteSlug, quiz: quizSlug, visual: visualSlug, classes: classesFlag, classId, app, folder } = getParamsFromUrl();
  const book = bookId ? getCourseBookById(bookId) : null;
  const deck = !book && !bookId && !boardSlug && !noteSlug && !quizSlug && !visualSlug && !classesFlag && deckSlug ? getDeckBySlug(deckSlug) : null;

  const nextKey = visualSlug
    ? `visual:${visualSlug}`
    : quizSlug
      ? `quiz:${quizSlug}`
    : noteSlug
      ? `note:${noteSlug}`
      : boardSlug
        ? `board:${boardSlug}`
        : bookId
          ? `book:${bookId}`
          : deck
            ? `deck:${deck.slug}`
            : classesFlag
              ? 'classes'
              : 'launcher';
  if (mountedKey === nextKey && nextKey !== 'launcher') {
    return;
  }

  if (cleanupCurrent) {
    cleanupCurrent();
    cleanupCurrent = null;
  }

  mountedKey = nextKey;

  if (visualSlug) {
    closeWhiteboardOverlay();
    apolloCopilot.close();
    apolloCopilot.setVisible(false);
    const token = nextKey;
    document.body.className = 'paper-grid mode-presenter mode-visual';
    appRoot.innerHTML = `<div class="vs-shell paper-grid"><div style="margin:auto;font-size:15px;color:var(--ink-secondary);">Opening Visual Studio...</div></div>`;
    import('./components/visualPresenter.js')
      .then(({ mountVisualPresenter }) => {
        if (mountedKey !== token) return;
        cleanupCurrent = mountVisualPresenter(appRoot, visualSlug, {
          onBackToLauncher: () => navigateBackToLibrary('visuals')
        });
      })
      .catch(() => {
        if (mountedKey !== token) return;
        navigateBackToLibrary('visuals');
      });
  } else if (quizSlug) {
    closeWhiteboardOverlay();
    apolloCopilot.setVisible(true);
    const token = nextKey;
    document.body.className = 'paper-grid mode-presenter mode-quiz';
    appRoot.innerHTML = `<div class="quiz-shell paper-grid"><div class="quiz-loading">Opening quiz...</div></div>`;
    import('./components/quizPresenter.js')
      .then(({ mountQuizPresenter }) => {
        if (mountedKey !== token) return;
        cleanupCurrent = mountQuizPresenter(appRoot, quizSlug, {
          onBackToLauncher: () => navigateBackToLibrary('quizzes'),
          apolloCopilot
        });
      })
      .catch(() => {
        if (mountedKey !== token) return;
        navigateBackToLibrary('quizzes');
      });
  } else if (noteSlug) {
    closeWhiteboardOverlay();
    apolloCopilot.setVisible(true);
    const token = nextKey;
    document.body.className = 'paper-grid mode-presenter mode-note';
    appRoot.innerHTML = `<div class="note-shell paper-grid"><div class="note-loading">Opening note...</div></div>`;
    import('./components/notePresenter.js')
      .then(({ mountNotePresenter }) => {
        if (mountedKey !== token) return;
        cleanupCurrent = mountNotePresenter(appRoot, noteSlug, {
          onBackToLauncher: () => navigateBackToLibrary('notes-boards'),
          apolloCopilot
        });
      })
      .catch(() => {
        if (mountedKey !== token) return;
        navigateBackToLibrary('notes-boards');
      });
  } else if (boardSlug) {
    closeWhiteboardOverlay();
    apolloCopilot.close();
    apolloCopilot.setContext(null);
    apolloCopilot.setVisible(true);
    const token = nextKey;
    document.body.className = 'paper-grid mode-presenter mode-whiteboard';
    appRoot.innerHTML = `<div class="wb-shell paper-grid"><div class="wb-stage"><div class="wb-loading">Opening whiteboard...</div></div></div>`;
    import('./components/whiteboardPresenter.js')
      .then(({ mountWhiteboardPresenter }) => {
        if (mountedKey !== token) return;
        cleanupCurrent = mountWhiteboardPresenter(appRoot, boardSlug, {
          mode: 'standalone',
          apolloCopilot,
          onBackToLauncher: () => navigateBackToLibrary('notes-boards')
        });
      })
      .catch(() => {
        if (mountedKey !== token) return;
        navigateBackToLibrary('notes-boards');
      });
  } else if (bookId) {
    apolloCopilot.close();
    apolloCopilot.setVisible(false);
    const mountFoundBook = (resolvedBook) => {
      if (resolvedBook.format === 'docx' || resolvedBook.format === 'pptx') {
        cleanupCurrent = mountDocumentSession(appRoot, resolvedBook, {
          onBackToLauncher: () => navigateBackToLibrary('documents')
        });
      } else {
        cleanupCurrent = mountDocumentSession(appRoot, resolvedBook, {
          onBackToLauncher: () => navigateBackToLibrary('documents')
        });
      }
    };
    if (book) {
      mountFoundBook(book);
    } else {
      const token = nextKey;
      document.body.className = 'paper-grid mode-presenter mode-pdf';
      appRoot.innerHTML = `
        <div class="pdf-presenter-shell paper-grid">
          <div class="pdf-stage">
            <div class="pdf-scroll-area" style="display:flex;align-items:center;justify-content:center;">
              <div class="pdf-loading">Opening...</div>
            </div>
          </div>
        </div>
      `;
      fetchCourseBookById(bookId)
        .then((resolvedBook) => {
          if (mountedKey !== token) return;
          if (resolvedBook) {
            mountFoundBook(resolvedBook);
          } else {
            navigateBackToLibrary('documents');
          }
        })
        .catch(() => {
          if (mountedKey !== token) return;
          navigateBackToLibrary('documents');
        });
    }
  } else if (deck) {
    apolloCopilot.setVisible(true);
    cleanupCurrent = mountPresenter(appRoot, deck, {
      onBackToLauncher: () => navigateBackToLibrary('dashboard'),
      apolloCopilot
    });
  } else if (classesFlag) {
    closeWhiteboardOverlay();
    apolloCopilot.setVisible(true);
    const token = nextKey;
    document.body.className = 'paper-grid mode-classes';
    appRoot.innerHTML = `<div class="cls-loading">Loading...</div>`;
    import('./components/classesPresenter.js')
      .then(({ mountClassesPresenter }) => {
        if (mountedKey !== token) return;
        cleanupCurrent = mountClassesPresenter(appRoot, {
          initialClassId: classId || '',
          initialTuition: Boolean(classId) && new URLSearchParams(window.location.search).get('tab') === 'tuition',
          onBackToLauncher: () => navigateBackToLibrary('dashboard'),
          onSelectClassUrl: (cid) => {
            const q = cid ? `?classes=1&class=${encodeURIComponent(cid)}` : '?classes=1';
            window.history.replaceState(null, '', `${window.location.pathname}${q}`);
          },
          apolloCopilot
        });
      })
      .catch(() => {
        if (mountedKey !== token) return;
        navigateBackToLibrary('dashboard');
      });
  } else if (app === 'calendar') {
    apolloCopilot.setVisible(true);
    cleanupCurrent = mountStudyCalendar(appRoot, {
      onBackToLauncher: () => navigateToLauncher('calendar'),
      apolloCopilot
    });
  } else {
    apolloCopilot.setVisible(true);
    cleanupCurrent = mountLauncher(appRoot, {
      onOpenDeck: navigateToDeck,
      onOpenBook: navigateToBook,
      onOpenLocalPdf: openLocalDocFile,
      onOpenBoard: navigateToBoard,
      onOpenNote: navigateToNote,
      onOpenQuiz: navigateToQuiz,
      onOpenVisual: navigateToVisual,
      onOpenClasses: navigateToClasses,
      onOpenCalendar: navigateToCalendar,
      initialFolder: folder || '',
      apolloCopilot
    });
  }
}

async function bootApp() {
  await hydrateDecksFromServer();
  startReminderScheduler({
    onOpenTask: () => navigateToLauncher('tasks'),
    onOpenNote: (slug) => navigateToNote(slug, 1)
  });
  window.addEventListener('popstate', route);
  route();
  startDesktopUpdateCheck();
}

bootApp();
