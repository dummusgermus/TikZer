import { el } from '../utils/dom';
import { ThemeToggle } from './ThemeToggle';

export function Header(onLoginClick: () => void): HTMLElement {
  const container = el('header', { className: 'tj-header' });

  const brand = el('a', { className: 'tj-brand', text: 'tuejul', attrs: { href: '#' } });

  const right = el('div', { className: 'tj-header-actions' });
  const themeBtn = ThemeToggle();

  const loginBtn = el('button', { className: 'tj-btn primary', text: 'Log in' });
  loginBtn.addEventListener('click', onLoginClick);

  right.appendChild(themeBtn);
  right.appendChild(loginBtn);

  container.appendChild(brand);
  container.appendChild(right);
  return container;
}


