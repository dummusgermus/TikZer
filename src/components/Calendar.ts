import { el } from '../utils/dom';
import { getTodayKey } from '../utils/dailySetting';

type CalendarOptions = {
  initialDateKey: string;
  onSelect: (dateKey: string) => void;
};

function parseKeyToDate(key: string): Date {
  // key is YYYY-MM-DD
  const [y, m, d] = key.split('-').map((n) => parseInt(n, 10));
  const date = new Date(Date.UTC(y, m - 1, d));
  // Use local Date at noon to avoid TZ edge cases when rendering
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

function getMonthLabel(date: Date): string {
  return date.toLocaleString(undefined, { month: 'long', year: 'numeric' });
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, delta: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + delta);
  return d;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function Calendar(opts: CalendarOptions): { root: HTMLElement; open: (anchor: HTMLElement) => void; close: () => void; setActive: (key: string) => void } {
  let selectedDate = parseKeyToDate(opts.initialDateKey);
  let viewMonth = startOfMonth(selectedDate);
  const today = new Date();
  const currentMonth = startOfMonth(today);

  const popover = el('div', { className: 'tj-popover' });
  popover.style.position = 'absolute';
  popover.style.inset = 'auto auto auto auto';
  popover.style.zIndex = '200';

  const container = el('div', { className: 'tj-calendar' });
  popover.appendChild(container);

  const header = el('div', { className: 'tj-cal-header' });
  const prevBtn = el('button', { className: 'tj-btn small ghost', attrs: { 'aria-label': 'Previous month', type: 'button' } });
  prevBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 4L7 12l8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const nextBtn = el('button', { className: 'tj-btn small ghost', attrs: { 'aria-label': 'Next month', type: 'button' } });
  nextBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 4l8 8-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const title = el('div', { className: 'tj-cal-title', text: getMonthLabel(viewMonth) });
  header.appendChild(prevBtn);
  header.appendChild(title);
  header.appendChild(nextBtn);

  const week = el('div', { className: 'tj-cal-week' });
  const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  weekdayLabels.forEach((w) => week.appendChild(el('div', { className: 'tj-cal-weekday', text: w })));

  const grid = el('div', { className: 'tj-cal-grid', attrs: { role: 'grid' } });

  container.appendChild(header);
  container.appendChild(week);
  container.appendChild(grid);

  function computeGridDays(monthFirst: Date): Date[] {
    const firstDay = new Date(monthFirst);
    // Monday as first day: convert JS Sunday=0..Saturday=6 to Monday=0..Sunday=6
    const weekday = (firstDay.getDay() + 6) % 7; // 0..6
    const start = new Date(firstDay);
    start.setDate(firstDay.getDate() - weekday);
    const days: Date[] = [];
    for (let i = 0; i < 42; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  }

  function isAfterToday(d: Date): boolean {
    // compare by date parts only
    if (d.getFullYear() > today.getFullYear()) return true;
    if (d.getFullYear() < today.getFullYear()) return false;
    if (d.getMonth() > today.getMonth()) return true;
    if (d.getMonth() < today.getMonth()) return false;
    return d.getDate() > today.getDate();
  }

  function render(): void {
    title.textContent = getMonthLabel(viewMonth);
    // disable navigating into future months
    const nextMonth = startOfMonth(addMonths(viewMonth, 1));
    (nextBtn as HTMLButtonElement).disabled = nextMonth > currentMonth;
    (prevBtn as HTMLButtonElement).disabled = false;
    // clear grid
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    const days = computeGridDays(viewMonth);
    days.forEach((d) => {
      const inMonth = d.getMonth() === viewMonth.getMonth();
      const btn = el('button', { className: 'tj-cal-day', attrs: { type: 'button' } }) as HTMLButtonElement;
      btn.textContent = String(d.getDate());
      if (!inMonth) btn.classList.add('muted');
      if (isSameDay(d, today)) btn.classList.add('today');
      if (isSameDay(d, selectedDate)) btn.classList.add('selected');
      if (isAfterToday(d)) {
        btn.disabled = true;
      } else {
        btn.addEventListener('click', () => {
          selectedDate = d;
          render();
          const key = getTodayKey(d);
          opts.onSelect(key);
        });
      }
      grid.appendChild(btn);
    });
  }

  function reposition(anchor: HTMLElement): void {
    const rect = anchor.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const popWidth = popover.offsetWidth || 260;
    const popHeight = popover.offsetHeight || 260;
    const left = Math.min(rect.left, viewportWidth - popWidth - 12);
    // Prefer above the anchor; fallback below if not enough space
    let topPx = rect.top - popHeight - 8 + window.scrollY;
    if (topPx < window.scrollY + 8) {
      topPx = rect.bottom + 8 + window.scrollY;
    }
    Object.assign(popover.style, {
      top: `${topPx}px`,
      left: `${left + window.scrollX}px`,
    });
  }

  let isOpen = false;
  let anchorEl: HTMLElement | null = null;
  const onResize = () => {
    if (anchorEl) reposition(anchorEl);
  };
  const onScroll = () => {
    if (anchorEl) reposition(anchorEl);
  };
  function onDocClick(ev: MouseEvent): void {
    if (!isOpen) return;
    const target = ev.target as Node;
    if (popover.contains(target)) return;
    if (anchorEl && anchorEl.contains(target)) return;
    api.close();
  }
  function onKey(ev: KeyboardEvent): void {
    if (ev.key === 'Escape') api.close();
  }

  prevBtn.addEventListener('click', () => {
    viewMonth = startOfMonth(addMonths(viewMonth, -1));
    render();
  });
  nextBtn.addEventListener('click', () => {
    viewMonth = startOfMonth(addMonths(viewMonth, 1));
    render();
  });

  render();

  const api = {
    root: popover,
    open: (anchor: HTMLElement) => {
      if (isOpen) return;
      anchorEl = anchor;
      document.body.appendChild(popover);
      reposition(anchor);
      window.addEventListener('resize', onResize);
      window.addEventListener('scroll', onScroll, true);
      document.addEventListener('mousedown', onDocClick);
      document.addEventListener('keydown', onKey);
      isOpen = true;
    },
    close: () => {
      if (!isOpen) return;
      isOpen = false;
      if (popover.parentElement) popover.parentElement.removeChild(popover);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
      anchorEl = null;
    },
    setActive: (key: string) => {
      selectedDate = parseKeyToDate(key);
      viewMonth = startOfMonth(selectedDate);
      render();
    },
  };

  return api;
}


