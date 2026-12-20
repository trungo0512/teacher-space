import { getLang } from '../lib/i18n.js';

const BANNER_ID = 'dk-desktop-updater-banner';

function ensureBannerStyles() {
  if (document.getElementById('dk-desktop-updater-styles')) return;
  const style = document.createElement('style');
  style.id = 'dk-desktop-updater-styles';
  style.textContent = `
    #${BANNER_ID} {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 12px;
      max-width: 420px;
      padding: 12px 14px;
      border-radius: 12px;
      background: var(--surface-elevated, #1c1917);
      color: var(--text-primary, #fafaf9);
      border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.14));
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
      font-family: var(--font-sans, Inter, system-ui, sans-serif);
      font-size: 13px;
      line-height: 1.4;
    }
    #${BANNER_ID} .dk-upd-body {
      flex: 1;
      min-width: 0;
    }
    #${BANNER_ID} .dk-upd-title {
      font-weight: 600;
      margin-bottom: 2px;
    }
    #${BANNER_ID} .dk-upd-sub {
      opacity: 0.8;
      font-size: 12px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    #${BANNER_ID} .dk-upd-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    #${BANNER_ID} .dk-upd-btn {
      border: 0;
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    #${BANNER_ID} .dk-upd-btn-primary {
      background: #d97706;
      color: #ffffff;
    }
    #${BANNER_ID} .dk-upd-btn-primary:disabled {
      opacity: 0.65;
      cursor: wait;
    }
    #${BANNER_ID} .dk-upd-btn-ghost {
      background: transparent;
      color: inherit;
      opacity: 0.72;
      padding: 6px 8px;
    }
    #${BANNER_ID} .dk-upd-btn-ghost:hover {
      opacity: 1;
    }
  `;
  document.head.appendChild(style);
}

async function waitForServerBackOnline() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await new Promise((r) => setTimeout(r, 750));
    try {
      const resp = await fetch('/@api/health', { cache: 'no-store' });
      if (resp.ok) {
        window.location.reload();
        return;
      }
    } catch {}
  }
  window.location.reload();
}

function renderUpdateBanner(info) {
  if (document.getElementById(BANNER_ID)) return;
  ensureBannerStyles();

  const isVi = getLang() === 'vi';
  const el = document.createElement('div');
  el.id = BANNER_ID;
  el.setAttribute('role', 'status');

  const title = isVi
    ? `Đã có bản cập nhật v${info.latestVersion}`
    : `Update v${info.latestVersion} available`;
  const sub = info.notes || (isVi
    ? 'Cập nhật nhanh, giữ nguyên toàn bộ bài giảng.'
    : 'Quick update. All lessons and files stay intact.');
  const installLabel = isVi ? 'Cập nhật' : 'Update now';
  const laterLabel = isVi ? 'Để sau' : 'Later';

  el.innerHTML = `
    <div class="dk-upd-body">
      <div class="dk-upd-title"></div>
      <div class="dk-upd-sub"></div>
    </div>
    <div class="dk-upd-actions">
      <button type="button" class="dk-upd-btn dk-upd-btn-primary" data-role="apply"></button>
      <button type="button" class="dk-upd-btn dk-upd-btn-ghost" data-role="dismiss"></button>
    </div>
  `;

  el.querySelector('.dk-upd-title').textContent = title;
  el.querySelector('.dk-upd-sub').textContent = sub;
  const applyBtn = el.querySelector('[data-role="apply"]');
  const dismissBtn = el.querySelector('[data-role="dismiss"]');
  applyBtn.textContent = installLabel;
  dismissBtn.textContent = laterLabel;

  dismissBtn.addEventListener('click', () => {
    el.remove();
  });

  applyBtn.addEventListener('click', async () => {
    applyBtn.disabled = true;
    dismissBtn.style.display = 'none';
    applyBtn.textContent = isVi ? 'Đang tải...' : 'Updating...';
    el.querySelector('.dk-upd-sub').textContent = isVi
      ? 'Đang tải gói cập nhật và khởi động lại app...'
      : 'Downloading update and restarting server...';

    try {
      const resp = await fetch('/@api/updater/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok) {
        throw new Error(data?.error || 'Update failed.');
      }
      if (data.restartRequired) {
        applyBtn.textContent = isVi ? 'Đang khởi động lại...' : 'Restarting...';
        await waitForServerBackOnline();
      } else {
        el.remove();
      }
    } catch (err) {
      applyBtn.disabled = false;
      dismissBtn.style.display = '';
      applyBtn.textContent = isVi ? 'Thử lại' : 'Retry';
      el.querySelector('.dk-upd-sub').textContent = err?.message || 'Update failed.';
    }
  });

  document.body.appendChild(el);
}

export function startDesktopUpdateCheck() {
  setTimeout(async () => {
    try {
      const statusResp = await fetch('/@api/updater/status', { cache: 'no-store' });
      if (!statusResp.ok) return;
      const status = await statusResp.json();
      if (!status?.ok || !status?.canSelfUpdate) return;

      const checkResp = await fetch('/@api/updater/check', { cache: 'no-store' });
      if (!checkResp.ok) return;
      const info = await checkResp.json();
      if (info?.ok && info?.updateAvailable) {
        renderUpdateBanner(info);
      }
    } catch {}
  }, 4500);
}
