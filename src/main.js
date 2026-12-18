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
import './ide-pro.css';

import { UI, t, num } from './i18n.js';
import { LANGUAGES, TEMPLATES } from './templates.js';
import { EXAMPLES, EXAMPLE_LIST } from './examples.js';
import { createEditor } from './editor.js';
import { createTerminal } from './terminal.js';
import { createBoo, BEAR_SVG, BEAR_DEFS, BEAR_STANDALONE, ICON } from './boo.js';
import { explain } from './helper/catalog.js';
import { Engines } from './runtime.js';
import { createLearn, BOOK } from './learn/index.js';
import { initPhone } from './phone.js';
import { navigate, routeHash, ROUTE_EVENT } from './nav.js';
import { applyMeta } from './seo.js';
import { renderHub, createPanel, codeToOpen, rememberCode, lessonById, PRACTICE_LANGS } from './practice/index.js';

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
  // The site always opens in English (phone, laptop, links). EN/TR/FA can still be switched during a visit.
  ui: 'en',
  codeLang: null,
  problems: [],
  showWhy: false,     // "Why?" tabs only after pressing Run
  engine: {},          // clang/python: { ready, pct }
  checking: false,
  status: 'idle',
  practice: null,      // { lang, id } while a Code Practice lesson is open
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
      <a class="logo" href="/"><span class="logo-mark">B</span><span class="logo-text">boolani</span></a>
      <div class="spacer"></div>
      <div class="ui-switch"></div>
    </header>
    <main class="hero">
      <div class="hero-left">
        <div class="eyebrow rise" style="--r:0"><span class="dot"></span><span data-i18n="tagline"></span></div>
        <h1 class="rise" style="--r:1" data-i18n-html="heroTitle"></h1>
        <p class="hero-sub rise" style="--r:2" data-i18n="heroSub"></p>
        <div class="paths rise" style="--r:3">
          <a class="path p-practice" href="/practice">
            <span class="path-top"><span class="path-ico code-ico">&lt;/&gt;</span><span class="path-arrow">→</span></span>
            <b data-i18n="practiceBtn"></b>
            <small data-i18n="practiceBtnSub"></small>
            <span class="path-meta" data-i18n="practiceMeta"></span>
          </a>
          <a class="path p-learn" href="/learn">
            <span class="path-top"><span class="path-ico">${BOOK}</span><span class="path-arrow">→</span></span>
            <b data-i18n="learnBtn"></b>
            <small data-i18n="learnBtnSub"></small>
            <span class="path-meta" data-i18n="learnMeta"></span>
          </a>
        </div>
        <ul class="perks rise" style="--r:4">
          <li><span class="perk-ico"><svg viewBox="0 0 24 24"><path d="M4 6l5 5-5 5M12 17h8"/></svg></span><div><b data-i18n="feature1"></b><span data-i18n="feature1d"></span></div></li>
          <li><span class="perk-ico"><svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M8 12h8" class="red"/></svg></span><div><b data-i18n="feature2"></b><span data-i18n="feature2d"></span></div></li>
          <li><span class="perk-ico"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.6 5.3 3.6 8.5s-1 6.1-3.6 8.5M12 3.5C9.4 5.9 8.4 8.8 8.4 12s1 6.1 3.6 8.5"/></svg></span><div><b data-i18n="feature3"></b><span data-i18n="feature3d"></span></div></li>
        </ul>
      </div>
      <div class="hero-right">
        <div class="hero-bear rise" style="--r:2">${BEAR_SVG}<div class="bubble"><b data-i18n="pickLang"></b><span data-i18n="imPiraki"></span></div></div>
        <div class="m-label m-only" data-i18n="orCode"></div>
        <div class="cards rise" style="--r:3"></div>
      </div>
    </main>
    <footer class="home-foot rise" style="--r:5"><span class="made-by" data-i18n="madeBy"></span><span class="sep">·</span><span data-i18n="footer"></span></footer>
  </section>

  <section id="ide" class="screen" hidden>
    <header class="topbar ide-bar">
      <a class="logo small" href="/" title=""><span class="logo-mark">B</span><span class="logo-text">boolani</span></a>
      <a class="pr-back" href="/practice">← Code Practice</a>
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
      <aside class="pr-panel glass" dir="ltr"></aside>
      <div class="editor-card glass" dir="ltr">
        <div class="card-head">
          <span class="file-tab"><span class="file-dot"></span><span class="file-name"></span></span>
          <div class="ex-picker"><button class="tool-btn ex-btn"><span class="ico">📚</span><span data-i18n="examples"></span><span class="caret">▾</span></button><div class="ex-menu"></div></div>
          <div class="spacer"></div>
          <button class="tool-btn open-btn"><span class="ico">📂</span><span data-i18n="openFile"></span></button>
          <button class="tool-btn save-btn"><span class="ico">💾</span><span data-i18n="saveFile"></span></button>
          <input type="file" class="file-input" accept=".c,.h,.cpp,.cc,.cxx,.hpp,.cs,.py,.js,.mjs,.java,.txt" hidden>
          <span class="tool-sep"></span>
          <button class="tool-btn icon-only tidy-btn"><span class="ico">✨</span></button>
          <span class="size-ctl"><button class="tool-btn icon-only sz-down">A−</button><button class="tool-btn icon-only sz-up">A+</button></span>
          <button class="tool-btn icon-only share-btn"><span class="ico">🔗</span></button>
          <span class="tool-sep"></span>
          <button class="tool-btn undo-btn" disabled><span class="ico">↶</span><span data-i18n="undo"></span></button>
          <button class="tool-btn redo-btn" disabled><span class="ico">↷</span><span data-i18n="redo"></span></button>
          <span class="tool-sep"></span>
          <button class="ghost-btn reset-btn" data-i18n="resetCode"></button>
        </div>
        <div class="editor-host"></div>
        <div class="drop-veil"><span>📂</span><b data-i18n="dropHere"></b></div>
      </div>
      <div class="term-card glass">
        <div class="card-head">
          <span class="term-title"><span class="term-dots"><i></i><i></i><i></i></span><span data-i18n="terminal"></span></span>
          <span class="term-summary"></span>
          <div class="spacer"></div>
          <button class="ghost-btn copy-btn" data-i18n="copyOut"></button>
          <button class="ghost-btn clear-btn" data-i18n="clear"></button>
        </div>
        <div class="term-host" dir="ltr"></div>
      </div>
    </main>
    <footer class="ide-status" dir="ltr">
      <span class="sb-item sb-lang"><i></i><span></span></span>
      <span class="sb-item sb-state"><i></i><span></span></span>
      <span class="sb-spacer"></span>
      <span class="sb-item sb-pos">Ln 1, Col 1</span>
      <span class="sb-item">Spaces: 4</span>
      <span class="sb-item">UTF-8</span>
      <button class="sb-item sb-pk">${ICON}<span>Piraki</span></button>
    </footer>
    <div class="boo-root"></div>
  </section>
  <section id="learn" class="screen" hidden></section>
  <section id="practice" class="screen" hidden></section>
  <div class="toast" hidden></div>
`;

const home = $('#home');
const ide = $('#ide');
const learnEl = $('#learn');
const practiceEl = $('#practice');
const LOGO_SMALL = '<a class="logo small" href="/"><span class="logo-mark">B</span><span class="logo-text">boolani</span></a>';
const learn = createLearn(learnEl, {
  getUi: () => state.ui,
  bear: BEAR_SVG,
  logoHtml: '<a class="logo small" href="/"><span class="logo-mark">B</span><span class="logo-text">boolani</span></a>',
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
  navigate('/' + l.id);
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
  state.ui = ui;   // not saved: the next visit opens in English again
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
  renderTools();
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
  onChange: () => { renderUndo(); checkSoon(); saveDraftSoon(); },
  onWhy: (index) => boo.showProblem(index),
  onRun: () => run(),
  onCursor: (ln, col) => { const el = $('.sb-pos'); if (el) el.textContent = `Ln ${ln}, Col ${col}`; },
});

const clock = { start: 0, waited: 0, waitFrom: 0 };
const terminal = createTerminal($('.term-host'), { onSubmit: (text) => { if (clock.waitFrom) { clock.waited += performance.now() - clock.waitFrom; clock.waitFrom = 0; } engines.sendInput(text); } });

const boo = createBoo($('.boo-root'), {
  getUi: () => state.ui,
  getCodeLang: () => state.codeLang,
  getCode: () => editor.getCode(),
  getLine: (n) => editor.lineText(n),
  applyFix: (p) => editor.applyFix(p),
  reveal: (p) => editor.reveal(p),
});

const phoneUi = initPhone({ ide: $('#ide'), editor, t, getUi: () => state.ui, bearSvg: BEAR_SVG, langs: LANGUAGES });

function setProblems(list, fromRun = false) {
  state.problems = list;
  state.showWhy = fromRun && list.length > 0;
  editor.setProblems(list, t(state.ui, 'why'), state.showWhy);
  boo.setProblems(list);
  renderSummary();
  renderStatus();
}

// ---------------- auto-save: your code is still there when you come back ----------------
let draftTimer = null;
function saveDraftSoon() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 400);
}
function saveDraft() {
  clearTimeout(draftTimer);
  if (!state.codeLang || ide.hidden) return;
  if (state.practice) rememberCode(state.practice.lang, state.practice.id, editor.getCode());
  else store.set('draft.' + state.codeLang, editor.getCode());
}
window.addEventListener('pagehide', saveDraft);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveDraft(); });

// Old saved code from earlier versions is no longer used: clean it up.
try { localStorage.removeItem('boolani.ui'); } catch { /* ignore */ }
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
  $('.sb-state').className = 'sb-item sb-state ' + cls;
  $('.sb-state span').textContent = text;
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
  phoneUi.tab('output');
  state.status = 'running';
  // run clock: starts when the program starts (not while building), pauses while it waits for the student
  clock.start = performance.now(); clock.waited = 0; clock.waitFrom = 0;
  const kind = engines.engineFor(lang);
  if (kind && !(state.engine[kind] && state.engine[kind].ready)) {
    terminal.system(`⏳ ${t(ui, 'preparing', { lang: langInfo(lang).name })} <span class="muted">${t(ui, 'preparingNote')}</span>`, 'info');
  }
  let gotProblems = [];
  const started = engines.run(lang, code, {
    onStatus: (s) => { if (s === 'running') { clock.start = performance.now(); clock.waited = 0; } if (s === 'compiling') terminal.system(`⚙️ ${t(ui, 'compiling')}`, 'info'); renderRunButton(); },
    onOutput: (text, stream) => terminal.write(text, stream),
    onNeedInput: () => { clock.waitFrom = performance.now(); state.status = 'waiting'; renderStatus(); terminal.askInput(); },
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
      else if (info.code === 0) { const sec = Math.max(0.01, (performance.now() - clock.start - clock.waited) / 1000); terminal.system(`✓ ${t(L, 'finishedIn', { s: sec < 10 ? sec.toFixed(2) : sec.toFixed(1) })}`, 'ok'); celebrate(); }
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
$('.sb-pk').onclick = () => (boo.isOpen ? boo.close() : boo.open());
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


// ---------------- examples, tidy, text size, share, copy ----------------
function renderTools() {
  const ui = state.ui;
  $('.open-btn').title = t(ui, 'openTip');
  $('.save-btn').title = t(ui, 'saveTip');
  $('.tidy-btn').title = t(ui, 'tidyTip');
  $('.sz-down').title = $('.sz-up').title = t(ui, 'textSize');
  $('.share-btn').title = t(ui, 'shareTip');
  $('.copy-btn').title = t(ui, 'copyTip');
  const lang = state.codeLang;
  $('.ex-menu').innerHTML = `<div class="ex-head">${t(ui, 'examplesTitle')}</div>` + EXAMPLE_LIST.map((e) => `
    <button data-ex="${e.id}"><span class="ex-ico">${e.icon}</span><span class="ex-txt"><b>${e.name[ui] || e.name.en}</b><small>${e.about[ui] || e.about.en}</small></span></button>`).join('');
  $('.tidy-btn').disabled = lang === 'python';
}
$('.ex-btn').onclick = (e) => { e.stopPropagation(); $('.ex-picker').classList.toggle('open'); };
document.addEventListener('click', () => $('.ex-picker').classList.remove('open'));
$('.ex-menu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ex]');
  if (!b) return;
  e.stopPropagation();
  $('.ex-picker').classList.remove('open');
  const code = EXAMPLES[state.codeLang] && EXAMPLES[state.codeLang][b.dataset.ex];
  if (!code) return;
  const cur = editor.getCode().trim();
  const untouched = !cur || cur === TEMPLATES[state.codeLang].trim() || Object.values(EXAMPLES[state.codeLang]).some((x) => x.trim() === cur);
  if (!untouched && !confirm(t(state.ui, 'replaceConfirm'))) return;
  editor.setCode(code);
  terminal.clear();
  terminal.system(t(state.ui, 'pressRun'), 'hint');
  editor.focus();
});
$('.tidy-btn').onclick = () => {
  if (state.codeLang === 'python') { toast(t(state.ui, 'tidyPython')); return; }
  toast(t(state.ui, editor.tidy() ? 'tidyDone' : 'tidyOk'));
};
const SIZES = [13, 14, 15, 17, 19, 22, 26];
let codeSize = Number(store.get('codeSize', 15)) || 15;
function applySize() {
  document.documentElement.style.setProperty('--code-size', codeSize + 'px');
  $('.sz-down').disabled = codeSize <= SIZES[0];
  $('.sz-up').disabled = codeSize >= SIZES[SIZES.length - 1];
  store.set('codeSize', String(codeSize));
}
$('.sz-down').onclick = () => { codeSize = SIZES[Math.max(0, SIZES.indexOf(codeSize) - 1)] || 15; applySize(); };
$('.sz-up').onclick = () => { codeSize = SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(codeSize) + 1)] || 15; applySize(); };
applySize();

// Share: the code travels inside the link itself (compressed) — no server, no account.
const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function squeeze(text) {
  const raw = new TextEncoder().encode(text);
  if (typeof CompressionStream === 'undefined') return 'b' + b64url(raw);
  const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return 'z' + b64url(new Uint8Array(await new Response(stream).arrayBuffer()));
}
async function unsqueeze(s) {
  const bytes = unb64url(s.slice(1));
  if (s[0] === 'b') return new TextDecoder().decode(bytes);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new TextDecoder().decode(await new Response(stream).arrayBuffer());
}
$('.share-btn').onclick = async () => {
  const code = await squeeze(editor.getCode());
  const url = `${location.origin}/${state.codeLang}?code=${code}`;
  try { await navigator.clipboard.writeText(url); toast(t(state.ui, 'linkCopied')); }
  catch { prompt(t(state.ui, 'linkShow'), url); }
};
$('.copy-btn').onclick = async () => {
  const text = $('.term-screen') ? $('.term-screen').innerText.trim() : '';
  if (!text) { toast(t(state.ui, 'nothingToCopy')); return; }
  try { await navigator.clipboard.writeText(text); toast(t(state.ui, 'copied')); } catch { toast(text.slice(0, 200)); }
};
// ---------------- open / save code files ----------------
const EXT_LANG = { c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', cxx: 'cpp', hpp: 'cpp', cs: 'csharp', py: 'python', js: 'js', mjs: 'js', java: 'java' };
let pendingFile = null;
async function saveFile() {
  const l = langInfo(state.codeLang);
  if (!l) return;
  const code = editor.getCode();
  const name = l.ext;
  if (window.showSaveFilePicker) {
    try {
      const ext = '.' + name.split('.').pop();
      const h = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: l.name, accept: { 'text/plain': [ext] } }] });
      const w = await h.createWritable(); await w.write(code); await w.close();
      toast(t(state.ui, 'fileSaved', { name: h.name }));
      return;
    } catch (e) { if (e && e.name === 'AbortError') return; /* otherwise fall back to a download */ }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(t(state.ui, 'fileSaved', { name }));
}
async function openFile(file) {
  if (!file) return;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const lang = EXT_LANG[ext] || (ext === 'txt' ? state.codeLang : null);
  if (!lang || file.size > 400000) { toast(t(state.ui, 'badFile')); return; }
  const code = (await file.text()).replace(/\r\n?/g, '\n');
  if (lang === state.codeLang) {
    editor.setCode(code);
    terminal.clear();
    terminal.system(t(state.ui, 'fileOpened', { name: escapeHtml(file.name) }), 'hint');
    saveDraft();
    editor.focus();
  } else {
    saveDraft();
    pendingFile = { lang, code, name: file.name };
    state.codeLang = null;
    navigate('/' + lang);
  }
}
$('.save-btn').onclick = () => saveFile();
$('.open-btn').onclick = () => $('.file-input').click();
$('.file-input').onchange = (e) => { openFile(e.target.files[0]); e.target.value = ''; };
const card = $('.editor-card');
let dragDepth = 0;
card.addEventListener('dragenter', (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); dragDepth++; card.classList.add('dropping'); } });
card.addEventListener('dragover', (e) => { if (card.classList.contains('dropping')) e.preventDefault(); });
card.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; card.classList.remove('dropping'); } });
card.addEventListener('drop', (e) => {
  if (!card.classList.contains('dropping')) return;
  e.preventDefault(); dragDepth = 0; card.classList.remove('dropping');
  openFile(e.dataTransfer.files[0]);
});
document.addEventListener('keydown', (e) => {
  if (ide.hidden || !(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 's') { e.preventDefault(); saveFile(); }
  else if (k === 'o') { e.preventDefault(); $('.file-input').click(); }
});

// A shared link: /python?code=...
async function openShared() {
  const m = location.search.match(/[?&]code=([\w-]+)/);
  if (!m) return false;
  try {
    const code = await unsqueeze(m[1]);
    editor.setCode(code);
    terminal.clear();
    terminal.system(t(state.ui, 'sharedOpened'), 'hint');
    history.replaceState(null, '', `/${state.codeLang}`);
    return true;
  } catch { return false; }
}

// ---------------- code language picker (inside the editor) ----------------
function renderLangPicker() {
  const l = state.codeLang && langInfo(state.codeLang);
  if (!l) return;
  const cur = $('.lang-current');
  cur.style.setProperty('--c', l.color);
  cur.innerHTML = `<span class="mini-badge${l.badge.length > 3 ? ' long' : ''}" dir="ltr">${l.badge}</span><span dir="ltr">${l.name}</span>`;
  $('.lang-menu').innerHTML = LANGUAGES.map((x) => `
    <button data-pick="${x.id}" class="${x.id === l.id ? 'on' : ''} ${x.ready ? '' : 'soon'}" style="--c:${x.color}">
      <span class="mini-badge${x.badge.length > 3 ? ' long' : ''}" dir="ltr">${x.badge}</span><span dir="ltr">${x.name}</span>${x.ready ? '' : `<em>${t(state.ui, 'comingSoon')}</em>`}
    </button>`).join('');
  $('.file-name').textContent = l.ext;
  $('.sb-lang span').textContent = l.name;
  $('.sb-lang i').style.background = l.color;
  $('.file-dot').style.background = l.color;
}
// The language is chosen on the home page; here it is only a label.
document.addEventListener('click', () => $('.lang-picker').classList.remove('open'));
$('.lang-menu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pick]');
  if (!b) return;
  const l = langInfo(b.dataset.pick);
  if (!l.ready) { toast(t(state.ui, 'csharpSoon')); return; }
  navigate(state.practice ? `/practice/${l.id}/${state.practice.id}` : '/' + l.id);
});

// ---------------- Code Practice ----------------
const panel = createPanel($('.pr-panel'), {
  editor,
  engines,
  toast,
  setProblems: (list, fromRun) => setProblems(list, fromRun),
  celebrate: () => celebrate(),
  run: () => run(),
  show: (tab) => phoneUi.tab(tab),
  async ensureEngine(lang, onMsg) {
    const kind = engines.engineFor(lang);
    if (!kind || (state.engine[kind] && state.engine[kind].ready)) return;
    onMsg(`Getting ${langInfo(lang).name} ready… (only the first time)`);
    await engines.warm(lang);
    state.engine[kind] = { ready: true, pct: 100 };
    renderStatus();
  },
});
function showPracticeHub() {
  const lang = PRACTICE_LANGS.includes(store.get('prLang', 'c')) ? store.get('prLang', 'c') : 'c';
  renderHub(practiceEl, { logoHtml: LOGO_SMALL, lang });
  renderSwitches();
}
practiceEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-plang]');
  if (b) { store.set('prLang', b.dataset.plang); showPracticeHub(); }
});

// ---------------- screens / routing ----------------
function openLanguage(id, opts = {}) {
  if (engines.running) engines.stop(true);
  state.codeLang = id;
  state.problems = [];
  editor.setLanguage(id);
  // The student's last code comes back; a file they just opened wins; otherwise the minimal starter.
  const opened = !opts.code && pendingFile && pendingFile.lang === id ? pendingFile : null;
  pendingFile = null;
  editor.setCode(opts.code ?? (opened ? opened.code : store.get('draft.' + id, '') || TEMPLATES[id]), true);
  editor.cursorToStart();
  terminal.clear();
  terminal.system(opened ? t(state.ui, 'fileOpened', { name: escapeHtml(opened.name) }) : t(state.ui, 'pressRun'), 'hint');
  if (opened) saveDraft();
  setProblems([]);
  renderLangPicker();
  renderTools();
  if (!opts.code) openShared();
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
  saveDraft();
  applyMeta(location.pathname);
  const pm = routeHash().match(/^#\/practice(?:\/(\w+)\/([\w-]+))?/);
  if (pm) {
    if (engines.running) engines.stop(true);
    learnEl.hidden = true; learn.stop(); boo.close();
    if (pm[1] && PRACTICE_LANGS.includes(pm[1]) && lessonById(pm[2])) {
      const [, lang, id] = pm;
      store.set('prLang', lang);
      practiceEl.hidden = true; home.hidden = true; ide.hidden = false; app.classList.add('in-ide');
      ide.classList.add('practicing');
      if (!state.practice || state.practice.lang !== lang || state.practice.id !== id) {
        state.practice = { lang, id };
        openLanguage(lang, { code: codeToOpen(lang, id) });
        panel.open(lang, id);
        phoneUi.tab('lesson');
      }
      phoneUi.screen('ide');
      renderSwitches();
      return;
    }
    state.practice = null; panel.close(); ide.classList.remove('practicing');
    state.codeLang = null;
    home.hidden = true; ide.hidden = true; practiceEl.hidden = false; app.classList.add('in-ide');
    phoneUi.screen('practice');
    showPracticeHub();
    return;
  }
  practiceEl.hidden = true;
  if (state.practice) { state.practice = null; panel.close(); ide.classList.remove('practicing'); state.codeLang = null; }
  if (/^#\/learn\b/.test(routeHash())) {
    if (engines.running) engines.stop(true);
    home.hidden = true; ide.hidden = true; learnEl.hidden = false; app.classList.add('in-ide');
    state.codeLang = null; boo.close();
    phoneUi.screen('learn');
    learn.route(location.pathname.replace(/^\/learn\/?/, '').split('/').filter(Boolean));
    renderSwitches();
    return;
  }
  learnEl.hidden = true; learn.stop();
  const id = (routeHash().match(/^#\/(\w+)/) || [])[1];
  const l = id && langInfo(id);
  if (l && l.ready) {
    home.hidden = true; ide.hidden = false; app.classList.add('in-ide');
    phoneUi.screen('ide');
    if (state.codeLang !== id) { openLanguage(id); phoneUi.tab('code'); }
    else if (/[?&]code=/.test(location.search)) openShared();
  } else {
    if (l && !l.ready) toast(t(state.ui, 'csharpSoon'));
    if (engines.running) engines.stop(true);
    ide.hidden = true; home.hidden = false; app.classList.remove('in-ide');
    phoneUi.screen('home');
    state.codeLang = null;
    boo.close();
  }
}
window.addEventListener(ROUTE_EVENT, route);

let toastTimer = null;
function toast(msg) {
  const el = $('.toast');
  el.textContent = msg;
  el.hidden = false;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}

if (/[?&]selftest\b/.test(location.search)) {
  window.__bt = { engines, run: (lang, o) => import('./practice/selftest.js').then((m) => m.selftest(engines, lang, o)) };
}

// ---------------- intro: "boolani" → B → the home page ----------------
function playIntro() {
  const mark = $('.home-bar .logo-mark');
  // Showing the page must ALWAYS happen, whatever order the timers and animations finish in.
  let entered = false;
  const done = () => {
    if (entered) return;
    entered = true;
    home.classList.remove('pre-enter'); home.classList.add('entering');
    setTimeout(() => home.classList.remove('entering'), 1600);
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !mark || !Element.prototype.animate) return;
  home.classList.add('pre-enter');
  const ov = document.createElement('div');
  ov.className = 'intro';
  ov.innerHTML = `<div class="intro-bg"></div><div class="intro-word" dir="ltr">${[...'boolani'].map((c, i) => `<span style="color:${['#ffffff', '#e6e0ff', '#c9b8ff', '#a99bff', '#7fb4ff', '#38cfff', '#00e0ff'][i]}">${c}</span>`).join('')}</div>
    <div class="intro-mark">B</div><button class="intro-skip">${t(state.ui, 'skipIntro')} ›</button>`;
  document.body.appendChild(ov);
  const letters = [...ov.querySelectorAll('.intro-word span')];
  const big = ov.querySelector('.intro-mark');
  const bg = ov.querySelector('.intro-bg');
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  const anims = [];
  const A = (el, kf, o) => { const a = el.animate(kf, { fill: 'both', easing: ease, ...o }); anims.push(a); return a; };
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    anims.forEach((a) => a.cancel());
    ov.remove();
    done();
  };
  // 1. the letters arrive one by one
  letters.forEach((l, i) => A(l, [{ opacity: 0, transform: 'translateY(34px)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 620, delay: 120 + i * 75 }));
  // 2. "oolani" slides into the b, the b becomes the B mark
  const b0 = letters[0].getBoundingClientRect();
  letters.slice(1).forEach((l, i) => {
    const r = l.getBoundingClientRect();
    A(l, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${b0.left - r.left}px) scale(.4)` }], { duration: 520, delay: 1180 + (5 - i) * 35, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' });
  });
  const word = ov.querySelector('.intro-word').getBoundingClientRect();
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  const startX = b0.left + b0.width / 2 - cx, startY = b0.top + b0.height / 2 - cy;
  A(letters[0], [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${cx - (b0.left + b0.width / 2)}px) scale(1.6)` }], { duration: 480, delay: 1500, fill: 'forwards' });
  A(big, [{ opacity: 0, transform: `translate(${startX}px, ${startY}px) scale(.55) rotate(-14deg)` }, { opacity: 1, transform: 'translate(0,0) scale(1) rotate(0deg)' }], { duration: 620, delay: 1520 });
  void word;
  // 3. the B flies to its place in the corner while the page appears
  const target = mark.getBoundingClientRect();
  const size = big.getBoundingClientRect().width || 120;
  const dx = target.left + target.width / 2 - cx, dy = target.top + target.height / 2 - cy;
  const fly = A(big, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx}px, ${dy}px) scale(${target.width / size})` }], { duration: 720, delay: 2300, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' });
  A(bg, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 2350, fill: 'forwards' });
  setTimeout(done, 2450);
  setTimeout(finish, 4500);                       // safety net: never leave the page hidden
  fly.finished.then(() => { done(); if (!finished) { finished = true; ov.remove(); } }).catch(finish);
  ov.addEventListener('click', finish);
  window.addEventListener('keydown', finish, { once: true });
}

// ---------------- start ----------------
applyTexts();
route();
if (!home.hidden) playIntro();
