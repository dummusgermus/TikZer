import type { Story } from '../types';
import { getTodayKey } from '../utils/dailySetting';

const STORAGE_KEYS = {
  stories: 'tuejul.stories',
  theme: 'tuejul.theme',
};

export type Theme = 'light' | 'dark' | 'system';

function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function loadStories(): Story[] {
  return readLocalStorage<Story[]>(STORAGE_KEYS.stories, []);
}

export function saveStories(stories: Story[]): void {
  writeLocalStorage(STORAGE_KEYS.stories, stories);
}

export function addStory(story: Story): void {
  const stories = loadStories();
  stories.unshift(story);
  saveStories(stories);
}

export function getStoriesForDate(dateKey: string): Story[] {
  return loadStories().filter((s) => s.dateKey === dateKey);
}

export function toggleLike(storyId: string): void {
  const stories = loadStories();
  const idx = stories.findIndex((s) => s.id === storyId);
  if (idx >= 0) {
    stories[idx] = { ...stories[idx], likes: stories[idx].likes + 1 };
    saveStories(stories);
  }
}

export function addOrUpdateStory(updated: Story): void {
  const stories = loadStories();
  const idx = stories.findIndex((s) => s.id === updated.id);
  if (idx >= 0) {
    stories[idx] = updated;
  } else {
    stories.unshift(updated);
  }
  saveStories(stories);
}

export function readTheme(): Theme {
  return readLocalStorage<Theme>(STORAGE_KEYS.theme, 'system');
}

export function saveTheme(theme: Theme): void {
  writeLocalStorage(STORAGE_KEYS.theme, theme);
}

export function resolveEffectiveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return theme;
}

export function applyTheme(theme: Theme): void {
  const effective = resolveEffectiveTheme(theme);
  document.documentElement.setAttribute('data-theme', effective);
}

// Seed some mock stories the first time to make the prototype feel alive
export function seedMockStories(): void {
  const current = loadStories();
  if (current.length > 0) return;
  const today = getTodayKey();
  const now = Date.now();
  const base: Story[] = [
    {
      id: crypto.randomUUID(),
      authorName: 'Mara',
      content:
        'I pocket the note, still damp from the fog, and step onto the ferry. The river keeps its secrets, but the gulls don\'t.',
      createdAt: now - 1000 * 60 * 60 * 2,
      likes: 7,
      dateKey: today,
    },
    {
      id: crypto.randomUUID(),
      authorName: 'Ilyas',
      content:
        'When the lights blink out, all I can hear is the greenhouse breathing. Somebody whispers my name from the orchids.',
      createdAt: now - 1000 * 60 * 60 * 5,
      likes: 12,
      dateKey: today,
    },
    {
      id: crypto.randomUUID(),
      authorName: 'Ara',
      content:
        'The handwritten sign is new, the message old: "Back at blue hour." I wait anyway. The elevator hums like a held breath.',
      createdAt: now - 1000 * 60 * 60 * 10,
      likes: 3,
      dateKey: today,
    },
  ];
  saveStories(base);
}


