import { escapeHtml } from '../lib/markdown.js';

/**
 * Shared animated custom dropdown matching Tasks & Planner (.dk-dd).
 */
export function renderDkDropdown({
  id,
  value = '',
  options = [],
  compact = false,
  full = false,
  small = false,
  name = ''
} = {}) {
  const curVal = String(value ?? '');
  const selectedOpt =
    options.find((opt) => String(opt.value ?? '') === curVal) ||
    options[0] || { value: '', label: '' };
  const selectedVal = String(selectedOpt.value ?? '');
  const classesList = ['dk-dd'];
  if (compact) classesList.push('is-compact');
  if (full) classesList.push('is-full');
  if (small) classesList.push('is-sm');

  return `
    <div class="${classesList.join(' ')}" data-dk-dd="${escapeHtml(id)}">
      ${
        name
          ? `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(selectedVal)}" data-dd-hidden="${escapeHtml(id)}">`
          : ''
      }
      <div class="dk-dd-selected" data-dd-trigger="${escapeHtml(id)}" role="button" tabindex="0" aria-expanded="false">
        <span class="dk-dd-selected-txt">${escapeHtml(selectedOpt.label)}</span>
        <svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 512 512" class="dk-dd-arrow" aria-hidden="true">
          <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"></path>
        </svg>
      </div>
      <div class="dk-dd-options">
        ${options
          .map((opt, idx) => {
            const optVal = String(opt.value ?? '');
            const inputId = `${id}_opt_${idx}`;
            const checked = optVal === selectedVal;
            return `
              <div class="dk-dd-row">
                <input
                  id="${escapeHtml(inputId)}"
                  name="dd_${escapeHtml(id)}"
                  type="radio"
                  value="${escapeHtml(optVal)}"
                  ${checked ? 'checked' : ''}
                  data-dd-radio="${escapeHtml(id)}"
                >
                <label class="dk-dd-option" for="${escapeHtml(inputId)}" data-txt="${escapeHtml(opt.label)}" data-dd-pick="${escapeHtml(id)}" data-dd-val="${escapeHtml(optVal)}"></label>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

export function setDkDropdownValue(containerEl, ddId, nextVal, fallbackLabel = '') {
  if (!containerEl) return;
  const dd = containerEl.querySelector(`[data-dk-dd="${ddId}"]`);
  if (!dd) return;
  const valStr = String(nextVal ?? '');
  let matchedLabel = fallbackLabel;
  dd.querySelectorAll('[data-dd-pick]').forEach((lbl) => {
    if (String(lbl.dataset.ddVal ?? '') === valStr) {
      matchedLabel = lbl.dataset.txt || valStr;
    }
  });
  dd.querySelectorAll('[data-dd-radio]').forEach((r) => {
    r.checked = r.value === valStr;
  });
  const txtEl = dd.querySelector('.dk-dd-selected-txt');
  if (txtEl && matchedLabel) txtEl.textContent = matchedLabel;
  const hiddenEl = dd.querySelector(`[data-dd-hidden="${ddId}"]`);
  if (hiddenEl) hiddenEl.value = valStr;
}

export function bindDkDropdowns(containerEl, onPickValue) {
  if (!containerEl) return;
  const closeAllDd = (exceptDd = null) => {
    containerEl.querySelectorAll('.dk-dd.is-open').forEach((ddEl) => {
      if (ddEl !== exceptDd) {
        ddEl.classList.remove('is-open');
        ddEl.querySelector('[data-dd-trigger]')?.setAttribute('aria-expanded', 'false');
      }
    });
  };

  containerEl.querySelectorAll('[data-dd-trigger]').forEach((trig) => {
    const toggleDd = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const dd = trig.closest('.dk-dd');
      if (!dd) return;
      const willOpen = !dd.classList.contains('is-open');
      closeAllDd(willOpen ? dd : null);
      dd.classList.toggle('is-open', willOpen);
      trig.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    };
    trig.addEventListener('click', toggleDd);
    trig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        toggleDd(e);
      } else if (e.key === 'Escape') {
        closeAllDd(null);
      }
    });
  });

  containerEl.querySelectorAll('[data-dd-pick]').forEach((lbl) => {
    lbl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const ddId = lbl.dataset.ddPick;
      const val = String(lbl.dataset.ddVal ?? '');
      onPickValue?.(ddId, val);

      const dd = lbl.closest('.dk-dd');
      if (dd) {
        dd.querySelectorAll('[data-dd-radio]').forEach((r) => {
          r.checked = r.value === val;
        });
        const txtEl = dd.querySelector('.dk-dd-selected-txt');
        if (txtEl) txtEl.textContent = lbl.dataset.txt || val;
        const hiddenEl = dd.querySelector(`[data-dd-hidden="${ddId}"]`);
        if (hiddenEl) hiddenEl.value = val;
        dd.classList.remove('is-open');
        dd.querySelector('[data-dd-trigger]')?.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

export function closeDkDropdownsOutside(rootEl, event) {
  if (!rootEl || event?.target?.closest?.('.dk-dd')) return;
  rootEl.querySelectorAll('.dk-dd.is-open').forEach((dd) => {
    dd.classList.remove('is-open');
    dd.querySelector('[data-dd-trigger]')?.setAttribute('aria-expanded', 'false');
  });
}
