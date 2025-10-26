import { el } from '../utils/dom';
import type { DailySetting } from '../utils/dailySetting';
import { getTodayKey } from '../utils/dailySetting';
import { formatHMS, secondsUntilMidnightInTimeZone } from '../utils/time';

export function DailySettingView(setting: DailySetting, onWriteClick: () => void): HTMLElement {
  const section = el('section', { className: 'tj-setting' });

  const isToday = setting.dateKey === getTodayKey();
  const isPast = new Date(setting.dateKey) < new Date(getTodayKey());
  const dateLabel = isToday
    ? "today's setting"
    : new Date(setting.dateKey).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  const label = el('div', { className: 'tj-kicker', text: isToday ? dateLabel : `setting for ${dateLabel}` });
  const title = el('h1', { className: 'tj-setting-title', text: setting.title });
  const prompt = el('p', { className: 'tj-setting-prompt', text: setting.prompt });

  const meta = el('div', { className: 'tj-setting-meta' });
  let intervalId: number | null = null;
  if (isToday) {
    const timerLabel = el('span', { className: 'tj-badge', text: 'Resets in' });
    const timer = el('span', { className: 'tj-timer', text: '00:00:00' });
    meta.appendChild(timerLabel);
    meta.appendChild(timer);

    // countdown for Europe/Berlin midnight
    let remaining = secondsUntilMidnightInTimeZone('Europe/Berlin');
    function tick() {
      timer.textContent = formatHMS(remaining);
      remaining -= 1;
      if (remaining < 0) remaining = secondsUntilMidnightInTimeZone('Europe/Berlin');
    }
    tick();
    intervalId = window.setInterval(tick, 1000);
  }

  const actions = el('div', { className: 'tj-setting-actions' });
  if (isToday) {
    const writeBtn = el('button', { className: 'tj-btn large accent', text: 'Keep writing' });
    writeBtn.addEventListener('click', onWriteClick);
    actions.appendChild(writeBtn);
  } else if (isPast) {
    const exploreBtn = el('button', { className: 'tj-btn large primary', text: 'Explore stories' });
    exploreBtn.addEventListener('click', () => {
      const storiesSection = document.querySelector('.tj-stories');
      if (storiesSection) storiesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    actions.appendChild(exploreBtn);
  }

  section.appendChild(label);
  section.appendChild(title);
  section.appendChild(prompt);
  if (isToday) section.appendChild(meta);
  section.appendChild(actions);

  if (intervalId !== null) {
    // Attempt to clear when removed from DOM tree
    const observer = new MutationObserver(() => {
      if (!document.body.contains(section)) {
        if (intervalId !== null) window.clearInterval(intervalId);
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  return section;
}


