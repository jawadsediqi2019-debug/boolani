// Boolani — the main app: home screen, editor screen, and how they connect.
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/700.css';
import './styles.css';

import { UI, t, num } from './i18n.js';
import { LANGUAGES, TEMPLATES } from './templates.js';
import { createEditor } from './editor.js';
import { createTerminal } from './terminal.js';
import { createBoo, BEAR_SVG, BEAR_DEFS, BEAR_STANDALONE, ICON } from './boo.js';
import { explain } from './helper/catalog.js';
import { Engines } from './runtime.js';
import { createLearn, BOOK } from './learn/index.js';

// ---------------- small helpers ----------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('boolani.' + k); return v === null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('boolani.' + k, v); } catch { /* private mode: ignore */ } },
};
const langInfo = (id) => LANGUAGES.find((l) => l.id === id);
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------- state ----------------
const state = {
  ui: ['en', 'tr', 'fa'].includes(store.get('ui', 'en')) ? store.get('ui', 'en') : 'en',
  codeLang: null,
  problems: [],
  showWhy: false,     // "Why?" tabs only after pressing Run
  engine: {},          // clang/python: { ready, pct }
  checking: false,
  status: 'idle',
};

// ---------------- page skeleton ----------------
document.body.insertAdjacentHTML('afterbegin', BEAR_DEFS);
// Small Piraki icon used inside buttons (CSS background).
document.documentElement.style.setProperty('--pk', `url("data:image/svg+xml,${encodeURIComponent(BEAR_STANDALONE)}")`);
const app = $('#app');
app.innerHTML = `
  <div class="aurora"><span></span><span></span><span></span></div>
  <div class="gridfloor"></div>

  <section id="home" class="screen">
    <header class="topbar home-bar">
      <a class="logo" href="#/"><span class="logo-mark">B</span><span class="logo-text">boolani</span></a>
      <div class="spacer"></div>
      <div class="ui-switch"></div>
    </header>
    <main class="hero">
      <div class="hero-left">
        <div class="eyebrow"><span class="dot"></span><span data-i18n="tagline"></span></div>
        <h1 data-i18n-html="heroTitle"></h1>
        <p class="hero-sub" data-i18n="heroSub"></p>
        <div class="features">
          <div class="feature"><span class="f-ico">⌨️</span><div><b data-i18n="feature1"></b><span data-i18n="feature1d"></span></div></div>
          <div class="feature"><span class="f-ico">🟥</span><div><b data-i18n="feature2"></b><span data-i18n="feature2d"></span></div></div>
          <div class="feature"><span class="f-ico">🌍</span><div><b data-i18n="feature3"></b><span data-i18n="feature3d"></span></div></div>
        </div>
        <a class="learn-btn" href="#/learn"><span class="book-wrap">${BOOK}</span><span><b data-i18n="learnBtn"></b><small data-i18n="learnBtnSub"></small></span><span class="arrow">→</span></a>
      </div>
      <div class="hero-right">
        <div class="hero-bear">${BEAR_SVG}<div class="bubble"><b data-i18n="pickLang"></b><span data-i18n="imPiraki"></span></div></div>
        <div class="cards"></div>
      </div>
    </main>
    <footer class="home-foot"><span class="made-by" data-i18n="madeBy"></span><span class="sep">·</span><span data-i18n="footer"></span></footer>
  </section>

  <section id="ide" class="screen" hidden>
    <header class="topbar ide-bar">
      <a class="logo small" href="#/" title=""><span class="logo-mark">B</span><span class="logo-text">boolani</span></a>
      <div class="lang-picker">
        <button class="lang-current"></button>
        <div class="lang-menu"></div>
      </div>
      <div class="status-chip"><span class="status-dot"></span><span class="status-text"></span></div>
      <div class="spacer"></div>
      <div class="ui-switch"></div>
      <button class="run-btn"><span class="run-ico">▶</span><span class="run-label"></span></button>
    </header>
    <div class="progress"><span></span></div>
    <main class="workspace">
      <div class="editor-card glass" dir="ltr">
        <div class="card-head">
          <span class="file-tab"><span class="file-dot"></span><span class="file-name"></span></span>
          <div class="spacer"></div>
          <button class="tool-btn undo-btn" disabled><span class="ico">↶</span><span data-i18n="undo"></span></button>
          <button class="tool-btn redo-btn" disabled><span class="ico">↷</span><span data-i18n="redo"></span></button>
          <span class="tool-sep"></span>
          <button class="ghost-btn reset-btn" data-i18n="resetCode"></button>
        </div>
        <div class="editor-host"></div>
      </div>
      <div class="term-card glass">
        <div class="card-head">
          <span class="term-title"><span class="term-dots"><i></i><i></i><i></i></span><span data-i18n="terminal"></span></span>
          <span class="term-summary"></span>
          <div class="spacer"></div>
          <button class="ghost-btn clear-btn" data-i18n="clear"></button>
        </div>
        <div class="term-host" dir="ltr"></div>
      </div>
    </main>
    <div class="boo-root"></div>
  </section>
  <section id="learn" class="screen" hidden></section>
  <div class="toast" hidden></div>
`;

const home = $('#home');
const ide = $('#ide');
const learnEl = $('#learn');
const learn = createLearn(learnEl, {
  getUi: () => state.ui,
  bear: BEAR_SVG,
  logoHtml: '<a class="logo small" href="#/"><span class="logo-mark">B</span><span class="logo-text">boolani</span></a>',
});

// ---------------- language cards ----------------
function renderCards() {
  $('.cards').innerHTML = LANGUAGES.map((l) => `
    <button class="lang-card ${l.ready ? '' : 'soon'}" data-lang="${l.id}" style="--c:${l.color};--g:${l.glow}">
      <span class="badge${l.badge.length > 3 ? ' long' : ''}" dir="ltr">${l.badge}</span>
      <span class="card-name" dir="ltr">${l.name}</span>
      ${l.ready ? '<span class="card-go">→</span>' : `<span class="soon-tag">${t(state.ui, 'comingSoon')}</span>`}
    </button>`).join('');
}
$('.cards').addEventListener('click', (e) => {
  const b = e.target.closest('.lang-card');
  if (!b) return;
  const l = langInfo(b.dataset.lang);
  if (!l.ready) { toast(t(state.ui, 'csharpSoon')); return; }
  location.hash = '#/' + l.id;
});

// ---------------- UI language switch ----------------
function renderSwitches() {
  for (const el of $$('.ui-switch')) {
    el.innerHTML = ['en', 'tr', 'fa'].map((k) => `<button data-ui="${k}" class="${k === state.ui ? 'on' : ''}" title="${UI[k].langName}">${k.toUpperCase()}</button>`).join('');
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ui]');
  if (b) setUi(b.dataset.ui);
});

function setUi(ui) {
  state.ui = ui;
  store.set('ui', ui);
  applyTexts();
}

function applyTexts() {
  const ui = state.ui;
  document.documentElement.lang = ui;
  document.documentElement.dir = UI[ui].dir;
  for (const el of $$('[data-i18n]')) el.textContent = t(ui, el.dataset.i18n);
  for (const el of $$('[data-i18n-html]')) el.innerHTML = t(ui, el.dataset.i18nHtml);
  $('.logo.small').title = t(ui, 'home');
  renderSwitches();
  if (!learnEl.hidden) learn.refresh();
  renderCards();
  renderLangPicker();
  renderRunButton();
  renderStatus();
  renderSummary();
  terminal.setPlaceholder(t(ui, 'typeHere'));
  editor.setProblems(state.problems, t(ui, 'why'), state.showWhy);
  editor.setPlaceholder(t(ui, 'editorPlaceholder'));
  boo.render();
  renderUndo();
}

// ---------------- editor, terminal, Boo, engines ----------------
const engines = new Engines({
  onProgress: (kind, pct) => { state.engine[kind] = { ...(state.engine[kind] || {}), pct }; renderStatus(); },
  // Python had to be stopped the hard way: quietly load it again in the background.
  onReset: (kind) => {
    state.engine[kind] = { ready: false, pct: 0 };
    setTimeout(() => engines.warm('python').then(() => { state.engine[kind] = { ready: true, pct: 100 }; renderStatus(); }), 50);
  },
});

const editor = createEditor($('.editor-host'), {
  onChange: () => { renderUndo(); checkSoon(); },
  onWhy: (index) => boo.showProblem(index),
  onRun: () => run(),
});

const terminal = createTerminal($('.term-host'), { onSubmit: (text) => engines.sendInput(text) });

const boo = createBoo($('.boo-root'), {
  getUi: () => state.ui,
  getCodeLang: () => state.codeLang,
  getCode: () => editor.getCode(),
  getLine: (n) => editor.lineText(n),
  applyFix: (p) => editor.applyFix(p),
  reveal: (p) => editor.reveal(p),
});

function setProblems(list, fromRun = false) {
  state.problems = list;
  state.showWhy = fromRun && list.length > 0;
  editor.setProblems(list, t(state.ui, 'why'), state.showWhy);
  boo.setProblems(list);
  renderSummary();
  renderStatus();
}

// Old saved code from earlier versions is no longer used: clean it up.
try { for (const k of Object.keys(localStorage)) if (k.startsWith('boolani.code.')) localStorage.removeItem(k); } catch { /* ignore */ }

// ---------------- live checking ----------------
let checkTimer = null;
let checkSeq = 0;
function checkSoon(delay = 650) {
  clearTimeout(checkTimer);
  checkTimer = setTimeout(checkNow, delay);
}
async function checkNow() {
  const lang = state.codeLang;
  if (!lang) return;
  const kind = engines.engineFor(lang);
  if (kind && !(state.engine[kind] && state.engine[kind].ready)) return; // engine still loading
  if (engines.running && lang === 'python') return; // Python is busy running the program
  const code = editor.getCode();
  const seq = ++checkSeq;
  state.checking = true; renderStatus();
  try {
    const list = await engines.check(lang, code);
    if (seq !== checkSeq || editor.getCode() !== code || state.codeLang !== lang) return;
    setProblems(list);
  } catch { /* ignore */ } finally {
    if (seq === checkSeq) { state.checking = false; renderStatus(); }
  }
}

// ---------------- status, summary, run button ----------------
function renderStatus() {
  const chip = $('.status-chip');
  if (!chip || !state.codeLang) return;
  const ui = state.ui;
  const kind = engines.engineFor(state.codeLang);
  const eng = kind ? state.engine[kind] : { ready: true };
  let cls = 'ok', text = t(ui, 'allGood');
  const errs = state.problems.filter((p) => p.severity === 'error').length;
  const warns = state.problems.length - errs;
  if (eng && !eng.ready) {
    cls = 'load'; text = `${t(ui, 'preparing', { lang: langInfo(state.codeLang).name })} ${num(eng.pct || 0, ui)}%`;
  } else if (state.status === 'waiting') { cls = 'wait'; text = t(ui, 'waiting'); }
  else if (state.checking) { cls = 'load'; text = t(ui, 'checking'); }
  else if (errs) { cls = 'err'; text = t(ui, errs === 1 ? 'mistakes1' : 'mistakesN', { n: errs }); }
  else if (warns) { cls = 'warn'; text = t(ui, warns === 1 ? 'warnings1' : 'warningsN', { n: warns }); }
  chip.className = 'status-chip ' + cls;
  $('.status-text', chip).textContent = text;
  const bar = $('.progress');
  const loading = eng && !eng.ready;
  bar.classList.toggle('on', !!loading);
  $('span', bar).style.width = (loading ? Math.max(4, eng.pct || 0) : 100) + '%';
}

function renderSummary() {
  const el = $('.term-summary');
  const ui = state.ui;
  const errs = state.problems.filter((p) => p.severity === 'error').length;
  const warns = state.problems.length - errs;
  if (!state.problems.length || !state.showWhy) { el.innerHTML = ''; return; }
  const label = errs ? t(ui, errs === 1 ? 'mistakes1' : 'mistakesN', { n: errs }) : t(ui, warns === 1 ? 'warnings1' : 'warningsN', { n: warns });
  el.innerHTML = `<button class="see-btn ${errs ? 'err' : 'warn'}"><span>${label}</span><span class="sep">·</span><span>${t(ui, 'seeMistakes')}</span>${ICON}</button>`;
  $('.see-btn', el).onclick = () => boo.showProblem(0);
}

function renderRunButton() {
  const btn = $('.run-btn');
  const running = engines.running;
  btn.classList.toggle('stop', running);
  $('.run-ico', btn).textContent = running ? '■' : '▶';
  $('.run-label', btn).textContent = t(state.ui, running ? 'stop' : 'run');
}

// ---------------- running ----------------
function seeMistakesButton() {
  return `<button class="inline-see">${t(state.ui, 'seeMistakes')} ${ICON}</button>`;
}

async function run() {
  if (engines.running) { engines.stop(); return; }
  const lang = state.codeLang;
  const code = editor.getCode();
  const ui = state.ui;
  terminal.clear();
  state.status = 'running';
  const kind = engines.engineFor(lang);
  if (kind && !(state.engine[kind] && state.engine[kind].ready)) {
    terminal.system(`⏳ ${t(ui, 'preparing', { lang: langInfo(lang).name })} <span class="muted">${t(ui, 'preparingNote')}</span>`, 'info');
  }
  let gotProblems = [];
  const started = engines.run(lang, code, {
    onStatus: (s) => { if (s === 'compiling') terminal.system(`⚙️ ${t(ui, 'compiling')}`, 'info'); renderRunButton(); },
    onOutput: (text, stream) => terminal.write(text, stream),
    onNeedInput: () => { state.status = 'waiting'; renderStatus(); terminal.askInput(); },
    onProblems: (list) => { gotProblems = list; setProblems(list, true); },
    onExit: (info) => {
      state.status = 'idle';
      terminal.flush();
      terminal.endInput();
      const L = state.ui;
      const errs = gotProblems.filter((p) => p.severity === 'error').length;
      if (info.unsupported) terminal.system(`⚠️ ${t(L, 'browserNotSupported')}`, 'err');
      else if (info.blocked) { const d = terminal.system(`✖ ${t(L, errs === 1 ? 'mistakes1' : 'mistakesN', { n: errs })} — ${t(L, 'fixFirst')} ${seeMistakesButton()}`, 'err'); hookSee(d); bump(); }
      else if (info.endless || info.crashed) {
        const title = gotProblems[0] ? explain(gotProblems[0], L).title : t(L, 'crashed');
        const d = terminal.system(`✖ ${escapeHtml(title)} ${seeMistakesButton()}`, 'err'); hookSee(d); bump();
      }
      else if (info.stopped) terminal.system(`■ ${t(L, 'stopped')}`, 'info');
      else if (info.code === 0) { terminal.system(`✓ ${t(L, 'finished')}`, 'ok'); celebrate(); }
      else if (typeof info.code === 'number') terminal.system(`● ${t(L, 'exitedWith', { n: info.code })}`, 'info');
      renderRunButton();
      renderStatus();
    },
  });
  renderRunButton();
  await started;
  renderRunButton();
}

function hookSee(div) {
  const b = $('.inline-see', div);
  if (b) b.onclick = () => boo.showProblem(0);
}
function bump() {
  const fab = $('.boo-fab');
  fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump');
}

function celebrate() {
  const btn = $('.run-btn');
  const r = btn.getBoundingClientRect();
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('i');
    s.className = 'spark';
    const a = (Math.PI * 2 * i) / 18;
    s.style.left = r.left + r.width / 2 + 'px';
    s.style.top = r.top + r.height / 2 + 'px';
    s.style.setProperty('--dx', Math.cos(a) * (40 + Math.random() * 50) + 'px');
    s.style.setProperty('--dy', Math.sin(a) * (40 + Math.random() * 50) + 'px');
    s.style.setProperty('--h', Math.floor(Math.random() * 360));
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

$('.run-btn').onclick = () => run();
$('.undo-btn').onclick = () => editor.undo();
$('.redo-btn').onclick = () => editor.redo();
function renderUndo() {
  if (!editor) return;
  $('.undo-btn').disabled = !editor.canUndo();
  $('.redo-btn').disabled = !editor.canRedo();
  const ui = state.ui;
  $('.undo-btn').title = `${t(ui, 'undo')} (Ctrl+Z)`;
  $('.redo-btn').title = `${t(ui, 'redo')} (Ctrl+Y)`;
}
$('.clear-btn').onclick = () => terminal.clear();
$('.reset-btn').onclick = () => {
  if (confirm(t(state.ui, 'resetConfirm'))) { editor.setCode(TEMPLATES[state.codeLang]); editor.cursorToStart(); editor.focus(); }
};

// ---------------- code language picker (inside the editor) ----------------
function renderLangPicker() {
  const l = state.codeLang && langInfo(state.codeLang);
  if (!l) return;
  const cur = $('.lang-current');
  cur.style.setProperty('--c', l.color);
  cur.innerHTML = `<span class="mini-badge${l.badge.length > 3 ? ' long' : ''}" dir="ltr">${l.badge}</span><span dir="ltr">${l.name}</span><span class="caret">▾</span>`;
  $('.lang-menu').innerHTML = LANGUAGES.map((x) => `
    <button data-pick="${x.id}" class="${x.id === l.id ? 'on' : ''} ${x.ready ? '' : 'soon'}" style="--c:${x.color}">
      <span class="mini-badge${x.badge.length > 3 ? ' long' : ''}" dir="ltr">${x.badge}</span><span dir="ltr">${x.name}</span>${x.ready ? '' : `<em>${t(state.ui, 'comingSoon')}</em>`}
    </button>`).join('');
  $('.file-name').textContent = l.ext;
  $('.file-dot').style.background = l.color;
}
$('.lang-current').onclick = (e) => { e.stopPropagation(); $('.lang-picker').classList.toggle('open'); };
document.addEventListener('click', () => $('.lang-picker').classList.remove('open'));
$('.lang-menu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pick]');
  if (!b) return;
  const l = langInfo(b.dataset.pick);
  if (!l.ready) { toast(t(state.ui, 'csharpSoon')); return; }
  location.hash = '#/' + l.id;
});

// ---------------- screens / routing ----------------
function openLanguage(id) {
  if (engines.running) engines.stop(true);
  state.codeLang = id;
  state.problems = [];
  editor.setLanguage(id);
  // Every time a language is opened, it starts with only the code it needs.
  editor.setCode(TEMPLATES[id], true);
  editor.cursorToStart();
  terminal.clear();
  terminal.system(t(state.ui, 'pressRun'), 'hint');
  setProblems([]);
  renderLangPicker();
  const kind = engines.engineFor(id);
  if (kind && !(state.engine[kind] && state.engine[kind].ready)) {
    state.engine[kind] = { ready: false, pct: state.engine[kind]?.pct || 0 };
    renderStatus();
    engines.warm(id).then(() => {
      state.engine[kind] = { ready: true, pct: 100 };
      renderStatus();
      checkSoon(0);
    }).catch(() => {});
  } else {
    checkSoon(50);
  }
  setTimeout(() => editor.focus(), 50);
}

function route() {
  if (/^#\/learn\b/.test(location.hash)) {
    if (engines.running) engines.stop(true);
    home.hidden = true; ide.hidden = true; learnEl.hidden = false; app.classList.add('in-ide');
    state.codeLang = null; boo.close();
    learn.route(location.hash.replace(/^#\/learn\/?/, '').split('/').filter(Boolean));
    renderSwitches();
    return;
  }
  learnEl.hidden = true; learn.stop();
  const id = (location.hash.match(/^#\/(\w+)/) || [])[1];
  const l = id && langInfo(id);
  if (l && l.ready) {
    home.hidden = true; ide.hidden = false; app.classList.add('in-ide');
    if (state.codeLang !== id) openLanguage(id);
  } else {
    if (l && !l.ready) toast(t(state.ui, 'csharpSoon'));
    if (engines.running) engines.stop(true);
    ide.hidden = true; home.hidden = false; app.classList.remove('in-ide');
    state.codeLang = null;
    boo.close();
  }
}
window.addEventListener('hashchange', route);

let toastTimer = null;
function toast(msg) {
  const el = $('.toast');
  el.textContent = msg;
  el.hidden = false;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}

// ---------------- start ----------------
applyTexts();
route();
