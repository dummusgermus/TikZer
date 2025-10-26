import { el } from '../utils/dom';
import type { DailySetting } from '../utils/dailySetting';
import { addStory } from '../store/storage';

export type EditorPageOptions = {
  setting: DailySetting;
  onExit: () => void;
  authorName?: string;
};

export function EditorPage(opts: EditorPageOptions): HTMLElement {
  const container = el('div', { className: 'tj-editor-page' });

  // Header with theme and actions
  const header = el('div', { className: 'tj-editor-header' });
  const backBtn = el('button', { className: 'tj-btn ghost', text: 'Back', attrs: { type: 'button' } });
  backBtn.addEventListener('click', () => opts.onExit());
  const meta = el('div', { className: 'tj-editor-meta' });
  const kicker = el('div', { className: 'tj-kicker', text: "today's setting" });
  const title = el('h1', { className: 'tj-setting-title', text: opts.setting.title });
  const prompt = el('p', { className: 'tj-setting-prompt', text: opts.setting.prompt });
  meta.appendChild(kicker);
  meta.appendChild(title);
  meta.appendChild(prompt);
  const publishBtn = el('button', { className: 'tj-btn primary', text: 'Publish', attrs: { type: 'button' } });
  header.appendChild(backBtn);
  header.appendChild(meta);
  header.appendChild(publishBtn);

  // Title input
  const titleInput = el('input', {
    className: 'tj-input tj-editor-title',
    attrs: { placeholder: 'Story title (optional)' },
  }) as HTMLInputElement;

  // Editor surface (toolbar integrated into writing field)
  const surface = el('div', { className: 'tj-editor-surface' });
  const toolbar = el('div', { className: 'tj-editor-toolbar' });
  const btnBold = makeToolButton({ key: 'bold', aria: 'Bold', html: '<span class="label bold">B</span>' }, () => execInline('bold'));
  const btnItalic = makeToolButton({ key: 'italic', aria: 'Italic', html: '<span class="label italic">I</span>' }, () => execInline('italic'));
  const btnUnderline = makeToolButton({ key: 'underline', aria: 'Underline', html: '<span class="label underline">U</span>' }, () => execInline('underline'));
  const btnStrike = makeToolButton({ key: 'strikeThrough', aria: 'Strikethrough', html: '<span class="label strike">S</span>' }, () => execInline('strikeThrough'));
  const btnQuote = makeToolButton({ key: 'quote', aria: 'Quote', html: '<span class="label">“”</span>' }, () => applyHeading('BLOCKQUOTE'));
  const btnCenter = makeToolButton({ key: 'center', aria: 'Center align', html: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6h16M7 10h10M5 14h14M8 18h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' }, () => toggleCenter());
  [
    btnBold,
    btnItalic,
    btnUnderline,
    btnStrike,
    btnQuote,
    btnCenter,
  ].forEach((b) => toolbar.appendChild(b));

  // ContentEditable editor area
  const editor = el('div', { className: 'tj-editor-area', attrs: { contenteditable: 'true', role: 'textbox' } });
  editor.addEventListener('input', () => updateWordCount());
  editor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      doPublish();
    }
  });
  document.addEventListener('selectionchange', updateActiveToolbar, true);

  const helper = el('div', { className: 'tj-helper', text: 'Be kind. No hate speech. No spoilers.' });
  const bottomBar = el('div', { className: 'tj-editor-bottom' });
  const count = el('span', { className: 'tj-counter', text: '0 words' });
  bottomBar.appendChild(count);

  function updateWordCount(): void {
    const text = editor.textContent || '';
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    count.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
  }

  function doPublish(): void {
    const rawHtml = editor.innerHTML.trim();
    const titleText = titleInput.value.trim();
    if (!rawHtml) return;
    addStory({
      id: crypto.randomUUID(),
      authorName: opts.authorName ?? 'Anonymous',
      content: sanitizeHtml(rawHtml),
      title: titleText || undefined,
      createdAt: Date.now(),
      likes: 0,
      dateKey: opts.setting.dateKey,
    });
    opts.onExit();
  }

  publishBtn.addEventListener('click', doPublish);

  container.appendChild(header);
  container.appendChild(titleInput);
  surface.appendChild(toolbar);
  surface.appendChild(editor);
  container.appendChild(surface);
  container.appendChild(helper);
  container.appendChild(bottomBar);

  return container;
}

// Basic sanitizer: strip script tags
function sanitizeHtml(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;
  const scripts = template.content.querySelectorAll('script');
  scripts.forEach((s) => s.remove());
  return template.innerHTML;
}

type ToolButtonSpec = { key: string; aria: string; html: string };

function makeToolButton(spec: ToolButtonSpec, onClick: () => void): HTMLButtonElement {
  const b = el('button', {
    className: 'tj-btn small ghost tj-tool-btn',
    html: spec.html,
    attrs: { type: 'button', 'data-tool': spec.key, 'aria-label': spec.aria, title: spec.aria },
  }) as HTMLButtonElement;
  b.addEventListener('click', () => {
    onClick();
  });
  return b;
}

function toggleCenter(): void {
  const range = getSelectionRangeWithinEditor();
  if (!range) return;
  const centered = document.queryCommandState('justifyCenter');
  document.execCommand(centered ? 'justifyLeft' : 'justifyCenter');
}

function getEditorRoot(node: Node | null): HTMLElement | null {
  while (node) {
    if (node instanceof HTMLElement && node.classList.contains('tj-editor-area')) return node;
    node = (node as HTMLElement).parentNode as Node | null;
  }
  return null;
}

function getSelectionRangeWithinEditor(): Range | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  const editor = getEditorRoot(range.commonAncestorContainer);
  if (!editor) return null;
  return range;
}

function getBlockAncestor(node: Node): HTMLElement | null {
  let el: Node | null = node;
  while (el && el instanceof HTMLElement) {
    if (el.classList.contains('tj-editor-area')) return null; // do not treat editor root as a block
    const display = getComputedStyle(el).display;
    if (
      display === 'block' ||
      el.tagName === 'LI' ||
      /^H[1-6]$/.test(el.tagName) ||
      el.tagName === 'P' ||
      el.tagName === 'BLOCKQUOTE'
    ) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

function execInline(cmd: string): void {
  const range = getSelectionRangeWithinEditor();
  if (!range) return;
  document.execCommand(cmd, false);
}

function unwrapFromLists(range: Range): void {
  let node: Node | null = range.commonAncestorContainer;
  let foundUL = false;
  let foundOL = false;
  while (node && node instanceof HTMLElement) {
    if (node.tagName === 'UL') foundUL = true;
    if (node.tagName === 'OL') foundOL = true;
    node = node.parentElement;
  }
  if (foundUL) document.execCommand('insertUnorderedList');
  if (foundOL) document.execCommand('insertOrderedList');
}

function applyHeading(tag: 'H1' | 'H2' | 'BLOCKQUOTE'): void {
  const range = getSelectionRangeWithinEditor();
  if (!range) return;
  const editorRoot = getEditorRoot(range.commonAncestorContainer);
  if (!editorRoot) return;
  let block = getBlockAncestor(range.commonAncestorContainer) as HTMLElement | null;
  if (!block) {
    // Operate on the first block or create a new one if empty
    const firstEl = editorRoot.firstElementChild as HTMLElement | null;
    if (firstEl && (firstEl.tagName === 'P' || firstEl.tagName === 'BLOCKQUOTE' || /^H[1-6]$/.test(firstEl.tagName))) {
      block = firstEl;
    } else if (editorRoot.childNodes.length === 0 || (editorRoot.textContent || '').trim() === '') {
      if (tag === 'BLOCKQUOTE') {
        const bq = document.createElement('BLOCKQUOTE');
        const p = document.createElement('P');
        p.innerHTML = '<br>';
        bq.appendChild(p);
        editorRoot.appendChild(bq);
        setCaretToEnd(p);
        return;
      }
      return;
    }
  }
  if (!block) return;

  // If inside a list item, lift it out and wrap appropriately
  if (block.tagName === 'LI') {
    const li = block;
    const list = li.parentElement as HTMLElement | null; // UL/OL
    const newTag = decideNextTag(li, tag);
    let newEl: HTMLElement;
    if (newTag === 'BLOCKQUOTE') {
      const bq = document.createElement('BLOCKQUOTE');
      const p = document.createElement('P');
      p.innerHTML = li.innerHTML;
      bq.appendChild(p);
      newEl = bq;
    } else {
      newEl = document.createElement(newTag);
      newEl.innerHTML = li.innerHTML;
    }
    if (list && list.parentElement) {
      list.parentElement.insertBefore(newEl, li);
      li.remove();
      cleanupEmptyList(list);
      setCaretToEnd(newEl);
    }
    return;
  }

  // Blockquote special handling to ensure a single container spans multiple lines
  if (tag === 'BLOCKQUOTE') {
    const existingBQ = closestTag(block, 'BLOCKQUOTE');
    if (existingBQ) {
      // Split the blockquote around the active paragraph so only that line exits the quote
      const activeP = closestTag(block, 'P') || wrapBlockAsParagraph(block);
      if (!activeP) return;
      splitBlockquoteAroundParagraph(existingBQ, activeP);
      setCaretToEnd(activeP);
      return;
    }
    // Wrap the current block into a single blockquote with a paragraph inside
    const bq = document.createElement('BLOCKQUOTE');
    const p = document.createElement('P');
    p.innerHTML = block.innerHTML;
    bq.appendChild(p);
    block.replaceWith(bq);
    setCaretToEnd(p);
    return;
  }

  // Other tags (currently unused): simple replace/toggle
  const currentTag = block.tagName.toUpperCase();
  const nextTag = decideNextTag(block, tag);
  if (currentTag === nextTag) return;
  const replacement = document.createElement(nextTag);
  replacement.innerHTML = block.innerHTML;
  block.replaceWith(replacement);
  setCaretToEnd(replacement);
}

function cleanupEmptyList(list: HTMLElement): void {
  if ((list.tagName === 'UL' || list.tagName === 'OL') && list.querySelectorAll('li').length === 0) {
    list.remove();
  }
}

function decideNextTag(block: HTMLElement, request: 'H1' | 'H2' | 'BLOCKQUOTE'): 'H1' | 'H2' | 'BLOCKQUOTE' | 'P' {
  const current = block.tagName.toUpperCase();
  if (current === request) return 'P';
  return request;
}

function setCaretToEnd(element: HTMLElement): void {
  element.focus();
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

// List creation is intentionally not provided anymore per requirements.

function updateActiveToolbar(): void {
  const range = getSelectionRangeWithinEditor();
  const root = document.querySelector('.tj-editor-page');
  if (!range || !root) {
    root?.querySelectorAll('.tj-tool-btn').forEach((b) => (b as HTMLButtonElement).classList.remove('active'));
    return;
  }
  const is = (cmd: string) => document.queryCommandState(cmd);
  const block = getBlockAncestor(range.commonAncestorContainer);
  const tag = block ? block.tagName.toUpperCase() : '';
  const map: Record<string, boolean> = {
    bold: is('bold'),
    italic: is('italic'),
    underline: is('underline'),
    strikeThrough: is('strikeThrough'),
    BLOCKQUOTE: !!closestTag(block as HTMLElement | null, 'BLOCKQUOTE'),
    CENTER: document.queryCommandState('justifyCenter'),
  };
  const setActive = (key: string, active: boolean) => {
    const btn = root.querySelector<HTMLButtonElement>(`.tj-tool-btn[data-tool="${key}"]`);
    if (!btn) return;
    btn.classList.toggle('active', active);
  };
  setActive('bold', map.bold);
  setActive('italic', map.italic);
  setActive('underline', map.underline);
  setActive('strikeThrough', map.strikeThrough);
  setActive('quote', map.BLOCKQUOTE);
  setActive('center', map.CENTER);
}

function closestTag(node: HTMLElement | null, tag: string): HTMLElement | null {
  let el: HTMLElement | null = node;
  const upper = tag.toUpperCase();
  while (el) {
    if (el.tagName === upper) return el;
    el = el.parentElement;
  }
  return null;
}


