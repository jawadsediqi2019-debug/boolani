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
import './home.css';

import { UI, t, num } from './i18n.js';
import { LANGUAGES, TEMPLATES } from './templates.js';
import { EXAMPLES, EXAMPLE_LIST } from './examples.js';
import { createEditor } from './editor.js';
import { createTerminal } from './terminal.js';
import { createBoo, BEAR_SVG, BEAR_DEFS, BEAR_STANDALONE, ROBOT_SVG, ICON } from './boo.js';
import { navHtml, searchBtnHtml, initSearch, markNav } from './gnav.js';
import { explain } from './helper/catalog.js';
import { Engines } from './runtime.js';
import { initPhone } from './phone.js';
import { navigate, routeHash, ROUTE_EVENT } from './nav.js';
import { applyMeta } from './seo.js';
import { renderHub, createPanel, codeToOpen, rememberCode, lessonById, PRACTICE_LANGS } from './practice/index.js';
import './sections.css';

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
    <div class="home-glow" aria-hidden="true"></div>
    <header class="topbar home-bar">
      <a class="logo" href="/"><span class="logo-mark">B</span><span class="logo-text">Boolani</span></a>
      <div class="spacer"></div>
      ${navHtml()}
      <div class="spacer"></div>
      ${searchBtnHtml()}
      <div class="ui-switch"></div>
      <button type="button" class="signin-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span data-i18n="signIn"></span></button>
      <a class="btn-primary sm hide-m" href="/code" data-i18n="startFree"></a>
    </header>
    <main class="h-main">
      <section class="h-hero">
        <div class="h-copy">
          <div class="h-badge rise" style="--r:0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg><span data-i18n="hBadge"></span></div>
          <h1 class="rise" style="--r:1" data-i18n-html="hTitle"></h1>
          <p class="h-sub rise" style="--r:2" data-i18n="hSub"></p>
          <div class="h-actions rise" style="--r:3">
            <a class="btn-primary" href="/code"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span data-i18n="hStart"></span><span aria-hidden="true" class="arr">→</span></a>
            <a class="btn-ghost" href="/learn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/></svg><span data-i18n="hExplore"></span></a>
          </div>
        </div>
        <div class="h-bot rise" style="--r:2" aria-hidden="true">
          <div class="hb-orbit"></div>
          <div class="hb-stars"><i></i><i></i><i></i><i></i></div>
          <div class="hb-robot">${ROBOT_SVG}</div>
          <div class="hb-pad"><i></i></div>
          <div class="hb-bubble"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg><span data-i18n="hHello"></span></div>
        </div>
      </section>

      <section class="h-pick rise" style="--r:4" aria-labelledby="hPickH">
        <div class="h-pick-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg><span id="hPickH" data-i18n="pickLangShort"></span></div>
        <div class="h-pick-list" dir="ltr"></div>
        <a class="h-pick-go" href="/code" aria-label="All languages"><span aria-hidden="true">→</span></a>
      </section>

      <section class="h-feats" aria-label="Boolani">
        <a class="h-feat rise" style="--r:5" href="/practice"><span class="hf-ico"><svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg></span><div><b data-i18n="navLearnCoding"></b><p data-i18n="fLcSub"></p><span class="hf-go"><span data-i18n="fLcGo"></span> →</span></div></a>
        <a class="h-feat rise" style="--r:6" href="/learn"><span class="hf-ico"><svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5"/></svg></span><div><b data-i18n="fCrTitle"></b><p data-i18n="fCrSub"></p><span class="hf-go"><span data-i18n="fCrGo"></span> →</span></div></a>
        <a class="h-feat rise" style="--r:7" href="/learn/hardware"><span class="hf-ico"><svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span><div><b data-i18n="navExam"></b><p data-i18n="fExSub"></p><span class="hf-go"><span data-i18n="fExGo"></span> →</span></div></a>
      </section>

      <section class="h-sec" aria-labelledby="hCoursesH">
        <div class="h-sec-head"><h2 id="hCoursesH" data-i18n="coursesH"></h2><a href="/learn" data-i18n="allCourses"></a></div>
        <div class="h-courses" dir="ltr">
          <a class="h-course c1" href="/learn/hardware">
            <div class="h-vis bits" aria-hidden="true"><b>1</b><i>0</i><b>1</b><b>1</b><i>0</i><i>0</i><b>1</b><i>0</i><em>= 178</em></div>
            <small>COURSE 01</small><strong>Hardware &amp; Software</strong><span>Binary, logic gates, K-maps</span>
          </a>
          <a class="h-course c2" href="/learn/flowchart">
            <div class="h-vis" aria-hidden="true"><svg viewBox="0 0 250 70" fill="none"><rect x="4" y="22" width="56" height="26" rx="13"/><text x="32" y="39">start</text><path class="ln" d="M60 35h22"/><path class="hd" d="M82 35l4-3v6z"/><path d="M118 10l30 25-30 25-30-25z"/><text x="118" y="39">x&gt;5?</text><path class="ln" d="M148 35h22"/><path class="hd" d="M170 35l4-3v6z"/><rect x="176" y="20" width="68" height="30" rx="3"/><text x="210" y="39">print x</text></svg></div>
            <small>COURSE 02</small><strong>Flowcharts</strong><span>Shapes, decisions, loops</span>
          </a>
          <a class="h-course c3" href="/learn/pseudocode">
            <div class="h-vis code" aria-hidden="true"><span class="k">WHILE</span> x &lt; 10<br>&nbsp;&nbsp;&nbsp;x ← x + 1<br><span class="k">END WHILE</span><i class="cur"></i></div>
            <small>COURSE 03</small><strong>Pseudocode</strong><span>IF, WHILE, FOR, examples</span>
          </a>
        </div>
      </section>
      <footer class="home-foot"><span class="made-by" data-i18n="madeBy"></span><span class="sep">•</span><span data-i18n="footer"></span></footer>
    </main>
  </section>

  <section id="choose" class="screen" hidden>
    <div class="home-glow" aria-hidden="true"></div>
    <header class="topbar home-bar">
      <a class="logo" href="/"><span class="logo-mark">B</span><span class="logo-text">Boolani</span></a>
      <div class="spacer"></div>
      ${navHtml()}
      <div class="spacer"></div>
      ${searchBtnHtml()}
      <div class="ui-switch"></div>
      <button type="button" class="signin-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span data-i18n="signIn"></span></button>
    </header>
    <main class="ch-main">
      <div class="ch-head">
        <div class="h-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg><span data-i18n="chBadge"></span></div>
        <h1 data-i18n-html="chTitle"></h1>
        <p data-i18n="chSub"></p>
      </div>
      <div class="ch-grid" dir="ltr"></div>
      <p class="ch-tip"><span class="ch-tip-bot">${BEAR_SVG}</span><span data-i18n="chTip"></span></p>
    </main>
  </section>

  <section id="ide" class="screen" hidden>
    <header class="topbar ide-bar">
      <a class="logo small" href="/" title=""><span class="logo-mark">B</span><span class="logo-text">Boolani</span></a>
      <div class="ide-crumb" dir="ltr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg><a href="/code" data-i18n="navCode"></a><span>/</span><b class="ic-lang"></b></div>
      <a class="pr-back" href="/practice">← Learn Coding</a>
      <div class="lang-picker">
        <button class="lang-current"></button>
        <div class="lang-menu"></div>
      </div>
      <div class="spacer"></div>
      <nav class="ide-seg" aria-label="Sections">
        <a href="/code" class="on" aria-current="page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg><span data-i18n="edTab"></span></a>
        <a href="/practice"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg><span data-i18n="navLearnCoding"></span></a>
        <a href="/learn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5"/></svg><span data-i18n="navCourses"></span></a>
      </nav>
      <div class="spacer"></div>
      <div class="status-chip"><span class="status-dot"></span><span class="status-text"></span></div>
      <span class="run-time" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg><span></span></span>
      <button class="hd-btn share-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span data-i18n="share"></span></button>
      ${searchBtnHtml()}
      <div class="ui-switch"></div>
      <button type="button" class="signin-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span data-i18n="signIn"></span></button>
    </header>
    <div class="progress"><span></span></div>
    <main class="workspace">
      <aside class="ide-side" dir="ltr">
        <div class="side-box">
          <button type="button" class="side-head" aria-expanded="true"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/></svg><span data-i18n="sideLangs"></span><i aria-hidden="true">▾</i></button>
          <div class="side-langs"></div>
          <div class="side-hint" data-i18n="dblHint"></div>
        </div>
        <nav class="side-nav">
          <a href="/practice"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg><span data-i18n="navLearnCoding"></span></a>
          <button type="button" class="side-ex"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg><span data-i18n="examples"></span></button>
          <a href="/learn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5"/></svg><span data-i18n="navCourses"></span></a>
          <a href="/learn/hardware"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span data-i18n="navExam"></span></a>
        </nav>
        <div class="side-files">
          <div class="side-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span data-i18n="sideFiles"></span></div>
          <div class="side-file-list"></div>
          <button type="button" class="side-act side-open"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span data-i18n="sideOpen"></span></button>
          <button type="button" class="side-act side-save"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span data-i18n="sideSave"></span></button>
        </div>
        <div class="spacer"></div>
        <a class="side-more" href="/learn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5"/></svg><b data-i18n="learnMore"></b><small><span data-i18n="learnMoreSub"></span> →</small></a>
      </aside>
      <aside class="pr-panel glass" dir="ltr"></aside>
      <div class="editor-card glass" dir="ltr">
        <div class="card-head">
          <button type="button" class="side-toggle" aria-pressed="false">${'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M5.5 8h1.5M5.5 11h1.5"/></svg>'}</button>
          <span class="file-tab"><span class="file-dot"></span><span class="file-name"></span></span>
          <div class="ed-tabs" role="tablist"></div>
          <div class="tab-add-box"><button type="button" class="tab-add" aria-haspopup="true">+</button><div class="tab-menu"></div></div>
          <div class="spacer"></div>
          <button class="run-btn"><span class="run-ico">▶</span><span class="run-label"></span></button>
          <div class="ex-picker"><button class="tool-btn ex-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg><span data-i18n="examples"></span><span class="caret">▾</span></button><div class="ex-menu"></div></div>
          <button class="tool-btn reset-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/></svg><span data-i18n="resetCode"></span></button>
          <button class="tool-btn save-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/></svg><span data-i18n="saveFile"></span></button>
          <button class="tool-btn fs-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span data-i18n="fullscreen"></span></button>
          <div class="ed-more">
            <button class="tool-btn more-btn" aria-haspopup="true"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg><span data-i18n="moreTools"></span></button>
            <div class="more-menu">
              <button class="tool-btn open-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span data-i18n="openFile"></span></button>
              <button class="tool-btn tidy-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h13"/></svg><span data-i18n="tidyLbl"></span></button>
              <button class="tool-btn keys-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg><span data-i18n="keysLbl"></span></button>
              <span class="size-ctl"><button class="tool-btn icon-only sz-down">A−</button><button class="tool-btn icon-only sz-up">A+</button></span>
              <span class="more-row"><button class="tool-btn undo-btn" disabled><span class="ico">↶</span><span data-i18n="undo"></span></button><button class="tool-btn redo-btn" disabled><span class="ico">↷</span><span data-i18n="redo"></span></button></span>
            </div>
          </div>
          <input type="file" class="file-input" accept=".c,.h,.cpp,.cc,.cxx,.hpp,.cs,.py,.js,.mjs,.java,.txt" hidden>
        </div>
        <div class="editor-host"></div>
        <div class="ed-foot"><span data-i18n="edTip"></span></div>
        <div class="drop-veil"><span>📂</span><b data-i18n="dropHere"></b></div>
      </div>
      <div class="term-card glass">
        <div class="term-resize" role="separator" aria-orientation="horizontal" aria-label="Resize the terminal" aria-valuemin="110" aria-valuemax="700" aria-valuenow="288" tabindex="0"></div>
        <div class="card-head">
          <span class="term-title"><span class="term-dots"><i></i><i></i><i></i></span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/></svg><span data-i18n="terminal"></span></span>
          <span class="term-summary"></span>
          <div class="spacer"></div>
          <button class="ghost-btn copy-btn" data-i18n="copyOut"></button>
          <button class="ghost-btn clear-btn" data-i18n="clear"></button>
        </div>
        <div class="term-host" dir="ltr"></div>
      </div>
      <div class="boo-root"></div>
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
  </section>
  <section id="learn" class="screen" hidden></section>
  <section id="practice" class="screen" hidden></section>
  <div class="toast" hidden></div>
`;

const home = $('#home');
const ide = $('#ide');
const learnEl = $('#learn');
const practiceEl = $('#practice');
const chooseEl = $('#choose');
const LOGO_SMALL = '<a class="logo small" href="/"><span class="logo-mark">B</span><span class="logo-text">Boolani</span></a>';
// The Learn section (courses, widgets, videos, tutor) is big, so it loads only when it is needed
// (or quietly in the background a few seconds after the first page is shown).
let learn = { refresh() {}, stop() {}, route() {} };
let learnLoading = null;
function loadLearn() {
  if (!learnLoading) {
    learnLoading = import('./learn/index.js').then(({ createLearn }) => {
      learn = createLearn(learnEl, { getUi: () => state.ui, bear: BEAR_SVG, logoHtml: LOGO_SMALL + navHtml() });
      learnEl.querySelector('.learn-bar .voice-box').insertAdjacentHTML('beforebegin', searchBtnHtml());
      learnEl.classList.remove('loading');
      learn.fresh = true;
      return learn;
    });
  }
  return learnLoading;
}
initSearch({ t, getUi: () => state.ui, navigate });

// ---------------- the languages around Piraki (homepage "Code" orbit) ----------------
const langIcon = (l) => `<span class="lx lx-${l.id} ${l.badge.length > 2 ? 'long' : ''}" aria-hidden="true">${l.badge}</span>`;
function renderCards() {
  const ui = state.ui;
  const pick = $('.h-pick-list');
  if (pick) pick.innerHTML = LANGUAGES.map((l) => `<a class="h-pill" href="/${l.id}" style="--g:${l.glow}">${langIcon(l)}<span>${l.name}</span></a>`).join('');
  const grid = $('.ch-grid');
  if (grid) grid.innerHTML = LANGUAGES.map((l, i) => `
    <a class="ch-card" href="/${l.id}" style="--c:${l.color};--g:${l.glow};--i:${i}">
      <span class="ch-top">${langIcon(l)}<code>${l.ext}</code></span>
      <b>${l.name}</b>
      <p>${t(ui, 'd' + l.id)}</p>
      <span class="ch-go">${t(ui, 'chooseCode')} <span aria-hidden="true">→</span></span>
    </a>`).join('');
}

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
  // Buttons and links that can shrink to an icon still need a name for screen readers.
  for (const el of $$('.signin-btn')) el.setAttribute('aria-label', t(ui, 'signIn'));
  for (const a of $$('.ide-seg a')) { const sp = a.querySelector('span'); if (sp) a.setAttribute('aria-label', t(ui, sp.dataset.i18n) || sp.textContent); }
  document.documentElement.lang = ui;
  document.documentElement.dir = UI[ui].dir;
  for (const el of $$('[data-i18n]')) el.textContent = t(ui, el.dataset.i18n);
  for (const el of $$('[data-i18n-html]')) el.innerHTML = t(ui, el.dataset.i18nHtml);
  renderCards();
  if (state.codeLang) renderTabs();
  renderSideToggle();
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
  onCursor: (ln, col) => { state.cursorLine = ln; const el = $('.sb-pos'); if (el) el.textContent = `Ln ${ln}, Col ${col}`; },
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
  getCursorLine: () => state.cursorLine || 1,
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
      else if (info.blocked) { const d = terminal.system(`<span class="err-kind compile" title="${escapeHtml(t(L, 'compileErrTip'))}">${t(L, 'compileErr')}</span> ${t(L, errs === 1 ? 'mistakes1' : 'mistakesN', { n: errs })} — ${t(L, 'fixFirst')} ${seeMistakesButton()}`, 'err'); hookSee(d); bump(); }
      else if (info.endless || info.crashed) {
        const title = gotProblems[0] ? explain(gotProblems[0], L).title : t(L, 'crashed');
        const d = terminal.system(`<span class="err-kind runtime" title="${escapeHtml(t(L, 'runtimeErrTip'))}">${t(L, info.endless ? 'timeoutErr' : 'runtimeErr')}</span> ${escapeHtml(title)} ${seeMistakesButton()}`, 'err'); hookSee(d); bump();
      }
      else if (info.stopped) terminal.system(`■ ${t(L, 'stopped')}`, 'info');
      else if (info.code === 0) { const sec = Math.max(0.01, (performance.now() - clock.start - clock.waited) / 1000); terminal.system(`✓ ${t(L, 'finishedIn', { s: sec < 10 ? sec.toFixed(2) : sec.toFixed(1) })}`, 'ok'); celebrate(); const rt = $('.run-time'); rt.hidden = false; $('span', rt).textContent = `${sec < 10 ? sec.toFixed(2) : sec.toFixed(1)}s ${t(L, 'lastRun')}`; }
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
  $('.ex-btn').title = t(ui, 'examples'); $('.reset-btn').title = t(ui, 'resetCode'); $('.fs-btn').title = t(ui, 'fullscreen'); $('.more-btn').title = t(ui, 'moreTools'); $('.save-btn').title = t(ui, 'saveFile');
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

// ---------------- tabs + the language list on the left (main code editor) ----------------
// Every open tab is one language (main.c, main.py…). Each keeps its own code (its draft).
state.tabs = String(store.get('tabs', '')).split(',').filter((id) => langInfo(id));
let sidePick = null; // a language clicked once in the list (a second click opens it)
const saveTabs = () => store.set('tabs', state.tabs.join(','));
function ensureTab(id) {
  if (!state.tabs.includes(id)) { state.tabs.push(id); saveTabs(); }
}
function closeTab(id) {
  const i = state.tabs.indexOf(id);
  if (i < 0) return;
  if (state.tabs.length === 1) { state.tabs = []; saveTabs(); navigate('/code'); return; }
  state.tabs.splice(i, 1); saveTabs();
  if (state.codeLang === id) navigate('/' + state.tabs[Math.max(0, i - 1)]);
  else renderTabs();
}
function renderTabs() {
  const cur = state.codeLang;
  $('.ed-tabs').innerHTML = state.tabs.map((id) => {
    const l = langInfo(id);
    return `<div class="ed-tab ${id === cur ? 'on' : ''}" style="--c:${l.color}">
      <button type="button" class="ed-tab-main" data-tab="${id}" title="${l.ext}" role="tab" aria-selected="${id === cur}">${langIcon(l)}${l.ext}</button>
      <button type="button" class="ed-tab-x" data-close="${id}" aria-label="${t(state.ui, 'closeTab')}">×</button></div>`;
  }).join('');
  $('.tab-menu').innerHTML = `<div class="tm-head">${t(state.ui, 'newTab')}</div>` + LANGUAGES.map((l) => `<button type="button" data-tabopen="${l.id}">${langIcon(l)}<span>${l.name}</span>${state.tabs.includes(l.id) ? '<em>●</em>' : ''}</button>`).join('');
  $('.side-langs').innerHTML = LANGUAGES.map((l) => `
    <button type="button" class="side-lang ${l.id === cur ? 'on' : ''} ${sidePick === l.id ? 'pick' : ''}" data-side="${l.id}" title="${t(state.ui, 'dblHint')}">
      ${langIcon(l)}<span>${l.name}</span>${state.tabs.includes(l.id) ? '<i class="open-dot"></i>' : ''}</button>`).join('');
  $('.side-file-list').innerHTML = state.tabs.map((id) => {
    const l = langInfo(id);
    return `<button type="button" class="side-file ${id === cur ? 'on' : ''}" data-tab="${id}" style="--c:${l.color}">${langIcon(l)}${l.ext}</button>`;
  }).join('');
  $('.side-hint').classList.toggle('show', !!sidePick);
  // keep the open tab in view (only the tab strip scrolls, never the page)
  const strip = $('.ed-tabs'), onTab = $('.ed-tab.on');
  if (onTab) { const l0 = onTab.offsetLeft - strip.offsetLeft, r0 = l0 + onTab.offsetWidth; if (l0 < strip.scrollLeft) strip.scrollLeft = l0; else if (r0 > strip.scrollLeft + strip.clientWidth - 14) strip.scrollLeft = r0 - strip.clientWidth + 14; }
  const l = cur && langInfo(cur);
  if (l) $('.ic-lang').textContent = `${l.name} ${state.ui === 'en' ? 'Language' : ''}`.trim();
}
$('.ed-tabs').addEventListener('click', (e) => {
  const x = e.target.closest('[data-close]');
  if (x) { e.stopPropagation(); closeTab(x.dataset.close); return; }
  const b = e.target.closest('[data-tab]');
  if (b && b.dataset.tab !== state.codeLang) navigate('/' + b.dataset.tab);
});
$('.ed-tabs').addEventListener('auxclick', (e) => { const b = e.target.closest('[data-tab]'); if (b && e.button === 1) closeTab(b.dataset.tab); });
$('.tab-add').onclick = (e) => { e.stopPropagation(); $('.tab-add-box').classList.toggle('open'); };
$('.tab-menu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tabopen]');
  if (!b) return;
  $('.tab-add-box').classList.remove('open');
  navigate('/' + b.dataset.tabopen);
});
document.addEventListener('click', () => { $('.tab-add-box').classList.remove('open'); $('.ed-more').classList.remove('open'); });
// The list on the left: one click on an open language switches to it; a double click opens a new tab.
const phoneSized = () => matchMedia('(max-width: 760px)').matches;
$('.side-langs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-side]');
  if (!b) return;
  const id = b.dataset.side;
  if (state.tabs.includes(id) || phoneSized()) { sidePick = null; if (id !== state.codeLang) navigate('/' + id); else renderTabs(); return; }
  // mark it without rebuilding the list (so the second click of a double click lands on the same button)
  sidePick = id;
  for (const x of $$('.side-lang')) x.classList.toggle('pick', x === b);
  $('.side-hint').classList.add('show');
});
$('.side-langs').addEventListener('dblclick', (e) => {
  const b = e.target.closest('[data-side]');
  if (!b) return;
  sidePick = null;
  navigate('/' + b.dataset.side);
});
$('.side-head').onclick = () => {
  const box = $('.side-head').parentElement;
  const closed = box.classList.toggle('closed');
  $('.side-head').setAttribute('aria-expanded', String(!closed));
};
$('.side-file-list').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) navigate('/' + b.dataset.tab); });
$('.side-ex').onclick = (e) => { e.stopPropagation(); $('.ex-picker').classList.add('open'); };
$('.side-open').onclick = () => $('.open-btn').click();
$('.side-save').onclick = () => $('.save-btn').click();
// Keyboard shortcuts, listed in a small window.
const KEYS = [['Ctrl + Enter', 'kRun'], ['Ctrl + S', 'kSave'], ['Ctrl + O', 'kOpen'], ['Ctrl + Z', 'kUndo'], ['Ctrl + Shift + Z', 'kRedo'], ['Ctrl + F', 'kFind'], ['Ctrl + /', 'kComment'], ['Ctrl + Space', 'kSuggest'], ['Tab', 'kTab'], ['Alt + ↑ / ↓', 'kMove'], ['Shift + Alt + ↓', 'kCopyLine'], ['Ctrl + Shift + K', 'kDelLine'], ['Ctrl + K', 'kSearch']];
function showKeys() {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const fix = (k) => (mac ? k.replace(/Ctrl/g, '⌘').replace(/Alt/g, '⌥') : k);
  let dlg = $('.keys-dlg');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'keys-dlg'; document.body.appendChild(dlg); dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.keys-close')) dlg.close(); }); }
  const ui = state.ui;
  dlg.innerHTML = `<div class="keys-box"><div class="keys-head"><b>${t(ui, 'keysLbl')}</b><button class="icon-btn keys-close" aria-label="${t(ui, 'close')}">✕</button></div><table>${KEYS.map(([k, d]) => `<tr><td><kbd dir="ltr">${fix(k).split(' + ').join('</kbd> + <kbd dir="ltr">')}</kbd></td><td>${t(ui, d)}</td></tr>`).join('')}</table></div>`;
  dlg.showModal();
}
$('.keys-btn').onclick = () => { $('.ed-more').classList.remove('open'); showKeys(); };

// Drag the top edge of the terminal to make it taller or shorter (remembered, like the rest of the editor).
(() => {
  const ws = $('#ide .workspace');
  const handle = $('.term-resize');
  const clamp = (h) => Math.round(Math.max(110, Math.min(window.innerHeight * 0.7, h)));
  const set = (h) => { ws.style.setProperty('--term-h', clamp(h) + 'px'); handle.setAttribute('aria-valuenow', String(clamp(h))); };
  const saved = +store.get('termH', '0');
  if (saved) set(saved);
  let y0 = 0, h0 = 0;
  const move = (e) => set(h0 + (y0 - e.clientY));
  const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); ws.classList.remove('resizing'); store.set('termH', String(parseInt($('.term-card').getBoundingClientRect().height))); };
  handle.addEventListener('pointerdown', (e) => { e.preventDefault(); y0 = e.clientY; h0 = $('.term-card').getBoundingClientRect().height; ws.classList.add('resizing'); document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); });
  handle.addEventListener('keydown', (e) => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); const h = $('.term-card').getBoundingClientRect().height + (e.key === 'ArrowUp' ? 24 : -24); set(h); store.set('termH', String(clamp(h))); });
  handle.addEventListener('dblclick', () => { ws.style.removeProperty('--term-h'); store.set('termH', '0'); });
})();

$('.more-btn').onclick = (e) => { e.stopPropagation(); $('.ed-more').classList.toggle('open'); };
$('.more-menu').addEventListener('click', (e) => { if (e.target.closest('.sz-down, .sz-up, .undo-btn, .redo-btn')) e.stopPropagation(); });
// The menu on the left and Piraki's panel start hidden, so the code gets the whole width.
// The student opens them (the menu button / Piraki's icon); the choice is remembered.
if (store.get('sideOn', '0') !== '1') ide.classList.add('side-off');
if (store.get('pkDock', '0') !== '1') ide.classList.add('pk-min');
function renderSideToggle() {
  const on = !ide.classList.contains('side-off');
  const b = $('.side-toggle');
  b.setAttribute('aria-pressed', String(on));
  b.title = b.ariaLabel = t(state.ui, on ? 'hideMenu' : 'showMenu');
}
$('.side-toggle').onclick = () => {
  const off = ide.classList.toggle('side-off');
  store.set('sideOn', off ? '0' : '1');
  renderSideToggle();
};
new MutationObserver(() => store.set('pkDock', ide.classList.contains('pk-min') ? '0' : '1')).observe(ide, { attributes: true, attributeFilter: ['class'] });
$('.fs-btn').onclick = () => {
  const el = $('#ide');
  if (document.fullscreenElement) document.exitFullscreen?.();
  else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
};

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
  renderHub(practiceEl, { logoHtml: LOGO_SMALL + navHtml(), searchHtml: searchBtnHtml(), lang });
  translateNav();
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
  routeInner();
  for (const a of $$('.ide-seg a')) a.classList.toggle('on', state.practice ? a.getAttribute('href') === '/practice' : a.getAttribute('href') === '/code');
  markNav(location.pathname);
  translateNav();
}
// The menu and search texts (they live in every top bar).
function translateNav() {
  for (const el of document.querySelectorAll('.gnav [data-i18n], .gsearch-btn [data-i18n]')) el.textContent = t(state.ui, el.dataset.i18n);
}
function routeInner() {
  saveDraft();
  chooseEl.hidden = true;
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
    const parts = location.pathname.replace(/^\/learn\/?/, '').split('/').filter(Boolean);
    if (!learnLoading) learnEl.classList.add('loading');
    loadLearn().then((l) => { if (learnEl.hidden) return; l.route(parts); if (l.fresh) { l.fresh = false; applyTexts(); } }).catch(() => { learnLoading = null; location.reload(); });
    renderSwitches();
    return;
  }
  learnEl.hidden = true; learn.stop();
  const id = (routeHash().match(/^#\/(\w+)/) || [])[1];
  if (id === 'code') {
    if (engines.running) engines.stop(true);
    home.hidden = true; ide.hidden = true; chooseEl.hidden = false; app.classList.add('in-ide');
    state.codeLang = null; boo.close();
    phoneUi.screen('home');
    renderSwitches();
    return;
  }
  const l = id && langInfo(id);
  if (l && l.ready) {
    home.hidden = true; ide.hidden = false; app.classList.add('in-ide');
    phoneUi.screen('ide');
    ensureTab(id); sidePick = null;
    if (state.codeLang !== id) { openLanguage(id); phoneUi.tab('code'); $('.run-time').hidden = true; }
    renderTabs();
    if (!phoneSized() && !boo.isOpen && !ide.classList.contains('pk-min')) boo.open();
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
document.addEventListener('click', (e) => { if (e.target.closest('.signin-btn')) toast(t(state.ui, 'signSoon')); });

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
  ov.innerHTML = `<div class="intro-bg"></div><div class="intro-word" dir="ltr">${[...'boolani'].map((c, i) => `<span style="color:${['#ffffff', '#ece6ff', '#d2c4ff', '#b9a3ff', '#a08cff', '#8a9bff', '#7aa2ff'][i]}">${c}</span>`).join('')}</div>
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

// Fetch the Learn section quietly once the page is idle, so opening a course is instant.
setTimeout(() => { (window.requestIdleCallback || ((f) => setTimeout(f, 1)))(() => loadLearn().catch(() => { learnLoading = null; })); }, 4000);
