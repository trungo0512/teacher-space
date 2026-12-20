/**
 * Lightweight Desktop Notifications (Windows Action Center / macOS Notification Center)
 * Uses native Web Notification API on localhost + soft Web Audio chime + in-app toast fallback.
 */

import { advanceRecurringTask, loadTodos, saveTodos } from './todos.js';
import { t } from './i18n.js';

export const STORAGE_ALERTS_KEY = 'dk_teacher_alerts_enabled_v1';
export const ALERTS_UPDATED_EVENT = 'dk-alerts-updated';

export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export function isAlertsEnabled() {
  const perm = getNotificationPermission();
  if (perm !== 'granted') return false;
  try {
    return localStorage.getItem(STORAGE_ALERTS_KEY) !== '0';
  } catch {
    return true;
  }
}

function setStoredAlertsEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_ALERTS_KEY, enabled ? '1' : '0');
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ALERTS_UPDATED_EVENT, { detail: { enabled } }));
  }
}

export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (window.Notification.permission === 'granted') return 'granted';
  if (window.Notification.permission === 'denied') return 'denied';
  try {
    return await window.Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export function playReminderChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.13);
      gain.gain.setValueAtTime(0.001, now + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.13 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.13 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.13);
      osc.stop(now + idx * 0.13 + 0.45);
    });
  } catch {}
}

export function showInAppToast(title, body, onClick = null) {
  if (typeof document === 'undefined') return;
  let stack = document.getElementById('dk-toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'dk-toast-stack';
    stack.className = 'dk-toast-stack';
    document.body.appendChild(stack);
  }

  const toast = document.createElement('div');
  toast.className = 'dk-toast';
  toast.setAttribute('role', 'status');

  const content = document.createElement('div');
  content.className = 'dk-toast-body';
  const h = document.createElement('strong');
  h.textContent = String(title || 'Du Kích Teacher Space');
  const p = document.createElement('span');
  p.textContent = String(body || '');
  content.append(h, p);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'dk-toast-close';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', 'Close');

  toast.append(content, closeBtn);
  stack.appendChild(toast);

  const removeToast = () => {
    toast.classList.add('is-hiding');
    setTimeout(() => toast.remove(), 220);
  };

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeToast();
  });

  if (typeof onClick === 'function') {
    toast.style.cursor = 'pointer';
    toast.addEventListener('click', () => {
      onClick();
      removeToast();
    });
  }

  setTimeout(removeToast, 7000);
}

function fireNativeNotification(title, body, onClick = null) {
  if (getNotificationPermission() !== 'granted') return false;
  try {
    const n = new window.Notification(title, {
      body,
      tag: `dk-study-${Date.now()}`
    });
    n.onclick = () => {
      try {
        window.focus();
      } catch {}
      if (typeof onClick === 'function') onClick();
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

export function notifyStudyAlert(title, body, onClick = null) {
  if (!isAlertsEnabled()) return;
  playReminderChime();
  showInAppToast(title, body, onClick);
  fireNativeNotification(title, body, onClick);
}

export async function toggleAlertsEnabled(lang = 'vi') {
  if (isAlertsEnabled()) {
    setStoredAlertsEnabled(false);
    return { enabled: false, permission: getNotificationPermission() };
  }

  const perm = await requestNotificationPermission();
  if (perm === 'granted') {
    setStoredAlertsEnabled(true);
    playReminderChime();
    showInAppToast(t('alertsTurnedOnToastTitle'), t('alertsTurnedOnToast'));
    return { enabled: true, permission: 'granted' };
  }

  setStoredAlertsEnabled(false);
  if (perm === 'unsupported') {
    showInAppToast(t('notifUnsupported'), t('alertsUnsupportedToast'));
  } else {
    showInAppToast(t('notifDenied'), t('alertsDeniedToast'));
  }
  return { enabled: false, permission: perm };
}

export function renderAlertsToggleButton({ id = 'alerts-toggle-btn', lang = 'vi' } = {}) {
  void lang;
  const on = isAlertsEnabled();
  const label = on ? t('alertsOnTitle') : t('alertsOffTitle');
  const bellSvg = on
    ? '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 6.8a4.5 4.5 0 1 0-9 0c0 4.5-2 5.9-2 5.9h13s-2-1.4-2-5.9Z"/><path d="M10.4 15.2a1.6 1.6 0 0 1-2.8 0"/></svg>'
    : '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 3.2a4.5 4.5 0 0 1 6.7 3.6c0 1.4.3 2.5.7 3.4"/><path d="M4.6 5.6c-.1.4-.1.8-.1 1.2 0 4.5-2 5.9-2 5.9h9.8"/><path d="M10.4 15.2a1.6 1.6 0 0 1-2.8 0"/><path d="M2.5 2.5 15.5 15.5"/></svg>';

  return `<button type="button" class="ctrl-btn ctrl-btn-icon dk-alerts-btn ${on ? 'is-on' : 'is-muted'}" id="${id}" data-action="toggle-alerts" title="${label}" aria-label="${label}" aria-pressed="${on}">${bellSvg}</button>`;
}

export async function sendTestNotification(lang = 'vi') {
  const perm = await requestNotificationPermission();
  const title = lang === 'vi' ? 'Nhắc nhở từ Du Kích Teacher Space' : 'Du Kích Teacher Space Reminder';
  const body =
    lang === 'vi'
      ? 'Thông báo máy tính đã sẵn sàng! Bạn sẽ nhận nhắc lịch học đúng giờ.'
      : 'Desktop reminders are ready! You will receive study alerts on time.';

  playReminderChime();
  showInAppToast(title, body);
  if (perm === 'granted') {
    fireNativeNotification(title, body);
  }
  return { ok: perm === 'granted', permission: perm };
}

export function startReminderScheduler({ onOpenTask, onOpenNote } = {}) {
  const checkDueReminders = () => {
    const list = loadTodos();
    const nowMs = Date.now();
    let changed = false;

    const updated = list.map((task) => {
      if (task.done || !task.remindAt || task.reminded) return task;
      const dueMs = Date.parse(task.remindAt);
      if (Number.isNaN(dueMs) || dueMs > nowMs) return task;

      changed = true;
      const title = 'Du Kích Teacher Space - Reminder';
      const body = task.noteTitle ? `${task.text} (${task.noteTitle})` : task.text;
      const clickHandler = () => {
        if (task.noteSlug && typeof onOpenNote === 'function') {
          onOpenNote(task.noteSlug);
        } else if (typeof onOpenTask === 'function') {
          onOpenTask(task);
        }
      };

      if (isAlertsEnabled()) {
        playReminderChime();
        showInAppToast(title, body, clickHandler);
        fireNativeNotification(title, body, clickHandler);
      }

      if (task.repeat && task.repeat !== 'none') {
        return advanceRecurringTask(task, { markDoneWhenEnded: false });
      }
      return { ...task, reminded: true };
    });

    if (changed) {
      saveTodos(updated);
    }
  };

  checkDueReminders();
  const timer = setInterval(checkDueReminders, 15000);
  return () => clearInterval(timer);
}
