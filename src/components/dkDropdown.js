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
  name = '',
  placeholder = '',
  accessibleLabel = '',
  openOnHover = false,
  showAllOptions = false,
  inlineMenu = false
} = {}) {
  const curVal = String(value ?? '');
  const selectedOpt =
    options.find((opt) => String(opt.value ?? '') === curVal) ||
    (placeholder ? { value: '', label: placeholder } : options[0]) || { value: '', label: '' };
  const selectedVal = String(selectedOpt.value ?? '');
  const classesList = ['dk-dd'];
  if (compact) classesList.push('is-compact');
  if (full) classesList.push('is-full');
  if (small) classesList.push('is-sm');
  if (showAllOptions) classesList.push('is-all-options');
  if (inlineMenu) classesList.push('is-inline-menu');

  return `
    <div class="${classesList.join(' ')}" data-dk-dd="${escapeHtml(id)}" ${accessibleLabel ? 'data-dd-keyboard' : ''}${openOnHover ? ' data-dd-hover' : ''}>
      ${
        name
          ? `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(selectedVal)}" data-dd-hidden="${escapeHtml(id)}">`
          : ''
      }
      <div class="dk-dd-selected" data-dd-trigger="${escapeHtml(id)}" role="button" tabindex="0" aria-expanded="false"${accessibleLabel ? ` aria-label="${escapeHtml(accessibleLabel)}" aria-haspopup="listbox" aria-controls="${escapeHtml(id)}_choices"` : ''}>
        <span class="dk-dd-selected-txt">${escapeHtml(selectedOpt.label)}</span>
        <svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 512 512" class="dk-dd-arrow" aria-hidden="true">
          <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"></path>
        </svg>
      </div>
      <div class="dk-dd-options"${accessibleLabel ? ` id="${escapeHtml(id)}_choices" role="listbox" aria-label="${escapeHtml(accessibleLabel)}"` : ''}>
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
                <label class="dk-dd-option" for="${escapeHtml(inputId)}" data-txt="${escapeHtml(opt.label)}" data-dd-pick="${escapeHtml(id)}" data-dd-val="${escapeHtml(optVal)}"${accessibleLabel ? ` role="option" tabindex="-1" aria-label="${escapeHtml(opt.label)}" aria-selected="${checked}"` : ''}></label>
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
    if (lbl.getAttribute('role') === 'option') lbl.setAttribute('aria-selected', String(lbl.dataset.ddVal === valStr));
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

function setDkDropdownOpen(dd, open) {
  dd.classList.toggle('is-open', open);
  dd.querySelector('[data-dd-trigger]')?.setAttribute('aria-expanded', String(open));
}

export function bindDkDropdowns(containerEl, onPickValue) {
  if (!containerEl) return;
  const hovered = new WeakSet();
  const closeAllDd = (exceptDd = null) => {
    containerEl.querySelectorAll('.dk-dd.is-open').forEach((ddEl) => {
      if (ddEl !== exceptDd) {
        hovered.delete(ddEl);
        setDkDropdownOpen(ddEl, false);
      }
    });
  };

  containerEl.querySelectorAll('[data-dd-trigger]').forEach((trig) => {
    const dd = trig.closest('.dk-dd');
    if (!dd) return;
    if (dd.hasAttribute('data-dd-hover')) {
      dd.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || e.buttons || dd.classList.contains('is-open')) return;
        closeAllDd(dd);
        hovered.add(dd);
        setDkDropdownOpen(dd, true);
      });
      dd.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse' || !hovered.delete(dd)) return;
        setDkDropdownOpen(dd, false);
      });
    }
    const toggleDd = (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Click pins a hover-opened menu; a second click closes it.
      const wasHovering = hovered.delete(dd) && dd.classList.contains('is-open');
      const willOpen = wasHovering || !dd.classList.contains('is-open');
      closeAllDd(willOpen ? dd : null);
      setDkDropdownOpen(dd, willOpen);
    };
    const firstKeyboardOption = (fromEnd = false) => {
      const options = [...(trig.closest('.dk-dd')?.querySelectorAll('[data-dd-pick]') || [])];
      return fromEnd ? options.at(-1) : (options.find((opt) => opt.getAttribute('aria-selected') === 'true') || options[0]);
    };
    trig.addEventListener('click', toggleDd);
    trig.addEventListener('keydown', (e) => {
      const dd = trig.closest('.dk-dd');
      const keyboard = dd?.hasAttribute('data-dd-keyboard');
      if (keyboard && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        if (!dd.classList.contains('is-open')) toggleDd(e);
        else {
          hovered.delete(dd);
          e.preventDefault();
        }
        firstKeyboardOption(e.key === 'ArrowUp')?.focus({ preventScroll: true });
      } else if (e.key === 'Enter' || e.key === ' ') {
        toggleDd(e);
        if (keyboard && dd.classList.contains('is-open')) firstKeyboardOption()?.focus({ preventScroll: true });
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
      const dd = lbl.closest('.dk-dd');
      const keyboard = dd?.hasAttribute('data-dd-keyboard');
      const accepted = onPickValue?.(ddId, val);
      if (keyboard && accepted === false) return;
      if (dd) {
        dd.querySelectorAll('[data-dd-radio]').forEach((r) => {
          r.checked = r.value === val;
        });
        const txtEl = dd.querySelector('.dk-dd-selected-txt');
        if (txtEl) txtEl.textContent = lbl.dataset.txt || val;
        const hiddenEl = dd.querySelector(`[data-dd-hidden="${ddId}"]`);
        if (hiddenEl) hiddenEl.value = val;
        hovered.delete(dd);
        setDkDropdownOpen(dd, false);
        const trigger = dd.querySelector('[data-dd-trigger]');
        if (keyboard) {
          dd.querySelectorAll('[data-dd-pick]').forEach((option) => option.setAttribute('aria-selected', String(option === lbl)));
          if (dd.isConnected) trigger?.focus({ preventScroll: true });
        }
      }
    });
    if (lbl.getAttribute('role') === 'option') {
      lbl.addEventListener('keydown', (e) => {
        const dd = lbl.closest('.dk-dd');
        if (!dd) return;
        const options = [...dd.querySelectorAll('[data-dd-pick]')];
        const idx = options.indexOf(lbl);
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          lbl.click();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeAllDd(null);
          dd.querySelector('[data-dd-trigger]')?.focus({ preventScroll: true });
        } else if (e.key === 'Tab') {
          // Let normal Tab move from the dropdown trigger to the next control.
          closeAllDd(null);
          dd.querySelector('[data-dd-trigger]')?.focus({ preventScroll: true });
        } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
          e.preventDefault();
          const next = e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1
            : (idx + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
          options[next]?.focus({ preventScroll: true });
        }
      });
    }
  });
}

export function closeDkDropdownsOutside(rootEl, event) {
  if (!rootEl || event?.target?.closest?.('.dk-dd')) return;
  rootEl.querySelectorAll('.dk-dd.is-open').forEach((dd) => {
    setDkDropdownOpen(dd, false);
  });
}
