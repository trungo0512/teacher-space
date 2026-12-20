import { escapeHtml } from '../../lib/markdown.js';
import { getLang, onLangChange, renderLangToggleButton, t, toggleLang } from '../../lib/i18n.js';
import {
  ALERTS_UPDATED_EVENT,
  renderAlertsToggleButton,
  toggleAlertsEnabled
} from '../../lib/notifications.js';
import { applyGrid, applyTheme, getSavedGrid, getSavedTheme } from '../../lib/themes.js';
import { getTodayIso, loadCalendarEvents } from '../../lib/calendar.js';
import { mountCalendarView } from './calendarView.js';
import './studyCalendar.css';

export function mountStudyCalendar(rootEl, { onBackToLauncher, apolloCopilot = null } = {}) {
  applyTheme(getSavedTheme('du-kich'));
  applyGrid(getSavedGrid(true));
  document.body.className = 'paper-grid mode-calendar';

  let unmounted = false;
  let unmountInnerView = null;
  const viewState = {
    selectedDate: getTodayIso(),
    viewYear: new Date().getFullYear(),
    viewMonth: new Date().getMonth()
  };

  function syncAlertsBtn() {
    const oldBtn = rootEl.querySelector('#cal-alerts-btn');
    if (!oldBtn) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = renderAlertsToggleButton({ id: 'cal-alerts-btn', lang: getLang() });
    const nextBtn = tmp.firstElementChild;
    if (!nextBtn) return;
    oldBtn.replaceWith(nextBtn);
    nextBtn.addEventListener('click', async () => {
      await toggleAlertsEnabled(getLang());
      syncAlertsBtn();
    });
  }

  function render() {
    if (unmounted) return;
    unmountInnerView?.();
    unmountInnerView = null;

    document.title = `${t('calTitle')} - Du Kich Teacher Space`;
    rootEl.innerHTML = `
      <div class="cal-shell">
        <header class="cal-header">
          <div class="cal-header-left">
            <button type="button" class="ctrl-btn" data-cal-back title="${escapeHtml(t('backDecks'))}">${escapeHtml(t('backDecks'))}</button>
            <span class="wb-sep" aria-hidden="true"></span>
            <span class="wb-badge">CALENDAR</span>
          </div>

          <div class="cal-header-right">
            ${renderAlertsToggleButton({ id: 'cal-alerts-btn', lang: getLang() })}
            ${renderLangToggleButton({ id: 'cal-lang-btn' })}
          </div>
        </header>

        <main class="cal-app-main" id="cal-app-mount"></main>
      </div>
    `;

    rootEl.querySelector('[data-cal-back]')?.addEventListener('click', () => {
      onBackToLauncher?.();
    });

    rootEl.querySelector('#cal-alerts-btn')?.addEventListener('click', async () => {
      await toggleAlertsEnabled(getLang());
      syncAlertsBtn();
    });

    rootEl.querySelector('#cal-lang-btn')?.addEventListener('click', () => {
      toggleLang();
    });

    const mountTarget = rootEl.querySelector('#cal-app-mount');
    if (mountTarget) {
      unmountInnerView = mountCalendarView(mountTarget, {
        mode: 'full',
        stateRef: viewState
      });
    }
  }

  function handleAlertsUpdated() {
    if (!unmounted) syncAlertsBtn();
  }

  render();

  apolloCopilot?.setContext({
    kind: 'calendar',
    label: 'Calendar',
    getSnapshot: () => {
      const events = loadCalendarEvents(getLang());
      return {
        mode: 'calendar',
        appName: 'Calendar',
        selectedDate: viewState.selectedDate,
        totalEvents: events.length,
        selectedDayEvents: events.filter((e) => e.date === viewState.selectedDate)
      };
    },
    onApplyAction: null
  });

  window.addEventListener(ALERTS_UPDATED_EVENT, handleAlertsUpdated);
  const unsubLang = onLangChange(() => {
    if (!unmounted) render();
  });

  return function unmountStudyCalendar() {
    unmounted = true;
    unmountInnerView?.();
    unmountInnerView = null;
    window.removeEventListener(ALERTS_UPDATED_EVENT, handleAlertsUpdated);
    unsubLang();
  };
}
