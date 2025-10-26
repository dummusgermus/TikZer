import { el, clearChildren } from '../utils/dom';
import { Calendar } from './Calendar';
import type { Story } from '../types';
import { getStoriesForDate } from '../store/storage';
import { getTodayKey } from '../utils/dailySetting';

export type StoriesListOptions = {
  initialStories: Story[];
  onLike: (id: string) => void;
};

type SortKey = 'newest' | 'oldest' | 'popular';

function formatDate(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

function renderCard(story: Story, onLike: (id: string) => void): HTMLElement {
  const card = el('article', { className: 'tj-card' });
  const meta = el('div', { className: 'tj-card-meta', text: `${story.authorName} • ${formatDate(story.createdAt)}` });
  const content = el('div', { className: 'tj-card-content' });
  if (story.title) {
    const heading = el('h4', { className: 'tj-card-title', text: story.title });
    content.appendChild(heading);
  }
  const body = el('div');
  body.innerHTML = story.content;
  content.appendChild(body);
  const actions = el('div', { className: 'tj-card-actions' });
  const likeBtn = el('button', { className: 'tj-btn ghost small', text: `♥ ${story.likes}` });
  likeBtn.addEventListener('click', () => onLike(story.id));
  actions.appendChild(likeBtn);
  card.appendChild(meta);
  card.appendChild(content);
  card.appendChild(actions);
  return card;
}

export function StoriesList(opts: StoriesListOptions & { onDateChange?: (dateKey: string) => void }): { root: HTMLElement; update: (stories: Story[]) => void; getActiveDate: () => string } {
  let allStories: Story[] = opts.initialStories;
  let filtered: Story[] = [...allStories];
  let sortKey: SortKey = 'newest';
  let activeDateKey: string = allStories[0]?.dateKey ?? getTodayKey();

  function getYesterdayKey(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return getTodayKey(d);
  }

  function formatDateKeyHuman(key: string): string {
    const today = getTodayKey();
    if (key === today) return 'Today';
    const yesterday = getYesterdayKey();
    if (key === yesterday) return 'Yesterday';
    const date = new Date(key);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  const section = el('section', { className: 'tj-stories' });
  const header = el('div', { className: 'tj-stories-header' });
  const title = el('h3', { className: 'tj-stories-title', text: 'Stories' });

  const controls = el('div', { className: 'tj-stories-controls' });
  const dateInput = el('input', {
    className: 'tj-date-input',
    attrs: { type: 'date', value: activeDateKey, 'aria-label': 'Select day', max: getTodayKey() },
  }) as HTMLInputElement;
  const dateBtn = el('button', {
    className: 'tj-date-btn',
    attrs: { type: 'button', 'aria-label': 'Select day' },
  }) as HTMLButtonElement;
  dateBtn.innerHTML = `
    <svg class="tj-date-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.5"/>
      <path d="M3 9.5h18" stroke="currentColor" stroke-width="1.5"/>
      <path d="M8 3v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M16 3v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    <span class="tj-date-label"></span>
  `;
  const dateLabel = dateBtn.querySelector('.tj-date-label') as HTMLSpanElement;
  function syncDateButton(): void {
    dateLabel.textContent = formatDateKeyHuman(activeDateKey);
    dateInput.value = activeDateKey;
  }
  syncDateButton();
  const calendar = Calendar({
    initialDateKey: activeDateKey,
    onSelect: (key) => {
      activeDateKey = key;
      allStories = getStoriesForDate(activeDateKey);
      syncDateButton();
      applyFilters();
      calendar.close();
      opts.onDateChange?.(activeDateKey);
    },
  });
  dateBtn.addEventListener('click', () => {
    calendar.setActive(activeDateKey);
    calendar.open(dateBtn);
  });
  const sort = el('select', { className: 'tj-select' }) as HTMLSelectElement;
  sort.innerHTML = `
    <option value="newest">Newest</option>
    <option value="oldest">Oldest</option>
    <option value="popular">Popular</option>
  `;

  controls.appendChild(dateBtn);
  controls.appendChild(dateInput);
  controls.appendChild(sort);
  header.appendChild(title);
  header.appendChild(controls);

  const list = el('div', { className: 'tj-stories-list' });

  function applyFilters(): void {
    filtered = [...allStories];
    switch (sortKey) {
      case 'newest':
        filtered.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'oldest':
        filtered.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case 'popular':
        filtered.sort((a, b) => b.likes - a.likes);
        break;
    }
    render();
  }

  function render(): void {
    clearChildren(list);
    if (filtered.length === 0) {
      list.appendChild(el('div', { className: 'tj-empty', text: 'No stories yet. Be the first!' }));
      return;
    }
    filtered.forEach((s) => list.appendChild(renderCard(s, opts.onLike)));
  }

  dateInput.addEventListener('change', () => {
    // Basic sanity check for YYYY-MM-DD
    const value = (dateInput.value || '').trim();
    if (!/\d{4}-\d{2}-\d{2}/.test(value)) return;
    activeDateKey = value;
    allStories = getStoriesForDate(activeDateKey);
    syncDateButton();
    applyFilters();
  });
  sort.addEventListener('change', () => {
    sortKey = sort.value as SortKey;
    applyFilters();
  });

  // Removed custom overlay calendar: keep native widget for consistent browser UX

  section.appendChild(header);
  section.appendChild(list);
  applyFilters();

  return {
    root: section,
    update: (stories: Story[]) => {
      allStories = stories;
      applyFilters();
    },
    getActiveDate: () => activeDateKey,
  };
}


