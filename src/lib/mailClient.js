import { dkFetch } from './apiClient.js';
import { sanitizeNoDashes } from './apolloSanitizer.js';

export const MAIL_PRESETS = {
  gmail: {
    id: 'gmail',
    label: 'Gmail',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    emailPlaceholder: 'teacher@gmail.com',
    passPlaceholder: 'xxxx xxxx xxxx xxxx (Google App Password)',
    guideVi: '1. Bật Xác minh 2 bước (2-Step Verification) trong Google Account.\n2. Vào Security -> App passwords -> tạo mật khẩu ứng dụng 16 ký tự.\n3. Dán 16 ký tự vào ô bên dưới và bấm Thử kết nối.',
    guideEn: '1. Enable 2-Step Verification in your Google Account.\n2. Open Security -> App passwords -> generate a 16-character password.\n3. Paste it below and click Test Connection.'
  },
  icloud: {
    id: 'icloud',
    label: 'iCloud Mail',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    smtpHost: 'smtp.mail.me.com',
    smtpPort: 587,
    emailPlaceholder: 'name@icloud.com',
    passPlaceholder: 'xxxx-xxxx-xxxx-xxxx (App-Specific Password)',
    guideVi: 'Vào appleid.apple.com -> Sign-In and Security -> App-Specific Passwords để tạo mật khẩu ứng dụng.',
    guideEn: 'Go to appleid.apple.com -> Sign-In and Security -> App-Specific Passwords to generate a password.'
  },
  yahoo: {
    id: 'yahoo',
    label: 'Yahoo Mail',
    imapHost: 'imap.mail.yahoo.com',
    imapPort: 993,
    smtpHost: 'smtp.mail.yahoo.com',
    smtpPort: 465,
    emailPlaceholder: 'name@yahoo.com',
    passPlaceholder: 'Yahoo App Password',
    guideVi: 'Vào Account Security của Yahoo -> Generate and manage app passwords để tạo mật khẩu riêng cho ứng dụng.',
    guideEn: 'Open Yahoo Account Security -> Generate and manage app passwords.'
  },
  zoho: {
    id: 'zoho',
    label: 'Zoho Mail',
    imapHost: 'imap.zoho.com',
    imapPort: 993,
    smtpHost: 'smtp.zoho.com',
    smtpPort: 465,
    emailPlaceholder: 'teacher@yourdomain.com',
    passPlaceholder: 'Zoho App Password / Password',
    guideVi: 'Bật truy cập IMAP trong Zoho Mail Settings và tạo Application-Specific Password nếu bật 2FA.',
    guideEn: 'Enable IMAP access in Zoho Mail Settings and create an Application-Specific Password if 2FA is active.'
  },
  fastmail: {
    id: 'fastmail',
    label: 'Fastmail',
    imapHost: 'imap.fastmail.com',
    imapPort: 993,
    smtpHost: 'smtp.fastmail.com',
    smtpPort: 465,
    emailPlaceholder: 'name@fastmail.com',
    passPlaceholder: 'Fastmail App Password',
    guideVi: 'Vào Fastmail Settings -> Privacy & Security -> App passwords -> tạo mật khẩu quyền IMAP/SMTP.',
    guideEn: 'Open Fastmail Settings -> Privacy & Security -> App passwords (IMAP + SMTP).'
  },
  custom: {
    id: 'custom',
    label: 'Custom (IMAP / SMTP)',
    imapHost: '',
    imapPort: 993,
    smtpHost: '',
    smtpPort: 465,
    emailPlaceholder: 'teacher@domain.com',
    passPlaceholder: 'Mail password / App Password',
    guideVi: 'Nhập địa chỉ IMAP và SMTP server do nhà cung cấp email hoặc tên miền của bạn cung cấp.',
    guideEn: 'Enter the IMAP and SMTP hosts/ports provided by your email or domain hosting.'
  }
};

async function requestJson(url, options = {}) {
  const resp = await dkFetch(url, options);
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(sanitizeNoDashes(data.error || `Mail request failed (${resp.status})`));
  }
  return data;
}

export async function getMailConfig() {
  const data = await requestJson('/@api/mail/config', { cache: 'no-store' });
  return data.config || null;
}

export async function saveMailConfig(cfg) {
  const data = await requestJson('/@api/mail/config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cfg || {})
  });
  window.dispatchEvent(new CustomEvent('dk-mail-config-changed', { detail: { config: data.config } }));
  return data.config;
}

export async function clearMailConfig(accountId = '') {
  const q = accountId ? `?accountId=${encodeURIComponent(String(accountId))}` : '';
  const data = await requestJson(`/@api/mail/config${q}`, { method: 'DELETE' });
  window.dispatchEvent(new CustomEvent('dk-mail-config-changed', { detail: { config: data.config } }));
  return data.config;
}

export async function switchMailAccount(accountId) {
  const data = await requestJson('/@api/mail/accounts/active', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountId: String(accountId || '') })
  });
  window.dispatchEvent(new CustomEvent('dk-mail-config-changed', { detail: { config: data.config } }));
  return data.config;
}

export async function testMailConnection(cfg) {
  return requestJson('/@api/mail/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cfg || {})
  });
}

export async function listMailMessages({ folder = 'inbox', unreadOnly = false, q = '', limit = 20, refresh = false } = {}) {
  const params = new URLSearchParams();
  if (folder) params.set('folder', folder);
  if (unreadOnly) params.set('unread', '1');
  if (q) params.set('q', q);
  if (limit) params.set('limit', String(limit));
  if (refresh) params.set('refresh', '1');
  const data = await requestJson(`/@api/mail/messages?${params.toString()}`, { cache: 'no-store' });
  return Array.isArray(data.messages) ? data.messages : [];
}

export async function readMailMessage(uid, folder = 'inbox') {
  const q = folder ? `?folder=${encodeURIComponent(folder)}` : '';
  const data = await requestJson(`/@api/mail/messages/${encodeURIComponent(String(uid))}${q}`, { cache: 'no-store' });
  return data.message || null;
}

export async function downloadMailAttachment(uid, index, fallbackName = 'attachment', folder = 'inbox') {
  const q = folder ? `?folder=${encodeURIComponent(folder)}` : '';
  const resp = await dkFetch(
    `/@api/mail/messages/${encodeURIComponent(String(uid))}/attachments/${encodeURIComponent(String(index))}${q}`,
    { cache: 'no-store' }
  );
  if (!resp.ok) {
    const errJson = await resp.json().catch(() => ({}));
    throw new Error(sanitizeNoDashes(errJson.error || `Cannot download attachment (${resp.status})`));
  }
  const blob = await resp.blob();
  const objUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objUrl;
  link.download = fallbackName || 'attachment';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objUrl), 2500);
}

export async function setMailRead(uid, seen = true, folder = 'inbox') {
  return requestJson(`/@api/mail/messages/${encodeURIComponent(String(uid))}/read`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seen: Boolean(seen), folder })
  });
}

export async function archiveMailMessage(uid, folder = 'inbox') {
  return requestJson(`/@api/mail/messages/${encodeURIComponent(String(uid))}/archive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder })
  });
}

export async function deleteMailMessage(uid, folder = 'inbox') {
  const q = folder ? `?folder=${encodeURIComponent(folder)}` : '';
  return requestJson(`/@api/mail/messages/${encodeURIComponent(String(uid))}${q}`, {
    method: 'DELETE'
  });
}

export async function sendMailMessage({ to, cc = '', subject, body, html = '', inReplyTo = '', attachments = [], accountId = '' }) {
  const data = await requestJson('/@api/mail/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: String(to || '').trim(),
      cc: String(cc || '').trim(),
      subject: sanitizeNoDashes(subject || ''),
      body: sanitizeNoDashes(body || ''),
      html: typeof html === 'string' ? html : '',
      inReplyTo: String(inReplyTo || '').trim(),
      attachments: Array.isArray(attachments) ? attachments : [],
      accountId: String(accountId || '')
    })
  });
  return data.result || null;
}

export async function listMailDrafts() {
  const data = await requestJson('/@api/mail/drafts', { cache: 'no-store' });
  return Array.isArray(data.drafts) ? data.drafts : [];
}

export async function saveMailDraft(draft) {
  const data = await requestJson('/@api/mail/drafts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: draft?.id || '',
      to: String(draft?.to || '').trim(),
      subject: sanitizeNoDashes(draft?.subject || ''),
      body: sanitizeNoDashes(draft?.body || ''),
      inReplyTo: String(draft?.inReplyTo || '').trim()
    })
  });
  return data.draft || null;
}

export async function deleteMailDraft(id) {
  return requestJson(`/@api/mail/drafts/${encodeURIComponent(String(id))}`, { method: 'DELETE' });
}

export async function listScheduledEmails() {
  const data = await requestJson('/@api/mail/scheduled', { cache: 'no-store' });
  return Array.isArray(data.scheduled) ? data.scheduled : [];
}

export async function scheduleEmail({ to, subject, body, inReplyTo = '', sendAtIso, attachments = [] }) {
  const data = await requestJson('/@api/mail/scheduled', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: String(to || '').trim(),
      subject: sanitizeNoDashes(subject || ''),
      body: sanitizeNoDashes(body || ''),
      inReplyTo: String(inReplyTo || '').trim(),
      sendAtIso,
      attachments: Array.isArray(attachments) ? attachments : []
    })
  });
  return data.item || null;
}

export async function deleteScheduledEmail(id) {
  return requestJson(`/@api/mail/scheduled/${encodeURIComponent(String(id))}`, { method: 'DELETE' });
}

export async function sendScheduledNow(id) {
  return requestJson(`/@api/mail/scheduled/${encodeURIComponent(String(id))}/send-now`, { method: 'POST' });
}

export async function runMailAiAssist({ action, message = null, draft = null, instruction = '', lang = '' }) {
  return requestJson('/@api/ai/mail-assist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, message, draft, instruction, lang })
  });
}
