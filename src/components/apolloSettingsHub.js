import { escapeHtml } from '../lib/markdown.js';
import {
  APOLLO_PROVIDERS,
  clearApolloKey,
  detectLocalAiModels,
  saveApolloConfig,
  testApolloConnection
} from '../lib/apolloAi.js';
import {
  addApolloMemory,
  archiveApolloSession,
  clearApolloActivityLogs,
  clearApolloDailyNote,
  deleteApolloMemory,
  deleteApolloSession,
  getApolloSettingsHub,
  saveApolloSettings,
  saveApolloUserProfile
} from '../lib/apolloAgentClient.js';
import { sanitizeNoDashes } from '../lib/apolloSanitizer.js';
import { getLang, toggleLang } from '../lib/i18n.js';
import {
  MAIL_PRESETS,
  clearMailConfig,
  getMailConfig,
  saveMailConfig,
  testMailConnection
} from '../lib/mailClient.js';
import { THEMES, applyGrid, applyTheme } from '../lib/themes.js';

const ACCENT_PRESETS = [
  { label: 'Theme Default', value: '' },
  { label: 'Crimson', value: '#C60C30' },
  { label: 'Royal Blue', value: '#1D4ED8' },
  { label: 'Teal', value: '#0F766E' },
  { label: 'Amber', value: '#B45309' },
  { label: 'Plum', value: '#7E22CE' }
];

export function applyCustomAccent(accentColor = '') {
  const clean = String(accentColor || '').trim();
  const root = document.documentElement;
  if (/^#[0-9a-f]{3,8}$/i.test(clean)) {
    root.style.setProperty('--accent', clean);
    root.style.setProperty('--btn-active-bg', clean);
  } else {
    root.style.removeProperty('--accent');
    root.style.removeProperty('--btn-active-bg');
  }
}

export function createApolloSettingsHub({ onSettingsChanged, onRestoreSession } = {}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'ash-dialog';
  dialog.setAttribute('aria-labelledby', 'ash-title');

  let activeTab = 'ai';
  let hubData = null;
  let loading = false;
  let statusNotice = { kind: '', text: '' };
  let draftConfig = {
    provider: 'gemini',
    model: APOLLO_PROVIDERS.gemini.defaultModel,
    baseUrl: '',
    apiKey: '',
    clearKey: false
  };
  let scannedLocalModels = [];
  let forceAddNewMail = false;
  let mailDraft = {
    accountId: '',
    addNew: false,
    providerPreset: 'gmail',
    email: '',
    displayName: '',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    appPassword: '',
    hasPassword: false,
    configured: false
  };
  let isOpen = false;

  const isVi = () => getLang() === 'vi';
  const lbl = (vi, en) => (isVi() ? vi : en);

  function emptyMailDraft(addNew = false) {
    return {
      accountId: '',
      addNew,
      providerPreset: 'gmail',
      email: '',
      displayName: '',
      imapHost: 'imap.gmail.com',
      imapPort: 993,
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      appPassword: '',
      hasPassword: false,
      configured: false
    };
  }

  function loadAccountIntoMailDraft(acc = {}) {
    const mPreset = MAIL_PRESETS[acc.providerPreset] ? acc.providerPreset : 'gmail';
    const presetSpec = MAIL_PRESETS[mPreset];
    mailDraft = {
      accountId: acc.id || '',
      addNew: false,
      providerPreset: mPreset,
      email: acc.email || '',
      displayName: acc.displayName || '',
      imapHost: acc.imapHost || presetSpec.imapHost || '',
      imapPort: Number(acc.imapPort) || presetSpec.imapPort || 993,
      smtpHost: acc.smtpHost || presetSpec.smtpHost || '',
      smtpPort: Number(acc.smtpPort) || presetSpec.smtpPort || 465,
      appPassword: '',
      hasPassword: Boolean(acc.hasPassword),
      configured: Boolean(acc.configured)
    };
  }

  function formatFriendlyToolName(rawName) {
    const map = {
      get_workspace_briefing: lbl('Xem tổng quan lịch dạy', 'Check daily schedule'),
      search_workspace: lbl('Tìm tài liệu', 'Search materials'),
      list_classes_and_students: lbl('Xem lớp & học viên', 'Check classes & students'),
      get_student_scores: lbl('Xem bảng điểm', 'Check student scores'),
      get_class_attendance_homework: lbl('Xem điểm danh & BTVN', 'Check attendance & homework'),
      get_class_tuition: lbl('Xem tình hình học phí', 'Check class tuition'),
      read_deck_content: lbl('Đọc Slide Deck', 'Read Slide Deck'),
      read_note_content: lbl('Đọc Word Note', 'Read Word Note'),
      read_quiz_content: lbl('Đọc bộ câu hỏi Quiz', 'Read Quiz'),
      recall_memory_and_history: lbl('Tìm ghi nhớ & lịch sử', 'Recall memory & history'),
      save_memory: lbl('Lưu ghi nhớ mới', 'Save memory'),
      propose_create_deck: lbl('Soạn Slide Deck', 'Draft Slide Deck'),
      propose_create_note: lbl('Soạn Word Note', 'Draft Word Note'),
      propose_create_quiz: lbl('Soạn Quiz', 'Draft Quiz'),
      propose_create_class: lbl('Tạo lớp học', 'Draft Class'),
      propose_create_students: lbl('Thêm học viên', 'Add Students'),
      propose_add_score: lbl('Nhập điểm', 'Record Score'),
      propose_log_attendance_homework: lbl('Ghi điểm danh & BTVN', 'Log Attendance & Homework'),
      propose_add_tuition: lbl('Tạo khoản học phí', 'Draft Tuition Record'),
      propose_update_tuition_status: lbl('Cập nhật học phí', 'Update Tuition Status'),
      list_recent_emails: lbl('Xem danh sách Email', 'List Emails'),
      search_emails: lbl('Tìm kiếm Email', 'Search Emails'),
      read_email: lbl('Đọc Email', 'Read Email'),
      propose_send_email: lbl('Soạn gửi Email', 'Draft Email'),
      save_email_draft: lbl('Lưu thư nháp', 'Save Email Draft'),
      propose_schedule_email: lbl('Hẹn giờ gửi Email', 'Schedule Email'),
      manage_email_status: lbl('Cập nhật Email', 'Manage Email')
    };
    return map[rawName] || '';
  }

  function setNotice(kind, text) {
    statusNotice = { kind, text: sanitizeNoDashes(text || '') };
  }

  function syncDraftFromHub() {
    const cfg = hubData?.config || {};
    const provider = APOLLO_PROVIDERS[cfg.provider] ? cfg.provider : 'gemini';
    const spec = APOLLO_PROVIDERS[provider];
    draftConfig = {
      provider,
      model: cfg.model || spec.defaultModel,
      baseUrl: cfg.baseUrl || spec.defaultBaseUrl || '',
      apiKey: '',
      clearKey: false
    };
    const mCfg = hubData?.mailConfig || {};
    const accounts = Array.isArray(mCfg.accounts) ? mCfg.accounts : [];
    if (forceAddNewMail && accounts.length < (mCfg.maxMailboxes || 2)) {
      mailDraft = emptyMailDraft(true);
      forceAddNewMail = false;
      return;
    }
    forceAddNewMail = false;
    const matchAcc =
      accounts.find((a) => a.id === mailDraft.accountId) ||
      accounts.find((a) => a.id === mCfg.activeAccountId) ||
      accounts[0] ||
      mCfg;
    loadAccountIntoMailDraft(matchAcc);
  }

  async function runLocalScan({ silent = false } = {}) {
    if (!silent) {
      setNotice('ok', lbl('Đang quét máy chủ nội bộ...', 'Scanning local models...'));
      render();
    }
    try {
      const res = await detectLocalAiModels({ provider: draftConfig.provider, baseUrl: draftConfig.baseUrl });
      if (res.ok && res.reachable) {
        scannedLocalModels = res.models;
        if (res.models.length > 0 && !res.models.some((m) => m.id === draftConfig.model)) {
          draftConfig.model = res.models[0].id;
        }
        if (!silent) {
          setNotice('ok', lbl(`Tìm thấy ${res.models.length} model nội bộ.`, `Found ${res.models.length} local model(s).`));
        }
      } else if (!silent) {
        setNotice('err', res.error || lbl('Không kết nối được máy chủ nội bộ.', 'Cannot reach local AI server.'));
      }
    } catch (err) {
      if (!silent) {
        setNotice('err', err?.message || lbl('Không kết nối được máy chủ nội bộ.', 'Cannot reach local AI server.'));
      }
    }
    if (isOpen) render();
  }

  async function refreshHub({ preserveNotice = false } = {}) {
    loading = true;
    if (!preserveNotice) setNotice('', '');
    render();
    try {
      const [hubRes, mailRes] = await Promise.all([
        getApolloSettingsHub(),
        getMailConfig().catch(() => null)
      ]);
      hubData = hubRes;
      if (hubData && mailRes) hubData.mailConfig = mailRes;
      syncDraftFromHub();
      if (hubData?.settings?.appearance) {
        applyCustomAccent(hubData.settings.appearance.accentColor || '');
      }
    } catch (err) {
      setNotice('err', err?.message || 'Cannot load settings hub.');
    } finally {
      loading = false;
      render();
      if (draftConfig.provider === 'ollama' || draftConfig.provider === 'lmstudio') {
        runLocalScan({ silent: true });
      }
    }
  }

  function renderAiTab() {
    const spec = APOLLO_PROVIDERS[draftConfig.provider] || APOLLO_PROVIDERS.gemini;
    const cfg = hubData?.config || {};
    const assistant = hubData?.settings?.assistant || {
      defaultMode: 'agent',
      defaultExecutionMode: 'manual',
      autoDailyNotes: true,
      autoCompaction: true,
      maxSteps: 4
    };
    const modelList = scannedLocalModels.length > 0 ? scannedLocalModels : spec.modelOptions || [];

    return `
      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Kết nối AI', 'AI Connection')}</h3>
        <div class="ash-grid-2">
          <label class="ash-field">
            <span>${lbl('Nhà cung cấp', 'Provider')}</span>
            <select id="ash-provider-select" class="ash-input">
              ${Object.values(APOLLO_PROVIDERS)
                .map(
                  (p) =>
                    `<option value="${escapeHtml(p.id)}" ${draftConfig.provider === p.id ? 'selected' : ''}>${escapeHtml(p.label)}</option>`
                )
                .join('')}
            </select>
          </label>
          <label class="ash-field">
            <span>Model</span>
            <input id="ash-model-input" class="ash-input" list="ash-model-datalist" value="${escapeHtml(draftConfig.model)}" placeholder="${escapeHtml(spec.defaultModel)}" />
            <datalist id="ash-model-datalist">
              ${modelList.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.hint || m.id)}</option>`).join('')}
            </datalist>
            ${
              (spec.isLocal || draftConfig.provider === 'custom') && scannedLocalModels.length > 0
                ? `<div class="ash-model-chips">
                    ${scannedLocalModels
                      .slice(0, 8)
                      .map(
                        (m) =>
                          `<button type="button" class="ash-model-chip ${draftConfig.model === m.id ? 'is-active' : ''}" data-ash-pick-model="${escapeHtml(m.id)}" title="${escapeHtml(m.hint || m.id)}">${escapeHtml(m.id)}</button>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </label>
        </div>

        ${
          spec.supportsBaseUrl
            ? `
          <div class="ash-field">
            <span>Base URL</span>
            <div class="ash-inline-row">
              <input id="ash-baseurl-input" class="ash-input" value="${escapeHtml(draftConfig.baseUrl)}" placeholder="${escapeHtml(spec.baseUrlPlaceholder || '')}" />
              ${
                spec.isLocal || draftConfig.provider === 'custom'
                  ? `<button type="button" class="ctrl-btn" id="ash-scan-local-btn">${lbl('Quét máy chủ nội bộ', 'Scan Local Models')}</button>`
                  : ''
              }
            </div>
          </div>`
            : ''
        }

        ${
          !spec.hideApiKey
            ? `
          <div class="ash-field">
            <span>API Key ${cfg.hasKey ? `<em class="ash-muted">(${lbl('Đã lưu', 'Saved')}: ${escapeHtml(cfg.maskedKey || '****')})</em>` : ''}</span>
            <div class="ash-inline-row">
              <input id="ash-apikey-input" type="password" class="ash-input" value="${escapeHtml(draftConfig.apiKey)}" placeholder="${escapeHtml(spec.keyPlaceholder || 'API key...')}" autocomplete="off" />
              ${
                cfg.hasKey
                  ? `<button type="button" class="ctrl-btn ctrl-btn-danger" id="ash-clear-key-btn">${lbl('Xóa Key', 'Clear Key')}</button>`
                  : ''
              }
            </div>
          </div>`
            : ''
        }

        <div class="ash-btn-row">
          <button type="button" class="ctrl-btn" id="ash-test-conn-btn">${lbl('Thử kết nối', 'Test Connection')}</button>
          <button type="button" class="ctrl-btn is-active" id="ash-save-ai-btn">${lbl('Lưu cấu hình AI', 'Save AI Config')}</button>
        </div>
      </div>

      <div class="ash-divider"></div>

      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Hành vi Trợ lý', 'Assistant Behavior')}</h3>
        <div class="ash-grid-3">
          <label class="ash-field">
            <span>${lbl('Chế độ mặc định', 'Default Mode')}</span>
            <select id="ash-def-mode" class="ash-input">
              <option value="agent" ${assistant.defaultMode === 'agent' ? 'selected' : ''}>${lbl('Tự động tra cứu & làm việc', 'Smart Assistant')}</option>
              <option value="chat" ${assistant.defaultMode === 'chat' ? 'selected' : ''}>${lbl('Hỏi đáp nhanh', 'Quick Chat')}</option>
            </select>
          </label>
          <label class="ash-field">
            <span>${lbl('Duyệt thao tác', 'Approval')}</span>
            <select id="ash-def-exec" class="ash-input">
              <option value="manual" ${assistant.defaultExecutionMode === 'manual' ? 'selected' : ''}>Manual (${lbl('Hỏi duyệt trước', 'Review first')})</option>
              <option value="auto" ${assistant.defaultExecutionMode === 'auto' ? 'selected' : ''}>Auto (${lbl('Tự áp dụng an toàn', 'Apply automatically')})</option>
            </select>
          </label>
          <label class="ash-field">
            <span>${lbl('Độ sâu tra cứu', 'Lookup Depth')}</span>
            <select id="ash-max-steps" class="ash-input">
              ${[1, 2, 3, 4]
                .map((n) => `<option value="${n}" ${Number(assistant.maxSteps) === n ? 'selected' : ''}>${n}</option>`)
                .join('')}
            </select>
          </label>
        </div>
        <div class="ash-check-row">
          <label class="ash-check">
            <input type="checkbox" id="ash-auto-daily" ${assistant.autoDailyNotes !== false ? 'checked' : ''} />
            <span>${lbl('Tự ghi nhật ký công việc theo ngày', 'Auto log daily notes')}</span>
          </label>
          <label class="ash-check">
            <input type="checkbox" id="ash-auto-compact" ${assistant.autoCompaction !== false ? 'checked' : ''} />
            <span>${lbl('Tự tóm tắt khi chat dài (tiết kiệm lượt dùng)', 'Auto-summarize long chats (saves quota)')}</span>
          </label>
        </div>
        <div class="ash-btn-row">
          <button type="button" class="ctrl-btn is-active" id="ash-save-behavior-btn">${lbl('Lưu hành vi', 'Save Behavior')}</button>
        </div>
      </div>
    `;
  }

  function renderAppearanceTab() {
    const appCfg = hubData?.settings?.appearance || {
      theme: 'du-kich',
      showGrid: true,
      accentColor: '',
      fontScale: 'normal',
      lang: getLang()
    };
    const activeTheme = appCfg.theme || 'du-kich';
    const activeAccent = appCfg.accentColor || '';

    return `
      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Bảng màu giao diện', 'Workspace Palette')}</h3>
        <div class="ash-theme-grid">
          ${THEMES.map(
            (th) => `
            <button type="button" class="ash-theme-card ${activeTheme === th.id ? 'is-active' : ''}" data-ash-theme="${escapeHtml(th.id)}">
              <span class="ash-theme-preview" style="background:${th.paper};border-color:${th.emphasis};">
                <i style="background:${th.emphasis};"></i>
                <i style="background:${th.accent};"></i>
              </span>
              <span class="ash-theme-name">${escapeHtml(th.shortLabel)}</span>
              <span class="ash-theme-mode">${escapeHtml(th.mode)}</span>
            </button>`
          ).join('')}
        </div>
      </div>

      <div class="ash-divider"></div>

      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Màu nhấn & Tùy chỉnh', 'Accent Color & Preferences')}</h3>
        <div class="ash-accent-row">
          ${ACCENT_PRESETS.map(
            (p) => `
            <button
              type="button"
              class="ash-accent-chip ${activeAccent.toLowerCase() === p.value.toLowerCase() ? 'is-active' : ''}"
              data-ash-accent="${escapeHtml(p.value)}"
              title="${escapeHtml(p.label)}"
            >
              <span class="ash-accent-dot" style="background:${p.value || 'var(--ink-secondary)'};"></span>
              <span>${escapeHtml(p.label)}</span>
            </button>`
          ).join('')}
        </div>

        <div class="ash-check-row" style="margin-top:12px;">
          <label class="ash-check">
            <input type="checkbox" id="ash-grid-toggle" ${appCfg.showGrid !== false ? 'checked' : ''} />
            <span>${lbl('Hiển thị lưới giấy kẻ', 'Show Paper Grid')}</span>
          </label>
          <button type="button" class="ctrl-btn" id="ash-lang-btn">
            ${lbl('Ngôn ngữ: Tiếng Việt', 'Language: English')}
          </button>
        </div>
      </div>
    `;
  }

  function renderMemoryTab() {
    const mem = hubData?.memory || { userProfile: '', memoryItems: [] };
    const daily = hubData?.daily || { entries: [] };

    return `
      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Hồ sơ giảng dạy', 'Teacher Profile')}</h3>
        <textarea id="ash-user-profile" class="ash-textarea" rows="3" placeholder="${lbl('Ví dụ: Dạy IELTS Writing và Reading, thích giải thích ngắn gọn bằng tiếng Việt...', 'Example: Teaching IELTS Writing & Reading, prefer concise Vietnamese explanations...')}">${escapeHtml(mem.userProfile || '')}</textarea>
        <div class="ash-btn-row">
          <button type="button" class="ctrl-btn is-active" id="ash-save-profile-btn">${lbl('Lưu hồ sơ', 'Save Profile')}</button>
        </div>
      </div>

      <div class="ash-divider"></div>

      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Ghi nhớ dài hạn', 'Long-Term Memory')}</h3>
        <div class="ash-inline-row">
          <input id="ash-new-mem-input" class="ash-input" placeholder="${lbl('Thêm ghi nhớ ngắn cho Apollo...', 'Add a short memory note...')}" />
          <button type="button" class="ctrl-btn is-active" id="ash-add-mem-btn">${lbl('Thêm', 'Add')}</button>
        </div>
        <div class="ash-list" style="margin-top:8px;">
          ${
            mem.memoryItems.length === 0
              ? `<p class="ash-empty">${lbl('Chưa có ghi nhớ nào.', 'No memory items yet.')}</p>`
              : mem.memoryItems
                  .map(
                    (it) => `
                  <div class="ash-list-row">
                    <span class="ash-list-main">${escapeHtml(it.text)}</span>
                    <button type="button" class="ash-mini-del" data-del-mem="${escapeHtml(it.id)}" title="${lbl('Xóa', 'Delete')}">×</button>
                  </div>`
                  )
                  .join('')
          }
        </div>
      </div>

      <div class="ash-divider"></div>

      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Nhật ký gần đây', 'Recent Notes')}</h3>
        <div class="ash-list">
          ${
            !daily.entries || daily.entries.length === 0
              ? `<p class="ash-empty">${lbl('Chưa có nhật ký hôm nay.', 'No daily notes logged yet.')}</p>`
              : daily.entries
                  .map(
                    (day) => `
                  <div class="ash-daily-card">
                    <div class="ash-daily-head">
                      <strong>${escapeHtml(day.date)}</strong>
                      <button type="button" class="ctrl-btn" data-clear-daily="${escapeHtml(day.date)}">${lbl('Xóa ngày này', 'Clear')}</button>
                    </div>
                    <ul class="ash-daily-items">
                      ${day.items.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
                    </ul>
                  </div>`
                  )
                  .join('')
          }
        </div>
      </div>
    `;
  }

  function renderArchiveTab() {
    const archived = hubData?.archive?.archivedSessions || [];
    const logs = hubData?.logs || [];

    return `
      <div class="ash-panel-section">
        <h3 class="ash-sec-title">${lbl('Cuộc trò chuyện đã lưu trữ', 'Archived Conversations')}</h3>
        <div class="ash-list">
          ${
            archived.length === 0
              ? `<p class="ash-empty">${lbl('Chưa có cuộc trò chuyện nào được lưu trữ.', 'No archived conversations.')}</p>`
              : archived
                  .map(
                    (s) => `
                  <div class="ash-list-row">
                    <div class="ash-list-col">
                      <strong>${escapeHtml(s.title)}</strong>
                      <span class="ash-muted">${escapeHtml(s.preview || '')}</span>
                    </div>
                    <div class="ash-inline-btns">
                      <button type="button" class="ctrl-btn" data-restore-ses="${escapeHtml(s.id)}">${lbl('Khôi phục', 'Restore')}</button>
                      <button type="button" class="ctrl-btn ctrl-btn-danger" data-delete-ses="${escapeHtml(s.id)}">${lbl('Xóa', 'Delete')}</button>
                    </div>
                  </div>`
                  )
                  .join('')
          }
        </div>
      </div>

      <div class="ash-divider"></div>

      <div class="ash-panel-section">
        <div class="ash-sec-head-row">
          <h3 class="ash-sec-title">${lbl('Lịch sử hoạt động', 'Recent Activity')}</h3>
          ${
            logs.length > 0
              ? `<button type="button" class="ctrl-btn" id="ash-clear-logs-btn">${lbl('Dọn sạch', 'Clear')}</button>`
              : ''
          }
        </div>
        <div class="ash-list">
          ${
            logs.length === 0
              ? `<p class="ash-empty">${lbl('Chưa có hoạt động nào.', 'No recent activity yet.')}</p>`
              : logs
                  .slice(0, 25)
                  .map((lg) => {
                    const friendlyActions = (lg.toolsUsed || [])
                      .map((t) => formatFriendlyToolName(t))
                      .filter(Boolean);
                    return `
                  <div class="ash-log-row">
                    <span class="ash-log-status is-${lg.status === 'error' ? 'err' : 'ok'}">${lg.status === 'error' ? lbl('LỖI', 'ERR') : 'OK'}</span>
                    <div class="ash-list-col">
                      <div class="ash-log-meta">
                        <span>${escapeHtml(lg.model || lg.provider)}</span>
                        <span>${escapeHtml(lg.executionMode === 'auto' ? 'Auto' : 'Manual')}</span>
                        ${friendlyActions.length ? `<span>${escapeHtml(friendlyActions.join(', '))}</span>` : ''}
                      </div>
                      <span class="ash-muted">${escapeHtml(lg.note || '')}</span>
                    </div>
                  </div>`;
                  })
                  .join('')
          }
        </div>
      </div>
    `;
  }

  function render() {
    if (!dialog.isConnected) document.body.appendChild(dialog);
    const tabs = [
      { id: 'ai', label: lbl('AI & Trợ lý', 'AI & Assistant') },
      { id: 'mail', label: 'Mail' },
      { id: 'appearance', label: lbl('Giao diện & Màu', 'Appearance') },
      { id: 'memory', label: lbl('Bộ nhớ & Nhật ký', 'Memory & Notes') },
      { id: 'archive', label: lbl('Lưu trữ & Lịch sử', 'Archive & History') }
    ];

    const bodyHtml = loading && !hubData
      ? `<div class="ash-loading">${lbl('Đang tải cài đặt...', 'Loading settings...')}</div>`
      : activeTab === 'mail'
        ? renderMailTab()
        : activeTab === 'appearance'
          ? renderAppearanceTab()
          : activeTab === 'memory'
            ? renderMemoryTab()
            : activeTab === 'archive'
              ? renderArchiveTab()
              : renderAiTab();

    dialog.innerHTML = `
      <div class="ash-shell">
        <header class="ash-head">
          <div>
            <h2 id="ash-title" class="ash-title">${lbl('Cài đặt', 'Settings')}</h2>
            <p class="ash-sub">${lbl('AI, màu sắc, bộ nhớ và lịch sử trò chuyện tại một nơi.', 'Manage AI, appearance, memory, and chat history in one place.')}</p>
          </div>
          <button type="button" class="ash-close-btn" id="ash-close-btn" aria-label="${lbl('Đóng', 'Close')}">×</button>
        </header>

        <nav class="ash-tabs" role="tablist">
          ${tabs
            .map(
              (tb) => `
            <button type="button" role="tab" class="ash-tab ${activeTab === tb.id ? 'is-active' : ''}" data-ash-tab="${tb.id}" aria-selected="${activeTab === tb.id}">
              ${escapeHtml(tb.label)}
            </button>`
            )
            .join('')}
        </nav>

        ${
          statusNotice.text
            ? `<div class="ash-notice is-${statusNotice.kind === 'err' ? 'err' : 'ok'}">${escapeHtml(statusNotice.text)}</div>`
            : ''
        }

        <div class="ash-body">${bodyHtml}</div>
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    dialog.querySelector('#ash-close-btn')?.addEventListener('click', close);

    dialog.querySelectorAll('[data-ash-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.ashTab || 'ai';
        setNotice('', '');
        render();
      });
    });

    // AI Tab bindings
    dialog.querySelector('#ash-provider-select')?.addEventListener('change', (e) => {
      const nextP = e.target.value;
      const spec = APOLLO_PROVIDERS[nextP] || APOLLO_PROVIDERS.gemini;
      draftConfig.provider = nextP;
      draftConfig.model = spec.defaultModel;
      draftConfig.baseUrl = spec.defaultBaseUrl || '';
      scannedLocalModels = [];
      setNotice('', '');
      render();
      if (nextP === 'ollama' || nextP === 'lmstudio') {
        runLocalScan({ silent: true });
      }
    });
    dialog.querySelector('#ash-model-input')?.addEventListener('input', (e) => {
      draftConfig.model = e.target.value;
    });
    dialog.querySelectorAll('[data-ash-pick-model]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftConfig.model = btn.dataset.ashPickModel || '';
        render();
      });
    });
    dialog.querySelector('#ash-baseurl-input')?.addEventListener('input', (e) => {
      draftConfig.baseUrl = e.target.value;
    });
    dialog.querySelector('#ash-apikey-input')?.addEventListener('input', (e) => {
      draftConfig.apiKey = e.target.value;
    });

    dialog.querySelector('#ash-scan-local-btn')?.addEventListener('click', () => {
      runLocalScan({ silent: false });
    });

    dialog.querySelector('#ash-clear-key-btn')?.addEventListener('click', async () => {
      try {
        await clearApolloKey();
        setNotice('ok', lbl('Đã xóa API key khỏi két an toàn.', 'Cleared API key.'));
        await refreshHub({ preserveNotice: true });
        onSettingsChanged?.(hubData?.settings || null);
      } catch (err) {
        setNotice('err', err?.message || 'Error');
        render();
      }
    });

    dialog.querySelector('#ash-test-conn-btn')?.addEventListener('click', async () => {
      setNotice('ok', lbl('Đang kiểm tra kết nối...', 'Testing connection...'));
      render();
      const res = await testApolloConnection(draftConfig);
      setNotice(res.ok ? 'ok' : 'err', res.message || (res.ok ? 'Connected' : 'Failed'));
      render();
    });

    dialog.querySelector('#ash-save-ai-btn')?.addEventListener('click', async () => {
      try {
        await saveApolloConfig(draftConfig);
        draftConfig.apiKey = '';
        setNotice('ok', lbl('Đã lưu cấu hình AI.', 'Saved AI config.'));
        await refreshHub({ preserveNotice: true });
        onSettingsChanged?.(hubData?.settings || null);
      } catch (err) {
        setNotice('err', err?.message || 'Cannot save AI config.');
        render();
      }
    });

    dialog.querySelector('#ash-save-behavior-btn')?.addEventListener('click', async () => {
      const defaultMode = dialog.querySelector('#ash-def-mode')?.value || 'agent';
      const defaultExecutionMode = dialog.querySelector('#ash-def-exec')?.value || 'manual';
      const maxSteps = Number(dialog.querySelector('#ash-max-steps')?.value || 4);
      const autoDailyNotes = Boolean(dialog.querySelector('#ash-auto-daily')?.checked);
      const autoCompaction = Boolean(dialog.querySelector('#ash-auto-compact')?.checked);
      try {
        const saved = await saveApolloSettings({
          assistant: { defaultMode, defaultExecutionMode, maxSteps, autoDailyNotes, autoCompaction }
        });
        if (hubData) hubData.settings = saved;
        setNotice('ok', lbl('Đã lưu hành vi trợ lý.', 'Saved assistant behavior.'));
        onSettingsChanged?.(saved);
        render();
      } catch (err) {
        setNotice('err', err?.message || 'Cannot save behavior.');
        render();
      }
    });

    // Appearance Tab bindings
    dialog.querySelectorAll('[data-ash-theme]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const themeId = btn.dataset.ashTheme;
        applyTheme(themeId);
        try {
          const saved = await saveApolloSettings({ appearance: { theme: themeId } });
          if (hubData) hubData.settings = saved;
          onSettingsChanged?.(saved);
        } catch {}
        render();
      });
    });

    dialog.querySelectorAll('[data-ash-accent]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const accentColor = btn.dataset.ashAccent || '';
        applyCustomAccent(accentColor);
        try {
          const saved = await saveApolloSettings({ appearance: { accentColor } });
          if (hubData) hubData.settings = saved;
          onSettingsChanged?.(saved);
        } catch {}
        render();
      });
    });

    dialog.querySelector('#ash-grid-toggle')?.addEventListener('change', async (e) => {
      const showGrid = Boolean(e.target.checked);
      document.documentElement.setAttribute('data-grid', showGrid ? 'on' : 'off');
      if (showGrid) applyGrid(true);
      try {
        const saved = await saveApolloSettings({ appearance: { showGrid } });
        if (hubData) hubData.settings = saved;
        onSettingsChanged?.(saved);
      } catch {}
    });

    dialog.querySelector('#ash-lang-btn')?.addEventListener('click', async () => {
      const nextLang = toggleLang();
      try {
        const saved = await saveApolloSettings({ appearance: { lang: nextLang } });
        if (hubData) hubData.settings = saved;
        onSettingsChanged?.(saved);
      } catch {}
      render();
    });

    // Memory Tab bindings
    dialog.querySelector('#ash-save-profile-btn')?.addEventListener('click', async () => {
      const text = dialog.querySelector('#ash-user-profile')?.value || '';
      try {
        const mem = await saveApolloUserProfile(text);
        if (hubData) hubData.memory = mem;
        setNotice('ok', lbl('Đã lưu hồ sơ giảng dạy.', 'Saved teacher profile.'));
        render();
      } catch (err) {
        setNotice('err', err?.message || 'Error');
        render();
      }
    });

    dialog.querySelector('#ash-add-mem-btn')?.addEventListener('click', async () => {
      const inp = dialog.querySelector('#ash-new-mem-input');
      const text = inp?.value?.trim() || '';
      if (!text) return;
      try {
        const mem = await addApolloMemory(text, 'general');
        if (hubData) hubData.memory = mem;
        setNotice('ok', lbl('Đã thêm ghi nhớ.', 'Added memory note.'));
        render();
      } catch (err) {
        setNotice('err', err?.message || 'Error');
        render();
      }
    });

    dialog.querySelectorAll('[data-del-mem]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const mem = await deleteApolloMemory(btn.dataset.delMem);
          if (hubData) hubData.memory = mem;
          render();
        } catch {}
      });
    });

    dialog.querySelectorAll('[data-clear-daily]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const daily = await clearApolloDailyNote(btn.dataset.clearDaily);
          if (hubData) hubData.daily = daily;
          render();
        } catch {}
      });
    });

    // Archive & Logs Tab bindings
    dialog.querySelectorAll('[data-restore-ses]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = btn.dataset.restoreSes;
        try {
          await archiveApolloSession(sid, false);
          await refreshHub({ preserveNotice: true });
          setNotice('ok', lbl('Đã khôi phục cuộc trò chuyện.', 'Session restored.'));
          onRestoreSession?.(sid);
          render();
        } catch (err) {
          setNotice('err', err?.message || 'Error');
          render();
        }
      });
    });

    dialog.querySelectorAll('[data-delete-ses]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = btn.dataset.deleteSes;
        try {
          await deleteApolloSession(sid);
          await refreshHub({ preserveNotice: true });
        } catch {}
      });
    });

    dialog.querySelector('#ash-clear-logs-btn')?.addEventListener('click', async () => {
      try {
        await clearApolloActivityLogs();
        if (hubData) hubData.logs = [];
        setNotice('ok', lbl('Đã dọn sạch lịch sử hoạt động.', 'Activity history cleared.'));
        render();
      } catch {}
    });

    // Mail Tab bindings
    dialog.querySelectorAll('[data-mail-acc-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mailAccTab;
        const accounts = hubData?.mailConfig?.accounts || [];
        if (id === '__new__') {
          mailDraft = emptyMailDraft(true);
        } else {
          const hit = accounts.find((a) => a.id === id);
          if (hit) loadAccountIntoMailDraft(hit);
        }
        setNotice('', '');
        render();
      });
    });

    dialog.querySelector('#ash-mail-preset')?.addEventListener('change', (e) => {
      const nextPreset = e.target.value;
      const spec = MAIL_PRESETS[nextPreset] || MAIL_PRESETS.gmail;
      mailDraft.providerPreset = nextPreset;
      mailDraft.imapHost = spec.imapHost;
      mailDraft.imapPort = spec.imapPort;
      mailDraft.smtpHost = spec.smtpHost;
      mailDraft.smtpPort = spec.smtpPort;
      setNotice('', '');
      render();
    });
    dialog.querySelector('#ash-mail-email')?.addEventListener('input', (e) => {
      mailDraft.email = e.target.value;
    });
    dialog.querySelector('#ash-mail-name')?.addEventListener('input', (e) => {
      mailDraft.displayName = e.target.value;
    });
    dialog.querySelector('#ash-mail-pass')?.addEventListener('input', (e) => {
      mailDraft.appPassword = e.target.value;
    });
    dialog.querySelector('#ash-mail-imap-host')?.addEventListener('input', (e) => {
      mailDraft.imapHost = e.target.value;
    });
    dialog.querySelector('#ash-mail-imap-port')?.addEventListener('input', (e) => {
      mailDraft.imapPort = Number(e.target.value) || 993;
    });
    dialog.querySelector('#ash-mail-smtp-host')?.addEventListener('input', (e) => {
      mailDraft.smtpHost = e.target.value;
    });
    dialog.querySelector('#ash-mail-smtp-port')?.addEventListener('input', (e) => {
      mailDraft.smtpPort = Number(e.target.value) || 465;
    });

    dialog.querySelector('#ash-mail-test-btn')?.addEventListener('click', async () => {
      setNotice('ok', lbl('Đang thử kết nối hộp thư...', 'Testing mail connection...'));
      render();
      try {
        const res = await testMailConnection(mailDraft);
        setNotice('ok', res.message || lbl('Kết nối Mail thành công.', 'Mail connected.'));
      } catch (err) {
        setNotice('err', err?.message || lbl('Không thể kết nối hộp thư.', 'Mail test failed.'));
      }
      render();
    });

    dialog.querySelector('#ash-mail-save-btn')?.addEventListener('click', async () => {
      try {
        const saved = await saveMailConfig(mailDraft);
        if (hubData) hubData.mailConfig = saved;
        const targetAcc =
          (saved?.accounts || []).find((a) => a.id === saved?.activeAccountId) || saved;
        loadAccountIntoMailDraft(targetAcc || {});
        setNotice('ok', lbl('Đã lưu cấu hình Mail an toàn.', 'Saved encrypted Mail config.'));
      } catch (err) {
        setNotice('err', err?.message || lbl('Không thể lưu cấu hình Mail.', 'Cannot save Mail config.'));
      }
      render();
    });

    dialog.querySelector('#ash-mail-clear-btn')?.addEventListener('click', async () => {
      try {
        const cleared = await clearMailConfig(mailDraft.accountId || '');
        if (hubData) hubData.mailConfig = cleared;
        mailDraft.accountId = '';
        syncDraftFromHub();
        setNotice('ok', lbl('Đã ngắt kết nối tài khoản Mail.', 'Disconnected Mail account.'));
      } catch {}
      render();
    });
  }

  function renderMailTab() {
    const preset = MAIL_PRESETS[mailDraft.providerPreset] || MAIL_PRESETS.gmail;
    const isCustom = mailDraft.providerPreset === 'custom';
    const guideText = isVi() ? preset.guideVi : preset.guideEn;
    const accounts = Array.isArray(hubData?.mailConfig?.accounts) ? hubData.mailConfig.accounts : [];
    const maxBoxes = Number(hubData?.mailConfig?.maxMailboxes || 2);

    return `
      <div class="ash-panel-section">
        <div class="ash-mail-acc-bar">
          ${accounts
            .map(
              (acc) => `
            <button type="button" class="ash-subtab ${!mailDraft.addNew && mailDraft.accountId === acc.id ? 'is-active' : ''}" data-mail-acc-tab="${escapeHtml(acc.id)}">
              ${escapeHtml(acc.email)}
            </button>`
            )
            .join('')}
          ${
            accounts.length < maxBoxes
              ? `<button type="button" class="ash-subtab ${mailDraft.addNew ? 'is-active' : ''}" data-mail-acc-tab="__new__">+ ${lbl('Add another mailbox', 'Add another mailbox')}</button>`
              : ''
          }
        </div>
        <h3 class="ash-sec-title">${lbl('Kết nối Hộp thư (IMAP / SMTP)', 'Mail Connection (IMAP / SMTP)')}</h3>
        <div class="ash-grid-2">
          <label class="ash-field">
            <span>${lbl('Dịch vụ Mail', 'Mail Provider')}</span>
            <select id="ash-mail-preset" class="ash-input">
              ${Object.values(MAIL_PRESETS)
                .map(
                  (p) =>
                    `<option value="${escapeHtml(p.id)}" ${mailDraft.providerPreset === p.id ? 'selected' : ''}>${escapeHtml(p.label)}</option>`
                )
                .join('')}
            </select>
          </label>
          <label class="ash-field">
            <span>${lbl('Tên hiển thị khi gửi (tùy chọn)', 'Sender Display Name (optional)')}</span>
            <input id="ash-mail-name" class="ash-input" value="${escapeHtml(mailDraft.displayName)}" placeholder="${escapeHtml(lbl('Ví dụ: Thầy Trung IELTS', 'Example: Teacher Trung'))}" />
          </label>
        </div>

        <div class="ash-grid-2">
          <label class="ash-field">
            <span>Email</span>
            <input id="ash-mail-email" type="email" class="ash-input" value="${escapeHtml(mailDraft.email)}" placeholder="${escapeHtml(preset.emailPlaceholder)}" />
          </label>
          <label class="ash-field">
            <span>${lbl('Mật khẩu ứng dụng (App Password)', 'App Password')} ${mailDraft.hasPassword ? `<em class="ash-muted">(${lbl('Đã lưu', 'Saved')})</em>` : ''}</span>
            <input id="ash-mail-pass" type="password" class="ash-input" value="${escapeHtml(mailDraft.appPassword)}" placeholder="${escapeHtml(preset.passPlaceholder)}" autocomplete="off" />
          </label>
        </div>

        ${
          isCustom
            ? `
          <div class="ash-grid-2">
            <label class="ash-field">
              <span>IMAP Host</span>
              <input id="ash-mail-imap-host" class="ash-input" value="${escapeHtml(mailDraft.imapHost)}" placeholder="imap.yourdomain.com" />
            </label>
            <label class="ash-field">
              <span>IMAP Port</span>
              <input id="ash-mail-imap-port" type="number" class="ash-input" value="${escapeHtml(String(mailDraft.imapPort || 993))}" />
            </label>
          </div>
          <div class="ash-grid-2">
            <label class="ash-field">
              <span>SMTP Host</span>
              <input id="ash-mail-smtp-host" class="ash-input" value="${escapeHtml(mailDraft.smtpHost)}" placeholder="smtp.yourdomain.com" />
            </label>
            <label class="ash-field">
              <span>SMTP Port</span>
              <input id="ash-mail-smtp-port" type="number" class="ash-input" value="${escapeHtml(String(mailDraft.smtpPort || 465))}" />
            </label>
          </div>`
            : `<p class="ash-muted">${escapeHtml(preset.imapHost)}:${preset.imapPort} / ${escapeHtml(preset.smtpHost)}:${preset.smtpPort}</p>`
        }

        <div class="ash-mail-guide">
          <pre>${escapeHtml(guideText)}</pre>
        </div>

        <div class="ash-btn-row">
          <button type="button" class="ctrl-btn" id="ash-mail-test-btn">${lbl('Thử kết nối', 'Test Connection')}</button>
          <button type="button" class="ctrl-btn is-active" id="ash-mail-save-btn">${lbl('Lưu cấu hình Mail', 'Save Mail Config')}</button>
          ${
            mailDraft.configured
              ? `<button type="button" class="ctrl-btn ctrl-btn-danger" id="ash-mail-clear-btn">${lbl('Ngắt kết nối', 'Disconnect')}</button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    isOpen = false;
  });

  function open(initialTab = 'ai', opts = {}) {
    activeTab = ['ai', 'mail', 'appearance', 'memory', 'archive'].includes(initialTab) ? initialTab : 'ai';
    forceAddNewMail = Boolean(opts?.addNewMail);
    if (!dialog.isConnected) document.body.appendChild(dialog);
    if (!dialog.open) dialog.showModal();
    isOpen = true;
    refreshHub();
  }

  function close() {
    if (dialog.open) dialog.close();
    isOpen = false;
  }

  function destroy() {
    close();
    dialog.remove();
  }

  return {
    open,
    close,
    destroy,
    isOpen: () => isOpen
  };
}
