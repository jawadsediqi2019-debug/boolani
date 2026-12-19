// Boolani Learn — the screens: hub, course map, lesson player, quiz, cheat sheet.
import './learn.css';
import { L, clone, layout, layoutGallery, drawChart, execute, fmt, pseudocode, walk, ids } from './flow.js';
import { PROGRAMS, SHAPES } from './programs.js';
import { FLOW_PARTS, FLOW_LESSONS, CHEAT } from './lessons-flow.js';
import { PSEUDO_PARTS, PSEUDO_LESSONS, lineNote } from './lessons-pseudo.js';
import { makeQuestion, TOPICS } from './quiz.js';
import { HW_PARTS, HW_LESSONS } from './hw/lessons.js';
import { HW_CODES } from './hw/codes.js';
import { openVideo, videoLength } from './hw/video.js';
import { renderWidget } from './hw/widgets.js';
import { makeHwQuestion, HW_TOPICS, fromCheck } from './hw/quiz.js';
import { bar } from './hw/core.js';
import { voice, speak, stopVoice, setVoiceOn, setRate, onVoiceChange } from './voice.js';
import { createTutor } from './tutor/tutor.js';
import { navigate } from '../nav.js';
import './tutor/tutor.css';

const S = {
  learn: 'Learn',
  hubTitle: 'What do you want to learn?',
  hubSub: 'Short animated lessons. Piraki explains every step, then you test yourself with endless questions.',
  hubBubble: 'Exam coming? Start with the cheat codes!',
  flow: 'Flowcharts',
  flowDesc: 'From zero to exam-ready: shapes, the 3 flowchart types, decisions, loops, real exam questions and the mistakes examiners look for.',
  pseudo: 'Pseudocode',
  hw: 'Hardware & Software',
  hwDesc: 'Exam cheat codes that solve any conversion step by step, then number systems, binary math, complements, logic gates, Boolean algebra, K-maps and adders — hands-on.',
  lessonQuiz: 'Lesson quiz',
  yourTurn: 'Your turn',
  pickAnswer: 'Pick an answer to continue',
  nextQ: 'Next question',
  voiceOn: 'Voice on',
  voiceOff: 'Voice off',
  replay: 'Say it again',
  pseudoDesc: 'The soft rules, the keywords, IF / WHILE / FOR and 8 classic examples (ATM, prime, FizzBuzz…) — next to their flowcharts.',
  lessons: 'lessons',
  min: 'min',
  start: 'Start learning',
  cont: 'Continue',
  quiz: 'Quiz',
  quizDesc: 'Endless questions — choose how many. Piraki can always give you more.',
  cheat: 'Cheat sheet',
  cheatDesc: 'Everything on one page — read it the night before the exam.',
  back: 'Back',
  next: 'Next',
  finish: 'Finish lesson',
  nextLesson: 'Next lesson',
  step: 'Step',
  runIt: 'Run it',
  running: 'Running…',
  inputs: 'Inputs (separate with spaces)',
  noInputs: 'This program reads nothing.',
  speed: 'Speed',
  trace: 'Trace table',
  output: 'Output',
  test: 'Test',
  typeValue: 'Type a value for',
  ok: 'OK',
  endless: 'This loop never ends! Piraki stopped it. ♾️',
  noValue: 'has no value yet — it was never given a starting value!',
  finished: 'Finished ✓',
  chartWords: 'Chart words',
  howMany: 'How many questions?',
  topic: 'Topic',
  go: 'Start quiz',
  question: 'Question',
  check: 'Next question',
  right: 'Correct! 🎉',
  wrong: 'Not quite.',
  score: 'Your score',
  more: 'Piraki, give me 5 more!',
  again: 'New quiz',
  toCourse: 'Back to lessons',
  endlessQ: 'Endless',
  stop: 'Stop',
  done: 'done',
  quizGreat: 'Amazing! You are ready. 🏆',
  quizGood: 'Good job! A few more and you\'re a pro. 💪',
  quizLow: 'Keep going — review the lessons and try again. You can do it! 🌱',
  print: 'Print',
  rules: 'Golden rules',
  patterns: 'The 3 patterns',
  method: 'The 5-question method',
  seq: 'Linear',
  dec: 'Conditional',
  loopP: 'Cyclic',
  pseudoLabel: 'Pseudocode',
  flowLabel: 'Flowchart',
};
const RULES = [
  'One Start and one End (ovals). Nothing before Start, nothing after End.',
  'Input / Print → parallelogram. Math → rectangle (x ← …). Question → diamond (Is …?).',
  'Every arrow has a head. Flow goes top → bottom. Lines should not cross.',
  'A diamond has exactly two exits, labelled Yes and No.',
  'Loops: start value + condition + step (i ← i + 1). Adding starts at 0, multiplying at 1.',
  'Many choices (ELSE IF): put the strictest condition first.',
  'Words → signs: "less than" <, "more than" >, "or higher" >=, "or less" <=.',
  'Test with a mini trace table: a normal value, the boundary value and an edge case.',
];
const METHOD = [
  'What do I INPUT? (take / enter / read / ask)',
  'What do I CALCULATE? (formulas, totals, counters)',
  'Do I need to CHOOSE? (if / check / larger / odd-even) → diamond',
  'Do I need to REPEAT? (1 to n / times / until / sum of) → loop',
  'What do I PRINT? (display / show / print)',
];

const BOOK = '<svg class="book-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C3 4.7 3.7 4 4.5 4H10c1.1 0 2 .9 2 2v13c0-.8-.7-1.5-1.5-1.5h-6c-.8 0-1.5-.7-1.5-1.5V5.5Z"/><path d="M21 5.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v13c0-.8.7-1.5 1.5-1.5h6c.8 0 1.5-.7 1.5-1.5V5.5Z"/></svg>';
export { BOOK };
const FLOW_ICO = '<svg viewBox="0 0 64 64" class="hub-ico"><rect x="20" y="4" width="24" height="10" rx="5"/><path d="M32 14v6"/><polygon points="32,20 46,30 32,40 18,30"/><path d="M46 30h8v18"/><path d="M32 40v6"/><rect x="20" y="46" width="24" height="10" rx="2"/><path d="M54 48v3H44"/></svg>';
const CHIP_ICO = '<svg viewBox="0 0 64 64" class="hub-ico"><rect x="16" y="16" width="32" height="32" rx="5"/><rect x="25" y="25" width="14" height="14" rx="2"/><path d="M24 16V8M32 16V8M40 16V8M24 56v-8M32 56v-8M40 56v-8M16 24H8M16 32H8M16 40H8M56 24h-8M56 32h-8M56 40h-8"/></svg>';
const CODE_ICO = '<svg viewBox="0 0 64 64" class="hub-ico"><path d="M10 12h26M10 22h8M24 22h22M18 32h28M18 42h18M10 52h20"/></svg>';

const COURSES = {
  flowchart: { name: 'flow', list: FLOW_LESSONS, topics: TOPICS.flow, quiz: 'flow' },
  pseudocode: { name: 'pseudo', list: PSEUDO_LESSONS, topics: TOPICS.pseudo, quiz: 'pseudo' },
  hardware: { name: 'hw', list: HW_LESSONS, topics: HW_TOPICS, quiz: 'hw' },
};

// Learn saves nothing in the browser: lessons always open fresh. (✓ marks last for this visit only.)
const MEM = {};
const store = { get: (k, d) => (k in MEM ? MEM[k] : d), set: (k, v) => { MEM[k] = v; } };
try { for (const k of Object.keys(localStorage)) if (k.startsWith('boolani.learn.') && !/voice|video/.test(k)) localStorage.removeItem(k); } catch { /* ignore */ }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createLearn(section, { getUi, bear, logoHtml }) {
  const st = {
    view: null, course: null, lesson: null, step: 0,
    done: new Set(store.get('done', [])),
    quiz: null,
    runToken: 0,
  };
  // The Learn section is English only (for now), whatever language the rest of the site uses.
  const ui = () => 'en';
  const t = (k) => S[k];
  const cwLang = () => 'en';

  section.innerHTML = `
    <header class="topbar learn-bar">
      ${logoHtml}
      <nav class="crumbs"></nav>
      <div class="spacer"></div>
      <div class="voice-box"></div>
      <div class="cw-switch"></div>
      <div class="ui-switch"></div>
    </header>
    <main class="learn-main"></main>`;
  section.setAttribute('dir', 'ltr');
  section.setAttribute('lang', 'en');
  const main = section.querySelector('.learn-main');
  const crumbs = section.querySelector('.crumbs');
  const cwBox = section.querySelector('.cw-switch');

  const markDone = (id) => { st.done.add(id); store.set('done', [...st.done]); };

  // ---------------------------------------------------------------- routing
  let lastPath = null;
  function route(path) {
    stopRun();
    if (path !== lastPath) { lastPath = path; tutor.reset(); }   // a new page = a fresh chat with Piraki
    clearInterval(typer.timer);
    stopVoice();
    hwCur.destroy();
    if (vidRef) { vidRef.close(); vidRef = null; }
    const [course, sub] = path;
    st.course = course || null;
    if (!course) return hub();
    if (!COURSES[course]) return hub();
    if (!sub) return courseMap();
    if (sub === 'quiz') return quizSetup();
    if (sub === 'cheat' && course === 'flowchart') return cheatSheet();
    if (sub === 'cheat' && course === 'hardware') return hwCheat();
    if (course === 'hardware' && HW_CODES.some((c) => c.id === sub)) return hwCode(sub);
    const list = COURSES[course].list;
    const idx = list.findIndex((l) => l.id === sub);
    if (idx < 0) return courseMap();
    st.lesson = idx; st.step = 0;
    if (course === 'hardware') return hwLesson();
    return course === 'flowchart' ? flowLesson() : pseudoLesson();
  }
  function refresh() {
    renderCw();
    if (!st.view) return;
    if (st.view === 'flowLesson') return flowLesson(true);
    if (st.view === 'pseudoLesson') return pseudoLesson(true);
    if (st.view === 'hwLesson') return;
    if (st.view === 'hwCheat') return hwCheat();
    if (st.view === 'hwCode') return;
    if (st.view === 'quiz') return renderQuestion();
    if (st.view === 'quizEnd') return renderQuizEnd();
    if (st.view === 'quizSetup') return quizSetup();
    if (st.view === 'course') return courseMap();
    if (st.view === 'cheat') return cheatSheet();
    return hub();
  }
  function setCrumbs(items) {
    crumbs.innerHTML = items.map((it, i) => (it.href && i < items.length - 1 ? `<a href="${it.href}">${esc(it.text)}</a>` : `<span>${esc(it.text)}</span>`)).join('<i>›</i>');
  }
  function renderCw() {
    cwBox.hidden = true;
    // "Have a question?" — Piraki the tutor appears inside lessons, cheat codes, cheat sheets and quizzes
    tutor.setVisible(['flowLesson', 'pseudoLesson', 'hwLesson', 'hwCode', 'hwCheat', 'cheat', 'quiz', 'quizSetup', 'quizEnd'].includes(st.view));
  }
  const tutor = createTutor(section, {
    bear,
    getContext() {
      const course = st.course || (location.pathname.match(/\/learn\/(\w+)/) || [])[1] || null;
      let lessonId = null, lessonTitle = null, part = null;
      if (st.view === 'hwLesson') { const l = HW_LESSONS[st.lesson]; lessonId = l.id; lessonTitle = l.title; part = l.part; }
      else if (st.view === 'flowLesson') { const l = FLOW_LESSONS[st.lesson]; lessonId = l.id; lessonTitle = L(l.title, 'en'); }
      else if (st.view === 'pseudoLesson') { const l = PSEUDO_LESSONS[st.lesson]; lessonId = l.id; lessonTitle = L(l.title, 'en'); }
      else if (st.view === 'hwCode') { const c = HW_CODES.find((x) => x.id === st.codeId); if (c) { lessonId = c.id; lessonTitle = c.title; } }
      return { course, lessonId, lessonTitle, part, stepText: typer.text || '' };
    },
  });

  // ---------------------------------------------------------------- Piraki typing
  const typer = { timer: null, text: '', el: null };
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function talking(on) { section.querySelectorAll('.coach-bear').forEach((b) => b.classList.toggle('talking', on)); }
  /** Piraki types into the bubble. With the voice on, the typing follows the voice word by word. */
  function say(el, text, instant = false) {
    clearInterval(typer.timer);
    stopVoice(); talking(false);
    text = bar(text);
    typer.text = text; typer.el = el;
    let speaking = voice.on && voice.supported;
    let cap = speaking ? 0 : Infinity, got = false, done = false;
    if (speaking) {
      talking(true);
      const tok = speak(text, {
        onProgress: (i) => { got = true; cap = Math.max(cap, i); },
        onEnd: () => { cap = Infinity; done = true; talking(false); },
        onFail: () => { speaking = false; cap = Infinity; talking(false); },
      });
      if (!tok) { speaking = false; cap = Infinity; talking(false); }
    }
    if (instant || reducedMotion()) { el.textContent = text; el.classList.remove('typing'); return; }
    el.textContent = '';
    el.classList.add('typing');
    let t0 = performance.now(), base = 0;
    let shown = 0;
    const cut = (n) => { let k = Math.min(n, text.length); const c = text.charCodeAt(k - 1); if (c >= 0xd800 && c <= 0xdbff) k++; while (k < text.length && /[\u0300-\u036f\ufe0f]/.test(text[k])) k++; return k; };
    let wasSpeaking = speaking;
    typer.timer = setInterval(() => {
      if (wasSpeaking && !speaking) { wasSpeaking = false; t0 = performance.now(); base = shown; } // no recording → normal typing from here
      const t = performance.now() - t0;
      let target;
      if (speaking && !done) target = got ? cap : Math.min(shown, 6);   // follow the voice exactly
      else target = base + Math.floor((t / 1000) * 60);
      if (done) target = Math.max(target, shown + 8);
      shown = Math.max(shown, target);
      el.textContent = text.slice(0, cut(shown));
      if (shown >= text.length) { clearInterval(typer.timer); el.classList.remove('typing'); }
    }, 30);
    el.onclick = () => { clearInterval(typer.timer); el.textContent = text; el.classList.remove('typing'); };
  }
  // the voice switch in the top bar
  const voiceBox = section.querySelector('.voice-box');
  function renderVoice() {
    if (!voice.supported) { voiceBox.hidden = true; return; }
    voiceBox.innerHTML = `<button type="button" class="voice-btn ${voice.on ? 'on' : ''}" title="Piraki reads the lessons aloud (English)">${voice.on ? '🔊' : '🔇'} <span>${t(voice.on ? 'voiceOn' : 'voiceOff')}</span></button>${voice.on ? `<button type="button" class="voice-rate" title="Speaking speed">${voice.rate}×</button>` : ''}`;
    voiceBox.querySelector('.voice-btn').onclick = () => {
      setVoiceOn(!voice.on);
      if (voice.on && typer.el && typer.el.isConnected) say(typer.el, typer.text);
      else if (typer.el && typer.el.isConnected) { clearInterval(typer.timer); typer.el.textContent = typer.text; typer.el.classList.remove('typing'); talking(false); }
    };
    const rb = voiceBox.querySelector('.voice-rate');
    if (rb) rb.onclick = () => { const r = [0.85, 1, 1.15, 1.3]; setRate(r[(r.indexOf(voice.rate) + 1) % r.length]); if (typer.el && typer.el.isConnected) say(typer.el, typer.text); };
  }
  onVoiceChange(renderVoice);
  renderVoice();
  function replayBtn(root) {
    const b = root.querySelector('.replay');
    if (b) b.onclick = () => { if (typer.el && typer.el.isConnected) say(typer.el, typer.text); };
  }

  // ---------------------------------------------------------------- hub
  function progressOf(list) { const n = list.filter((l) => st.done.has(l.id)).length; return { n, total: list.length, pct: Math.round((n / list.length) * 100) }; }
  // little pictures of each course (the same as on the homepage)
  const VIS = {
    hardware: '<div class="h-vis bits" aria-hidden="true"><b>1</b><i>0</i><b>1</b><b>1</b><i>0</i><i>0</i><b>1</b><i>0</i><em>= 178</em></div>',
    flowchart: '<div class="h-vis" aria-hidden="true"><svg viewBox="0 0 250 70" fill="none"><rect x="4" y="22" width="56" height="26" rx="13"/><text x="32" y="39">start</text><path class="ln" d="M60 35h22"/><path class="hd" d="M82 35l4-3v6z"/><path d="M118 10l30 25-30 25-30-25z"/><text x="118" y="39">x&gt;5?</text><path class="ln" d="M148 35h22"/><path class="hd" d="M170 35l4-3v6z"/><rect x="176" y="20" width="68" height="30" rx="3"/><text x="210" y="39">print x</text></svg></div>',
    pseudocode: '<div class="h-vis code" aria-hidden="true"><span class="k">WHILE</span> x &lt; 10<br>&nbsp;&nbsp;&nbsp;x ← x + 1<br><span class="k">END WHILE</span><i class="cur"></i></div>',
  };
  const CC_GLYPH = {"cc-convert": "2→16", "cc-math": "+−×", "cc-comp": "1'C", "cc-gates": "AND", "cc-bool": "A·B", "cc-kmap": "K", "cc-adders": "Σ"};
  const COURSE_NO = { hardware: '01', flowchart: '02', pseudocode: '03' };
  const COURSE_TAGS = { hardware: ['Binary', 'Conversions', 'Logic gates', 'K-maps'], flowchart: ['Shapes', 'Decisions', 'Loops', 'Exam questions'], pseudocode: ['Rules', 'IF', 'WHILE / FOR', 'Classic examples'] };
  function hub() {
    st.view = 'hub'; renderCw();
    setCrumbs([{ text: t('learn') }]);
    const mins = (list) => list.reduce((a, l) => a + l.mins, 0);
    const card = (id, key, list, ico) => `
          <a class="lc-card c-${id}" href="/learn/${id}">
            ${VIS[id]}
            <div class="lc-body">
              <div class="lc-top"><span class="lc-ico">${ico}</span><small>COURSE ${COURSE_NO[id]}</small></div>
              <b>${t(key)}</b>
              <p>${t(key + 'Desc')}</p>
              <div class="lc-tags">${COURSE_TAGS[id].map((x) => `<span>${x}</span>`).join('')}</div>
              <div class="lc-foot"><span>${list.length} ${t('lessons')} · ~${mins(list)} ${t('min')}</span><span class="lc-go">Start course <i>→</i></span></div>
            </div>
          </a>`;
    main.innerHTML = `
      <div class="hub">
        <div class="hub-head">
          <div class="hub-badge"><span class="hub-bot">${bear}</span><span>${t('hubBubble')}</span></div>
          <h1>Pick a <span class="hl">course.</span></h1>
          <p>${t('hubSub')}</p>
        </div>
        <div class="lc-grid">
          ${card('hardware', 'hw', HW_LESSONS, CHIP_ICO)}
          ${card('flowchart', 'flow', FLOW_LESSONS, FLOW_ICO)}
          ${card('pseudocode', 'pseudo', PSEUDO_LESSONS, CODE_ICO)}
        </div>
        <a class="hub-code" href="/practice"><span class="hc-ico"><svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg></span><span><b>Want to write real code?</b><small>Learn Coding: build 18 programs step by step in C, C++, C#, Java, Python or JavaScript.</small></span><i>→</i></a>
      </div>`;
  }

  // ---------------------------------------------------------------- course map
  function courseMap() {
    st.view = 'course'; renderCw();
    const isFlow = st.course === 'flowchart';
    const isHw = st.course === 'hardware';
    const CO = COURSES[st.course];
    const list = CO.list;
    const base = `/learn/${st.course}`;
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t(CO.name) }]);
    const p = progressOf(list);
    const nextL = list.find((l) => !st.done.has(l.id)) || list[0];
    const row = (l, i) => `
      <a class="lesson-row ${st.done.has(l.id) ? 'done' : ''}" href="${base}/${l.id}">
        <span class="num">${st.done.has(l.id) ? '✓' : i + 1}</span>
        <span class="lt">${esc(L(l.title, ui()))}</span>
        <span class="lm">${l.mins} ${t('min')}</span>
      </a>`;
    let body = '';
    if (isFlow) {
      let i = 0;
      body = FLOW_PARTS.map((part) => {
        const items = FLOW_LESSONS.filter((l) => l.part === part.id);
        const html = items.map((l) => row(l, i++)).join('');
        return `<div class="part"><h3><span>${part.id}</span>${esc(L(part.title, ui()))}</h3>${html}</div>`;
      }).join('');
    } else if (isHw) {
      let i = 0;
      body = HW_PARTS.map((part) => {
        if (part.id === 1) {
          return `<div class="part codes"><h3><span>${part.id}</span>${esc(part.title)}</h3><p class="part-sub">Open one before the exam: the rules, plus tools that solve any question step by step.</p><div class="code-grid">${HW_CODES.map((c) => `<a class="code-card ${st.done.has(c.id) ? 'done' : ''}" href="${base}/${c.id}"><span class="ci">${CC_GLYPH[c.id] || c.icon}</span><b>${esc(c.title)}</b>${st.done.has(c.id) ? '<i>✓</i>' : ''}</a>`).join('')}</div></div>`;
        }
        const items = HW_LESSONS.filter((l) => l.part === part.id);
        return `<div class="part"><h3><span>${part.id}</span>${esc(part.title)}</h3>${items.map((l) => row(l, i++)).join('')}</div>`;
      }).join('');
    } else {
      let i = 0;
      body = PSEUDO_PARTS.map((part) => {
        const items = PSEUDO_LESSONS.filter((l) => l.part === part.id);
        return `<div class="part"><h3><span>${part.id}</span>${esc(part.title)}</h3>${items.map((l) => row(l, i++)).join('')}</div>`;
      }).join('');
    }
    const mins = list.reduce((a, l) => a + l.mins, 0);
    main.innerHTML = `
      <div class="course c-${st.course}">
        <div class="course-hero">
          <div class="ch-copy">
            <div class="ch-kicker"><span class="lc-ico">${isFlow ? FLOW_ICO : isHw ? CHIP_ICO : CODE_ICO}</span>COURSE ${COURSE_NO[st.course]}</div>
            <h1>${t(CO.name)}</h1>
            <p>${t(CO.name + 'Desc')}</p>
            <div class="ch-stats"><span><b>${list.length}</b> ${t('lessons')}</span><span><b>~${mins}</b> ${t('min')}</span><span><b>∞</b> quiz questions</span>${isHw ? `<span><b>${HW_CODES.length}</b> cheat codes</span>` : ''}</div>
            <div class="ch-actions">
              <a class="btn-primary" href="${base}/${nextL.id}"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>${p.n ? t('cont') : t('start')}</a>
              <a class="btn-ghost" href="${base}/quiz">${t('quiz')}</a>
            </div>
          </div>
          <div class="ch-art">${VIS[st.course]}<div class="ch-art-bot">${bear}</div></div>
        </div>
        <div class="course-grid">
          <div class="parts">${body}</div>
          <div class="side-cards">
            <a class="side-card quiz" href="${base}/quiz"><span class="sc-ico"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg></span><b>${t('quiz')}</b><span>${t('quizDesc')}</span></a>
            ${isFlow || isHw ? `<a class="side-card cheat" href="${base}/cheat"><span class="sc-ico"><svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg></span><b>${t('cheat')}</b><span>${t('cheatDesc')}</span></a>` : ''}
            <a class="side-card code" href="/practice"><span class="sc-ico"><svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg></span><b>Learn Coding</b><span>Turn what you learn into real programs, step by step.</span></a>
          </div>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------- run panel (shared)
  function runPanelHtml() {
    return `
      <div class="run-panel">
        <div class="rp-row">
          <label class="rp-in"><span>${t('inputs')}</span><input type="text" class="rp-inputs" dir="ltr" spellcheck="false"></label>
          <button class="run-btn rp-go"><span>▶</span><span>${t('runIt')}</span></button>
        </div>
        <div class="rp-row small">
          <span class="muted">${t('speed')}</span>
          <div class="speed">${[1, 2, 4].map((s) => `<button data-speed="${s}" class="${s === 1 ? 'on' : ''}">${s}×</button>`).join('')}</div>
          <span class="rp-msg"></span>
        </div>
        <div class="rp-ask" hidden><span class="rp-ask-t"></span><input type="text" dir="ltr"><button class="tool-btn">${t('ok')}</button></div>
        <div class="rp-out" dir="ltr"></div>
        <div class="rp-trace-wrap"><div class="rp-trace-title">${t('trace')}</div><div class="rp-trace" dir="ltr"></div></div>
      </div>`;
  }
  let speed = 1;
  function stopRun() { st.runToken++; }

  // program: the ops; chart: drawChart api; onLine: highlight pseudocode
  function hookRunPanel(root, program, chart, defaults, onLine) {
    const inp = root.querySelector('.rp-inputs');
    const needsInput = (() => { let n = false; walk(program, (op) => { if (op.k === 'input') n = true; }); return n; })();
    inp.value = defaults || '';
    if (!needsInput) { inp.closest('.rp-in').classList.add('none'); inp.disabled = true; inp.placeholder = t('noInputs'); }
    root.querySelectorAll('[data-speed]').forEach((b) => b.classList.toggle('on', Number(b.dataset.speed) === speed));
    root.querySelector('.speed').onclick = (e) => {
      const b = e.target.closest('[data-speed]'); if (!b) return;
      speed = Number(b.dataset.speed);
      root.querySelectorAll('[data-speed]').forEach((x) => x.classList.toggle('on', x === b));
    };
    const vars = [];
    walk(program, (op) => {
      const add = (v) => { if (v && !vars.includes(v)) vars.push(v); };
      for (const v of op.vars || []) add(v);
      if (op.k === 'set') for (const [v] of op.many || [[op.v]]) add(v);
      if (op.k === 'for') add(op.v);
    });
    const traceEl = root.querySelector('.rp-trace');
    const outEl = root.querySelector('.rp-out');
    const msg = root.querySelector('.rp-msg');
    const go = root.querySelector('.rp-go');
    const askBox = root.querySelector('.rp-ask');
    const clearTrace = () => {
      traceEl.innerHTML = `<table><thead><tr><th>#</th>${vars.map((v) => `<th>${esc(v)}</th>`).join('')}<th>${t('test')}</th><th>${t('output')}</th></tr></thead><tbody></tbody></table>`;
      outEl.innerHTML = '';
    };
    clearTrace();
    let rowN = 0;
    const addRow = (cells) => {
      if (rowN >= 300) return;
      const tb = traceEl.querySelector('tbody');
      const tr = document.createElement('tr');
      tr.className = 'new';
      tr.innerHTML = `<td>${++rowN}</td>${vars.map((v) => `<td>${cells[v] !== undefined ? esc(fmt(cells[v])) : ''}</td>`).join('')}<td>${cells.test !== undefined ? (cells.test ? 'Yes' : 'No') : ''}</td><td>${cells.out !== undefined ? esc(cells.out) : ''}</td>`;
      tb.appendChild(tr);
      tr.scrollIntoView({ block: 'nearest' });
    };
    const ask = (v) => new Promise((res) => {
      askBox.hidden = false;
      askBox.querySelector('.rp-ask-t').textContent = `${t('typeValue')} ${v}:`;
      const box = askBox.querySelector('input');
      box.value = ''; box.focus();
      const done = () => { askBox.hidden = true; res(box.value); };
      askBox.querySelector('button').onclick = done;
      box.onkeydown = (e) => { if (e.key === 'Enter') done(); };
    });
    go.onclick = async () => {
      if (go.classList.contains('busy')) { stopRun(); return; }
      const my = ++st.runToken;
      go.classList.add('busy');
      go.lastElementChild.textContent = t('stop');
      go.firstElementChild.textContent = '■';
      msg.textContent = t('running'); msg.className = 'rp-msg';
      clearTrace(); rowN = 0;
      chart.clearRun(); chart.focus([]);
      const inputs = inp.value.trim() ? inp.value.trim().split(/[\s,]+/) : [];
      const env = {};
      const gen = execute(program, env, inputs, { n: 800 });
      let prev = null, count = 0, fast = false, err = null;
      let r;
      try { r = gen.next(); } catch (e) { err = e; }
      while (!err && r && !r.done) {
        if (my !== st.runToken) break;
        let ev = r.value;
        if (ev.ask) {
          chart.setActive(ev.id);
          const val = await ask(ev.ask);
          if (my !== st.runToken) break;
          try { r = gen.next(val); } catch (e) { err = e; break; }
          continue;
        }
        count++;
        if (count > 45) fast = true;
        const ms = fast ? 0 : 620 / speed;
        if (prev && ms) await chart.travel(prev, ev.id, ms);
        if (my !== st.runToken) break;
        chart.setActive(ev.id);
        onLine && onLine(ev.id);
        const node = chart.nodeEl(ev.id);
        if (node && !fast) node.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        if (ev.set) addRow(ev.set);
        if (ev.test !== undefined) addRow({ test: ev.test });
        if (ev.out !== undefined) {
          addRow({ out: ev.out });
          if (outEl.childElementCount < 300) { const line = document.createElement('div'); line.textContent = ev.out; outEl.appendChild(line); outEl.scrollTop = outEl.scrollHeight; }
        }
        if (!fast) await sleep(260 / speed);
        else if (count % 25 === 0) await sleep(0);
        prev = ev.id;
        try { r = gen.next(); } catch (e) { err = e; }
      }
      go.classList.remove('busy');
      go.lastElementChild.textContent = t('runIt');
      go.firstElementChild.textContent = '▶';
      askBox.hidden = true;
      if (my !== st.runToken) { msg.textContent = ''; chart.setActive(null); onLine && onLine(null); return; }
      st.runToken++;
      if (err) {
        msg.className = 'rp-msg bad';
        if (err.message === 'too-long') msg.textContent = t('endless');
        else {
          const m = /(\w+) is not defined/.exec(err.message);
          msg.textContent = m ? `${m[1]} ${t('noValue')}` : String(err.message);
        }
      } else { msg.className = 'rp-msg good'; msg.textContent = t('finished'); }
    };
  }

  // ---------------------------------------------------------------- flowchart lesson player
  function chartKeyAt(lesson, k) {
    let key = lesson.chart, from = 0;
    for (let i = 0; i <= k; i++) if (lesson.steps[i].chart) { key = lesson.steps[i].chart; from = i; }
    return { key, from };
  }
  function shownAt(lesson, k, from) {
    const set = new Set();
    for (let i = from; i <= k; i++) {
      const s = lesson.steps[i].show;
      if (s === 'all') set.add('*'); else if (s) s.forEach((x) => set.add(x));
    }
    return set;
  }
  let cur = { key: null, lang: null, chart: null, program: null };
  function flowLesson(rerender = false) {
    st.view = 'flowLesson'; renderCw();
    const lesson = FLOW_LESSONS[st.lesson];
    const total = lesson.steps.length;
    const k = Math.min(st.step, total - 1);
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t('flow'), href: '/learn/flowchart' }, { text: `${st.lesson + 1}. ${L(lesson.title, ui())}` }]);
    if (!rerender && main.querySelector('.player') && main.dataset.lesson === lesson.id) return updateFlowStep(lesson, k, false);
    main.dataset.lesson = lesson.id;
    main.innerHTML = `
      <div class="player">
        <div class="stage glass"><div class="stage-title"><b>${st.lesson + 1}</b><span>${esc(L(lesson.title, ui()))}</span></div><div class="chart-host"></div></div>
        <aside class="coach glass">
          <div class="coach-top"><div class="coach-bear">${bear}</div><div class="coach-name">Piraki</div><button type="button" class="replay" title="${t('replay')}">🔁</button><div class="spacer"></div><span class="step-count"></span></div>
          <div class="say-bubble"><p class="say"></p></div>
          <div class="dots"></div>
          <div class="nav-row"><button class="tool-btn prev">‹ ${t('back')}</button><div class="spacer"></div><button class="run-btn next"></button></div>
          <div class="run-slot"></div>
        </aside>
      </div>`;
    cur = { key: null };
    main.querySelector('.prev').onclick = () => go(-1);
    main.querySelector('.next').onclick = () => go(1);
    replayBtn(main);
    updateFlowStep(lesson, k, true);
  }
  function go(d) {
    const isFlow = st.view === 'flowLesson', isHw = st.view === 'hwLesson';
    const list = COURSES[st.course].list;
    const lesson = list[st.lesson];
    const total = isFlow ? lesson.steps.length : isHw ? hwSteps(lesson).length : pseudoSteps(lesson).length;
    const n = st.step + d;
    if (n < 0) return;
    if (isHw && d > 0 && main.querySelector('.next').disabled) return;
    stopRun();
    if (n >= total) {
      markDone(lesson.id);
      stopVoice();
      const nxt = list[st.lesson + 1];
      navigate(nxt ? `/learn/${st.course}/${nxt.id}` : `/learn/${st.course}/quiz`);
      return;
    }
    st.step = n;
    if (isFlow) updateFlowStep(lesson, n, false); else if (isHw) updateHwStep(lesson, n); else updatePseudoStep(lesson, n, false);
  }
  function updateFlowStep(lesson, k, fresh) {
    const step = lesson.steps[k];
    const { key, from } = chartKeyAt(lesson, k);
    const host = main.querySelector('.chart-host');
    const lang = cwLang();
    const chartKey = (lesson.gallery ? 'gallery' : key) + '|' + lang;
    let redraw = false;
    if (cur.key !== chartKey) {
      redraw = true;
      const program = lesson.gallery ? null : ids(clone(PROGRAMS[key]));
      const f = lesson.gallery ? layoutGallery(SHAPES) : layout(program);
      cur = { key: chartKey, chart: drawChart(host, f), program };
      host.classList.toggle('gallery', !!lesson.gallery);
    }
    const chart = cur.chart;
    const before = k > from ? shownAt(lesson, k - 1, from) : new Set();
    const now = shownAt(lesson, k, from);
    const expand = (set) => (set.has('*') ? 'all' : [...set]);
    const prevStep = Number(main.dataset.step || 0);
    if (redraw || fresh || k < prevStep) { chart.hideAll(); if (before.size) chart.show(expand(before), false); }
    main.dataset.step = k;
    chart.show(expand(now), true);
    chart.clearMarks(); chart.clearRun();
    if (step.mark) for (const id in step.mark) chart.mark(id, step.mark[id]);
    chart.focus(step.focus || []);
    if (step.focus && step.focus[0]) setTimeout(() => chart.nodeEl(step.focus[0])?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 120);
    // Piraki
    say(main.querySelector('.say'), L(step.say, ui()));
    main.querySelector('.step-count').textContent = `${t('step')} ${k + 1}/${lesson.steps.length}`;
    main.querySelector('.dots').innerHTML = lesson.steps.map((_, i) => `<i class="${i < k ? 'past' : i === k ? 'now' : ''}"></i>`).join('');
    main.querySelector('.prev').disabled = k === 0;
    const last = k === lesson.steps.length - 1;
    main.querySelector('.next').innerHTML = last ? `${t('finish')} ✓` : `${t('next')} ›`;
    const slot = main.querySelector('.run-slot');
    if (step.run && cur.program) {
      slot.innerHTML = runPanelHtml();
      hookRunPanel(slot, cur.program, chart, step.run.inputs);
    } else slot.innerHTML = '';
  }

  // ---------------------------------------------------------------- pseudocode lesson player
  function pseudoSteps(lesson) {
    const program = ids(clone(PROGRAMS[lesson.chart]));
    const lines = pseudocode(program);
    return [{ intro: true }, ...(lesson.hints ? [{ hints: true }] : []), ...lines.map((l, i) => ({ line: i })), { outro: true }];
  }
  function pseudoLesson(rerender = false) {
    st.view = 'pseudoLesson'; renderCw();
    const lesson = PSEUDO_LESSONS[st.lesson];
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t('pseudo'), href: '/learn/pseudocode' }, { text: `${st.lesson + 1}. ${L(lesson.title, ui())}` }]);
    main.dataset.lesson = lesson.id;
    main.innerHTML = `
      <div class="player pseudo-player">
        <div class="stage glass">
          <div class="stage-title"><b>${st.lesson + 1}</b><span>${esc(L(lesson.title, ui()))}</span></div>
          <div class="pp-cols">
            <div class="pp-code"><div class="pp-label">${t('pseudoLabel')}</div><ol class="pcode"></ol></div>
            <div class="pp-chart"><div class="pp-label">${t('flowLabel')}</div><div class="chart-host small"></div></div>
          </div>
        </div>
        <aside class="coach glass">
          <div class="coach-top"><div class="coach-bear">${bear}</div><div class="coach-name">Piraki</div><button type="button" class="replay" title="${t('replay')}">🔁</button><div class="spacer"></div><span class="step-count"></span></div>
          <div class="say-bubble"><p class="say"></p></div>
          <div class="dots"></div>
          <div class="nav-row"><button class="tool-btn prev">‹ ${t('back')}</button><div class="spacer"></div><button class="run-btn next"></button></div>
          <div class="run-slot"></div>
        </aside>
      </div>`;
    const lang = cwLang();
    const program = ids(clone(PROGRAMS[lesson.chart]));
    const lines = pseudocode(program);
    const f = layout(program);
    const chart = drawChart(main.querySelector('.chart-host'), f, { compact: true });
    chart.show('all', false);
    cur = { key: 'p', chart, program, lines };
    main.querySelector('.pcode').innerHTML = lines.map((l, i) => `<li data-i="${i}" data-id="${l.id}" style="--ind:${l.indent}" dir="${lang === 'fa' ? 'rtl' : 'ltr'}"><span class="ln">${i + 1}</span><code>${esc(l.text)}</code></li>`).join('');
    main.querySelector('.prev').onclick = () => go(-1);
    main.querySelector('.next').onclick = () => go(1);
    replayBtn(main);
    updatePseudoStep(lesson, Math.min(st.step, pseudoSteps(lesson).length - 1), true);
  }
  function updatePseudoStep(lesson, k) {
    const steps = pseudoSteps(lesson);
    const s = steps[k];
    const { chart, lines, program } = cur;
    const items = [...main.querySelectorAll('.pcode li')];
    const shownUpTo = s.intro || s.hints ? -1 : s.outro ? lines.length - 1 : s.line;
    items.forEach((li, i) => { li.classList.toggle('on', i <= shownUpTo); li.classList.toggle('now', !s.outro && i === shownUpTo); });
    let text;
    if (s.intro) { text = lesson.intro; chart.focus([]); }
    else if (s.hints) { text = lesson.hints.map((h) => '• ' + h).join('\n'); chart.focus([]); }
    else if (s.outro) { text = lesson.outro; chart.focus([]); }
    else {
      const line = lines[s.line];
      let op = null; walk(program, (o) => { if (o.id === line.id) op = o; });
      text = lineNote(line, op, lesson);
      chart.focus([line.id]);
      items[s.line].scrollIntoView({ block: 'nearest' });
    }
    say(main.querySelector('.say'), text);
    main.querySelector('.step-count').textContent = `${t('step')} ${k + 1}/${steps.length}`;
    main.querySelector('.dots').innerHTML = steps.map((_, i) => `<i class="${i < k ? 'past' : i === k ? 'now' : ''}"></i>`).join('');
    main.querySelector('.prev').disabled = k === 0;
    main.querySelector('.next').innerHTML = k === steps.length - 1 ? `${t('finish')} ✓` : `${t('next')} ›`;
    const slot = main.querySelector('.run-slot');
    if (s.outro) {
      slot.innerHTML = runPanelHtml();
      hookRunPanel(slot, program, chart, lesson.run, (id) => {
        items.forEach((li) => li.classList.remove('exec'));
        if (!id) return;
        // the line that belongs to this shape (for IF/WHILE: the first line; REPEAT: the UNTIL line)
        const baseId = id.replace(/_[in]$/, '');
        let idx = lines.findIndex((l) => l.id === baseId && l.part !== 'else' && l.part !== 'end' && l.part !== 'head');
        if (idx >= 0) { items[idx].classList.add('exec'); items[idx].scrollIntoView({ block: 'nearest' }); }
      });
    } else slot.innerHTML = '';
  }


  // ---------------------------------------------------------------- Hardware & Software lesson player
  let hwCur = { key: null, destroy() {} };
  let vidRef = null;
  const playVideo = (id) => { stopVoice(); clearInterval(typer.timer); vidRef = openVideo(id, { bear }); };
  function hwSteps(lesson) { return [...lesson.steps, { final: true }]; }
  function hwLesson() {
    st.view = 'hwLesson'; renderCw();
    const lesson = HW_LESSONS[st.lesson];
    const part = HW_PARTS.find((p) => p.id === lesson.part);
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t('hw'), href: '/learn/hardware' }, { text: `${st.lesson + 1}. ${lesson.title}` }]);
    main.dataset.lesson = lesson.id;
    main.innerHTML = `
      <div class="player hw-player">
        <div class="stage glass"><div class="stage-title"><b>${st.lesson + 1}</b><span>${esc(lesson.title)}</span><small class="part-tag">Part ${part.id} · ${esc(part.title)}</small></div>
          <div class="hw-stage"></div><div class="hw-check" hidden></div></div>
        <aside class="coach glass">
          <div class="coach-top"><div class="coach-bear">${bear}</div><div class="coach-name">Piraki</div><button type="button" class="replay" title="${t('replay')}">🔁</button><div class="spacer"></div><span class="step-count"></span></div>
          <div class="say-bubble"><p class="say"></p></div>
          <div class="dots"></div>
          <div class="nav-row"><button class="tool-btn prev">‹ ${t('back')}</button><div class="spacer"></div><button class="run-btn next"></button></div>
        </aside>
      </div>`;
    hwCur.destroy();
    hwCur = { key: null, destroy() {} };
    main.querySelector('.prev').onclick = () => go(-1);
    main.querySelector('.next').onclick = () => go(1);
    replayBtn(main);
    updateHwStep(lesson, Math.min(st.step, hwSteps(lesson).length - 1));
  }
  function updateHwStep(lesson, k) {
    const steps = hwSteps(lesson);
    const s = steps[k];
    const stage = main.querySelector('.hw-stage'), checkBox = main.querySelector('.hw-check');
    const next = main.querySelector('.next');
    // which widget belongs on stage: the last one defined at or before this step
    let wi = -1;
    for (let i = 0; i <= k; i++) if (steps[i].w) wi = i;
    const showStage = !s.check && !s.final;
    if (showStage) {
      if (hwCur.key !== `${lesson.id}:${wi}`) {
        hwCur.destroy();
        if (wi < 0) {
          const part = HW_PARTS.find((p) => p.id === lesson.part);
          stage.innerHTML = `<div class="hw-intro"><div class="hw-intro-n">${st.lesson + 1}</div><h2>${esc(lesson.title)}</h2><p>Part ${part.id} · ${esc(part.title)} · ~${lesson.mins} ${t('min')}</p><div class="hw-intro-ico">${CHIP_ICO}</div></div>`;
          hwCur = { key: `${lesson.id}:${wi}`, destroy() {} };
        } else {
          const r = renderWidget(stage, steps[wi].w);
          hwCur = { key: `${lesson.id}:${wi}`, destroy: r.destroy };
        }
      }
      stage.hidden = false; checkBox.hidden = true;
    } else { stage.hidden = true; checkBox.hidden = false; }
    // Piraki
    const sayEl = main.querySelector('.say');
    main.querySelector('.step-count').textContent = `${t('step')} ${k + 1}/${steps.length}`;
    main.querySelector('.dots').innerHTML = steps.map((x, i) => `<i class="${x.check || x.final ? 'q ' : ''}${i < k ? 'past' : i === k ? 'now' : ''}"></i>`).join('');
    main.querySelector('.prev').disabled = k === 0;
    const last = k === steps.length - 1;
    next.innerHTML = last ? `${t('finish')} ✓` : `${t('next')} ›`;
    next.disabled = false;
    if (s.check) {
      next.disabled = true;
      say(sayEl, `${s.say || t('yourTurn') + '!'} ${''}`.trim());
      questionCard(checkBox, fromCheck(s.check), { title: `✋ ${t('yourTurn')}`, onAnswer: (ok, q) => { next.disabled = false; say(sayEl, (ok ? 'Yes! ' : 'Almost! ') + q.explain); } });
    } else if (s.final) {
      next.disabled = true;
      say(sayEl, `Lesson done! 🎉 Now ${lesson.end.length} quick questions to lock it into your memory. They are new every time — come back and try again tomorrow!`);
      lessonQuiz(checkBox, lesson, () => { next.disabled = false; next.focus({ preventScroll: true }); });
    } else {
      say(sayEl, s.say);
    }
  }
  /** One multiple-choice card. onAnswer(ok, q) after the student picks. */
  function questionCard(host, q, { title = '', onAnswer, small = false } = {}) {
    host.innerHTML = `
      <div class="qcard ${small ? 'small' : ''}">
        ${title ? `<div class="qcard-t">${esc(title)}</div>` : ''}
        <h3 class="qz-prompt">${esc(q.prompt)}</h3>
        <div class="qz-visual"></div>
        <div class="qz-options">${q.options.map((o, i) => `<button class="qz-opt" data-i="${i}"><span class="key">${String.fromCharCode(65 + i)}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
        <div class="qcard-fb" hidden></div>
      </div>`;
    const vis = host.querySelector('.qz-visual');
    if (q.w) renderWidget(vis, q.w, { static: true }); else vis.remove();
    const opts = [...host.querySelectorAll('.qz-opt')];
    let answered = false;
    const pickI = (i) => {
      if (answered) return;
      answered = true;
      const ok = !!q.options[i].ok;
      opts.forEach((b, j) => { b.disabled = true; if (q.options[j].ok) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
      const fb = host.querySelector('.qcard-fb');
      fb.hidden = false; fb.className = `qcard-fb ${ok ? 'ok' : 'no'}`;
      fb.innerHTML = `<b>${ok ? t('right') : t('wrong')}</b> ${esc(q.explain)}`;
      if (ok) celebrate(opts[i]);
      onAnswer && onAnswer(ok, q);
    };
    opts.forEach((b, i) => { b.onclick = () => pickI(i); });
    host._pick = (letter) => { const i = letter.toUpperCase().charCodeAt(0) - 65; if (i >= 0 && i < opts.length) pickI(i); };
  }
  function lessonQuiz(host, lesson, onDone) {
    const gens = lesson.end;
    let n = 0, right = 0;
    const ask = () => {
      const q = makeHwQuestion([gens[n]]);
      questionCard(host, q, {
        title: `🧠 ${t('lessonQuiz')} · ${t('question')} ${n + 1} / ${gens.length}`,
        onAnswer: (ok) => {
          if (ok) right++;
          const b = document.createElement('button');
          b.className = 'run-btn qcard-next';
          b.textContent = n + 1 < gens.length ? `${t('nextQ')} ›` : `${t('score')} ›`;
          b.onclick = () => { n++; if (n < gens.length) ask(); else end(); };
          host.querySelector('.qcard').appendChild(b);
          b.focus({ preventScroll: true });
        },
      });
    };
    const end = () => {
      const pct = right / gens.length;
      host.innerHTML = `<div class="qcard lq-end"><div class="big-score">${right}<small>/ ${gens.length}</small></div>
        <p class="end-msg">${pct === 1 ? 'Perfect! This lesson is in your head now. 🏆' : pct >= 0.6 ? 'Nice! One more round and it sticks. 💪' : 'No stress — read the "Remember this" card again and retry. 🌱'}</p>
        <div class="end-btns"><button class="tool-btn lq-again">↺ New questions</button></div></div>`;
      host.querySelector('.lq-again').onclick = () => { n = 0; right = 0; ask(); };
      if (pct === 1) celebrate(host.querySelector('.big-score'));
      say(main.querySelector('.say'), pct === 1 ? 'Perfect score! Press Finish lesson to go on.' : `${right} out of ${gens.length}. You can try new questions, or press Finish lesson to go on.`);
      onDone();
    };
    ask();
  }
  // A, B, C, D keys answer questions
  document.addEventListener('keydown', (e) => {
    if (section.hidden || e.target.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/^[a-dA-D]$/.test(e.key)) return;
    const box = main.querySelector('.hw-check:not([hidden])');
    if (box && box._pick) box._pick(e.key);
  });


  // ---------------------------------------------------------------- Hardware & Software: cheat-code pages
  function hwCode(id) {
    st.view = 'hwCode'; st.codeId = id; renderCw();
    const cc = HW_CODES.find((c) => c.id === id);
    const i = HW_CODES.indexOf(cc);
    markDone(cc.id);
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t('hw'), href: '/learn/hardware' }, { text: `⚡ ${cc.title}` }]);
    const prev = HW_CODES[i - 1], next = HW_CODES[i + 1];
    main.innerHTML = `
      <div class="code-page">
        <div class="code-head">
          <div class="code-title"><span class="ci">${cc.icon}</span><div><small>⚡ Exam cheat code ${i + 1} / ${HW_CODES.length}</small><h1>${esc(cc.title)}</h1>${cc.video ? `<button type="button" class="tool-btn vid-head-btn">🎬 Watch the video · ${videoLength(cc.video)}</button>` : ''}</div></div>
          <div class="code-coach"><div class="coach-bear">${bear}</div><div class="say-bubble"><p class="say"></p></div><button type="button" class="replay" title="${t('replay')}">🔁</button></div>
        </div>
        <div class="code-blocks">${cc.blocks.map((b, k) => `
          <section class="glass code-block ${b.rules ? 'rules' : ''}" data-k="${k}">
            <h3>${esc(b.title)}</h3>
            ${b.rules ? `<ol class="code-rules">${b.rules.map((r) => `<li>${esc(bar(r))}</li>`).join('')}</ol>` : ''}
            ${b.gatePicker ? '<div class="gp-chips"></div>' : ''}
            ${b.w || b.gatePicker ? '<div class="code-w"></div>' : ''}
          </section>`).join('')}</div>
        <div class="code-nav">
          ${prev ? `<a class="tool-btn" href="/learn/hardware/${prev.id}">‹ ${prev.icon} ${esc(prev.title)}</a>` : '<span></span>'}
          <a class="tool-btn" href="/learn/hardware">${t('toCourse')}</a>
          ${next ? `<a class="run-btn" href="/learn/hardware/${next.id}">${next.icon} ${esc(next.title)} ›</a>` : `<a class="run-btn" href="/learn/hardware/${HW_LESSONS[0].id}">▶ ${t('start')}</a>`}
        </div>
        ${cc.video ? `<button type="button" class="vid-fab" title="Watch Piraki's video"><span class="thumb">${bear}</span><span><b>🎬 Watch: ${esc(cc.title)}</b><small>Piraki explains · ${videoLength(cc.video)}</small></span></button>` : ''}
      </div>`;
    const destroyers = [];
    cc.blocks.forEach((b, k) => {
      const host = main.querySelector(`.code-block[data-k="${k}"] .code-w`);
      if (!host) return;
      if (b.gatePicker) {
        const draw = (g) => { const r = renderWidget(host, { type: 'circuit', preset: g }); destroyers.push(r.destroy); };
        const box = main.querySelector(`.code-block[data-k="${k}"] .gp-chips`);
        box.innerHTML = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR', 'BUF'].map((g, j) => `<button type="button" class="${j ? '' : 'on'}" data-g="${g}">${g === 'BUF' ? 'Buffer' : g}</button>`).join('');
        box.onclick = (e) => { const bt = e.target.closest('button'); if (!bt) return; box.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === bt)); draw(bt.dataset.g); };
        draw('AND');
      } else destroyers.push(renderWidget(host, b.w).destroy);
    });
    hwCur = { key: 'code', destroy: () => destroyers.forEach((d) => d()) };
    main.querySelectorAll('.vid-fab, .vid-head-btn').forEach((b) => { b.onclick = () => playVideo(cc.video); });
    replayBtn(main);
    say(main.querySelector('.say'), cc.say);
  }

  // ---------------------------------------------------------------- Hardware & Software cheat sheet
  function hwCheat() {
    st.view = 'hwCheat'; renderCw();
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t('hw'), href: '/learn/hardware' }, { text: t('cheat') }]);
    const hex = Array.from({ length: 16 }, (_, v) => `<tr><td>${v}</td><td>${v.toString(2).padStart(4, '0')}</td><td>${v.toString(8)}</td><td><b>${v.toString(16).toUpperCase()}</b></td></tr>`).join('');
    const li = (arr) => `<ul>${arr.map((x) => `<li>${esc(bar(x))}</li>`).join('')}</ul>`;
    main.innerHTML = `
      <div class="cheat hw-cheat">
        <div class="cheat-head"><h1>📄 ${t('cheat')} · ${t('hw')}</h1><button class="tool-btn print">🖨 ${t('print')}</button></div>
        <div class="hwc-grid">
          <section class="glass"><h3>Conversions</h3>${li([
            'Any base → decimal: digit × weight (… b², b¹, b⁰ . b⁻¹ …), then add.',
            'Decimal → base: DIVIDE the whole part, read remainders UP.',
            'Fraction → base: MULTIPLY by the base, take whole parts, read DOWN.',
            'Binary → octal: groups of 3 · binary → hex: groups of 4 (from the point outwards).',
            'Octal ↔ hex: always go through binary.',
            'Units: 4 bits = nibble · 8 bits = byte · 16 bits = word · KB = 1024 B, MB = 1024 KB…',
            'n bits make 2ⁿ values: 0 … 2ⁿ − 1.',
          ])}</section>
          <section class="glass"><h3>Dec · Bin · Oct · Hex</h3><table class="hw-table small"><thead><tr><th>Dec</th><th>Bin</th><th>Oct</th><th>Hex</th></tr></thead><tbody>${hex}</tbody></table></section>
          <section class="glass"><h3>Binary math & complements</h3>${li([
            '0+0=0 · 0+1=1 · 1+1=10 (carry 1) · 1+1+1=11',
            '0−1 → borrow: 10 − 1 = 1',
            '× = shift and add',
            '(r−1)\'s complement: every digit from the biggest digit (9, 7, 1, F) = (rⁿ − 1) − N',
            'r\'s complement = (r−1)\'s + 1 = rⁿ − N',
            '1\'s = flip all bits · 2\'s = flip + 1, or copy up to the first 1 from the right and flip the rest',
            'A − B = A + r\'s complement of B; extra carry → drop it; no carry → negative',
          ])}</section>
          <section class="glass hwc-gates"><h3>Gates</h3><div class="hwc-g"></div>${li(['NAND only: NOT 1 · AND 2 · OR 3 · NOR 4', 'AND: control 1 = enabled, 0 = stuck at 0 · OR: control 0 = enabled, 1 = stuck at 1', 'A⊕0 = A · A⊕1 = ~A · A⊕A = 0 · A⊕~A = 1', 'X through n XORs with 1: n even → X, n odd → ~X'])}</section>
          <section class="glass"><h3>Boolean laws</h3>${li([
            'Order: ( ) → NOT → AND → OR',
            'A + 0 = A · A·1 = A · A + 1 = 1 · A·0 = 0',
            'A + A = A · A·A = A · A + ~A = 1 · A·~A = 0 · (A′)′ = A',
            'A(B + C) = AB + AC · A + BC = (A + B)(A + C)',
            'Absorption: A + AB = A · A(A + B) = A · A + ~AB = A + B',
            'De Morgan: (A + B)′ = ~A·~B · (AB)′ = ~A + ~B — break the bar, change the sign',
            'Truth table: n variables → 2ⁿ rows',
          ])}</section>
          <section class="glass"><h3>K-maps & adders</h3>${li([
            'Labels in Gray order: 00 01 11 10. The map wraps around (edges, corners).',
            'Groups: no zeros · 1, 2, 4, 8, 16 cells · as big and as few as possible · overlap OK · every 1 covered.',
            'Read a group: same value → keep (1 = A, 0 = ~A); changes → drop.',
            'Combinational = no memory · Sequential = memory + feedback.',
            'Half adder: S = A ⊕ B, C = AB.',
            'Full adder: S = A ⊕ B ⊕ Cin, Co = AB + ACin + BCin = AB + Cin(A ⊕ B).',
          ])}</section>
        </div>
      </div>`;
    renderWidget(main.querySelector('.hwc-g'), { type: 'gates' });
    main.querySelector('.print').onclick = () => window.print();
  }

  // keyboard: ← → for lessons
  document.addEventListener('keydown', (e) => {
    if (section.hidden || (st.view !== 'flowLesson' && st.view !== 'pseudoLesson' && st.view !== 'hwLesson')) return;
    if (e.target.closest('input, textarea, select')) return;
    const rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowRight') go(rtl ? -1 : 1);
    if (e.key === 'ArrowLeft') go(rtl ? 1 : -1);
  });

  // ---------------------------------------------------------------- quiz
  function quizSetup() {
    st.view = 'quizSetup'; renderCw();
    const isFlow = st.course === 'flowchart';
    const CO = COURSES[st.course];
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t(CO.name), href: `/learn/${st.course}` }, { text: t('quiz') }]);
    const topics = CO.topics;
    const sel = (st.quizPrefs && topics.some((x) => x.id === st.quizPrefs.topic)) ? st.quizPrefs : { count: st.quizPrefs?.count ?? 10, topic: 'all' };
    main.innerHTML = `
      <div class="quiz-setup glass">
        <div class="qs-bear">${bear}</div>
        <h1>🧠 ${t('quiz')} · ${t(CO.name)}</h1>
        <p class="muted">${t('quizDesc')}</p>
        <div class="qs-group"><span>${t('howMany')}</span><div class="chips count">${[5, 10, 20, 0].map((n) => `<button data-n="${n}" class="${sel.count === n ? 'on' : ''}">${n || '∞ ' + t('endlessQ')}</button>`).join('')}</div></div>
        ${topics.length > 1 ? `<div class="qs-group"><span>${t('topic')}</span><div class="chips topic">${topics.map((tp) => `<button data-t="${tp.id}" class="${sel.topic === tp.id ? 'on' : ''}">${esc(L(tp.name, ui()))}</button>`).join('')}</div></div>` : ''}
        <button class="run-btn qs-go">▶ ${t('go')}</button>
      </div>`;
    const prefs = { ...sel };
    main.querySelector('.count').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; prefs.count = Number(b.dataset.n); main.querySelectorAll('.count button').forEach((x) => x.classList.toggle('on', x === b)); };
    const tp = main.querySelector('.topic');
    if (tp) tp.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; prefs.topic = b.dataset.t; tp.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); };
    main.querySelector('.qs-go').onclick = () => {
      st.quizPrefs = prefs;
      st.quiz = { course: CO.quiz, topic: prefs.topic, total: prefs.count, n: 0, right: 0, answered: false, q: null };
      nextQuestion();
    };
  }
  function nextQuestion() {
    const qz = st.quiz;
    if (qz.total && qz.n >= qz.total) return renderQuizEnd();
    qz.q = qz.course === 'hw' ? makeHwQuestion(qz.topic) : makeQuestion(qz.course, qz.topic);
    qz.qLang = ui();
    qz.n++; qz.answered = false; qz.choice = null;
    renderQuestion();
  }
  function renderQuestion() {
    const qz = st.quiz;
    if (!qz || !qz.q) return quizSetup();
    st.view = 'quiz'; renderCw();
    const q = qz.q;
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t(COURSES[st.course].name), href: `/learn/${st.course}` }, { text: t('quiz') }]);
    const pct = qz.total ? Math.round(((qz.n - 1) / qz.total) * 100) : 0;
    main.innerHTML = `
      <div class="quiz glass">
        <div class="qz-top"><span>${t('question')} ${qz.n}${qz.total ? ' / ' + qz.total : ''}</span><div class="bar"><i style="width:${pct}%"></i></div><span class="qz-score">⭐ ${qz.right}</span></div>
        <h2 class="qz-prompt">${esc(q.prompt)}</h2>
        <div class="qz-visual"></div>
        <div class="qz-options">${q.options.map((o, i) => `<button class="qz-opt" data-i="${i}"><span class="key">${String.fromCharCode(65 + i)}</span><span dir="auto">${esc(o.t)}</span></button>`).join('')}</div>
        <div class="qz-feedback" hidden><div class="fb-bear">${bear}</div><div class="fb-text"><b></b><p></p></div><button class="run-btn qz-next">${t('check')} ›</button></div>
      </div>`;
    const vis = main.querySelector('.qz-visual');
    const lang = cwLang();
    if (q.w) {
      renderWidget(vis, q.w, { static: true });
      vis.classList.add('hwv');
    } else if (q.shape) {
      const f = layoutGallery([{ id: 'x', shape: q.shape, text: '', caption: '' }]);
      f.left = -110; f.right = 110; f.bottom = 70;
      drawChart(vis, f).show('all', false);
      vis.classList.add('one');
    } else if (q.chart) {
      const prog = clone(q.chart);
      if (q.hide) walk(prog, (op) => { if (op.id === q.hide) { op.text = '?'; } });
      const c = drawChart(vis, layout(prog), { compact: true });
      c.show('all', false);
      if (q.hide) c.mark(q.hide, 'bad');
    } else if (q.pseudo) {
      const lines = pseudocode(ids(clone(q.pseudo)));
      vis.innerHTML = `<ol class="pcode static">${lines.map((l, i) => `<li class="on" style="--ind:${l.indent}" dir="${lang === 'fa' ? 'rtl' : 'ltr'}"><span class="ln">${i + 1}</span><code>${esc(l.text)}</code></li>`).join('')}</ol>`;
    } else vis.remove();
    const opts = [...main.querySelectorAll('.qz-opt')];
    const fb = main.querySelector('.qz-feedback');
    const showResult = () => {
      opts.forEach((b, i) => {
        b.disabled = true;
        if (q.options[i].ok) b.classList.add('right');
        else if (i === qz.choice) b.classList.add('wrong');
      });
      const ok = q.options[qz.choice]?.ok;
      fb.hidden = false;
      fb.classList.toggle('ok', !!ok);
      fb.querySelector('b').textContent = ok ? t('right') : t('wrong');
      fb.querySelector('p').textContent = q.explain;
      const nb = main.querySelector('.qz-next');
      nb.textContent = qz.total && qz.n >= qz.total ? `${t('score')} ›` : `${t('check')} ›`;
      nb.onclick = nextQuestion;
      nb.focus({ preventScroll: true });
      fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    if (qz.answered) showResult();
    opts.forEach((b, i) => { b.onclick = () => {
      if (qz.answered) return;
      qz.answered = true; qz.choice = i;
      if (q.options[i].ok) qz.right++;
      main.querySelector('.qz-score').textContent = `⭐ ${qz.right}`;
      showResult();
    }; });
  }
  function renderQuizEnd() {
    st.view = 'quizEnd'; renderCw();
    const qz = st.quiz;
    const total = qz.n;
    const pct = total ? qz.right / total : 0;
    const msgKey = pct >= 0.85 ? 'quizGreat' : pct >= 0.6 ? 'quizGood' : 'quizLow';
    main.innerHTML = `
      <div class="quiz-setup glass quiz-end">
        <div class="qs-bear">${bear}</div>
        <div class="big-score">${qz.right}<small>/ ${total}</small></div>
        <p class="end-msg">${t(msgKey)}</p>
        <div class="end-btns">
          <button class="run-btn more">${t('more')}</button>
          <button class="tool-btn again">${t('again')}</button>
          <a class="tool-btn" href="/learn/${st.course}">${t('toCourse')}</a>
        </div>
      </div>`;
    main.querySelector('.more').onclick = () => { qz.total = qz.n + 5; nextQuestion(); };
    main.querySelector('.again').onclick = () => quizSetup();
    if (pct >= 0.85) celebrate(main.querySelector('.big-score'));
  }
  function celebrate(el) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px';
      s.style.setProperty('--dx', (Math.random() - 0.5) * 360 + 'px');
      s.style.setProperty('--dy', (Math.random() - 0.8) * 260 + 'px');
      s.style.background = ['#7c5cff', '#00e0ff', '#3dffa8', '#ffc24d', '#ff4d6d'][i % 5];
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }

  // ---------------------------------------------------------------- cheat sheet
  function cheatSheet() {
    st.view = 'cheat'; renderCw();
    markDone(CHEAT.id);
    setCrumbs([{ text: t('learn'), href: '/learn' }, { text: t('flow'), href: '/learn/flowchart' }, { text: t('cheat') }]);
    const lang = cwLang();
    main.innerHTML = `
      <div class="cheat">
        <div class="cheat-head"><h1>📄 ${t('cheat')}</h1><button class="tool-btn print">🖨 ${t('print')}</button></div>
        <div class="cheat-grid">
          <section class="glass c-shapes"><div class="chart-host gallery"></div></section>
          <section class="glass c-rules"><h3>${t('rules')}</h3><ol>${RULES.map((r) => `<li>${esc(L(r, ui()))}</li>`).join('')}</ol>
            <h3>${t('method')}</h3><ol class="method">${METHOD.map((r) => `<li>${esc(L(r, ui()))}</li>`).join('')}</ol></section>
          <section class="glass c-patterns"><h3>${t('patterns')}</h3>
            <div class="pat-row">
              <div><b>${t('seq')}</b><div class="chart-host p1"></div></div>
              <div><b>${t('dec')}</b><div class="chart-host p2"></div></div>
              <div><b>${t('loopP')}</b><div class="chart-host p3"></div></div>
            </div></section>
        </div>
      </div>`;
    drawChart(main.querySelector('.c-shapes .chart-host'), layoutGallery(SHAPES)).show('all', false);
    [['p1', 'area'], ['p2', 'max2'], ['p3', 'sumN']].forEach(([cls, key]) => {
      drawChart(main.querySelector('.' + cls), layout(ids(clone(PROGRAMS[key]))), { compact: true }).show('all', false);
    });
    main.querySelector('.print').onclick = () => window.print();
  }

  return { route, refresh, stop: () => { tutor.setVisible(false); stopRun(); clearInterval(typer.timer); stopVoice(); hwCur.destroy(); if (vidRef) { vidRef.close(); vidRef = null; } } };
}
