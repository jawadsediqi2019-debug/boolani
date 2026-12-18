// Boolani on phones (≤ 760 px wide). Nothing here runs or shows on a computer screen.
// - the editor screen becomes tabs at the bottom: (Lesson) | Code | Output
// - a symbol bar above the phone keyboard: { } ( ) ; " < > = …
// - Piraki floats on every page (in the editor, his mistake helper already does)
import './phone.css';

export const PHONE = window.matchMedia('(max-width: 760px)');
export const isPhone = () => PHONE.matches;

const SYMBOLS = ['⇥', '{', '}', '(', ')', ';', '"', "'", '<', '>', '=', '+', '-', '*', '/', '%', '[', ']', '&', '|', '!', ',', '.', ':', '_', '#', '\\'];

export function initPhone({ ide, editor, t, getUi, bearSvg, langs }) {
  // ---------------- tabs in the editor screen ----------------
  const tabs = document.createElement('nav');
  tabs.className = 'm-tabs';
  tabs.innerHTML = `
    <button data-mt="lesson"><span>📖</span><b>Lesson</b></button>
    <button data-mt="code"><span>✏️</span><b>Code</b></button>
    <button data-mt="output"><span>▶</span><b>Output</b><i class="m-dot"></i></button>`;
  ide.appendChild(tabs);
  let cur = 'code';
  function tab(name) {
    if (!isPhone()) return;
    if (name === 'lesson' && !ide.classList.contains('practicing')) name = 'code';
    cur = name;
    ide.dataset.mtab = name;
    tabs.querySelectorAll('[data-mt]').forEach((b) => b.classList.toggle('on', b.dataset.mt === name));
    if (name === 'output') tabs.querySelector('.m-dot').classList.remove('on');
    if (name === 'code') requestAnimationFrame(() => editor.view.requestMeasure());
  }
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mt]');
    if (b) tab(b.dataset.mt);
  });
  // something new in the terminal while you look at another tab → a small dot
  const term = ide.querySelector('.term-host');
  new MutationObserver(() => { if (isPhone() && cur !== 'output') tabs.querySelector('.m-dot').classList.add('on'); })
    .observe(term, { childList: true, subtree: true, characterData: true });

  // ---------------- symbol bar above the keyboard ----------------
  const bar = document.createElement('div');
  bar.className = 'sym-bar';
  bar.innerHTML = SYMBOLS.map((s) => `<button data-sym="${s === '"' ? '&quot;' : s}">${s === '⇥' ? '⇥ Tab' : s}</button>`).join('');
  document.body.appendChild(bar);
  bar.addEventListener('pointerdown', (e) => e.preventDefault());   // keep the keyboard open
  bar.addEventListener('mousedown', (e) => e.preventDefault());
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sym]');
    if (!b) return;
    editor.insert(b.dataset.sym === '⇥' ? '    ' : b.dataset.sym);
  });
  const vv = window.visualViewport;
  function place() {
    if (!bar.classList.contains('on')) return;
    const top = vv ? vv.offsetTop + vv.height - bar.offsetHeight : window.innerHeight - bar.offsetHeight;
    bar.style.top = Math.max(0, top) + 'px';
  }
  if (vv) { vv.addEventListener('resize', place); vv.addEventListener('scroll', place); }
  let hideTimer = null;
  const cm = ide.querySelector('.editor-host');
  // Only when the student really taps the code (a script moving the cursor must not pop the bar up).
  let touched = 0;
  const showBar = () => {
    clearTimeout(hideTimer);
    bar.classList.add('on'); document.body.classList.add('kb-open');
    place(); setTimeout(place, 350);
  };
  cm.addEventListener('pointerdown', () => {
    touched = Date.now();
    if (isPhone() && cm.contains(document.activeElement)) showBar();   // already focused: the keyboard opens now
  });
  cm.addEventListener('focusin', () => {
    if (!isPhone() || Date.now() - touched > 1500) return;
    showBar();
  });
  cm.addEventListener('focusout', () => {
    hideTimer = setTimeout(() => { bar.classList.remove('on'); document.body.classList.remove('kb-open'); }, 150);
  });

  // ---------------- Piraki floating on every other page ----------------
  const fab = document.createElement('button');
  fab.className = 'pk-float';
  fab.setAttribute('aria-label', 'Piraki');
  fab.innerHTML = bearSvg;
  const sheet = document.createElement('div');
  sheet.className = 'pk-sheet';
  document.body.append(fab, sheet);
  function renderSheet() {
    const ui = getUi();
    sheet.innerHTML = `<div class="pk-sheet-in" dir="${ui === 'fa' ? 'rtl' : 'ltr'}">
      <div class="pk-sheet-top"><span class="pk-sheet-face">${bearSvg}</span><div><b>${t(ui, 'imPiraki')}</b><small>${t(ui, 'pkWhere')}</small></div><button class="pk-x" aria-label="Close">✕</button></div>
      <a class="pk-go p" href="#/practice"><span>&lt;/&gt;</span><div><b>${t(ui, 'practiceBtn')}</b><small>${t(ui, 'practiceBtnSub')}</small></div></a>
      <a class="pk-go l" href="#/learn"><span>📖</span><div><b>${t(ui, 'learnBtn')}</b><small>${t(ui, 'learnBtnSub')}</small></div></a>
      <div class="pk-langs-h">${t(ui, 'pickLang')}</div>
      <div class="pk-langs">${langs.map((l) => `<a href="#/${l.id}" style="--c:${l.color}"><span dir="ltr">${l.badge}</span>${l.name}</a>`).join('')}</div>
      <a class="pk-home" href="#/">⌂ ${t(ui, 'home')}</a></div>`;
  }
  const open = () => { renderSheet(); sheet.classList.add('open'); };
  const close = () => sheet.classList.remove('open');
  fab.onclick = open;
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.pk-x, a')) close(); });
  window.addEventListener('hashchange', close);

  function screen(name) {
    // name: 'home' | 'ide' | 'practice' | 'learn'
    document.body.dataset.screen = name;
  }

  return { tab, screen, get tabName() { return cur; } };
}
