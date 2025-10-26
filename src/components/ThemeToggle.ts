import './theme-toggle.css';

export type Theme = 'light' | 'dark';

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem('tikzer.theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore
  }
  return 'light'; // default to light
}

function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem('tikzer.theme', theme);
  } catch {
    // ignore
  }
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}

export function ThemeToggle(): HTMLElement {
  const button = document.createElement('button');
  button.className = 'theme-toggle';
  button.setAttribute('id', 'theme-toggle');
  button.setAttribute('title', 'Toggle light & dark');
  button.setAttribute('aria-label', 'Toggle theme');
  
  // Generate unique mask ID
  const maskId = `moon-mask-${Math.random().toString(36).substr(2, 9)}`;
  
  button.innerHTML = `
    <svg class="sun-and-moon" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
      <mask class="moon" id="${maskId}">
        <rect x="0" y="0" width="100%" height="100%" fill="white" />
        <circle cx="24" cy="10" r="6" fill="black" />
      </mask>
      <circle class="sun" cx="12" cy="12" r="6" mask="url(#${maskId})" fill="currentColor" />
      <g class="sun-beams" stroke="currentColor" stroke-linecap="round">
        <line x1="12" y1="1" x2="12" y2="3" />
        <line x1="12" y1="21" x2="12" y2="23" />
        <line x1="1" y1="12" x2="3" y2="12" />
        <line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
       </g>
    </svg>`;

  // initialize from stored preference
  const stored = readTheme();
  applyTheme(stored);
  console.log('ThemeToggle initialized with theme:', stored);

  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Theme toggle clicked');
    const current = document.documentElement.getAttribute('data-theme') as 'light' | 'dark' | null;
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    console.log('Switching theme from', current, 'to', next);
    saveTheme(next);
    applyTheme(next);
  });

  return button;
}


