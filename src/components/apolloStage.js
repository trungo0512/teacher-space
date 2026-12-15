import { escapeHtml } from '../lib/markdown.js';
import {
  buildWorkspaceCatalogSnapshot,
  hasUsableApolloKey,
  initApolloVaultConfig,
  loadApolloConfig
} from '../lib/apolloAi.js';
import {
  archiveApolloSession,
  deleteApolloMemory,
  deleteApolloSession,
  getApolloSession,
  getApolloSettings,
  listApolloSessions,
  streamApolloAgent
} from '../lib/apolloAgentClient.js';
import { validateApolloAction } from '../lib/apolloActions.js';
import { markdownToSafeHtml, safeSetHTML, sanitizeNoDashes } from '../lib/apolloSanitizer.js';
import { dkFetch } from '../lib/apiClient.js';
import {
  fetchClassesData,
  formatCurrencyCompact,
  saveAttendanceItem,
  saveClassItem,
  saveStudentItem,
  saveTuitionItem,
  updateTuitionStatusItem
} from '../lib/classes.js';
import { getLang } from '../lib/i18n.js';
import { deleteMailMessage, scheduleEmail, sendMailMessage } from '../lib/mailClient.js';

const RIGHT_WIDTH_STORAGE_KEY = 'dk-apollo-right-width-v1';
const RIGHT_OPEN_STORAGE_KEY = 'dk-apollo-right-open-v1';
const ACTIVE_SESSION_STORAGE_KEY = 'dk-apollo-active-session-v1';

const STAGE_ICONS = {
  spark:
    '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M9 2.2 10.6 6.8 15.2 8.4l-4.6 1.6L9 14.6l-1.6-4.6L2.8 8.4l4.6-1.6L9 2.2Z"/></svg>',
  plus:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
  archive:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.6" width="11.6" height="3" rx="0.8"/><path d="M3.2 5.6v7.2a1 1 0 0 0 1 1h7.6a1 1 0 0 0 1-1V5.6M6.5 8.6h3"/></svg>',
  trash:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 4.2h10.4M6 4.2V2.8a.6.6 0 0 1 .6-.6h2.8a.6.6 0 0 1 .6.6v1.4M4.4 4.2l.7 8.4a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.7-8.4"/></svg>',
  undo:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.2 2.6 7l2.9 2.8"/><path d="M3 7h6.4a3.6 3.6 0 1 1 0 7H7.2"/></svg>',
  panel:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.6" width="11.6" height="10.8" rx="1.6"/><path d="M10 2.6v10.8"/></svg>',
  send:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3M4 7l4-4 4 4"/></svg>',
  stop:
    '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="4" width="8" height="8" rx="1.6"/></svg>',
  sliders:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="5.5" cy="4.5" r="1.4" fill="currentColor"/><circle cx="10.5" cy="8" r="1.4" fill="currentColor"/><circle cx="6.5" cy="11.5" r="1.4" fill="currentColor"/></svg>',
  chevronDown:
    '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 4.5 3 3 3-3"/></svg>'
};

function readStoredRightWidth() {
  try {
    const n = Number(localStorage.getItem(RIGHT_WIDTH_STORAGE_KEY));
    if (Number.isFinite(n) && n >= 290 && n <= 820) return n;
  } catch {}
  return 400;
}

function readStoredRightOpen() {
  try {
    return localStorage.getItem(RIGHT_OPEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function readStoredActiveSession() {
  try {
    return sessionStorage.getItem(ACTIVE_SESSION_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function writeStoredActiveSession(id = '') {
  try {
    if (id) sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, id);
    else sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
  } catch {}
}

function formatFriendlyQuestionType(rawType, isVi) {
  const map = {
    mcq_single: isVi ? 'Trắc nghiệm 1 đáp án' : 'Multiple Choice',
    mcq_multi: isVi ? 'Chọn nhiều đáp án' : 'Multi-Select',
    true_false: isVi ? 'Đúng / Sai' : 'True / False',
    matching: isVi ? 'Nối cặp' : 'Matching',
    fill_blank: isVi ? 'Điền vào chỗ trống' : 'Fill in the Blank',
    short_answer: isVi ? 'Trả lời ngắn' : 'Short Answer',
    free_text: isVi ? 'Tự luận' : 'Writing'
  };
  return map[String(rawType || '').toLowerCase()] || (isVi ? 'Câu hỏi' : 'Question');
}

function formatFriendlyActionBadge(rawType, isVi) {
  const map = {
    create_deck: 'Slide Deck',
    create_note: 'Word Note',
    create_quiz: 'Quiz',
    create_class: isVi ? 'Lớp học' : 'Class',
    create_student: isVi ? 'Học viên' : 'Student',
    create_students: isVi ? 'Học viên' : 'Students',
    add_score: isVi ? 'Bảng điểm' : 'Score',
    log_attendance_homework: isVi ? 'Điểm danh & BTVN' : 'Attendance & HW',
    add_tuition: isVi ? 'Học phí' : 'Tuition',
    update_tuition_status: isVi ? 'Thu học phí' : 'Tuition Status',
    send_email: 'Email',
    schedule_email: isVi ? 'Hẹn giờ Email' : 'Schedule Email',
    delete_email: isVi ? 'Xóa Email' : 'Delete Email'
  };
  return map[String(rawType || '').toLowerCase()] || (isVi ? 'Bản thảo' : 'Draft');
}

export function mountApolloStage(
  containerEl,
  {
    onOpenDeck,
    onOpenNote,
    onOpenQuiz,
    onOpenClasses,
    onOpenSettingsHub,
    onOpenDashboard
  } = {}
) {
  let unmounted = false;
  let sessions = [];
  let activeSessionId = readStoredActiveSession();
  let messages = [];
  const mode = 'agent';
  let executionMode = 'manual';
  let modeMenuOpen = false;
  let streaming = false;
  let activeAbort = null;
  let rightOpen = readStoredRightOpen();
  let rightWidth = readStoredRightWidth();
  let rightTab = 'conversations';
  let selectedProposal = null;
  let workspaceSnapshot = null;
  let lastCreatedClassId = '';

  const isVi = () => getLang() === 'vi';
  const lbl = (vi, en) => (isVi() ? vi : en);

  containerEl.innerHTML = `
    <div class="apollo-stage-shell ${rightOpen ? 'is-right-open' : ''}" style="--apollo-right-w: ${rightWidth}px;">
      <section class="apollo-chat-pane" aria-label="Apollo AI Chat">
        <button type="button" class="apollo-float-panel-btn ${rightOpen ? 'is-active' : ''}" id="apollo-right-toggle-btn" title="${escapeHtml(lbl('Đóng/mở khung thành quả bên phải', 'Toggle right artifact panel'))}" aria-label="${escapeHtml(lbl('Khung thành quả', 'Artifact panel'))}">
          ${STAGE_ICONS.panel}
          <span class="apollo-panel-dot" id="apollo-panel-dot" hidden></span>
        </button>

        <div class="apollo-stage-feed" id="apollo-stage-feed" role="log" aria-live="polite"></div>

        <div class="apollo-composer-wrap">
          <form class="apollo-stage-composer" id="apollo-stage-form">
            <textarea
              id="apollo-stage-input"
              class="apollo-stage-input"
              rows="1"
              placeholder="${escapeHtml(lbl('Nhắn Apollo điều bạn cần (lịch dạy, lớp học, slide, quiz, ghi chú)...', 'Ask Apollo anything (schedule, classes, slides, quiz, notes)...'))}"
            ></textarea>
            <div class="apollo-composer-bar">
              <div class="apollo-composer-left">
                <button type="button" class="apollo-sleek-btn" id="apollo-new-ses-btn" title="${escapeHtml(lbl('Cuộc trò chuyện mới', 'New chat'))}">
                  ${STAGE_ICONS.plus}
                  <span>New</span>
                </button>
                <div class="apollo-mode-dd" id="apollo-mode-dd">
                  <button type="button" class="apollo-sleek-btn apollo-mode-dd-btn" id="apollo-mode-dd-btn" title="Mode" aria-haspopup="menu" aria-expanded="false">
                    <span id="apollo-mode-dd-label">Manual</span>
                    ${STAGE_ICONS.chevronDown}
                  </button>
                  <div class="apollo-mode-dd-menu" id="apollo-mode-dd-menu" role="menu" hidden>
                    <button type="button" role="menuitemradio" class="apollo-mode-opt is-active" data-exec-mode="manual" title="Manually review everything before changes" aria-checked="true">
                      <span class="apollo-mode-opt-name">Manual</span>
                      <span class="apollo-mode-opt-check" aria-hidden="true">✓</span>
                    </button>
                    <button type="button" role="menuitemradio" class="apollo-mode-opt" data-exec-mode="auto" title="Automatically apply changes" aria-checked="false">
                      <span class="apollo-mode-opt-name">Auto</span>
                      <span class="apollo-mode-opt-check" aria-hidden="true">✓</span>
                    </button>
                  </div>
                </div>
              </div>

              <div class="apollo-composer-right">
                <button type="button" class="apollo-sleek-model" id="apollo-model-pill" title="${escapeHtml(lbl('Mở cấu hình AI', 'Open AI Settings'))}">
                  <span class="apollo-pill-dot" aria-hidden="true"></span>
                  <span id="apollo-model-pill-text">Apollo</span>
                </button>
                <button type="button" class="apollo-sleek-icon-btn" id="apollo-open-settings-inline" title="Configure">
                  ${STAGE_ICONS.sliders}
                </button>
                <button type="button" class="apollo-stop-pill" id="apollo-stage-stop" hidden>
                  ${STAGE_ICONS.stop}
                  <span>${escapeHtml(lbl('Dừng', 'Stop'))}</span>
                </button>
                <button type="submit" class="apollo-send-pill" id="apollo-stage-send" title="${escapeHtml(lbl('Gửi (Enter)', 'Send (Enter)'))}" disabled>
                  ${STAGE_ICONS.send}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      <div class="apollo-split-handle" id="apollo-split-handle" role="separator" aria-orientation="vertical" aria-label="${escapeHtml(lbl('Kéo để chỉnh độ rộng khung phải', 'Drag to resize right panel'))}"></div>

      <aside class="apollo-right-panel" id="apollo-right-panel" aria-label="Workspace Side Panel">
        <header class="apollo-right-head">
          <div class="apollo-right-tabs" role="tablist">
            <button type="button" role="tab" class="apollo-right-tab is-active" data-right-tab="conversations">${escapeHtml(lbl('Trò chuyện', 'Conversations'))}</button>
            <button type="button" role="tab" class="apollo-right-tab" data-right-tab="artifact">${escapeHtml(lbl('Thành quả', 'Artifact'))}</button>
            <button type="button" role="tab" class="apollo-right-tab" data-right-tab="workspace">Workspace</button>
          </div>
        </header>
        <div class="apollo-right-body" id="apollo-right-body"></div>
      </aside>
    </div>
  `;

  const shellEl = containerEl.querySelector('.apollo-stage-shell');
  const newSesBtn = containerEl.querySelector('#apollo-new-ses-btn');
  const modeDdEl = containerEl.querySelector('#apollo-mode-dd');
  const modeDdBtn = containerEl.querySelector('#apollo-mode-dd-btn');
  const modeDdLabel = containerEl.querySelector('#apollo-mode-dd-label');
  const modeDdMenu = containerEl.querySelector('#apollo-mode-dd-menu');
  const modelPillEl = containerEl.querySelector('#apollo-model-pill');
  const modelPillTextEl = containerEl.querySelector('#apollo-model-pill-text');
  const rightToggleBtn = containerEl.querySelector('#apollo-right-toggle-btn');
  const panelDotEl = containerEl.querySelector('#apollo-panel-dot');
  const feedEl = containerEl.querySelector('#apollo-stage-feed');
  const formEl = containerEl.querySelector('#apollo-stage-form');
  const inputEl = containerEl.querySelector('#apollo-stage-input');
  const sendBtn = containerEl.querySelector('#apollo-stage-send');
  const stopBtn = containerEl.querySelector('#apollo-stage-stop');
  const splitHandleEl = containerEl.querySelector('#apollo-split-handle');
  const rightBodyEl = containerEl.querySelector('#apollo-right-body');

  function setModeMenuOpen(nextOpen) {
    modeMenuOpen = Boolean(nextOpen);
    modeDdMenu.hidden = !modeMenuOpen;
    modeDdBtn.classList.toggle('is-open', modeMenuOpen);
    modeDdBtn.setAttribute('aria-expanded', String(modeMenuOpen));
  }

  function syncModeButtons() {
    modeDdLabel.textContent = executionMode === 'auto' ? 'Auto' : 'Manual';
    modeDdMenu.querySelectorAll('[data-exec-mode]').forEach((btn) => {
      const active = btn.dataset.execMode === executionMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  function syncSendButtonState() {
    const hasText = inputEl.value.trim().length > 0;
    const canSend = hasText && !streaming;
    sendBtn.disabled = !canSend;
    sendBtn.classList.toggle('is-ready', canSend);
  }

  function syncRightPanelState() {
    shellEl.classList.toggle('is-right-open', rightOpen);
    rightToggleBtn.classList.toggle('is-active', rightOpen);
    panelDotEl.hidden = !selectedProposal;
    try {
      localStorage.setItem(RIGHT_OPEN_STORAGE_KEY, rightOpen ? '1' : '0');
    } catch {}
  }

  function setRightOpen(nextOpen, targetTab = null) {
    rightOpen = Boolean(nextOpen);
    if (targetTab) {
      rightTab = targetTab;
      containerEl.querySelectorAll('[data-right-tab]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.rightTab === rightTab);
      });
    }
    syncRightPanelState();
    renderRightPanel();
  }

  function syncModelPill() {
    const cfg = loadApolloConfig();
    const usable = hasUsableApolloKey(cfg);
    modelPillEl.classList.toggle('is-ready', usable);
    modelPillTextEl.textContent = usable
      ? `${cfg.model}`
      : lbl('Cấu hình AI', 'Setup AI');
  }

  async function resolveClassAndStudent(proposalObj) {
    const { classes, students } = await fetchClassesData();
    let studentId = proposalObj.studentId || '';
    if (!studentId && proposalObj.studentName) {
      const needle = String(proposalObj.studentName).toLowerCase();
      const foundStu = students.find((s) => String(s.name || '').toLowerCase().includes(needle));
      if (foundStu) studentId = foundStu.id;
    }
    let classId = proposalObj.classId || '';
    if (!classId && proposalObj.classCode) {
      const cNeedle = String(proposalObj.classCode).toLowerCase();
      const foundCls = classes.find((c) => `${c.code || ''} ${c.name || ''}`.toLowerCase().includes(cNeedle));
      if (foundCls) classId = foundCls.id;
    }
    return { classes, students, classId, studentId };
  }

  async function executeProposalAction(proposalObj) {
    if (!proposalObj || typeof proposalObj !== 'object') return { ok: false, error: 'Invalid proposal.' };

    if (proposalObj.type === 'add_score') {
      const { classId, studentId } = await resolveClassAndStudent(proposalObj);
      if (!studentId) throw new Error(lbl('Không tìm thấy học sinh để nhập điểm.', 'Matching student not found.'));

      const resp = await dkFetch('/@api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          classId,
          subject: proposalObj.subject || 'IELTS',
          score: proposalObj.score || '',
          date: proposalObj.date || '',
          note: proposalObj.note || ''
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || 'Cannot save score.');
      return { ok: true, kind: 'classes', id: classId };
    }

    if (proposalObj.type === 'log_attendance_homework') {
      const { classId, studentId } = await resolveClassAndStudent(proposalObj);
      if (!classId || !studentId) {
        throw new Error(lbl('Không tìm thấy lớp hoặc học viên tương ứng.', 'Matching class or student not found.'));
      }
      await saveAttendanceItem({
        classId,
        studentId,
        date: proposalObj.date || '',
        attendance: proposalObj.attendance || 'on_time',
        homework: proposalObj.homework || 'on_time',
        note: proposalObj.note || ''
      });
      return { ok: true, kind: 'classes', id: classId };
    }

    if (proposalObj.type === 'add_tuition') {
      const { classId, studentId } = await resolveClassAndStudent(proposalObj);
      if (!classId || !proposalObj.studentName) {
        throw new Error(lbl('Thiếu lớp hoặc tên học viên để ghi học phí.', 'Missing class or student name for tuition.'));
      }
      await saveTuitionItem({
        classId,
        studentId,
        studentName: proposalObj.studentName,
        periodLabel: proposalObj.periodLabel || '',
        amount: Number(proposalObj.amount || 0),
        dueDate: proposalObj.dueDate || '',
        status: proposalObj.status || 'unpaid',
        note: proposalObj.note || ''
      });
      return { ok: true, kind: 'classes', id: classId };
    }

    if (proposalObj.type === 'update_tuition_status') {
      if (!proposalObj.tuitionId) {
        throw new Error(lbl('Thiếu mã khoản học phí để cập nhật.', 'Missing tuition record id.'));
      }
      await updateTuitionStatusItem(proposalObj.tuitionId, proposalObj.nextStatus || 'paid');
      return { ok: true, kind: 'classes', id: proposalObj.classId || '' };
    }

    if (proposalObj.type === 'send_email') {
      const sent = await sendMailMessage({
        to: proposalObj.to,
        subject: proposalObj.subject,
        body: proposalObj.body,
        inReplyTo: proposalObj.inReplyTo || '',
        accountId: proposalObj.accountId || ''
      });
      return { ok: true, kind: 'email', to: sent?.to || proposalObj.to };
    }

    if (proposalObj.type === 'schedule_email') {
      const scheduledItem = await scheduleEmail({
        to: proposalObj.to,
        subject: proposalObj.subject,
        body: proposalObj.body,
        inReplyTo: proposalObj.inReplyTo || '',
        sendAtIso: proposalObj.sendAtIso
      });
      return { ok: true, kind: 'email', to: scheduledItem?.to || proposalObj.to };
    }

    if (proposalObj.type === 'delete_email') {
      await deleteMailMessage(proposalObj.uid, proposalObj.folder || 'inbox');
      return { ok: true, kind: 'email' };
    }

    const action = validateApolloAction(proposalObj) || proposalObj;

    if (action.type === 'create_deck') {
      const resp = await dkFetch('/@api/create-deck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folderId: action.folderId || 'slide-decks',
          subfolderId: action.subfolderId || '',
          title: action.title,
          subtitle: action.subtitle || ''
        })
      });
      const created = await resp.json().catch(() => ({}));
      if (!resp.ok || !created.ok || !created.slug || !created.relDir) {
        throw new Error(created.error || 'Cannot create Slide Deck.');
      }
      const saveResp = await dkFetch('/@api/save-deck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          relDir: created.relDir,
          deckData: {
            title: action.title,
            subtitle: action.subtitle || '',
            defaultTheme: 'du-kich',
            defaultGrid: true,
            slides: action.slides
          }
        })
      });
      const saved = await saveResp.json().catch(() => ({}));
      if (!saveResp.ok || !saved.ok) throw new Error(saved.error || 'Cannot save Slide Deck.');
      return { ok: true, kind: 'deck', slug: created.slug };
    }

    if (action.type === 'create_note') {
      const resp = await dkFetch('/@api/notes/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: action.title, subtitle: action.subtitle || '' })
      });
      const created = await resp.json().catch(() => ({}));
      if (!resp.ok || !created.ok || !created.slug) throw new Error(created.error || 'Cannot create Note.');
      const saveResp = await dkFetch('/@api/notes/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: created.slug,
          title: action.title,
          subtitle: action.subtitle || '',
          doc: {
            version: 1,
            pageStyle: 'a4',
            fontFamily: 'inter',
            pages: [{ id: 'p-1', content: { type: 'doc', content: action.nodes || [] } }]
          }
        })
      });
      const saved = await saveResp.json().catch(() => ({}));
      if (!saveResp.ok || !saved.ok) throw new Error(saved.error || 'Cannot save Note.');
      return { ok: true, kind: 'note', slug: created.slug };
    }

    if (action.type === 'create_quiz') {
      const resp = await dkFetch('/@api/quizzes/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: action.title, subtitle: action.subtitle || '', withSample: false })
      });
      const created = await resp.json().catch(() => ({}));
      if (!resp.ok || !created.ok || !created.slug) throw new Error(created.error || 'Cannot create Quiz.');
      const saveResp = await dkFetch('/@api/quizzes/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: created.slug,
          quiz: {
            version: 1,
            id: created.slug,
            title: action.title,
            subtitle: action.subtitle || '',
            questions: action.questions || []
          }
        })
      });
      const saved = await saveResp.json().catch(() => ({}));
      if (!saveResp.ok || !saved.ok) throw new Error(saved.error || 'Cannot save Quiz.');
      return { ok: true, kind: 'quiz', slug: created.slug };
    }

    if (action.type === 'create_class') {
      const savedClassRes = await saveClassItem({
        name: action.name,
        code: action.code || '',
        teacher: action.teacher || '',
        level: action.level || '',
        syllabus: action.syllabus || '',
        location: action.location || '',
        room: action.room || '',
        startDate: action.startDate || '',
        endDate: action.endDate || '',
        timeSlots: Array.isArray(action.timeSlots) ? action.timeSlots : [],
        note: action.note || ''
      });
      if (savedClassRes?.item?.id) {
        lastCreatedClassId = savedClassRes.item.id;
        if (Array.isArray(action.students)) {
          for (const st of action.students) {
            if (!st?.name) continue;
            await saveStudentItem({
              name: st.name,
              age: st.age ?? '',
              contact: st.contact || '',
              classIds: [savedClassRes.item.id],
              entryLevel: st.entryLevel || '',
              targetLevel: st.targetLevel || '',
              note: st.note || ''
            });
          }
        }
      }
      return { ok: true, kind: 'classes', id: savedClassRes?.item?.id || '' };
    }

    if (action.type === 'create_student' || action.type === 'create_students') {
      const { classes: liveClasses } = await fetchClassesData();
      const list = action.type === 'create_student' ? [action.student] : action.students || [];
      for (const st of list) {
        if (!st?.name) continue;
        const refs = Array.isArray(st.classRefs) ? st.classRefs : Array.isArray(st.classCodes) ? st.classCodes : [];
        const classIds = [];
        for (const r of refs) {
          const needle = String(r || '').replace(/^@/, '').trim().toLowerCase();
          const found = liveClasses.find(
            (c) => String(c.code || '').toLowerCase() === needle || String(c.name || '').toLowerCase().includes(needle)
          );
          if (found && !classIds.includes(found.id)) classIds.push(found.id);
        }
        if (classIds.length === 0 && lastCreatedClassId) classIds.push(lastCreatedClassId);
        await saveStudentItem({
          name: st.name,
          age: st.age ?? '',
          contact: st.contact || '',
          classIds,
          entryLevel: st.entryLevel || '',
          targetLevel: st.targetLevel || '',
          note: st.note || ''
        });
      }
      return { ok: true, kind: 'classes', id: '' };
    }

    throw new Error('Unsupported action type.');
  }

  async function applyProposalEntry(entry, { openAfter = false } = {}) {
    if (!entry || entry.busy || entry.applied) return;
    entry.busy = true;
    entry.error = '';
    renderFeed();
    renderRightPanel();
    try {
      const result = await executeProposalAction(entry.proposal);
      entry.applied = true;
      entry.result = result;
      buildWorkspaceCatalogSnapshot({ refresh: true }).then((snap) => {
        if (!unmounted) {
          workspaceSnapshot = snap;
          if (rightTab === 'workspace') renderRightPanel();
        }
      }).catch(() => {});
      if (openAfter) openAppliedTarget(result);
    } catch (err) {
      entry.error = sanitizeNoDashes(err?.message || 'Apply failed.');
    } finally {
      entry.busy = false;
      renderFeed();
      renderRightPanel();
    }
  }

  function openAppliedTarget(result) {
    if (!result) return;
    if (result.kind === 'deck' && result.slug) onOpenDeck?.(result.slug, 1);
    else if (result.kind === 'note' && result.slug) onOpenNote?.(result.slug, 1);
    else if (result.kind === 'quiz' && result.slug) onOpenQuiz?.(result.slug);
    else if (result.kind === 'classes') onOpenClasses?.(result.id || '');
  }

  function renderProposalPreviewHtml(entry) {
    const p = entry?.proposal;
    if (!p) {
      return `
        <div class="apollo-right-empty">
          <div class="apollo-right-empty-mark">${STAGE_ICONS.spark}</div>
          <h4>${escapeHtml(lbl('Chưa có thành quả đang mở', 'No active artifact yet'))}</h4>
          <p>${escapeHtml(lbl('Khi Apollo soạn Slide Deck, Quiz, Word Note hay danh sách lớp, bản xem trước sẽ hiện song song tại đây để bạn đối chiếu trước khi Apply.', 'Drafts of Slide Decks, Quizzes, Word Notes, or Classes appear here side-by-side before you click Apply.'))}</p>
        </div>
      `;
    }

    let bodyHtml = '';
    if (p.type === 'create_deck') {
      const slides = Array.isArray(p.slides) ? p.slides : [];
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">SLIDE DECK</span>
          <span>${slides.length} slides</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.title || 'Untitled Deck')}</h3>
        ${p.subtitle ? `<p class="apollo-art-sub">${escapeHtml(p.subtitle)}</p>` : ''}
        <div class="apollo-art-slides">
          ${slides
            .map(
              (sl, idx) => `
            <div class="apollo-mini-slide">
              <div class="apollo-mini-slide-head">
                <span class="apollo-mini-num">${String(idx + 1).padStart(2, '0')}</span>
                <span class="apollo-mini-type">${escapeHtml(sl.type || 'slide')}</span>
              </div>
              <strong>${escapeHtml(sl.title || sl.quote || sl.kicker || 'Slide')}</strong>
              ${
                Array.isArray(sl.body) && sl.body.length > 0
                  ? `<p>${escapeHtml(sl.body.slice(0, 2).join(' · '))}</p>`
                  : Array.isArray(sl.points) && sl.points.length > 0
                    ? `<p>${escapeHtml(sl.points.slice(0, 2).join(' · '))}</p>`
                    : ''
              }
            </div>`
            )
            .join('')}
        </div>
      `;
    } else if (p.type === 'create_note') {
      const nodes = Array.isArray(p.nodes) ? p.nodes : [];
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">WORD NOTE</span>
          <span>${nodes.length} ${lbl('mục', 'sections')}</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.title || lbl('Ghi chú mới', 'Untitled Note'))}</h3>
        <div class="apollo-art-doc">
          ${nodes
            .slice(0, 24)
            .map((nd) => {
              const txt = extractNodePreview(nd);
              if (!txt) return '';
              if (nd.type === 'heading') return `<h4>${escapeHtml(txt)}</h4>`;
              return `<p>${escapeHtml(txt)}</p>`;
            })
            .join('')}
        </div>
      `;
    } else if (p.type === 'create_quiz') {
      const qs = Array.isArray(p.questions) ? p.questions : [];
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">QUIZ</span>
          <span>${qs.length} ${lbl('câu hỏi', 'questions')}</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.title || lbl('Bài tập mới', 'Untitled Quiz'))}</h3>
        <div class="apollo-art-slides">
          ${qs
            .map((q, idx) => {
              const opts = Array.isArray(q.options) ? q.options : [];
              const blanks = Array.isArray(q.blanks) ? q.blanks : [];
              const optsHtml =
                opts.length > 0
                  ? `<ul class="apollo-quiz-opts">${opts
                      .map(
                        (op) =>
                          `<li class="${op.isCorrect ? 'is-correct' : ''}">${op.isCorrect ? '✓ ' : ''}${escapeHtml(op.text || '')}</li>`
                      )
                      .join('')}</ul>`
                  : blanks.length > 0
                    ? `<p class="apollo-quiz-ans">${escapeHtml(blanks.map((b) => (b.acceptedAnswers || []).join('/')).filter(Boolean).join(', '))}</p>`
                    : '';
              const expHtml = q.generalExplanation
                ? `<p class="apollo-quiz-exp">${escapeHtml(q.generalExplanation)}</p>`
                : '';
              return `
            <div class="apollo-mini-slide">
              <div class="apollo-mini-slide-head">
                <span class="apollo-mini-num">Q${idx + 1}</span>
                <span class="apollo-mini-type">${escapeHtml(formatFriendlyQuestionType(q.type, isVi()))}</span>
              </div>
              <strong>${escapeHtml(q.questionText || q.instruction || '')}</strong>
              ${optsHtml}
              ${expHtml}
            </div>`;
            })
            .join('')}
        </div>
      `;
    } else if (p.type === 'create_class') {
      const stList = Array.isArray(p.students) ? p.students : [];
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${escapeHtml(formatFriendlyActionBadge(p.type, isVi()))}</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.name || p.summary || '')}</h3>
        <div class="apollo-art-kv">
          ${p.level ? `<div><span>${lbl('Trình độ', 'Level')}</span><strong>${escapeHtml(p.level)}</strong></div>` : ''}
          ${p.teacher ? `<div><span>${lbl('Giáo viên', 'Teacher')}</span><strong>${escapeHtml(p.teacher)}</strong></div>` : ''}
          ${p.room || p.location ? `<div><span>${lbl('Phòng học', 'Room')}</span><strong>${escapeHtml(p.room || p.location)}</strong></div>` : ''}
          ${stList.length > 0 ? `<div><span>${lbl('Học viên đi kèm', 'Students')}</span><strong>${stList.map((s) => escapeHtml(s.name)).join(', ')}</strong></div>` : ''}
        </div>
      `;
    } else if (p.type === 'create_students' || p.type === 'create_student') {
      const stList = p.type === 'create_student' ? [p.student].filter(Boolean) : Array.isArray(p.students) ? p.students : [];
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${escapeHtml(formatFriendlyActionBadge(p.type, isVi()))}</span>
          <span>${stList.length} ${lbl('học viên', 'student(s)')}</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.summary || '')}</h3>
        <div class="apollo-art-slides">
          ${stList
            .map(
              (st, idx) => `
            <div class="apollo-mini-slide">
              <div class="apollo-mini-slide-head">
                <span class="apollo-mini-num">#${idx + 1}</span>
                <span class="apollo-mini-type">${escapeHtml(st.targetLevel || '')}</span>
              </div>
              <strong>${escapeHtml(st.name || '')}</strong>
              ${st.entryLevel ? `<p>${lbl('Đầu vào', 'Entry')}: ${escapeHtml(st.entryLevel)}</p>` : ''}
            </div>`
            )
            .join('')}
        </div>
      `;
    } else if (p.type === 'add_score') {
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${escapeHtml(formatFriendlyActionBadge(p.type, isVi()))}</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.studentName || '')}</h3>
        <div class="apollo-art-kv">
          <div><span>${lbl('Môn / Kỹ năng', 'Subject')}</span><strong>${escapeHtml(p.subject || '')}</strong></div>
          <div><span>${lbl('Điểm số', 'Score')}</span><strong>${escapeHtml(p.score || '')}</strong></div>
          ${p.note ? `<div><span>${lbl('Ghi chú', 'Note')}</span><strong>${escapeHtml(p.note)}</strong></div>` : ''}
        </div>
      `;
    } else if (p.type === 'log_attendance_homework') {
      const attMap = { on_time: lbl('Đúng giờ', 'On time'), late: lbl('Đi trễ', 'Late'), absent: lbl('Vắng', 'Absent') };
      const hwMap = { on_time: lbl('Đủ & đúng hạn', 'On time'), late: lbl('Nộp trễ', 'Late'), unsubmitted: lbl('Chưa nộp', 'Unsubmitted') };
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${escapeHtml(formatFriendlyActionBadge(p.type, isVi()))}</span>
          ${p.classCode ? `<span>@${escapeHtml(p.classCode)}</span>` : ''}
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.studentName || '')}</h3>
        <div class="apollo-art-kv">
          ${p.date ? `<div><span>${lbl('Ngày học', 'Date')}</span><strong>${escapeHtml(p.date)}</strong></div>` : ''}
          <div><span>${lbl('Điểm danh', 'Attendance')}</span><strong>${escapeHtml(attMap[p.attendance] || p.attendance || '')}</strong></div>
          <div><span>${lbl('Bài tập về nhà', 'Homework')}</span><strong>${escapeHtml(hwMap[p.homework] || p.homework || '')}</strong></div>
          ${p.note ? `<div><span>${lbl('Ghi chú', 'Note')}</span><strong>${escapeHtml(p.note)}</strong></div>` : ''}
        </div>
      `;
    } else if (p.type === 'add_tuition' || p.type === 'update_tuition_status') {
      const stMap = { paid: lbl('Đã thu', 'Paid'), unpaid: lbl('Chưa đóng', 'Unpaid'), overdue: lbl('Quá hạn', 'Overdue') };
      const shownStatus = p.type === 'update_tuition_status' ? p.nextStatus : p.status;
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${escapeHtml(formatFriendlyActionBadge(p.type, isVi()))}</span>
          ${p.classCode ? `<span>@${escapeHtml(p.classCode)}</span>` : ''}
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.studentName || '')}</h3>
        <div class="apollo-art-kv">
          <div><span>${lbl('Kỳ học phí', 'Billing Period')}</span><strong>${escapeHtml(p.periodLabel || '')}</strong></div>
          <div><span>${lbl('Số tiền', 'Amount')}</span><strong>${escapeHtml(formatCurrencyCompact(p.amount || 0))}</strong></div>
          <div><span>${lbl('Trạng thái', 'Status')}</span><strong>${escapeHtml(stMap[shownStatus] || shownStatus || '')}</strong></div>
          ${p.dueDate ? `<div><span>${lbl('Hạn đóng', 'Due Date')}</span><strong>${escapeHtml(p.dueDate)}</strong></div>` : ''}
          ${p.note ? `<div><span>${lbl('Ghi chú', 'Note')}</span><strong>${escapeHtml(p.note)}</strong></div>` : ''}
        </div>
      `;
    } else if (p.type === 'send_email' || p.type === 'schedule_email') {
      const dis = entry.applied || entry.busy ? 'disabled' : '';
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${p.type === 'schedule_email' ? lbl('HẸN GIỜ GỬI', 'SCHEDULED EMAIL') : 'EMAIL'}</span>
          <span>${escapeHtml(p.type === 'schedule_email' ? `${lbl('Gửi lúc', 'Send at')}: ${String(p.sendAtIso || '').slice(0, 16)}` : lbl('Kiểm tra trước khi gửi', 'Review before sending'))}</span>
        </div>
        <div class="apollo-mail-draft">
          <label class="apollo-mail-field">
            <span>${lbl('Người nhận (To)', 'To')}</span>
            <input type="email" id="apollo-mail-to" class="ash-input" value="${escapeHtml(p.to || '')}" ${dis} />
          </label>
          <label class="apollo-mail-field">
            <span>${lbl('Tiêu đề (Subject)', 'Subject')}</span>
            <input type="text" id="apollo-mail-subject" class="ash-input" value="${escapeHtml(p.subject || '')}" ${dis} />
          </label>
          <label class="apollo-mail-field">
            <span>${lbl('Nội dung', 'Message')}</span>
            <textarea id="apollo-mail-body" class="ash-input" rows="8" ${dis}>${escapeHtml(p.body || '')}</textarea>
          </label>
        </div>
      `;
    } else if (p.type === 'delete_email') {
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${escapeHtml(lbl('XÓA EMAIL', 'DELETE EMAIL'))}</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.summary || `Delete Email UID ${p.uid}`)}</h3>
      `;
    } else {
      bodyHtml = `
        <div class="apollo-art-meta">
          <span class="apollo-art-badge">${escapeHtml(formatFriendlyActionBadge(p.type, isVi()))}</span>
        </div>
        <h3 class="apollo-art-title">${escapeHtml(p.summary || '')}</h3>
      `;
    }

    const isEmailAction = p.type === 'send_email' || p.type === 'schedule_email' || p.type === 'delete_email';
    const doneLabel =
      p.type === 'send_email'
        ? lbl('Đã gửi Email', 'Email Sent')
        : p.type === 'schedule_email'
          ? lbl('Đã hẹn giờ gửi', 'Scheduled')
          : p.type === 'delete_email'
            ? lbl('Đã xóa Email', 'Email Deleted')
            : lbl('Đã áp dụng vào Studio', 'Applied to Studio');
    const actionLabel =
      p.type === 'send_email'
        ? lbl('Gửi Email', 'Send Email')
        : p.type === 'schedule_email'
          ? lbl('Xác nhận hẹn giờ', 'Schedule Email')
          : p.type === 'delete_email'
            ? lbl('Xác nhận xóa', 'Confirm Delete')
            : lbl('Apply & Mở', 'Apply & Open');
    const actionFooter = entry.applied
      ? `<div class="apollo-art-foot">
           <span class="apollo-applied-tag">${doneLabel}</span>
           ${
             !isEmailAction && entry.result
               ? `<button type="button" class="ctrl-btn is-active" id="apollo-art-open-btn">${lbl('Mở toàn màn hình', 'Open in Studio')}</button>`
               : ''
           }
         </div>`
      : `<div class="apollo-art-foot">
           ${entry.error ? `<span class="apollo-art-err">${escapeHtml(entry.error)}</span>` : ''}
           <button type="button" class="ctrl-btn is-active" id="apollo-art-apply-btn" ${entry.busy ? 'disabled' : ''}>
             ${
               entry.busy
                 ? lbl('Đang xử lý...', 'Processing...')
                 : actionLabel
             }
           </button>
         </div>`;

    return `<div class="apollo-art-wrap">${bodyHtml}${actionFooter}</div>`;
  }

  function extractNodePreview(node) {
    if (!node || typeof node !== 'object') return '';
    if (node.type === 'text') return node.text || '';
    if (Array.isArray(node.content)) return node.content.map(extractNodePreview).join(' ').trim();
    return '';
  }

  function renderWorkspaceSummaryHtml() {
    if (!workspaceSnapshot) {
      return `<div class="apollo-right-empty"><p>${escapeHtml(lbl('Đang tải tổng quan dữ liệu...', 'Loading workspace overview...'))}</p></div>`;
    }
    const c = workspaceSnapshot.counts || {};
    const decks = (workspaceSnapshot.decks || []).slice(0, 6);
    const notes = (workspaceSnapshot.notes || []).slice(0, 5);
    const quizzes = (workspaceSnapshot.quizzes || []).slice(0, 5);
    const classes = (workspaceSnapshot.classes || []).filter((cl) => cl.status === 'active').slice(0, 5);

    return `
      <div class="apollo-ws-quick">
        <div class="apollo-ws-stats">
          <div><strong>${c.activeClasses || 0}</strong><span>${lbl('Lớp học', 'Classes')}</span></div>
          <div><strong>${c.totalDecks || 0}</strong><span>Decks</span></div>
          <div><strong>${c.totalNotes || 0}</strong><span>Notes</span></div>
          <div><strong>${c.totalQuizzes || 0}</strong><span>Quizzes</span></div>
        </div>

        <button type="button" class="ctrl-btn" id="apollo-ws-open-dash" style="width:100%;">
          ${escapeHtml(lbl('Mở Dashboard tổng quan đầy đủ', 'Open Full Classic Dashboard'))}
        </button>

        ${
          classes.length > 0
            ? `<div class="apollo-ws-group">
                <h5>${escapeHtml(lbl('Lớp đang dạy', 'Active Classes'))}</h5>
                ${classes
                  .map(
                    (cl) => `
                  <button type="button" class="apollo-ws-item" data-ws-open="class" data-ws-id="${escapeHtml(cl.id)}">
                    <span>${escapeHtml(cl.name)}</span>
                    <small>${escapeHtml(cl.code || '')}</small>
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        ${
          decks.length > 0
            ? `<div class="apollo-ws-group">
                <h5>Slide Decks</h5>
                ${decks
                  .map(
                    (d) => `
                  <button type="button" class="apollo-ws-item" data-ws-open="deck" data-ws-id="${escapeHtml(d.slug)}">
                    <span>${escapeHtml(d.title)}</span>
                    <small>${d.slideCount} slides</small>
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        ${
          quizzes.length > 0
            ? `<div class="apollo-ws-group">
                <h5>Quizzes</h5>
                ${quizzes
                  .map(
                    (q) => `
                  <button type="button" class="apollo-ws-item" data-ws-open="quiz" data-ws-id="${escapeHtml(q.slug)}">
                    <span>${escapeHtml(q.title)}</span>
                    <small>${q.questionCount} ${lbl('câu', 'Q')}</small>
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        ${
          notes.length > 0
            ? `<div class="apollo-ws-group">
                <h5>Word Notes</h5>
                ${notes
                  .map(
                    (n) => `
                  <button type="button" class="apollo-ws-item" data-ws-open="note" data-ws-id="${escapeHtml(n.title)}">
                    <span>${escapeHtml(n.title)}</span>
                    <small>${n.pageCount}p</small>
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>
    `;
  }

  function renderConversationsTabHtml() {
    const headerHtml = `
      <div class="apollo-conv-head">
        <span>${escapeHtml(lbl(`${sessions.length} cuộc trò chuyện`, `${sessions.length} conversation(s)`))}</span>
        <button type="button" class="ctrl-btn is-active" id="apollo-conv-new-btn">+ ${escapeHtml(lbl('Trò chuyện mới', 'New Chat'))}</button>
      </div>
    `;

    if (sessions.length === 0) {
      return `
        ${headerHtml}
        <div class="apollo-right-empty">
          <h4>${escapeHtml(lbl('Chưa có lịch sử trò chuyện', 'No conversations yet'))}</h4>
          <p>${escapeHtml(lbl('Các cuộc trò chuyện sẽ tự động lưu tại đây để bạn quay lại tiếp tục bất kỳ lúc nào.', 'Your chats are saved here automatically so you can pick up anytime.'))}</p>
        </div>
      `;
    }

    return `
      ${headerHtml}
      <div class="apollo-conv-list">
        ${sessions
          .map(
            (s) => `
          <div class="apollo-conv-row ${s.id === activeSessionId ? 'is-active' : ''}">
            <button type="button" class="apollo-conv-main" data-conv-open="${escapeHtml(s.id)}">
              <strong>${escapeHtml(s.title || lbl('Cuộc trò chuyện mới', 'New Chat'))}</strong>
              ${s.preview ? `<span class="apollo-conv-preview">${escapeHtml(s.preview)}</span>` : ''}
              <small>${s.messageCount || 0} ${lbl('tin nhắn', 'messages')}</small>
            </button>
            <div class="apollo-conv-actions">
              <button type="button" class="apollo-conv-act-btn" data-conv-archive="${escapeHtml(s.id)}" title="${escapeHtml(lbl('Đưa vào lưu trữ', 'Archive chat'))}" aria-label="Archive">
                ${STAGE_ICONS.archive}
              </button>
              <button type="button" class="apollo-conv-act-btn is-danger" data-conv-delete="${escapeHtml(s.id)}" title="${escapeHtml(lbl('Xóa cuộc trò chuyện', 'Delete chat'))}" aria-label="Delete">
                ${STAGE_ICONS.trash}
              </button>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderRightPanel() {
    if (!rightBodyEl) return;
    if (rightTab === 'conversations') {
      rightBodyEl.innerHTML = renderConversationsTabHtml();
      rightBodyEl.querySelector('#apollo-conv-new-btn')?.addEventListener('click', () => loadSessionById(''));
      rightBodyEl.querySelectorAll('[data-conv-open]').forEach((btn) => {
        btn.addEventListener('click', () => loadSessionById(btn.dataset.convOpen));
      });
      rightBodyEl.querySelectorAll('[data-conv-archive]').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const sid = btn.dataset.convArchive;
          if (!sid) return;
          try {
            await archiveApolloSession(sid, true);
            sessions = await listApolloSessions();
            if (sid === activeSessionId) {
              await loadSessionById('');
            } else {
              renderRightPanel();
            }
          } catch {}
        });
      });
      rightBodyEl.querySelectorAll('[data-conv-delete]').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const sid = btn.dataset.convDelete;
          if (!sid) return;
          try {
            await deleteApolloSession(sid);
            sessions = await listApolloSessions();
            if (sid === activeSessionId) {
              await loadSessionById('');
            } else {
              renderRightPanel();
            }
          } catch {}
        });
      });
      return;
    }

    if (rightTab === 'workspace') {
      rightBodyEl.innerHTML = renderWorkspaceSummaryHtml();
      rightBodyEl.querySelector('#apollo-ws-open-dash')?.addEventListener('click', () => onOpenDashboard?.());
      rightBodyEl.querySelectorAll('[data-ws-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const kind = btn.dataset.wsOpen;
          const id = btn.dataset.wsId;
          if (kind === 'deck') onOpenDeck?.(id, 1);
          else if (kind === 'quiz') onOpenQuiz?.(id);
          else if (kind === 'class') onOpenClasses?.(id);
          else if (kind === 'note') onOpenDashboard?.('notes-boards');
        });
      });
      return;
    }

    rightBodyEl.innerHTML = renderProposalPreviewHtml(selectedProposal);
    rightBodyEl.querySelector('#apollo-mail-to')?.addEventListener('input', (e) => {
      if (selectedProposal?.proposal) selectedProposal.proposal.to = e.target.value;
    });
    rightBodyEl.querySelector('#apollo-mail-subject')?.addEventListener('input', (e) => {
      if (selectedProposal?.proposal) selectedProposal.proposal.subject = e.target.value;
    });
    rightBodyEl.querySelector('#apollo-mail-body')?.addEventListener('input', (e) => {
      if (selectedProposal?.proposal) selectedProposal.proposal.body = e.target.value;
    });
    rightBodyEl.querySelector('#apollo-art-apply-btn')?.addEventListener('click', () => {
      if (selectedProposal) {
        const pt = selectedProposal.proposal?.type;
        const shouldOpen = pt !== 'send_email' && pt !== 'schedule_email' && pt !== 'delete_email';
        applyProposalEntry(selectedProposal, { openAfter: shouldOpen });
      }
    });
    rightBodyEl.querySelector('#apollo-art-open-btn')?.addEventListener('click', () => {
      if (selectedProposal?.result) openAppliedTarget(selectedProposal.result);
    });
  }

  function renderFeed() {
    const stickBottom = feedEl.scrollHeight - feedEl.scrollTop - feedEl.clientHeight < 90;

    if (messages.length === 0) {
      const cfg = loadApolloConfig();
      const needsKey = !hasUsableApolloKey(cfg);
      const starters = isVi()
        ? [
            'Tóm tắt lịch dạy và các lớp đang học hôm nay',
            'Soạn giúp anh 1 Slide Deck IELTS Writing ngắn gọn',
            'Tạo 5 câu Quiz ôn tập từ 1 bài giảng có sẵn'
          ]
        : [
            'Brief me on today classes and active students',
            'Draft a concise IELTS Writing Slide Deck',
            'Create a 5-question quiz from an existing deck'
          ];

      feedEl.innerHTML = `
        <div class="apollo-stage-welcome">
          <div class="apollo-welcome-mark">${STAGE_ICONS.spark}</div>
          <h1 class="apollo-welcome-title">${escapeHtml(lbl('Chào bạn, hôm nay mình làm gì trước?', 'Good to see you. What shall we work on?'))}</h1>
          <p class="apollo-welcome-sub">${escapeHtml(lbl('Apollo đọc trực tiếp lớp học, bài giảng, ghi chú và quiz của bạn rồi chuẩn bị sẵn thành quả ở khung bên phải.', 'Apollo reads your live classes, decks, notes, and quizzes, and previews drafts side-by-side.'))}</p>
          ${
            needsKey
              ? `<button type="button" class="ctrl-btn is-active" id="apollo-welcome-cfg-btn">${escapeHtml(lbl('Kết nối AI ngay', 'Connect AI'))}</button>`
              : ''
          }
          <div class="apollo-starter-row">
            ${starters
              .map(
                (s) =>
                  `<button type="button" class="apollo-starter-chip" data-starter="${escapeHtml(s)}">${escapeHtml(s)}</button>`
              )
              .join('')}
          </div>
        </div>
      `;

      feedEl.querySelector('#apollo-welcome-cfg-btn')?.addEventListener('click', () => onOpenSettingsHub?.('ai'));
      feedEl.querySelectorAll('[data-starter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          inputEl.value = btn.dataset.starter || '';
          autoSizeInput();
          syncSendButtonState();
          sendCurrentInput();
        });
      });
      return;
    }

    feedEl.innerHTML = '';
    for (const msg of messages) {
      const row = document.createElement('article');
      row.className = `apollo-msg is-${msg.role}`;

      if (msg.role === 'user') {
        const bubble = document.createElement('div');
        bubble.className = 'apollo-msg-bubble';
        bubble.textContent = msg.content;
        row.appendChild(bubble);
      } else {
        if (Array.isArray(msg.savedMemories) && msg.savedMemories.length > 0) {
          for (const mem of msg.savedMemories) {
            const memFork = document.createElement('div');
            memFork.className = `apollo-mem-fork ${mem.undone ? 'is-undone' : ''}`;
            memFork.title = mem.text || '';
            memFork.innerHTML = mem.undone
              ? `<span class="apollo-mem-fork-text">Memory unsaved</span>`
              : `
                <span class="apollo-mem-fork-text">New memory saved</span>
                <button type="button" class="apollo-mem-undo-btn" title="${escapeHtml(lbl('Hoàn tác ghi nhớ này', 'Undo saved memory'))}" aria-label="Undo memory">
                  ${STAGE_ICONS.undo}
                </button>
              `;
            if (!mem.undone) {
              memFork.querySelector('.apollo-mem-undo-btn')?.addEventListener('click', async () => {
                try {
                  await deleteApolloMemory(mem.id);
                  mem.undone = true;
                  renderFeed();
                } catch {}
              });
            }
            row.appendChild(memFork);
          }
        }

        const aiBubble = document.createElement('div');
        aiBubble.className = 'apollo-ai-bubble';
        const body = document.createElement('div');
        body.className = 'apollo-msg-prose';
        if (msg.streaming && !msg.content) {
          body.innerHTML = `<span class="apollo-typing-dots"><i></i><i></i><i></i></span>`;
        } else {
          safeSetHTML(body, markdownToSafeHtml(msg.content || ''));
        }
        aiBubble.appendChild(body);
        row.appendChild(aiBubble);

        if (Array.isArray(msg.proposals) && msg.proposals.length > 0) {
          const propFork = document.createElement('div');
          propFork.className = 'apollo-prop-fork';
          for (const entry of msg.proposals) {
            const card = document.createElement('div');
            card.className = `apollo-proposal-card is-compact ${entry.applied ? 'is-applied' : ''} ${selectedProposal === entry ? 'is-selected' : ''}`;
            card.innerHTML = `
              <div class="apollo-prop-info">
                <span class="apollo-prop-badge">${escapeHtml(formatFriendlyActionBadge(entry.proposal?.type, isVi()))}</span>
                <strong>${escapeHtml(entry.proposal?.summary || lbl('Bản thảo đã sẵn sàng', 'Draft ready'))}</strong>
                ${entry.error ? `<span class="apollo-prop-err">${escapeHtml(entry.error)}</span>` : ''}
              </div>
              <div class="apollo-prop-actions">
                <button type="button" class="ctrl-btn" data-prop-preview>${escapeHtml(lbl('Xem nhanh', 'Preview'))}</button>
                ${
                  entry.applied
                    ? (['send_email', 'schedule_email', 'delete_email'].includes(entry.proposal?.type)
                        ? `<span class="apollo-applied-tag">${escapeHtml(entry.proposal?.type === 'send_email' ? lbl('Đã gửi', 'Sent') : entry.proposal?.type === 'schedule_email' ? lbl('Đã hẹn giờ', 'Scheduled') : lbl('Đã xóa', 'Deleted'))}</span>`
                        : `<button type="button" class="ctrl-btn is-active" data-prop-open>${escapeHtml(lbl('Mở', 'Open'))}</button>`)
                    : `<button type="button" class="ctrl-btn is-active" data-prop-apply ${entry.busy ? 'disabled' : ''}>${entry.busy ? '...' : (entry.proposal?.type === 'send_email' ? lbl('Gửi', 'Send') : entry.proposal?.type === 'schedule_email' ? lbl('Hẹn giờ', 'Schedule') : entry.proposal?.type === 'delete_email' ? lbl('Xóa', 'Delete') : 'Apply')}</button>`
                }
              </div>
            `;
            card.querySelector('[data-prop-preview]')?.addEventListener('click', () => {
              selectedProposal = entry;
              setRightOpen(true, 'artifact');
              renderFeed();
            });
            card.querySelector('[data-prop-apply]')?.addEventListener('click', () => {
              selectedProposal = entry;
              setRightOpen(true, 'artifact');
              applyProposalEntry(entry, { openAfter: false });
            });
            card.querySelector('[data-prop-open]')?.addEventListener('click', () => {
              openAppliedTarget(entry.result);
            });
            propFork.appendChild(card);
          }
          row.appendChild(propFork);
        }
      }

      feedEl.appendChild(row);
    }

    if (stickBottom) {
      feedEl.scrollTop = feedEl.scrollHeight;
    }
  }

  function autoSizeInput() {
    inputEl.style.height = 'auto';
    inputEl.style.height = `${Math.min(180, Math.max(38, inputEl.scrollHeight))}px`;
  }

  function setStreaming(nextBusy) {
    streaming = Boolean(nextBusy);
    sendBtn.hidden = streaming;
    stopBtn.hidden = !streaming;
    inputEl.disabled = false;
    syncSendButtonState();
  }

  async function loadSessionById(id) {
    if (!id) {
      activeSessionId = '';
      writeStoredActiveSession('');
      messages = [];
      selectedProposal = null;
      renderFeed();
      renderRightPanel();
      syncRightPanelState();
      syncSendButtonState();
      return;
    }
    try {
      const ses = await getApolloSession(id);
      if (!ses || unmounted) {
        writeStoredActiveSession('');
        return;
      }
      activeSessionId = ses.id;
      writeStoredActiveSession(ses.id);
      executionMode = ses.executionMode || executionMode;
      messages = (ses.messages || []).map((m) => ({
        ...m,
        proposals: Array.isArray(m.proposals)
          ? m.proposals.map((p) => ({ proposal: p, applied: false, busy: false, error: '' }))
          : [],
        savedMemories: Array.isArray(m.savedMemories)
          ? m.savedMemories.map((mem) => ({ ...mem, undone: false }))
          : []
      }));
      const lastWithProp = [...messages].reverse().find((m) => m.proposals?.length > 0);
      selectedProposal = lastWithProp ? lastWithProp.proposals[lastWithProp.proposals.length - 1] : null;
      syncModeButtons();
      renderFeed();
      renderRightPanel();
      syncRightPanelState();
    } catch {
      writeStoredActiveSession('');
    }
  }

  async function sendCurrentInput() {
    if (streaming) return;
    const rawText = sanitizeNoDashes(inputEl.value || '').trim();
    if (!rawText) return;

    const cfg = loadApolloConfig();
    if (!hasUsableApolloKey(cfg)) {
      onOpenSettingsHub?.('ai');
      return;
    }

    inputEl.value = '';
    autoSizeInput();
    syncSendButtonState();

    const userMsg = { role: 'user', content: rawText };
    const assistantMsg = {
      role: 'assistant',
      content: '',
      toolsUsed: [],
      proposals: [],
      savedMemories: [],
      streaming: true
    };
    messages.push(userMsg, assistantMsg);
    setStreaming(true);
    renderFeed();

    activeAbort = new AbortController();
    const historyForTurn = messages
      .slice(0, -2)
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({ role: m.role, content: m.content }));

    await streamApolloAgent({
      sessionId: activeSessionId,
      message: rawText,
      messages: historyForTurn,
      mode,
      executionMode,
      signal: activeAbort.signal,
      onEvent(evt) {
        if (unmounted) return;
        if (evt.type === 'session' && evt.sessionId) {
          activeSessionId = evt.sessionId;
          writeStoredActiveSession(evt.sessionId);
        } else if (evt.type === 'tool_call') {
          assistantMsg.toolsUsed.push({
            id: evt.id,
            name: evt.name,
            statusLabel: isVi() ? evt.statusVi : evt.statusEn,
            ok: true,
            summary: ''
          });
        } else if (evt.type === 'tool_result') {
          const found = assistantMsg.toolsUsed.find((t) => t.id === evt.id);
          if (found) {
            found.ok = evt.ok !== false;
            found.summary = evt.summary || '';
          }
        } else if (evt.type === 'action_proposal' && evt.proposal) {
          const entry = {
            proposal: evt.proposal,
            applied: false,
            busy: false,
            error: ''
          };
          assistantMsg.proposals.push(entry);
          selectedProposal = entry;
          setRightOpen(true, 'artifact');
          renderFeed();
          const neverAutoActions = ['send_email', 'schedule_email', 'delete_email', 'add_tuition', 'update_tuition_status'];
          if (executionMode === 'auto' && !neverAutoActions.includes(evt.proposal?.type)) {
            applyProposalEntry(entry, { openAfter: false });
          }
        } else if (evt.type === 'memory_saved' && evt.id && evt.text) {
          if (!assistantMsg.savedMemories.some((m) => m.id === evt.id)) {
            assistantMsg.savedMemories.push({ id: evt.id, text: evt.text, undone: false });
            renderFeed();
          }
        } else if (evt.type === 'delta' && evt.text) {
          assistantMsg.content += evt.text;
          renderFeed();
        } else if (evt.type === 'error') {
          assistantMsg.streaming = false;
          assistantMsg.content = assistantMsg.content || `${lbl('Lỗi', 'Error')}: ${evt.message || lbl('Không thể thực hiện yêu cầu.', 'Request failed.')}`;
          setStreaming(false);
          renderFeed();
        } else if (evt.type === 'done') {
          assistantMsg.streaming = false;
          setStreaming(false);
          renderFeed();
          listApolloSessions().then((list) => {
            if (!unmounted) {
              sessions = list;
              if (rightTab === 'conversations') renderRightPanel();
            }
          }).catch(() => {});
        }
      }
    });

    if (streaming) {
      assistantMsg.streaming = false;
      setStreaming(false);
      renderFeed();
    }
  }

  // Horizontal drag resize for Right Panel
  let dragCleanup = null;
  splitHandleEl.addEventListener('pointerdown', (downEvt) => {
    if (!rightOpen) return;
    downEvt.preventDefault();
    shellEl.classList.add('is-resizing');
    const onMove = (moveEvt) => {
      const rect = shellEl.getBoundingClientRect();
      const maxW = Math.max(320, Math.round(rect.width * 0.62));
      const nextW = Math.max(290, Math.min(maxW, Math.round(rect.right - moveEvt.clientX)));
      rightWidth = nextW;
      shellEl.style.setProperty('--apollo-right-w', `${nextW}px`);
    };
    const onUp = () => {
      shellEl.classList.remove('is-resizing');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      try {
        localStorage.setItem(RIGHT_WIDTH_STORAGE_KEY, String(rightWidth));
      } catch {}
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dragCleanup = onUp;
  });

  // Wire composer & controls
  inputEl.addEventListener('input', () => {
    autoSizeInput();
    syncSendButtonState();
  });
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendCurrentInput();
    }
  });
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendCurrentInput();
  });
  stopBtn.addEventListener('click', () => {
    activeAbort?.abort();
    setStreaming(false);
  });

  modeDdBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setModeMenuOpen(!modeMenuOpen);
  });

  modeDdMenu.querySelectorAll('[data-exec-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      executionMode = btn.dataset.execMode === 'auto' ? 'auto' : 'manual';
      syncModeButtons();
      setModeMenuOpen(false);
    });
  });

  const handleDocClickMode = (e) => {
    if (modeMenuOpen && !modeDdEl.contains(e.target)) {
      setModeMenuOpen(false);
    }
  };
  const handleKeyMode = (e) => {
    if (e.key === 'Escape' && modeMenuOpen) {
      setModeMenuOpen(false);
      modeDdBtn.focus();
    }
  };
  document.addEventListener('click', handleDocClickMode);
  document.addEventListener('keydown', handleKeyMode);

  newSesBtn.addEventListener('click', () => loadSessionById(''));

  modelPillEl.addEventListener('click', () => onOpenSettingsHub?.('ai'));
  containerEl.querySelector('#apollo-open-settings-inline')?.addEventListener('click', () => onOpenSettingsHub?.('ai'));
  rightToggleBtn.addEventListener('click', () => setRightOpen(!rightOpen));

  containerEl.querySelectorAll('[data-right-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      rightTab = btn.dataset.rightTab || 'artifact';
      containerEl.querySelectorAll('[data-right-tab]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.rightTab === rightTab);
      });
      renderRightPanel();
    });
  });

  const handleConfigChanged = () => {
    if (!unmounted) syncModelPill();
  };
  const handleExternalRestore = (e) => {
    if (!unmounted && e?.detail?.sessionId) {
      listApolloSessions().then((list) => {
        if (!unmounted) {
          sessions = list;
          loadSessionById(e.detail.sessionId);
        }
      }).catch(() => {});
    }
  };
  const handleExternalPrefill = (e) => {
    if (!unmounted && e?.detail?.prompt) {
      inputEl.value = String(e.detail.prompt);
      autoSizeInput();
      syncSendButtonState();
      if (e.detail.send) {
        sendCurrentInput();
      } else {
        inputEl.focus();
      }
    }
  };
  window.addEventListener('apollo-config-changed', handleConfigChanged);
  window.addEventListener('dk-apollo-restore-session', handleExternalRestore);
  window.addEventListener('dk-apollo-prefill', handleExternalPrefill);

  // Initial hydration
  Promise.all([
    initApolloVaultConfig(),
    getApolloSettings().catch(() => null),
    listApolloSessions().catch(() => []),
    buildWorkspaceCatalogSnapshot().catch(() => null)
  ]).then(async ([, settings, sesList, snap]) => {
    if (unmounted) return;
    if (settings?.assistant) {
      executionMode = settings.assistant.defaultExecutionMode || 'manual';
    }
    sessions = Array.isArray(sesList) ? sesList : [];
    workspaceSnapshot = snap;
    syncModeButtons();
    syncModelPill();
    syncSendButtonState();
    if (activeSessionId) {
      await loadSessionById(activeSessionId);
    } else {
      renderFeed();
      renderRightPanel();
    }
  });

  return function unmountApolloStage() {
    unmounted = true;
    activeAbort?.abort();
    dragCleanup?.();
    document.removeEventListener('click', handleDocClickMode);
    document.removeEventListener('keydown', handleKeyMode);
    window.removeEventListener('apollo-config-changed', handleConfigChanged);
    window.removeEventListener('dk-apollo-restore-session', handleExternalRestore);
    window.removeEventListener('dk-apollo-prefill', handleExternalPrefill);
  };
}
