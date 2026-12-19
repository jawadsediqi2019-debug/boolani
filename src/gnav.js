// The site-wide menu (Home · Courses · Learn Coding · Code ▾ · Exam cheat codes) and the
// search box (Ctrl K) that finds any lesson, course or language in one place.
import { allRoutes } from './seo.js';
import { LANGUAGES } from './templates.js';
import './gnav.css';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SEARCH_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';

// The menu links. Texts are filled by the page's normal i18n (data-i18n).
export function navHtml() {
  return `
  <nav class="gnav" aria-label="Main">
    <a href="/" data-nav="home" data-i18n="navHome">Home</a>
    <a href="/learn" data-nav="learn" data-i18n="navCourses">Courses</a>
    <a href="/practice" data-nav="practice" data-i18n="navLearnCoding">Learn Coding</a>
    <div class="gnav-code">
      <button type="button" class="gnav-code-btn" aria-haspopup="true" aria-expanded="false"><span data-i18n="navCode">Code</span><i aria-hidden="true">▾</i></button>
      <div class="gnav-menu" role="menu">${LANGUAGES.map((l) => `<a role="menuitem" href="/${l.id}" style="--c:${l.color}"><i></i>${esc(l.name)}</a>`).join('')}</div>
    </div>
    <a href="/learn/hardware" data-nav="exam" data-i18n="navExam">Exam cheat codes</a>
  </nav>`;
}
export function searchBtnHtml() {
  return `<button type="button" class="gsearch-btn" data-search aria-label="Search">${SEARCH_ICO}<span data-i18n="searchPh">Search anything…</span><kbd>Ctrl K</kbd></button>`;
}

// Mark the menu link of the part of the site that is open.
export function markNav(path) {
  const key = path === '/' ? 'home' : path.startsWith('/learn') ? 'learn' : path.startsWith('/practice') ? 'practice' : 'code';
  for (const a of document.querySelectorAll('.gnav [data-nav]')) a.classList.toggle('on', a.dataset.nav === key);
  for (const b of document.querySelectorAll('.gnav-code-btn')) b.classList.toggle('on', key === 'code');
}

// ---------------------------------------------------------------- search
function buildIndex(t, ui) {
  const items = [];
  for (const l of LANGUAGES) items.push({ path: '/' + l.id, title: t(ui, 'openEditor').replace('{L}', l.name), group: 'Code', keys: `${l.name} ${l.id} editor compiler run code` });
  for (const r of allRoutes()) {
    if (r.path === '/' || LANGUAGES.some((l) => r.path === '/' + l.id)) continue;
    const parts = r.title.replace(/\s*\|\s*Boolani\s*$/, '').split(' — ');
    let title = parts[0], group = 'Boolani';
    if (r.path.startsWith('/learn/hardware')) group = 'Hardware & Software';
    else if (r.path.startsWith('/learn/flowchart')) group = 'Flowcharts';
    else if (r.path.startsWith('/learn/pseudocode')) group = 'Pseudocode';
    else if (r.path.startsWith('/practice/')) group = 'Learn Coding';
    else if (r.path === '/learn') { title = 'All courses'; group = 'Courses'; }
    else if (r.path === '/practice') { title = 'Learn Coding — all programs'; group = 'Learn Coding'; }
    if (/^\/learn\/[a-z]+$/.test(r.path)) group = 'Course';
    items.push({ path: r.path, title, group, sub: parts.slice(1).join(' — '), keys: `${r.title} ${r.desc || ''}` });
  }
  return items.map((it) => ({ ...it, hay: `${it.title} ${it.group} ${it.keys}`.toLowerCase() }));
}

export function initSearch({ t, getUi, navigate }) {
  const ov = document.createElement('div');
  ov.className = 'gsearch';
  ov.hidden = true;
  ov.innerHTML = `<div class="gsearch-box" role="dialog" aria-modal="true" aria-label="Search">
    <label class="gsearch-field">${SEARCH_ICO}<input type="search" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></label>
    <div class="gsearch-list" role="listbox"></div>
    <div class="gsearch-foot"></div></div>`;
  document.body.appendChild(ov);
  const input = ov.querySelector('input'), list = ov.querySelector('.gsearch-list'), foot = ov.querySelector('.gsearch-foot');
  let index = null, shown = [], sel = 0;

  function render() {
    const ui = getUi();
    const q = input.value.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    if (!words.length) shown = index.filter((it) => it.group === 'Code' || it.group === 'Course' || it.path === '/practice');
    else {
      shown = index.map((it) => {
        if (!words.every((w) => it.hay.includes(w))) return null;
        const ti = it.title.toLowerCase();
        return { it, score: (ti.startsWith(words[0]) ? 3 : 0) + (ti.includes(q) ? 2 : 0) + (it.group === 'Code' ? 0.5 : 0) };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 40).map((x) => x.it);
    }
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map((it, i) => `<a href="${it.path}" class="gs-item ${i === sel ? 'sel' : ''}" role="option" data-i="${i}"><b>${esc(it.title)}</b><span>${esc(it.group)}</span></a>`).join('')
      : `<div class="gs-empty">${esc(t(ui, 'srchEmpty'))}</div>`;
    foot.textContent = t(ui, 'srchHint');
    input.placeholder = t(ui, 'searchPh');
  }
  function open() {
    if (!index) index = buildIndex(t, getUi());
    ov.hidden = false; input.value = ''; sel = 0; render();
    setTimeout(() => input.focus(), 10);
  }
  function close() { ov.hidden = true; }
  function go(i) { const it = shown[i]; if (!it) return; close(); navigate(it.path); }

  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); render(); list.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); list.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    else if (e.key === 'Escape') close();
  });
  list.addEventListener('click', (e) => { const a = e.target.closest('.gs-item'); if (!a) return; e.preventDefault(); e.stopPropagation(); go(Number(a.dataset.i)); });
  ov.addEventListener('mousedown', (e) => { if (e.target === ov) close(); });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-search]')) { e.preventDefault(); open(); return; }
    // the Code ▾ menu
    const cb = e.target.closest('.gnav-code-btn');
    for (const m of document.querySelectorAll('.gnav-code.open')) if (!cb || !m.contains(cb)) { m.classList.remove('open'); m.querySelector('.gnav-code-btn').setAttribute('aria-expanded', 'false'); }
    if (cb) { const box = cb.parentElement; const o = !box.classList.contains('open'); box.classList.toggle('open', o); cb.setAttribute('aria-expanded', String(o)); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ov.hidden ? open() : close(); }
    else if (e.key === 'Escape' && !ov.hidden) close();
  }, true);
  return { open, close };
}
