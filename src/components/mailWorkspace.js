import { settingsGearSvg } from '../lib/settingsIcon.js';
import DOMPurify from 'dompurify';
import { escapeHtml } from '../lib/markdown.js';
import { getLang } from '../lib/i18n.js';
import { addTodo, getTodayIsoDate } from '../lib/todos.js';
import { streamApolloAgent } from '../lib/apolloAgentClient.js';
import { markdownToSafeHtml, safeSetHTML, sanitizeNoDashes } from '../lib/apolloSanitizer.js';
import {
  archiveMailMessage,
  deleteMailDraft,
  deleteMailMessage,
  deleteScheduledEmail,
  downloadMailAttachment,
  getMailConfig,
  listMailDrafts,
  listMailMessages,
  listScheduledEmails,
  readMailMessage,
  runMailAiAssist,
  saveMailDraft,
  scheduleEmail,
  sendMailMessage,
  sendScheduledNow,
  setMailRead,
  switchMailAccount
} from '../lib/mailClient.js';

const MAIL_ICONS = {
  compose:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3.2 12.8 6.5M3.2 12.8l.7-3L10.8 2.9a1.4 1.4 0 0 1 2 2L5.9 11.8l-2.7 1Z"/></svg>',
  clip:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 7.4 7.3 12.3a3 3 0 0 1-4.2-4.2l5.4-5.4a2 2 0 1 1 2.8 2.8L6 10.8a1 1 0 1 1-1.4-1.4l4.5-4.5"/></svg>',
  spark:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 2 9.4 6.1 13.5 7.5 9.4 8.9 8 13 6.6 8.9 2.5 7.5 6.6 6.1 8 2Z"/></svg>',
  reply:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 4.5 2.5 8l3.7 3.5"/><path d="M3 8h6.4a4.1 4.1 0 0 1 4.1 4.1V13"/></svg>',
  archive:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.6" width="11.6" height="3" rx="0.8"/><path d="M3.2 5.6v7.2a1 1 0 0 0 1 1h7.6a1 1 0 0 0 1-1V5.6M6.5 8.6h3"/></svg>',
  unread:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="3.5" width="11.6" height="9" rx="1.6"/><path d="m2.8 4.6 5.2 3.8 5.2-3.8"/></svg>',
  task:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="11" height="11" rx="2.2"/><path d="m5.3 8.1 1.8 1.8 3.6-3.7"/></svg>',
  refresh:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4.8A5.4 5.4 0 1 0 13.4 9.5"/><path d="M13.2 2.4v2.6h-2.6"/></svg>',
  settings:
    settingsGearSvg(),
  trash:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 4.2h10.4M6 4.2V2.8a.6.6 0 0 1 .6-.6h2.8a.6.6 0 0 1 .6.6v1.4M4.4 4.2l.7 8.4a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.7-8.4"/></svg>',
  chevron:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 6.2 3.5 3.6 3.5-3.6"/></svg>',
  undo:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.2 2.6 7l2.9 2.8"/><path d="M3 7h6.4a3.6 3.6 0 1 1 0 7H7.2"/></svg>',
  close:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8"/></svg>',
  bold:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 3.2h4.2a2.4 2.4 0 0 1 0 4.8H4.5V3.2Zm0 4.8h4.7a2.5 2.5 0 0 1 0 5H4.5V8Z"/></svg>',
  italic:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 3.2h4.6M4.6 12.8h4.6M9.4 3.2 6.6 12.8"/></svg>',
  underline:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 3.2v4.6a3.5 3.5 0 0 0 7 0V3.2M3.5 13.2h9"/></svg>',
  strike:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5.2c0-1.2-1.2-2-2.9-2-1.7 0-2.8.8-2.8 2 0 .9.6 1.5 1.9 1.9M5 10.9c.2 1.2 1.4 2 3.1 2 1.8 0 3-.8 3-2.1 0-.7-.4-1.2-1.1-1.6M2.8 8h10.4"/></svg>',
  clear:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 3.3 6.2 6.2-3 3H5.1L2.7 10l3.8-6.7Z"/><path d="M8.8 12.5h4.6"/></svg>',
  alignLeft:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M2.5 4h11M2.5 6.8h7.5M2.5 9.6h11M2.5 12.4h7.5"/></svg>',
  alignCenter:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M2.5 4h11M4.3 6.8h7.4M2.5 9.6h11M4.3 12.4h7.4"/></svg>',
  alignRight:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M2.5 4h11M6 6.8h7.5M2.5 9.6h11M6 12.4h7.5"/></svg>',
  bulletList:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><circle cx="3.2" cy="4.2" r=".8" fill="currentColor" stroke="none"/><circle cx="3.2" cy="8" r=".8" fill="currentColor" stroke="none"/><circle cx="3.2" cy="11.8" r=".8" fill="currentColor" stroke="none"/><path d="M6.2 4.2h7M6.2 8h7M6.2 11.8h7"/></svg>',
  orderedList:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 3.5h1.2v3M2.4 9.5c.3-.5 1.4-.5 1.5.3 0 .8-1.5 1.3-1.5 2.1h1.6M6.5 4.5h6.8M6.5 8h6.8M6.5 11.5h6.8"/></svg>',
  outdent:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4h11M7.5 6.8h6M7.5 9.6h6M2.5 12.4h11M4.8 6.4 2.5 8l2.3 1.6"/></svg>',
  indent:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4h11M7.5 6.8h6M7.5 9.6h6M2.5 12.4h11M2.5 6.4 4.8 8l-2.3 1.6"/></svg>'
};

const AVATAR_TONES = [
  { bg: 'rgba(198, 12, 48, 0.12)', fg: '#B91C1C' },
  { bg: 'rgba(29, 78, 216, 0.12)', fg: '#1D4ED8' },
  { bg: 'rgba(15, 118, 110, 0.12)', fg: '#0F766E' },
  { bg: 'rgba(180, 83, 9, 0.12)', fg: '#B45309' },
  { bg: 'rgba(126, 34, 206, 0.12)', fg: '#7E22CE' }
];

function avatarProps(name = '') {
  const clean = String(name || '?').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  const initials = parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : (clean.slice(0, 2) || '?').toUpperCase();
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) hash = (hash * 31 + clean.charCodeAt(i)) | 0;
  const tone = AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
  return { initials, style: `background:${tone.bg};color:${tone.fg};` };
}

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (!Number.isFinite(n) || n <= 0) return '0 KB';
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}

function plainTextToComposeHtml(text) {
  const raw = String(text || '').replace(/\r\n/g, '\n');
  if (!raw.trim()) return '';
  return raw
    .split('\n')
    .map((line) => (line ? `<div>${escapeHtml(line)}</div>` : '<div><br></div>'))
    .join('');
}

function estimateComposeSizeBytes(c) {
  if (!c) return 0;
  const textLen = new TextEncoder().encode(`${c.body || ''}${c.bodyHtml || ''}${c.quotedText || ''}`).length;
  const attLen = (c.attachments || []).reduce((sum, a) => sum + (Number(a?.size) || 0), 0);
  return textLen + attLen;
}

function formatMailDate(iso) {
  if (!iso) return '';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleString(getLang() === 'vi' ? 'vi-VN' : 'en-GB', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '';
  }
}

function defaultScheduleInputValue() {
  const dt = new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const comma = res.indexOf(',');
      resolve({
        filename: file.name,
        contentType: file.type || 'application/octet-stream',
        size: file.size || 0,
        contentBase64: comma >= 0 ? res.slice(comma + 1) : res
      });
    };
    reader.onerror = () => reject(new Error('Cannot read selected file.'));
    reader.readAsDataURL(file);
  });
}

function shouldHideReplyWithApollo(msg) {
  if (!msg) return true;
  if (msg.isAutomated) return true;
  const sender = `${msg.fromEmail || ''} ${msg.from || ''}`;
  return /no[-_.]?reply|do[-_.]?not[-_.]?reply|mailer-daemon|postmaster|notifications?@|newsletter@|promo(tions)?@|marketing@|noreply/i.test(
    sender
  );
}

export function mountMailWorkspace(containerEl, { onOpenMailSettings, onAskApollo } = {}) {
  let unmounted = false;
  let config = null;
  let activeFolder = 'inbox'; // inbox | sent | drafts | scheduled | archive
  let messages = [];
  let drafts = [];
  let scheduled = [];
  let imapDrafts = [];
  let imapScheduled = [];
  let inboxCount = 0;
  let selectedUid = null;
  let selectedLocalId = '';
  let activeMessage = null;
  let unreadOnly = false;
  let searchQ = '';
  let loadingList = false;
  let loadingMsg = false;
  let composeState = null; // { id, to, subject, body, prevBody, inReplyTo, attachments, scheduleEnabled, sendAtLocal, busy }
  let notice = { kind: '', text: '' };
  let switcherOpen = false;
  let busyAction = ''; // 'sum' | 'reply' | 'polish' | ''
  const summaryCache = new Map();
  let drawerOpen = false;
  let drawerMessages = [];
  let drawerStreaming = false;
  let drawerAbort = null;
  let drawerSessionId = '';
  let drawerInput = '';

  const isVi = () => getLang() === 'vi';
  const lbl = (vi, en) => (isVi() ? vi : en);
  const summaryKey = (msg) => (msg ? `${config?.email || 'default'}:${activeFolder}:${msg.uid}` : '');

  function setNotice(kind, text) {
    notice = { kind, text: sanitizeNoDashes(text || '') };
  }

  function openCompose({
    id = '',
    to = '',
    toName = '',
    cc = '',
    subject = '',
    body = '',
    bodyHtml = '',
    prevBody = '',
    inReplyTo = '',
    quotedMeta = '',
    quotedText = ''
  } = {}) {
    composeState = {
      id,
      to,
      toName,
      cc,
      subject,
      body,
      bodyHtml: bodyHtml || plainTextToComposeHtml(body),
      prevBody,
      inReplyTo,
      quotedMeta,
      quotedText,
      editingTo: !String(to || '').trim(),
      attachments: [],
      scheduleEnabled: false,
      sendAtLocal: defaultScheduleInputValue(),
      busy: false
    };
    setNotice('', '');
    render();
  }

  async function refreshLocalQueues() {
    try {
      const [drf, sch] = await Promise.all([listMailDrafts(), listScheduledEmails()]);
      drafts = drf;
      scheduled = sch;
    } catch {}
  }

  async function loadFolder({ refresh = false } = {}) {
    loadingList = true;
    setNotice('', '');
    render();
    try {
      config = await getMailConfig();
      await refreshLocalQueues();
      if (!config?.configured) {
        messages = [];
        activeMessage = null;
        return;
      }

      if (activeFolder === 'drafts') {
        imapDrafts = await listMailMessages({ folder: 'drafts', q: searchQ, limit: 20, refresh }).catch(() => []);
        if (selectedLocalId && drafts.some((d) => d.id === selectedLocalId)) {
          const d = drafts.find((x) => x.id === selectedLocalId);
          if (d) openCompose(d);
        } else if (selectedUid && imapDrafts.some((m) => Number(m.uid) === Number(selectedUid))) {
          await loadImapDraftIntoCompose(selectedUid);
        } else if (drafts[0]) {
          selectedLocalId = drafts[0].id;
          selectedUid = null;
          openCompose(drafts[0]);
        } else if (imapDrafts[0]) {
          selectedLocalId = '';
          selectedUid = imapDrafts[0].uid;
          await loadImapDraftIntoCompose(selectedUid);
        } else {
          selectedLocalId = '';
          selectedUid = null;
          composeState = null;
        }
        return;
      }

      if (activeFolder === 'scheduled') {
        composeState = null;
        imapScheduled = await listMailMessages({ folder: 'scheduled', q: searchQ, limit: 50, refresh }).catch(() => []);
        if (selectedLocalId && scheduled.some((s) => s.id === selectedLocalId)) {
          selectedUid = null;
        } else if (selectedUid && imapScheduled.some((m) => Number(m.uid) === Number(selectedUid))) {
          selectedLocalId = '';
          await loadSingleImap(selectedUid);
        } else if (scheduled[0]) {
          selectedLocalId = scheduled[0].id;
          selectedUid = null;
          activeMessage = null;
        } else if (imapScheduled[0]) {
          selectedLocalId = '';
          selectedUid = imapScheduled[0].uid;
          await loadSingleImap(selectedUid);
        } else {
          selectedLocalId = '';
          selectedUid = null;
          activeMessage = null;
        }
        return;
      }

      composeState = null;
      messages = await listMailMessages({
        folder: activeFolder,
        unreadOnly: activeFolder === 'inbox' ? unreadOnly : false,
        q: searchQ,
        limit: 24,
        refresh
      });
      if (activeFolder === 'inbox' && !searchQ && !unreadOnly) {
        inboxCount = messages.length;
      }
      if (!selectedUid || !messages.some((m) => Number(m.uid) === Number(selectedUid))) {
        selectedUid = messages[0]?.uid || null;
      }
      if (activeFolder === 'inbox') {
        Promise.all([
          listMailMessages({ folder: 'drafts', limit: 20, refresh: false }).catch(() => []),
          listMailMessages({ folder: 'scheduled', limit: 50, refresh: false }).catch(() => [])
        ]).then(([drList, scList]) => {
          if (!unmounted) {
            imapDrafts = drList;
            imapScheduled = scList;
            render();
          }
        }).catch(() => {});
      }
      if (selectedUid) {
        loadSingleImap(selectedUid);
      } else {
        activeMessage = null;
      }
    } catch (err) {
      setNotice('err', err?.message || lbl('Không thể tải hộp thư.', 'Cannot load mailbox.'));
    } finally {
      loadingList = false;
      if (!unmounted) render();
    }
  }

  async function loadImapDraftIntoCompose(uid) {
    selectedUid = uid;
    selectedLocalId = '';
    loadingMsg = true;
    render();
    try {
      const dr = await readMailMessage(uid, 'drafts');
      openCompose({
        to: dr?.to || '',
        subject: dr?.subject === '(No subject)' ? '' : (dr?.subject || ''),
        body: dr?.textClean || '',
        inReplyTo: dr?.messageId || ''
      });
    } catch (err) {
      setNotice('err', err?.message || lbl('Không mở được thư nháp.', 'Cannot open draft.'));
    } finally {
      loadingMsg = false;
      if (!unmounted) render();
    }
  }

  async function loadSingleImap(uid) {
    selectedUid = uid;
    composeState = null;
    loadingMsg = true;
    render();
    try {
      activeMessage = await readMailMessage(uid, activeFolder);
      const item = messages.find((m) => Number(m.uid) === Number(uid));
      if (item) item.unread = false;
    } catch (err) {
      activeMessage = null;
      setNotice('err', err?.message || lbl('Không đọc được nội dung thư.', 'Cannot read email.'));
    } finally {
      loadingMsg = false;
      if (!unmounted) render();
    }
  }

  function renderLeftListHtml() {
    if (activeFolder === 'drafts') {
      const qLow = searchQ.toLowerCase();
      const localList = drafts.filter((d) => !qLow || `${d.to} ${d.subject} ${d.body}`.toLowerCase().includes(qLow));
      const serverList = imapDrafts.filter((m) => !qLow || `${m.toEmail} ${m.subject}`.toLowerCase().includes(qLow));
      if (localList.length === 0 && serverList.length === 0) {
        return `<div class="mail-ws-empty"><p>${escapeHtml(lbl('Chưa có thư nháp nào.', 'No drafts yet.'))}</p></div>`;
      }
      const localHtml = localList
        .map((d) => {
          const av = avatarProps(d.to || 'Draft');
          return `
          <button type="button" role="listitem" class="mail-ws-item ${selectedLocalId === d.id ? 'is-active' : ''}" data-draft-id="${escapeHtml(d.id)}">
            <span class="mail-ws-avatar" style="${av.style}">${escapeHtml(av.initials)}</span>
            <div class="mail-ws-item-body">
              <div class="mail-ws-item-top">
                <strong>${escapeHtml(d.to || lbl('(Chưa nhập người nhận)', '(No recipient)'))}</strong>
                <span class="mail-ws-item-meta">${escapeHtml(formatMailDate(d.updatedAt))}</span>
              </div>
              <div class="mail-ws-item-sub">${escapeHtml(d.subject || lbl('(Không tiêu đề)', '(No subject)'))}</div>
            </div>
          </button>`;
        })
        .join('');
      const serverHtml = serverList
        .map((m) => {
          const party = m.toEmail || m.fromEmail || 'Gmail Draft';
          const av = avatarProps(party);
          return `
          <button type="button" role="listitem" class="mail-ws-item ${Number(selectedUid) === Number(m.uid) && !selectedLocalId ? 'is-active' : ''}" data-imap-draft-uid="${m.uid}">
            <span class="mail-ws-avatar" style="${av.style}">${escapeHtml(av.initials)}</span>
            <div class="mail-ws-item-body">
              <div class="mail-ws-item-top">
                <strong>${escapeHtml(party)}</strong>
                <span class="mail-ws-item-meta">${escapeHtml(formatMailDate(m.date))}</span>
              </div>
              <div class="mail-ws-item-addr">Gmail Draft</div>
              <div class="mail-ws-item-sub">${escapeHtml(m.subject || '(No subject)')}</div>
            </div>
          </button>`;
        })
        .join('');
      return localHtml + serverHtml;
    }

    if (activeFolder === 'scheduled') {
      const qLow = searchQ.toLowerCase();
      const localList = scheduled.filter((s) => !qLow || `${s.to} ${s.subject}`.toLowerCase().includes(qLow));
      const serverList = imapScheduled.filter((m) => !qLow || `${m.toEmail} ${m.subject}`.toLowerCase().includes(qLow));
      if (localList.length === 0 && serverList.length === 0) {
        return `<div class="mail-ws-empty"><p>${escapeHtml(lbl('Chưa có thư hẹn giờ gửi.', 'No scheduled emails yet.'))}</p></div>`;
      }
      const localHtml = localList
        .map((s) => {
          const av = avatarProps(s.to);
          const badgeLbl = s.status === 'sent' ? lbl('Đã gửi', 'Sent') : s.status === 'failed' ? lbl('Lỗi', 'Failed') : lbl('Chờ gửi', 'Pending');
          return `
          <button type="button" role="listitem" class="mail-ws-item ${selectedLocalId === s.id ? 'is-active' : ''}" data-sched-id="${escapeHtml(s.id)}">
            <span class="mail-ws-avatar" style="${av.style}">${escapeHtml(av.initials)}</span>
            <div class="mail-ws-item-body">
              <div class="mail-ws-item-top">
                <strong>${escapeHtml(s.to)}</strong>
                <span class="mail-ws-status is-${escapeHtml(s.status || 'pending')}">${escapeHtml(badgeLbl)}</span>
              </div>
              <div class="mail-ws-item-sub">${escapeHtml(s.subject)}</div>
              <div class="mail-ws-item-addr">${escapeHtml(formatMailDate(s.sendAtIso))}</div>
            </div>
          </button>`;
        })
        .join('');
      const serverHtml = serverList
        .map((m) => {
          const party = m.toEmail || m.fromEmail || 'Gmail Scheduled';
          const av = avatarProps(party);
          return `
          <button type="button" role="listitem" class="mail-ws-item ${Number(selectedUid) === Number(m.uid) && !selectedLocalId ? 'is-active' : ''}" data-imap-sched-uid="${m.uid}">
            <span class="mail-ws-avatar" style="${av.style}">${escapeHtml(av.initials)}</span>
            <div class="mail-ws-item-body">
              <div class="mail-ws-item-top">
                <strong>${escapeHtml(party)}</strong>
                <span class="mail-ws-status is-pending">Gmail</span>
              </div>
              <div class="mail-ws-item-sub">${escapeHtml(m.subject || '(No subject)')}</div>
              <div class="mail-ws-item-addr">${escapeHtml(formatMailDate(m.date))}</div>
            </div>
          </button>`;
        })
        .join('');
      return localHtml + serverHtml;
    }

    if (messages.length === 0) {
      return `<div class="mail-ws-empty"><p>${escapeHtml(loadingList ? lbl('Đang tải thư...', 'Loading...') : lbl('Không có thư nào phù hợp.', 'No messages found.'))}</p></div>`;
    }

    return messages
      .map((m) => {
        const displayParty = activeFolder === 'sent' ? (m.toEmail || m.from || 'Sent') : (m.from || m.fromEmail || 'Unknown');
        const av = avatarProps(displayParty);
        return `
        <button type="button" role="listitem" class="mail-ws-item ${Number(selectedUid) === Number(m.uid) ? 'is-active' : ''} ${m.unread ? 'is-unread' : ''}" data-mail-uid="${m.uid}">
          <span class="mail-ws-avatar" style="${av.style}">${escapeHtml(av.initials)}</span>
          <div class="mail-ws-item-body">
            <div class="mail-ws-item-top">
              <strong>${escapeHtml(displayParty)}</strong>
              <span class="mail-ws-item-meta">
                ${m.hasAttachments ? `<i class="mail-ws-clip" title="${escapeHtml(lbl('Có tệp đính kèm', 'Has attachments'))}">${MAIL_ICONS.clip}</i>` : ''}
                <span>${escapeHtml(formatMailDate(m.date))}</span>
              </span>
            </div>
            <div class="mail-ws-item-addr">${escapeHtml(activeFolder === 'sent' ? (m.toEmail || '') : (m.fromEmail || ''))}</div>
            <div class="mail-ws-item-sub">${escapeHtml(m.subject || '(No subject)')}</div>
          </div>
        </button>`;
      })
      .join('');
  }

  function renderComposeHtml() {
    const c = composeState;
    const busy = c.busy ? 'disabled' : '';
    const activeAcc = (config?.accounts || []).find((a) => a.id === config?.activeAccountId) || config?.accounts?.[0] || config || {};
    const fromDisplay = activeAcc.displayName
      ? `${activeAcc.displayName} - ${activeAcc.email || ''}`
      : (activeAcc.email || '');
    const safeEditorHtml = DOMPurify.sanitize(c.bodyHtml || '', { USE_PROFILES: { html: true } });
    const sizeText = formatBytes(estimateComposeSizeBytes(c));

    return `
      <div class="mail-ws-compose is-hairline">
        <div class="mail-comp-rows">
          <div class="mail-comp-row is-to">
            <span class="mail-comp-label">To:</span>
            <div class="mail-comp-row-val">
              ${
                c.to && !c.editingTo
                  ? `<button type="button" class="mail-comp-recip-chip" id="mail-comp-recip-chip" title="${escapeHtml(c.to)}" ${busy}>
                      <span>${escapeHtml(c.toName || c.to)}</span>
                      <span class="mail-comp-chip-chev">▾</span>
                    </button>`
                  : `<input type="email" id="mail-comp-to" class="mail-comp-line-input" value="${escapeHtml(c.to)}" placeholder="student@gmail.com" ${busy} />`
              }
            </div>
            <button type="button" class="mail-comp-close-x" id="mail-comp-close" ${busy} title="${escapeHtml(lbl('Đóng', 'Close'))}" aria-label="${escapeHtml(lbl('Đóng', 'Close'))}">×</button>
          </div>

          <div class="mail-comp-row">
            <span class="mail-comp-label">Cc:</span>
            <input type="text" id="mail-comp-cc" class="mail-comp-line-input" value="${escapeHtml(c.cc || '')}" placeholder="cc@example.com" ${busy} />
          </div>

          <div class="mail-comp-row">
            <span class="mail-comp-label">Subject:</span>
            <input type="text" id="mail-comp-sub" class="mail-comp-line-input is-subject" value="${escapeHtml(c.subject)}" placeholder="${escapeHtml(lbl('Tiêu đề email...', 'Email subject...'))}" ${busy} />
          </div>

          <div class="mail-comp-row is-static">
            <span class="mail-comp-label">From:</span>
            <span class="mail-comp-from-val">${escapeHtml(fromDisplay)}</span>
          </div>

          <div class="mail-comp-row is-meta">
            <span>Message Size: <strong id="mail-comp-size-val">${escapeHtml(sizeText)}</strong></span>
          </div>
        </div>

        <div class="mail-comp-toolbar" role="toolbar" aria-label="Formatting">
          <select id="mail-fmt-block" class="mail-fmt-select" title="${escapeHtml(lbl('Kiểu đoạn', 'Paragraph style'))}" ${busy}>
            <option value="P">Body</option>
            <option value="H2">Heading</option>
            <option value="H3">Subheading</option>
          </select>

          <select id="mail-fmt-size" class="mail-fmt-select is-size" title="${escapeHtml(lbl('Cỡ chữ', 'Text size'))}" ${busy}>
            <option value="13">13</option>
            <option value="14" selected>14</option>
            <option value="15">15</option>
            <option value="16">16</option>
            <option value="18">18</option>
            <option value="20">20</option>
          </select>

          <label class="mail-fmt-color-btn" title="${escapeHtml(lbl('Màu chữ', 'Text color'))}">
            <span class="mail-fmt-color-swatch" id="mail-fmt-color-swatch"></span>
            <input type="color" id="mail-fmt-color" value="#1C1B19" ${busy} />
          </label>

          <button type="button" class="mail-fmt-btn" data-fmt-cmd="removeFormat" title="${escapeHtml(lbl('Xóa định dạng', 'Clear formatting'))}" ${busy}>${MAIL_ICONS.clear}</button>

          <div class="mail-fmt-seg">
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="bold" title="Bold" ${busy}>${MAIL_ICONS.bold}</button>
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="italic" title="Italic" ${busy}>${MAIL_ICONS.italic}</button>
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="underline" title="Underline" ${busy}>${MAIL_ICONS.underline}</button>
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="strikeThrough" title="Strikethrough" ${busy}>${MAIL_ICONS.strike}</button>
          </div>

          <div class="mail-fmt-seg">
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="justifyLeft" title="Align Left" ${busy}>${MAIL_ICONS.alignLeft}</button>
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="justifyCenter" title="Align Center" ${busy}>${MAIL_ICONS.alignCenter}</button>
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="justifyRight" title="Align Right" ${busy}>${MAIL_ICONS.alignRight}</button>
          </div>

          <div class="mail-fmt-seg">
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="insertUnorderedList" title="Bulleted List" ${busy}>${MAIL_ICONS.bulletList}</button>
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="insertOrderedList" title="Numbered List" ${busy}>${MAIL_ICONS.orderedList}</button>
          </div>

          <div class="mail-fmt-seg">
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="outdent" title="Decrease Indent" ${busy}>${MAIL_ICONS.outdent}</button>
            <button type="button" class="mail-fmt-btn" data-fmt-cmd="indent" title="Increase Indent" ${busy}>${MAIL_ICONS.indent}</button>
          </div>

          <label class="mail-fmt-btn mail-fmt-attach-btn" title="${escapeHtml(lbl('Đính kèm tối đa 5 tệp (10MB)', 'Attach up to 5 files (10MB)'))}">
            <span class="mail-ws-ico-sm">${MAIL_ICONS.clip}</span>
            <input type="file" id="mail-comp-files" multiple hidden ${busy} />
          </label>
        </div>

        <div class="mail-comp-editor-wrap">
          <div
            id="mail-comp-editor"
            class="mail-comp-editor"
            contenteditable="${c.busy ? 'false' : 'true'}"
            data-placeholder="${escapeHtml(lbl('Nhập nội dung email...', 'Write your message...'))}"
          >${safeEditorHtml}</div>

          ${
            c.quotedText
              ? `<div class="mail-comp-quoted">
                  <div class="mail-comp-quoted-meta">${escapeHtml(c.quotedMeta || '')}</div>
                  <div class="mail-comp-quoted-body">${escapeHtml(c.quotedText)}</div>
                </div>`
              : ''
          }
        </div>

        ${
          (c.attachments || []).length > 0
            ? `<div class="mail-ws-att-chips">
                ${(c.attachments || [])
                  .map(
                    (att, i) => `
                  <span class="mail-ws-att-chip">
                    <span>${escapeHtml(att.filename)}</span>
                    <small>${escapeHtml(formatBytes(att.size))}</small>
                    <button type="button" data-comp-del-att="${i}" aria-label="Remove">×</button>
                  </span>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        <div class="mail-comp-footer">
          <div class="mail-ws-comp-schedule">
            <label class="mail-ws-check">
              <input type="checkbox" id="mail-comp-sched-chk" ${c.scheduleEnabled ? 'checked' : ''} ${busy} />
              <span>${escapeHtml(lbl('Hẹn giờ gửi (Schedule Send)', 'Schedule send time'))}</span>
            </label>
            ${
              c.scheduleEnabled
                ? `<input type="datetime-local" id="mail-comp-sched-dt" class="ash-input mail-ws-dt-input" value="${escapeHtml(c.sendAtLocal)}" ${busy} />`
                : ''
            }
          </div>

          <div class="mail-ws-comp-actions">
            <div class="mail-ws-comp-left-acts">
              <button type="button" class="ctrl-btn" id="mail-comp-save-draft" ${busy}>${escapeHtml(lbl('Lưu nháp', 'Save Draft'))}</button>
              ${
                c.id
                  ? `<button type="button" class="ctrl-btn ctrl-btn-danger" id="mail-comp-del-draft" ${busy}>${escapeHtml(lbl('Xóa nháp', 'Delete Draft'))}</button>`
                  : ''
              }
            </div>
            <div class="mail-ws-comp-right-acts">
              ${
                c.prevBody
                  ? `<button type="button" class="ctrl-btn" id="mail-comp-undo-polish" ${busy} title="${escapeHtml(lbl('Hoàn tác về bản trước', 'Undo Polish'))}">${MAIL_ICONS.undo}<span>Undo</span></button>`
                  : ''
              }
              <button type="button" class="ctrl-btn" id="mail-comp-apollo-polish" ${busy || busyAction === 'polish' ? 'disabled' : ''}>${busyAction === 'polish' ? escapeHtml(lbl('Apollo đang viết...', 'Polishing...')) : escapeHtml(lbl('Nhờ Apollo viết mượt hơn', 'Polish with Apollo'))}</button>
              <button type="button" class="ctrl-btn is-active" id="mail-comp-send" ${busy}>
                ${
                  c.busy
                    ? '...'
                    : c.scheduleEnabled
                      ? escapeHtml(lbl('Đặt lịch gửi', 'Schedule Send'))
                      : escapeHtml(lbl('Gửi ngay', 'Send Now'))
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderScheduledDetailHtml() {
    const item = scheduled.find((s) => s.id === selectedLocalId);
    if (!item) {
      return `<div class="mail-ws-empty"><p>${escapeHtml(lbl('Chọn 1 thư hẹn giờ bên trái để xem.', 'Select a scheduled email on the left.'))}</p></div>`;
    }
    const av = avatarProps(item.to);
    return `
      <div class="mail-ws-detail-wrap">
        <div class="mail-ws-action-bar">
          <span class="mail-ws-status is-${escapeHtml(item.status || 'pending')}">${escapeHtml(item.status === 'sent' ? lbl('Đã gửi', 'Sent') : item.status === 'failed' ? lbl('Lỗi gửi', 'Failed') : lbl('Đang chờ giờ gửi', 'Scheduled'))}</span>
          <div class="mail-ws-action-group">
            ${item.status === 'pending' ? `<button type="button" class="ctrl-btn is-active" id="mail-sched-send-now">${escapeHtml(lbl('Gửi ngay lập tức', 'Send Now'))}</button>` : ''}
            <button type="button" class="ctrl-btn ctrl-btn-danger" id="mail-sched-cancel">${escapeHtml(item.status === 'pending' ? lbl('Hủy lịch gửi', 'Cancel Schedule') : lbl('Xóa bản ghi', 'Delete'))}</button>
          </div>
        </div>
        <div class="mail-ws-reader-head">
          <div class="mail-ws-sender-row">
            <span class="mail-ws-avatar is-lg" style="${av.style}">${escapeHtml(av.initials)}</span>
            <div>
              <strong>${escapeHtml(item.to)}</strong>
              <div class="mail-ws-reader-meta">${escapeHtml(lbl('Giờ gửi dự kiến:', 'Scheduled for:'))} ${escapeHtml(formatMailDate(item.sendAtIso))}</div>
            </div>
          </div>
        </div>
        <h4 class="mail-ws-subject">${escapeHtml(item.subject)}</h4>
        ${item.error ? `<div class="mail-ws-err">${escapeHtml(item.error)}</div>` : ''}
        <pre class="mail-ws-plain">${escapeHtml(item.body)}</pre>
      </div>
    `;
  }

  function renderRightPaneHtml() {
    if (composeState) return renderComposeHtml();
    if (activeFolder === 'scheduled' && selectedLocalId) return renderScheduledDetailHtml();
    if (activeFolder === 'drafts') {
      return `<div class="mail-ws-empty"><p>${escapeHtml(lbl('Chọn 1 thư nháp bên trái hoặc bấm Soạn thư.', 'Select a draft on the left or click Compose.'))}</p></div>`;
    }
    if (loadingMsg) {
      return `<div class="mail-ws-empty"><p>${escapeHtml(lbl('Đang mở nội dung thư...', 'Opening email...'))}</p></div>`;
    }
    if (!activeMessage) {
      return `<div class="mail-ws-empty"><p>${escapeHtml(lbl('Chọn 1 thư bên trái để đọc.', 'Select an email on the left to read.'))}</p></div>`;
    }
    const av = avatarProps(activeMessage.from || activeMessage.fromEmail);
    const hideAiReply = shouldHideReplyWithApollo(activeMessage);
    const activeSummary = summaryCache.get(summaryKey(activeMessage)) || null;
    return `
      <div class="mail-ws-detail-wrap">
        <div class="mail-ws-reader-tools">
          <div class="mail-ws-reader-tools-pill" role="group" aria-label="${escapeHtml(lbl('Thao tác với thư', 'Email actions'))}">
            <button type="button" class="mail-ws-ico-btn ${activeSummary ? 'is-active' : ''}" id="mail-ws-ask-sum"
              ${busyAction === 'sum' ? 'disabled' : ''} title="${escapeHtml(lbl('Tóm tắt với Apollo', 'Summarize with Apollo'))}"
              aria-label="${escapeHtml(lbl('Tóm tắt với Apollo', 'Summarize with Apollo'))}" aria-expanded="${Boolean(activeSummary)}" aria-busy="${busyAction === 'sum'}">
              ${MAIL_ICONS.spark}<span class="mail-ws-reader-tool-label">${busyAction === 'sum' ? '...' : escapeHtml(lbl('Tóm tắt', 'Summarize'))}</span>
            </button>
            ${
              hideAiReply
                ? ''
                : `<button type="button" class="mail-ws-ico-btn" id="mail-ws-ask-reply" ${busyAction === 'reply' ? 'disabled' : ''}
                    title="${escapeHtml(lbl('Trả lời với Apollo', 'Reply with Apollo'))}" aria-label="${escapeHtml(lbl('Trả lời với Apollo', 'Reply with Apollo'))}" aria-busy="${busyAction === 'reply'}">
                    ${MAIL_ICONS.compose}<span class="mail-ws-reader-tool-label">${escapeHtml(busyAction === 'reply' ? lbl('Đang soạn...', 'Drafting...') : lbl('Trả lời với Apollo', 'Reply with Apollo'))}</span>
                  </button>`
            }
            <button type="button" class="mail-ws-ico-btn" id="mail-ws-direct-reply" title="${escapeHtml(lbl('Trả lời trực tiếp', 'Reply'))}" aria-label="${escapeHtml(lbl('Trả lời trực tiếp', 'Reply'))}">${MAIL_ICONS.reply}</button>
            <details class="mail-ws-reader-more">
              <summary class="mail-ws-ico-btn" aria-label="${escapeHtml(lbl('Thao tác khác', 'More actions'))}" title="${escapeHtml(lbl('Thao tác khác', 'More actions'))}">
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><circle cx="3.5" cy="8" r="1.1"/><circle cx="8" cy="8" r="1.1"/><circle cx="12.5" cy="8" r="1.1"/></svg>
              </summary>
              <div class="mail-ws-reader-more-panel">
                <button type="button" class="mail-ws-ico-btn" id="mail-ws-toggle-unread">${MAIL_ICONS.unread}<span>${escapeHtml(lbl('Đánh dấu chưa đọc', 'Mark as unread'))}</span></button>
                ${activeFolder !== 'archive' ? `<button type="button" class="mail-ws-ico-btn" id="mail-ws-archive-btn">${MAIL_ICONS.archive}<span>${escapeHtml(lbl('Lưu trữ', 'Archive'))}</span></button>` : ''}
                <button type="button" class="mail-ws-ico-btn" id="mail-ws-add-task">${MAIL_ICONS.task}<span>${escapeHtml(lbl('Thêm vào việc hôm nay', 'Add to Today’s Tasks'))}</span></button>
                <button type="button" class="mail-ws-ico-btn is-danger" id="mail-ws-delete-btn">${MAIL_ICONS.trash}<span>${escapeHtml(lbl('Chuyển vào Thùng rác', 'Move to Trash'))}</span></button>
              </div>
            </details>
          </div>
        </div>

        <div class="mail-ws-reader-head">
          <div class="mail-ws-sender-row">
            <span class="mail-ws-avatar is-lg" style="${av.style}">${escapeHtml(av.initials)}</span>
            <div>
              <strong>${escapeHtml(activeMessage.from || activeMessage.fromEmail)}</strong>
              <div class="mail-ws-reader-meta">From: ${escapeHtml(activeMessage.fromEmail)}</div>
            </div>
          </div>
          <span class="mail-ws-reader-date">${escapeHtml(formatMailDate(activeMessage.date))}</span>
        </div>

        <h4 class="mail-ws-subject">${escapeHtml(activeMessage.subject || '(No subject)')}</h4>

        ${
          activeSummary
            ? `<div class="mail-ws-ai-summary">
                <div class="mail-ws-ai-sum-head">
                  <span>${MAIL_ICONS.spark} ${escapeHtml(lbl('Tóm tắt từ Apollo', 'Apollo Summary'))}</span>
                  <div class="mail-ws-ai-sum-acts">
                    ${
                      activeSummary.suggestedTaskTitle
                        ? `<button type="button" class="ctrl-btn" id="mail-ws-sum-task">${escapeHtml(lbl('+ Thêm Task', '+ Add Task'))}</button>`
                        : ''
                    }
                    ${
                      !hideAiReply
                        ? `<button type="button" class="ctrl-btn" id="mail-ws-sum-reply">Reply with Apollo</button>`
                        : ''
                    }
                    <button type="button" class="mail-ws-ico-btn" id="mail-ws-sum-close" aria-label="Close">${MAIL_ICONS.close}</button>
                  </div>
                </div>
                <p class="mail-ws-ai-sum-text">${escapeHtml(activeSummary.summary || '')}</p>
                ${
                  Array.isArray(activeSummary.bullets) && activeSummary.bullets.length > 0
                    ? `<ul class="mail-ws-ai-sum-list">${activeSummary.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
                    : ''
                }
                ${
                  activeSummary.suggestedAction
                    ? `<div class="mail-ws-ai-sum-next"><strong>${escapeHtml(lbl('Gợi ý tiếp theo:', 'Next step:'))}</strong> ${escapeHtml(activeSummary.suggestedAction)}</div>`
                    : ''
                }
              </div>`
            : ''
        }

        <div class="mail-ws-reader-body" id="mail-ws-reader-body"></div>

        ${
          Array.isArray(activeMessage.attachments) && activeMessage.attachments.length > 0
            ? `<div class="mail-ws-att-section">
                <div class="mail-ws-att-label">${escapeHtml(lbl('Tệp đính kèm', 'Attachments'))} (${activeMessage.attachments.length})</div>
                <div class="mail-ws-attachments">
                  ${activeMessage.attachments
                    .map(
                      (att) => `
                    <button type="button" class="mail-ws-att-pill" data-mail-att-idx="${att.index}" title="${escapeHtml(lbl('Tải tệp đính kèm', 'Download attachment'))}">
                      <span class="mail-ws-clip">${MAIL_ICONS.clip}</span>
                      <div>
                        <strong>${escapeHtml(att.filename)}</strong>
                        ${att.size ? `<small>${escapeHtml(formatBytes(att.size))}</small>` : ''}
                      </div>
                    </button>`
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }
      </div>
    `;
  }

  function render() {
    if (unmounted) return;
    if (!config && loadingList) {
      containerEl.innerHTML = `<div class="mail-ws-empty"><p>${escapeHtml(lbl('Đang kết nối hộp thư...', 'Loading inbox...'))}</p></div>`;
      return;
    }

    if (!config?.configured) {
      containerEl.innerHTML = `
        <div class="mail-ws-onboard">
          <div class="mail-ws-card">
            <h3>${escapeHtml(lbl('Kết nối Mail với Apollo', 'Connect Mail to Apollo'))}</h3>
            <p>${escapeHtml(lbl('Liên kết Gmail, iCloud, Yahoo, Zoho, Fastmail hoặc mail tên miền riêng để đọc thư sạch quảng cáo, soạn nháp, hẹn giờ gửi và nhờ Apollo tóm tắt.', 'Connect Gmail, iCloud, Yahoo, Zoho, Fastmail, or custom IMAP/SMTP to read, draft, schedule emails, and collaborate with Apollo.'))}</p>
            <button type="button" class="ctrl-btn is-active" id="mail-ws-setup-btn">${escapeHtml(lbl('Cài đặt kết nối Mail', 'Connect Mail Account'))}</button>
          </div>
        </div>
      `;
      containerEl.querySelector('#mail-ws-setup-btn')?.addEventListener('click', () => onOpenMailSettings?.());
      return;
    }

    const pendingSchedCount = scheduled.filter((s) => s.status === 'pending').length + imapScheduled.length;
    const totalDraftsCount = drafts.length + imapDrafts.length;
    const folders = [
      { id: 'inbox', label: 'Inbox', count: inboxCount },
      { id: 'sent', label: lbl('Đã gửi', 'Sent'), count: 0 },
      { id: 'drafts', label: lbl('Thư nháp', 'Drafts'), count: totalDraftsCount },
      { id: 'scheduled', label: lbl('Hẹn giờ', 'Scheduled'), count: pendingSchedCount },
      { id: 'archive', label: lbl('Lưu trữ', 'Archive'), count: 0 }
    ];
    const currentFolderLabel = folders.find((f) => f.id === activeFolder)?.label || 'Inbox';

    const accounts = Array.isArray(config?.accounts) ? config.accounts : [];
    const maxMailboxes = Number(config?.maxMailboxes || 2);
    const activeAccId = config?.activeAccountId || config?.id || '';

    const drawerHtml = drawerOpen
      ? `
        <aside class="mail-ws-apollo-drawer" aria-label="Apollo Mail Assistant">
          <div class="mail-ws-apollo-head">
            <span class="mail-ws-apollo-title">${MAIL_ICONS.spark}<span>Apollo Mail</span></span>
            <div class="mail-ws-apollo-head-acts">
              ${drawerMessages.length > 0 ? `<button type="button" class="mail-ws-ico-btn" id="mail-apollo-clear">${escapeHtml(lbl('Mới', 'New'))}</button>` : ''}
              <button type="button" class="mail-ws-ico-btn" id="mail-apollo-close" aria-label="Close">${MAIL_ICONS.close}</button>
            </div>
          </div>
          <div class="mail-ws-apollo-feed" id="mail-apollo-feed"></div>
          <div class="mail-ws-apollo-foot">
            <textarea id="mail-apollo-input" rows="2" placeholder="${escapeHtml(lbl('Hỏi Apollo về thư hoặc soạn mail...', 'Ask Apollo about mail or draft a message...'))}">${escapeHtml(drawerInput)}</textarea>
            <button type="button" class="ctrl-btn is-active" id="mail-apollo-send">${drawerStreaming ? escapeHtml(lbl('Dừng', 'Stop')) : escapeHtml(lbl('Gửi', 'Send'))}</button>
          </div>
        </aside>
      `
      : '';

    containerEl.innerHTML = `
      <section class="mail-ws-shell" aria-label="Mail Workspace">
        <header class="mail-ws-topbar">
          <div class="mail-ws-top-left">
            <span class="mail-ws-title-mark" aria-hidden="true">${MAIL_ICONS.unread}</span>
            <div class="mail-ws-acc-wrap">
              <button type="button" class="mail-ws-acc-btn ${switcherOpen ? 'is-open' : ''}" id="mail-ws-acc-btn" title="${escapeHtml(lbl('Chuyển hòm thư', 'Switch mailbox'))}">
                <span>${escapeHtml(config.email)}</span>
                <span class="mail-ws-acc-chev">${MAIL_ICONS.chevron}</span>
              </button>
              ${
                switcherOpen
                  ? `<div class="mail-ws-acc-menu" id="mail-ws-acc-menu" role="menu">
                      ${accounts
                        .map(
                          (acc) => `
                        <button type="button" class="mail-ws-acc-opt ${acc.id === activeAccId ? 'is-active' : ''}" data-switch-mail-id="${escapeHtml(acc.id)}">
                          <span class="mail-ws-acc-dot"></span>
                          <span>${escapeHtml(acc.email)}</span>
                        </button>`
                        )
                        .join('')}
                      ${
                        accounts.length < maxMailboxes
                          ? `<button type="button" class="mail-ws-acc-opt is-add" id="mail-ws-add-box-btn">+ ${escapeHtml(lbl('Add another mailbox', 'Add another mailbox'))}</button>`
                          : ''
                      }
                      <button type="button" class="mail-ws-acc-opt is-meta" id="mail-ws-acc-manage-btn">${escapeHtml(lbl('Quản lý kết nối Mail...', 'Manage Mail Settings...'))}</button>
                    </div>`
                  : ''
              }
            </div>
          </div>
          <nav class="mail-ws-navstrip" aria-label="Mail folders">
            <button type="button" class="ctrl-btn is-active mail-ws-compose-btn" id="mail-ws-compose-btn">
              <span class="mail-ws-ico-sm">${MAIL_ICONS.compose}</span>
              <span>${escapeHtml(lbl('Soạn thư', 'Compose'))}</span>
            </button>
            <div class="mail-ws-folder-tabs" role="tablist">
              ${folders
                .map(
                  (f) => `
                <button type="button" role="tab" class="mail-ws-folder-tab ${activeFolder === f.id ? 'is-active' : ''}" data-mail-folder="${f.id}">
                  <span>${escapeHtml(f.label)}</span>
                  ${f.count > 0 ? `<small>${f.count}</small>` : ''}
                </button>`
                )
                .join('')}
            </div>
            <span class="mail-ws-sync-status" role="status">${loadingList ? escapeHtml(lbl('Đang tải...', 'Syncing...')) : ''}</span>
            ${
              activeFolder === 'inbox'
                ? `<button type="button" class="ctrl-btn ${unreadOnly ? 'is-active' : ''}" id="mail-ws-unread-btn">${escapeHtml(lbl('Chưa đọc', 'Unread'))}</button>`
                : ''
            }
          </nav>
          <div class="mail-ws-top-right">
            <input type="search" id="mail-ws-search" class="mail-ws-search" value="${escapeHtml(searchQ)}" placeholder="${escapeHtml(lbl('Tìm kiếm email...', 'Search emails...'))}" />
            <button type="button" class="mail-ws-ico-btn ${drawerOpen ? 'is-active' : ''}" id="mail-ws-drawer-btn" title="${escapeHtml(lbl('Hỏi Apollo ngay trong Mail', 'Ask Apollo'))}">${MAIL_ICONS.spark}<span>Ask Apollo</span></button>
            <button type="button" class="mail-ws-ico-btn" id="mail-ws-refresh-btn" title="${escapeHtml(lbl('Làm mới', 'Refresh'))}">${MAIL_ICONS.refresh}</button>
            <button type="button" class="mail-ws-ico-btn" id="mail-ws-settings-btn" title="${escapeHtml(lbl('Cài đặt Mail', 'Mail Settings'))}">${MAIL_ICONS.settings}</button>
          </div>
        </header>

        ${notice.text ? `<div class="mail-ws-notice is-${notice.kind === 'err' ? 'err' : 'ok'}">${escapeHtml(notice.text)}</div>` : ''}

        <div class="mail-ws-split ${drawerOpen ? 'has-apollo-drawer' : ''}">
          <aside class="mail-ws-list-col" aria-label="${escapeHtml(currentFolderLabel)}" aria-busy="${loadingList}">
            <div class="mail-ws-list" role="list">
              ${renderLeftListHtml()}
            </div>
          </aside>

          <div class="mail-ws-reader">
            ${renderRightPaneHtml()}
          </div>

          ${drawerHtml}
        </div>
      </section>
    `;

    const bodyEl = containerEl.querySelector('#mail-ws-reader-body');
    if (bodyEl && activeMessage && !composeState && !(activeFolder === 'scheduled' && selectedLocalId)) {
      if (activeMessage.htmlRaw) {
        bodyEl.innerHTML = DOMPurify.sanitize(activeMessage.htmlRaw, {
          FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form']
        });
      } else {
        const pre = document.createElement('pre');
        pre.className = 'mail-ws-plain';
        pre.textContent = activeMessage.textClean || '';
        bodyEl.appendChild(pre);
      }
    }

    if (drawerOpen) {
      renderDrawerFeed();
    }

    bindEvents();
  }

  function renderDrawerFeed() {
    const feedEl = containerEl.querySelector('#mail-apollo-feed');
    if (!feedEl) return;
    if (drawerMessages.length === 0) {
      const chips = isVi()
        ? ['Tóm tắt các mail chưa đọc hôm nay', 'Soạn mail gửi học viên lớp hiện tại']
        : ['Summarize unread emails today', 'Draft an email for active students'];
      feedEl.innerHTML = `
        <div class="mail-ws-apollo-empty">
          <p>${escapeHtml(lbl('Apollo đã nối sẵn hòm thư hiện tại. Sếp muốn kiểm tra hoặc soạn gì?', 'Apollo is connected to your active mailbox. How can I help?'))}</p>
          <div class="mail-ws-apollo-chips">
            ${chips.map((c) => `<button type="button" class="mail-ws-apollo-chip" data-mail-chip="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
          </div>
        </div>
      `;
      feedEl.querySelectorAll('[data-mail-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sendDrawerMessage(btn.dataset.mailChip || '');
        });
      });
      return;
    }

    feedEl.innerHTML = '';
    for (const msg of drawerMessages) {
      const item = document.createElement('div');
      item.className = `mail-ws-apollo-msg is-${msg.role}`;
      if (msg.role === 'user') {
        item.textContent = msg.content || '';
      } else {
        const prose = document.createElement('div');
        prose.className = 'apollo-msg-prose';
        if (msg.streaming && !msg.content) {
          prose.innerHTML = `<span class="apollo-typing-dots"><i></i><i></i><i></i></span>`;
        } else {
          safeSetHTML(prose, markdownToSafeHtml(msg.content || ''));
        }
        item.appendChild(prose);

        if (Array.isArray(msg.proposals) && msg.proposals.length > 0) {
          for (const entry of msg.proposals) {
            const p = entry.proposal || {};
            const card = document.createElement('div');
            card.className = 'mail-ws-apollo-card';
            const btnLbl =
              p.type === 'send_email'
                ? lbl('Duyệt & Gửi', 'Approve & Send')
                : p.type === 'schedule_email'
                  ? lbl('Duyệt & Hẹn giờ', 'Schedule Email')
                  : p.type === 'delete_email'
                    ? lbl('Xác nhận Xóa', 'Confirm Delete')
                    : lbl('Mở trong Compose', 'Open in Compose');
            card.innerHTML = `
              <strong>${escapeHtml(p.summary || 'Action')}</strong>
              ${
                p.to
                  ? `<div class="mail-ws-apollo-card-meta">${escapeHtml(p.to)}${p.subject ? ` | ${escapeHtml(p.subject)}` : ''}</div>`
                  : ''
              }
              ${entry.error ? `<div class="mail-ws-err">${escapeHtml(entry.error)}</div>` : ''}
              <div class="mail-ws-apollo-card-acts">
                ${
                  entry.applied
                    ? `<span class="mail-ws-status is-sent">${escapeHtml(lbl('Hoàn tất', 'Done'))}</span>`
                    : `${
                        p.type === 'send_email'
                          ? `<button type="button" class="ctrl-btn" data-md-edit>${escapeHtml(lbl('Chỉnh trong Compose', 'Edit'))}</button>`
                          : ''
                      }
                      <button type="button" class="ctrl-btn is-active" data-md-apply ${entry.busy ? 'disabled' : ''}>${entry.busy ? '...' : escapeHtml(btnLbl)}</button>`
                }
              </div>
            `;
            card.querySelector('[data-md-edit]')?.addEventListener('click', () => {
              openCompose({
                to: p.to || '',
                subject: p.subject || '',
                body: p.body || '',
                inReplyTo: p.inReplyTo || ''
              });
            });
            card.querySelector('[data-md-apply]')?.addEventListener('click', async () => {
              entry.busy = true;
              entry.error = '';
              renderDrawerFeed();
              try {
                if (p.type === 'send_email') {
                  await sendMailMessage({
                    to: p.to,
                    subject: p.subject,
                    body: p.body,
                    inReplyTo: p.inReplyTo || '',
                    accountId: p.accountId || ''
                  });
                } else if (p.type === 'schedule_email') {
                  await scheduleEmail({
                    to: p.to,
                    subject: p.subject,
                    body: p.body,
                    inReplyTo: p.inReplyTo || '',
                    sendAtIso: p.sendAtIso
                  });
                } else if (p.type === 'delete_email') {
                  await deleteMailMessage(p.uid, p.folder || activeFolder);
                } else {
                  entry.applied = true;
                  entry.busy = false;
                  onAskApollo?.(msg.content || p.summary || '');
                  return;
                }
                entry.applied = true;
                setNotice('ok', lbl('Đã thực hiện yêu cầu.', 'Completed action.'));
                loadFolder({ refresh: true });
              } catch (err) {
                entry.error = err?.message || 'Action failed.';
              } finally {
                entry.busy = false;
                renderDrawerFeed();
              }
            });
            item.appendChild(card);
          }
        }
      }
      feedEl.appendChild(item);
    }
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  async function sendDrawerMessage(rawText) {
    const text = sanitizeNoDashes(String(rawText ?? drawerInput ?? '')).trim();
    if (!text || drawerStreaming) return;
    drawerInput = '';
    const inp = containerEl.querySelector('#mail-apollo-input');
    if (inp) inp.value = '';

    const priorMsgs = drawerMessages
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content)
      .map((m) => ({ role: m.role, content: m.content }));
    drawerMessages.push({ role: 'user', content: text });
    const assistantMsg = { role: 'assistant', content: '', streaming: true, proposals: [] };
    drawerMessages.push(assistantMsg);
    drawerStreaming = true;
    drawerAbort = new AbortController();
    render();

    try {
      await streamApolloAgent({
        sessionId: drawerSessionId,
        message: '',
        messages: [...priorMsgs, { role: 'user', content: text }],
        mode: 'agent',
        executionMode: 'manual',
        activeContext: {
          mode: 'mail',
          folder: activeFolder,
          accountEmail: config?.email || '',
          selectedEmail: activeMessage
            ? {
                uid: activeMessage.uid,
                subject: activeMessage.subject,
                from: activeMessage.from,
                fromEmail: activeMessage.fromEmail,
                date: activeMessage.date
              }
            : null
        },
        signal: drawerAbort.signal,
        onEvent: (evt) => {
          if (evt.type === 'session' && evt.sessionId) {
            drawerSessionId = evt.sessionId;
          } else if (evt.type === 'delta' && evt.text) {
            assistantMsg.content += evt.text;
            renderDrawerFeed();
          } else if (evt.type === 'action_proposal' && evt.proposal) {
            assistantMsg.proposals.push({ proposal: evt.proposal, applied: false, busy: false, error: '' });
            renderDrawerFeed();
          } else if (evt.type === 'error') {
            assistantMsg.content = assistantMsg.content || `${lbl('Lỗi', 'Error')}: ${evt.message || 'Failed.'}`;
            assistantMsg.streaming = false;
            drawerStreaming = false;
            renderDrawerFeed();
          } else if (evt.type === 'done') {
            assistantMsg.streaming = false;
            drawerStreaming = false;
            render();
          }
        }
      });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        assistantMsg.content = assistantMsg.content || (err?.message || 'Error');
      }
    } finally {
      assistantMsg.streaming = false;
      drawerStreaming = false;
      drawerAbort = null;
      render();
    }
  }

  function bindEvents() {
    const readerMore = containerEl.querySelector('.mail-ws-reader-more');
    const readerMoreTrigger = readerMore?.querySelector('summary');
    readerMore?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && readerMore.open) {
        e.preventDefault();
        e.stopPropagation();
        readerMore.open = false;
        readerMoreTrigger?.focus({ preventScroll: true });
      }
    });
    readerMore?.addEventListener('focusout', (e) => {
      if (e.relatedTarget && !readerMore.contains(e.relatedTarget)) readerMore.open = false;
    });
    readerMore?.addEventListener('click', (e) => {
      if (e.target?.closest?.('.mail-ws-reader-more-panel button') && readerMore.isConnected) {
        readerMore.open = false;
        readerMoreTrigger?.focus({ preventScroll: true });
      }
    });
    containerEl.querySelector('#mail-ws-settings-btn')?.addEventListener('click', () => onOpenMailSettings?.());
    containerEl.querySelector('#mail-ws-refresh-btn')?.addEventListener('click', () => loadFolder({ refresh: true }));
    containerEl.querySelector('#mail-ws-compose-btn')?.addEventListener('click', () => openCompose());
    containerEl.querySelector('#mail-ws-drawer-btn')?.addEventListener('click', () => {
      drawerOpen = !drawerOpen;
      render();
    });
    containerEl.querySelector('#mail-ws-acc-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      switcherOpen = !switcherOpen;
      render();
    });
    containerEl.querySelectorAll('[data-switch-mail-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextId = btn.dataset.switchMailId;
        switcherOpen = false;
        if (!nextId || nextId === (config?.activeAccountId || config?.id)) {
          render();
          return;
        }
        try {
          activeMessage = null;
          selectedUid = null;
          selectedLocalId = '';
          composeState = null;
          inboxCount = 0;
          await switchMailAccount(nextId);
        } catch (err) {
          setNotice('err', err?.message || lbl('Không chuyển được hòm thư.', 'Cannot switch mailbox.'));
          render();
        }
      });
    });
    containerEl.querySelector('#mail-ws-add-box-btn')?.addEventListener('click', () => {
      switcherOpen = false;
      onOpenMailSettings?.({ addNewMail: true });
    });
    containerEl.querySelector('#mail-ws-acc-manage-btn')?.addEventListener('click', () => {
      switcherOpen = false;
      onOpenMailSettings?.();
    });
    containerEl.querySelector('#mail-ws-unread-btn')?.addEventListener('click', () => {
      unreadOnly = !unreadOnly;
      loadFolder({ refresh: false });
    });

    containerEl.querySelector('#mail-ws-search')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        searchQ = e.target.value.trim();
        loadFolder({ refresh: false });
      }
    });

    containerEl.querySelectorAll('[data-mail-folder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFolder = btn.dataset.mailFolder || 'inbox';
        selectedUid = null;
        selectedLocalId = '';
        activeMessage = null;
        composeState = null;
        loadFolder({ refresh: false });
      });
    });

    containerEl.querySelectorAll('[data-mail-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = Number(btn.dataset.mailUid);
        if (uid) loadSingleImap(uid);
      });
    });

    containerEl.querySelectorAll('[data-draft-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.draftId || '';
        selectedLocalId = id;
        selectedUid = null;
        const dr = drafts.find((d) => d.id === id);
        if (dr) openCompose(dr);
      });
    });

    containerEl.querySelectorAll('[data-imap-draft-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = Number(btn.dataset.imapDraftUid);
        if (uid) loadImapDraftIntoCompose(uid);
      });
    });

    containerEl.querySelectorAll('[data-sched-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedLocalId = btn.dataset.schedId || '';
        selectedUid = null;
        activeMessage = null;
        composeState = null;
        render();
      });
    });

    containerEl.querySelectorAll('[data-imap-sched-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = Number(btn.dataset.imapSchedUid);
        if (uid) {
          selectedLocalId = '';
          loadSingleImap(uid);
        }
      });
    });

    containerEl.querySelectorAll('[data-mail-att-idx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!activeMessage) return;
        const idx = Number(btn.dataset.mailAttIdx);
        const att = (activeMessage.attachments || []).find((a) => a.index === idx);
        btn.disabled = true;
        try {
          await downloadMailAttachment(activeMessage.uid, idx, att?.filename || 'attachment', activeFolder);
        } catch (err) {
          setNotice('err', err?.message || lbl('Không tải được tệp đính kèm.', 'Cannot download attachment.'));
          render();
        } finally {
          btn.disabled = false;
        }
      });
    });

    const runInlineReply = async () => {
      if (!activeMessage || busyAction) return;
      busyAction = 'reply';
      render();
      try {
        const res = await runMailAiAssist({ action: 'reply', message: activeMessage, lang: getLang() });
        busyAction = '';
        openCompose({
          to: activeMessage.fromEmail || '',
          toName: activeMessage.from || '',
          subject: res.subject || (/^re:/i.test(activeMessage.subject || '') ? activeMessage.subject : `Re: ${activeMessage.subject || ''}`),
          body: res.body || '',
          inReplyTo: activeMessage.messageId || '',
          quotedMeta: `On ${formatMailDate(activeMessage.date)}, ${activeMessage.from || activeMessage.fromEmail} <${activeMessage.fromEmail}> wrote:`,
          quotedText: String(activeMessage.textClean || '').slice(0, 1200)
        });
      } catch (err) {
        busyAction = '';
        setNotice('err', err?.message || lbl('Apollo chưa tạo được bản trả lời.', 'Apollo could not draft reply.'));
        render();
      }
    };

    // Reader quick actions
    containerEl.querySelector('#mail-ws-ask-sum')?.addEventListener('click', async () => {
      if (!activeMessage || busyAction) return;
      const key = summaryKey(activeMessage);
      if (summaryCache.has(key)) {
        summaryCache.delete(key);
        render();
        return;
      }
      busyAction = 'sum';
      render();
      try {
        const res = await runMailAiAssist({ action: 'summarize', message: activeMessage, lang: getLang() });
        summaryCache.set(key, res);
      } catch (err) {
        setNotice('err', err?.message || lbl('Apollo chưa tóm tắt được email này.', 'Apollo could not summarize email.'));
      } finally {
        busyAction = '';
        render();
      }
    });

    containerEl.querySelector('#mail-ws-sum-close')?.addEventListener('click', () => {
      if (!activeMessage) return;
      summaryCache.delete(summaryKey(activeMessage));
      render();
    });

    containerEl.querySelector('#mail-ws-sum-task')?.addEventListener('click', () => {
      if (!activeMessage) return;
      const sum = summaryCache.get(summaryKey(activeMessage));
      try {
        addTodo({
          text: sum?.suggestedTaskTitle || `Email: ${activeMessage.subject || 'Follow up'}`,
          priority: 'medium',
          dueDate: getTodayIsoDate(),
          note: sum?.suggestedAction || `From ${activeMessage.fromEmail}`
        });
        setNotice('ok', lbl('Đã thêm việc cần làm vào hôm nay.', 'Added task for today.'));
      } catch (err) {
        setNotice('err', err?.message || 'Cannot create task.');
      }
      render();
    });

    containerEl.querySelector('#mail-ws-sum-reply')?.addEventListener('click', runInlineReply);
    containerEl.querySelector('#mail-ws-ask-reply')?.addEventListener('click', runInlineReply);

    containerEl.querySelector('#mail-ws-direct-reply')?.addEventListener('click', () => {
      if (!activeMessage) return;
      const sub = /^re:/i.test(activeMessage.subject || '') ? activeMessage.subject : `Re: ${activeMessage.subject || ''}`;
      openCompose({
        to: activeMessage.fromEmail || '',
        toName: activeMessage.from || '',
        subject: sub,
        body: '',
        inReplyTo: activeMessage.messageId || '',
        quotedMeta: `On ${formatMailDate(activeMessage.date)}, ${activeMessage.from || activeMessage.fromEmail} <${activeMessage.fromEmail}> wrote:`,
        quotedText: String(activeMessage.textClean || '').slice(0, 1200)
      });
    });

    containerEl.querySelector('#mail-ws-toggle-unread')?.addEventListener('click', async () => {
      if (!activeMessage) return;
      try {
        await setMailRead(activeMessage.uid, false, activeFolder);
        const item = messages.find((m) => Number(m.uid) === Number(activeMessage.uid));
        if (item) item.unread = true;
        setNotice('ok', lbl('Đã đánh dấu là chưa đọc.', 'Marked as unread.'));
      } catch (err) {
        setNotice('err', err?.message || 'Error');
      }
      render();
    });

    containerEl.querySelector('#mail-ws-archive-btn')?.addEventListener('click', async () => {
      if (!activeMessage) return;
      try {
        await archiveMailMessage(activeMessage.uid, activeFolder);
        messages = messages.filter((m) => Number(m.uid) !== Number(activeMessage.uid));
        if (activeFolder === 'inbox') inboxCount = Math.max(0, inboxCount - 1);
        activeMessage = null;
        selectedUid = messages[0]?.uid || null;
        setNotice('ok', lbl('Đã chuyển thư vào Lưu trữ.', 'Email archived.'));
        if (selectedUid) await loadSingleImap(selectedUid);
        else render();
      } catch (err) {
        setNotice('err', err?.message || 'Cannot archive email.');
        render();
      }
    });

    containerEl.querySelector('#mail-ws-delete-btn')?.addEventListener('click', async () => {
      if (!activeMessage) return;
      try {
        await deleteMailMessage(activeMessage.uid, activeFolder);
        const delUid = Number(activeMessage.uid);
        messages = messages.filter((m) => Number(m.uid) !== delUid);
        imapScheduled = imapScheduled.filter((m) => Number(m.uid) !== delUid);
        if (activeFolder === 'inbox') inboxCount = Math.max(0, inboxCount - 1);
        activeMessage = null;
        const pool = activeFolder === 'scheduled' ? imapScheduled : messages;
        selectedUid = pool[0]?.uid || null;
        setNotice('ok', lbl('Đã chuyển thư vào Thùng rác.', 'Moved to Trash.'));
        if (selectedUid) await loadSingleImap(selectedUid);
        else render();
      } catch (err) {
        setNotice('err', err?.message || lbl('Không thể xóa thư.', 'Cannot delete email.'));
        render();
      }
    });

    containerEl.querySelector('#mail-ws-add-task')?.addEventListener('click', () => {
      if (!activeMessage) return;
      try {
        addTodo({
          text: `Email: ${activeMessage.subject || activeMessage.from || 'Follow up'}`,
          priority: 'medium',
          dueDate: getTodayIsoDate(),
          note: `From ${activeMessage.fromEmail}: ${String(activeMessage.textClean || '').slice(0, 180)}`
        });
        setNotice('ok', lbl('Đã thêm vào danh sách việc cần làm hôm nay.', 'Added to Today Tasks.'));
      } catch (err) {
        setNotice('err', err?.message || 'Cannot create task.');
      }
      render();
    });

    // Compose bindings
    if (composeState) {
      const editorEl = containerEl.querySelector('#mail-comp-editor');
      const syncEditorToState = () => {
        if (!composeState || !editorEl) return;
        composeState.bodyHtml = editorEl.innerHTML;
        composeState.body = editorEl.innerText.replace(/\r\n/g, '\n').trim();
        const sizeEl = containerEl.querySelector('#mail-comp-size-val');
        if (sizeEl) sizeEl.textContent = formatBytes(estimateComposeSizeBytes(composeState));
      };

      containerEl.querySelector('#mail-comp-recip-chip')?.addEventListener('click', () => {
        composeState.editingTo = true;
        render();
        setTimeout(() => {
          const inp = containerEl.querySelector('#mail-comp-to');
          inp?.focus();
          inp?.select();
        }, 0);
      });
      const compToEl = containerEl.querySelector('#mail-comp-to');
      compToEl?.addEventListener('input', (e) => {
        composeState.to = e.target.value;
        composeState.toName = '';
      });
      compToEl?.addEventListener('blur', () => {
        setTimeout(() => {
          if (!unmounted && composeState && composeState.editingTo && composeState.to.trim() && document.activeElement?.id !== 'mail-comp-to') {
            composeState.editingTo = false;
            render();
          }
        }, 120);
      });
      containerEl.querySelector('#mail-comp-cc')?.addEventListener('input', (e) => {
        composeState.cc = e.target.value;
      });
      containerEl.querySelector('#mail-comp-sub')?.addEventListener('input', (e) => {
        composeState.subject = e.target.value;
      });
      editorEl?.addEventListener('input', syncEditorToState);

      containerEl.querySelectorAll('[data-fmt-cmd]').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => {
          const cmd = btn.dataset.fmtCmd;
          if (!cmd || !editorEl) return;
          editorEl.focus();
          document.execCommand(cmd, false, null);
          syncEditorToState();
        });
      });

      containerEl.querySelector('#mail-fmt-block')?.addEventListener('change', (e) => {
        const tag = e.target.value || 'P';
        if (!editorEl) return;
        editorEl.focus();
        document.execCommand('formatBlock', false, tag);
        syncEditorToState();
      });

      containerEl.querySelector('#mail-fmt-size')?.addEventListener('change', (e) => {
        const px = Number(e.target.value) || 14;
        if (!editorEl) return;
        editorEl.focus();
        document.execCommand('fontSize', false, '4');
        editorEl.querySelectorAll('font[size="4"]').forEach((fontEl) => {
          const span = document.createElement('span');
          span.style.fontSize = `${px}px`;
          while (fontEl.firstChild) span.appendChild(fontEl.firstChild);
          fontEl.replaceWith(span);
        });
        syncEditorToState();
      });

      const colorInput = containerEl.querySelector('#mail-fmt-color');
      const colorSwatch = containerEl.querySelector('#mail-fmt-color-swatch');
      colorInput?.addEventListener('input', (e) => {
        const hex = e.target.value || '#1C1B19';
        if (colorSwatch) colorSwatch.style.background = hex;
        if (!editorEl) return;
        editorEl.focus();
        document.execCommand('foreColor', false, hex);
        syncEditorToState();
      });

      containerEl.querySelector('#mail-comp-close')?.addEventListener('click', () => {
        composeState = null;
        render();
      });
      containerEl.querySelector('#mail-comp-sched-chk')?.addEventListener('change', (e) => {
        composeState.scheduleEnabled = Boolean(e.target.checked);
        render();
      });
      containerEl.querySelector('#mail-comp-sched-dt')?.addEventListener('input', (e) => {
        composeState.sendAtLocal = e.target.value;
      });
      containerEl.querySelector('#mail-comp-files')?.addEventListener('change', async (e) => {
        const picked = Array.from(e.target.files || []).slice(0, 5 - composeState.attachments.length);
        for (const f of picked) {
          try {
            const encoded = await readFileAsBase64(f);
            composeState.attachments.push(encoded);
          } catch {}
        }
        render();
      });
      containerEl.querySelectorAll('[data-comp-del-att]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.compDelAtt);
          composeState.attachments.splice(idx, 1);
          render();
        });
      });

      containerEl.querySelector('#mail-comp-save-draft')?.addEventListener('click', async () => {
        syncEditorToState();
        composeState.busy = true;
        render();
        try {
          const saved = await saveMailDraft(composeState);
          composeState.id = saved.id;
          selectedLocalId = saved.id;
          await refreshLocalQueues();
          setNotice('ok', lbl('Đã lưu vào Thư nháp.', 'Draft saved.'));
        } catch (err) {
          setNotice('err', err?.message || 'Cannot save draft.');
        } finally {
          composeState.busy = false;
          render();
        }
      });

      containerEl.querySelector('#mail-comp-del-draft')?.addEventListener('click', async () => {
        if (!composeState.id) return;
        await deleteMailDraft(composeState.id);
        composeState = null;
        selectedLocalId = '';
        await refreshLocalQueues();
        setNotice('ok', lbl('Đã xóa thư nháp.', 'Draft deleted.'));
        render();
      });

      containerEl.querySelector('#mail-comp-undo-polish')?.addEventListener('click', () => {
        if (!composeState || !composeState.prevBody) return;
        composeState.body = composeState.prevBody;
        composeState.bodyHtml = plainTextToComposeHtml(composeState.prevBody);
        composeState.prevBody = '';
        render();
      });

      containerEl.querySelector('#mail-comp-apollo-polish')?.addEventListener('click', async () => {
        syncEditorToState();
        if (!composeState || busyAction) return;
        if (!String(composeState.body || '').trim()) {
          setNotice('err', lbl('Hãy nhập nội dung nháp trước để Apollo chỉnh mượt hơn.', 'Write a quick draft first for Apollo to polish.'));
          render();
          return;
        }
        composeState.prevBody = composeState.body;
        busyAction = 'polish';
        render();
        try {
          const res = await runMailAiAssist({
            action: 'polish',
            draft: { to: composeState.to, subject: composeState.subject, body: composeState.body },
            lang: getLang()
          });
          if (composeState) {
            if (res.subject) composeState.subject = res.subject;
            if (res.body) {
              composeState.body = res.body;
              composeState.bodyHtml = plainTextToComposeHtml(res.body);
            }
            setNotice('ok', lbl('Apollo đã viết mượt lại ngay tại chỗ (có thể bấm Undo nếu muốn hoàn tác).', 'Polished inline by Apollo (click Undo to revert).'));
          }
        } catch (err) {
          setNotice('err', err?.message || lbl('Apollo chưa chỉnh sửa được nội dung.', 'Apollo could not polish draft.'));
        } finally {
          busyAction = '';
          render();
        }
      });

      containerEl.querySelector('#mail-comp-send')?.addEventListener('click', async () => {
        syncEditorToState();
        composeState.busy = true;
        setNotice('', '');
        render();
        try {
          const cleanBodyPart = String(composeState.body || '').trim();
          const fullText = composeState.quotedText
            ? `${cleanBodyPart}\n\n${composeState.quotedMeta || ''}\n${composeState.quotedText}`.trim()
            : cleanBodyPart;
          const safeMainHtml = DOMPurify.sanitize(composeState.bodyHtml || '', { USE_PROFILES: { html: true } });
          const quotedHtml = composeState.quotedText
            ? `<blockquote style="margin:14px 0 0;padding:4px 0 4px 12px;border-left:2px solid #cbd5e1;color:#64748b;"><div style="margin-bottom:6px;font-size:12px;">${escapeHtml(composeState.quotedMeta || '')}</div><div style="white-space:pre-wrap;">${escapeHtml(composeState.quotedText)}</div></blockquote>`
            : '';
          const fullHtml = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;font-size:14px;line-height:1.6;">${safeMainHtml || plainTextToComposeHtml(cleanBodyPart)}${quotedHtml}</div>`;

          if (composeState.scheduleEnabled) {
            const dt = new Date(composeState.sendAtLocal);
            if (Number.isNaN(dt.getTime())) throw new Error(lbl('Chọn ngày giờ gửi hợp lệ.', 'Pick a valid date/time.'));
            await scheduleEmail({
              to: composeState.to,
              subject: composeState.subject,
              body: fullText,
              inReplyTo: composeState.inReplyTo,
              sendAtIso: dt.toISOString(),
              attachments: composeState.attachments
            });
            if (composeState.id) await deleteMailDraft(composeState.id);
            composeState = null;
            await refreshLocalQueues();
            setNotice('ok', lbl('Đã đặt lịch gửi email.', 'Email scheduled.'));
          } else {
            await sendMailMessage({
              to: composeState.to,
              cc: composeState.cc,
              subject: composeState.subject,
              body: fullText,
              html: fullHtml,
              inReplyTo: composeState.inReplyTo,
              attachments: composeState.attachments
            });
            if (composeState.id) await deleteMailDraft(composeState.id);
            composeState = null;
            await refreshLocalQueues();
            setNotice('ok', lbl('Đã gửi email thành công.', 'Email sent.'));
          }
        } catch (err) {
          setNotice('err', err?.message || lbl('Không thể gửi email.', 'Cannot send email.'));
        } finally {
          if (composeState) composeState.busy = false;
          render();
        }
      });
    }

    // Scheduled actions
    containerEl.querySelector('#mail-sched-send-now')?.addEventListener('click', async () => {
      if (!selectedLocalId) return;
      try {
        await sendScheduledNow(selectedLocalId);
        await refreshLocalQueues();
        setNotice('ok', lbl('Đã gửi thư hẹn giờ ngay lập tức.', 'Scheduled email sent now.'));
      } catch (err) {
        setNotice('err', err?.message || 'Send failed.');
      }
      render();
    });

    containerEl.querySelector('#mail-sched-cancel')?.addEventListener('click', async () => {
      if (!selectedLocalId) return;
      await deleteScheduledEmail(selectedLocalId);
      await refreshLocalQueues();
      selectedLocalId = scheduled[0]?.id || '';
      setNotice('ok', lbl('Đã xóa lịch gửi.', 'Removed scheduled email.'));
      render();
    });
    // Ask Apollo Mail Drawer bindings
    if (drawerOpen) {
      containerEl.querySelector('#mail-apollo-close')?.addEventListener('click', () => {
        drawerOpen = false;
        render();
      });
      containerEl.querySelector('#mail-apollo-clear')?.addEventListener('click', () => {
        drawerAbort?.abort();
        drawerMessages = [];
        drawerSessionId = '';
        drawerStreaming = false;
        render();
      });
      const drawerInputEl = containerEl.querySelector('#mail-apollo-input');
      drawerInputEl?.addEventListener('input', (e) => {
        drawerInput = e.target.value;
      });
      drawerInputEl?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendDrawerMessage(drawerInputEl.value);
        }
      });
      containerEl.querySelector('#mail-apollo-send')?.addEventListener('click', () => {
        if (drawerStreaming) {
          drawerAbort?.abort();
          return;
        }
        sendDrawerMessage(drawerInputEl ? drawerInputEl.value : drawerInput);
      });
    }
  }

  const handleDocClick = (e) => {
    const readerMore = containerEl.querySelector('.mail-ws-reader-more[open]');
    if (readerMore && !readerMore.contains(e.target)) readerMore.open = false;
    if (switcherOpen && !e.target?.closest?.('.mail-ws-acc-wrap')) {
      switcherOpen = false;
      render();
    }
  };
  document.addEventListener('click', handleDocClick);

  const handleMailConfigChanged = () => {
    if (!unmounted) loadFolder({ refresh: true });
  };
  window.addEventListener('dk-mail-config-changed', handleMailConfigChanged);

  loadFolder({ refresh: false });

  return function unmountMailWorkspace() {
    unmounted = true;
    drawerAbort?.abort();
    document.removeEventListener('click', handleDocClick);
    window.removeEventListener('dk-mail-config-changed', handleMailConfigChanged);
  };
}
