// Boolani Learn — the screens: hub, course map, lesson player, quiz, cheat sheet.
import './learn.css';
import { L, clone, layout, layoutGallery, drawChart, execute, fmt, pseudocode, walk, ids } from './flow.js';
import { PROGRAMS, SHAPES } from './programs.js';
import { FLOW_PARTS, FLOW_LESSONS, CHEAT } from './lessons-flow.js';
import { PSEUDO_PARTS, PSEUDO_LESSONS, lineNote } from './lessons-pseudo.js';
import { makeQuestion, TOPICS } from './quiz.js';

const S = {
  learn: 'Learn',
  hubTitle: 'What do you want to learn?',
  hubSub: 'Short animated lessons. Piraki explains every step, then you test yourself with endless questions.',
  hubBubble: 'Exam coming? Start with flowcharts!',
  flow: 'Flowcharts',
  flowDesc: 'From zero to exam-ready: shapes, the 3 flowchart types, decisions, loops, real exam questions and the mistakes teachers look for.',
  pseudo: 'Pseudocode',
  pseudoDesc: 'The soft rules, the keywords, IF / WHILE / FOR and the 8 class examples (ATM, prime, FizzBuzz…) — next to their flowcharts.',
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
const CODE_ICO = '<svg viewBox="0 0 64 64" class="hub-ico"><path d="M10 12h26M10 22h8M24 22h22M18 32h28M18 42h18M10 52h20"/></svg>';

const store = {
  get(k, d) { try { const v = localStorage.getItem('boolani.learn.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('boolani.learn.' + k, JSON.stringify(v)); } catch { /* ignore */ } },
};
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
  function route(path) {
    stopRun();
    clearInterval(typer.timer);
    const [course, sub] = path;
    st.course = course || null;
    if (!course) return hub();
    if (course !== 'flowchart' && course !== 'pseudocode') return hub();
    if (!sub) return courseMap();
    if (sub === 'quiz') return quizSetup();
    if (sub === 'cheat' && course === 'flowchart') return cheatSheet();
    const list = course === 'flowchart' ? FLOW_LESSONS : PSEUDO_LESSONS;
    const idx = list.findIndex((l) => l.id === sub);
    if (idx < 0) return courseMap();
    st.lesson = idx; st.step = 0;
    return course === 'flowchart' ? flowLesson() : pseudoLesson();
  }
  function refresh() {
    renderCw();
    if (!st.view) return;
    if (st.view === 'flowLesson') return flowLesson(true);
    if (st.view === 'pseudoLesson') return pseudoLesson(true);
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
  function renderCw() { cwBox.hidden = true; }

  // ---------------------------------------------------------------- Piraki typing
  const typer = { timer: null };
  function say(el, text, instant = false) {
    clearInterval(typer.timer);
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = text; return; }
    el.textContent = '';
    el.classList.add('typing');
    let i = 0;
    const chars = [...text];
    typer.timer = setInterval(() => {
      i += 2;
      el.textContent = chars.slice(0, i).join('');
      if (i >= chars.length) { clearInterval(typer.timer); el.classList.remove('typing'); }
    }, 16);
    el.onclick = () => { clearInterval(typer.timer); el.textContent = text; el.classList.remove('typing'); };
  }

  // ---------------------------------------------------------------- hub
  function progressOf(list) { const n = list.filter((l) => st.done.has(l.id)).length; return { n, total: list.length, pct: Math.round((n / list.length) * 100) }; }
  function hub() {
    st.view = 'hub'; renderCw();
    setCrumbs([{ text: t('learn') }]);
    const pf = progressOf(FLOW_LESSONS), pp = progressOf(PSEUDO_LESSONS);
    const mins = (list) => list.reduce((a, l) => a + l.mins, 0);
    main.innerHTML = `
      <div class="hub">
        <div class="hub-head">
          <div class="hub-bear">${bear}<div class="bubble"><b>${t('hubBubble')}</b></div></div>
          <h1>${BOOK}<span>${t('learn')}</span></h1>
          <p>${t('hubSub')}</p>
        </div>
        <div class="hub-cards">
          <a class="hub-card flow" href="#/learn/flowchart">
            ${FLOW_ICO}
            <div class="hub-meta"><b>${t('flow')}</b><span>${t('flowDesc')}</span>
              <small>${FLOW_LESSONS.length} ${t('lessons')} · ~${mins(FLOW_LESSONS)} ${t('min')}</small>
              <div class="bar"><i style="width:${pf.pct}%"></i></div></div>
            <span class="card-go">→</span>
          </a>
          <a class="hub-card pseudo" href="#/learn/pseudocode">
            ${CODE_ICO}
            <div class="hub-meta"><b>${t('pseudo')}</b><span>${t('pseudoDesc')}</span>
              <small>${PSEUDO_LESSONS.length} ${t('lessons')} · ~${mins(PSEUDO_LESSONS)} ${t('min')}</small>
              <div class="bar"><i style="width:${pp.pct}%"></i></div></div>
            <span class="card-go">→</span>
          </a>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------- course map
  function courseMap() {
    st.view = 'course'; renderCw();
    const isFlow = st.course === 'flowchart';
    const list = isFlow ? FLOW_LESSONS : PSEUDO_LESSONS;
    const base = `#/learn/${st.course}`;
    setCrumbs([{ text: t('learn'), href: '#/learn' }, { text: t(isFlow ? 'flow' : 'pseudo') }]);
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
    } else {
      let i = 0;
      body = PSEUDO_PARTS.map((part) => {
        const items = PSEUDO_LESSONS.filter((l) => l.part === part.id);
        return `<div class="part"><h3><span>${part.id}</span>${esc(part.title)}</h3>${items.map((l) => row(l, i++)).join('')}</div>`;
      }).join('');
    }
    main.innerHTML = `
      <div class="course">
        <div class="course-head">
          ${isFlow ? FLOW_ICO : CODE_ICO}
          <div><h1>${t(isFlow ? 'flow' : 'pseudo')}</h1><p>${t(isFlow ? 'flowDesc' : 'pseudoDesc')}</p>
            <div class="bar big"><i style="width:${p.pct}%"></i></div><small>${p.n} / ${p.total} ${t('done')}</small></div>
          <a class="run-btn start-btn" href="${base}/${nextL.id}">▶ ${p.n ? t('cont') : t('start')}</a>
        </div>
        <div class="course-grid">
          <div class="parts">${body}</div>
          <div class="side-cards">
            <a class="side-card quiz" href="${base}/quiz"><b>🧠 ${t('quiz')}</b><span>${t('quizDesc')}</span></a>
            ${isFlow ? `<a class="side-card cheat" href="${base}/cheat"><b>📄 ${t('cheat')}</b><span>${t('cheatDesc')}</span></a>` : ''}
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
    setCrumbs([{ text: t('learn'), href: '#/learn' }, { text: t('flow'), href: '#/learn/flowchart' }, { text: `${st.lesson + 1}. ${L(lesson.title, ui())}` }]);
    if (!rerender && main.querySelector('.player') && main.dataset.lesson === lesson.id) return updateFlowStep(lesson, k, false);
    main.dataset.lesson = lesson.id;
    main.innerHTML = `
      <div class="player">
        <div class="stage glass"><div class="stage-title"><b>${st.lesson + 1}</b><span>${esc(L(lesson.title, ui()))}</span></div><div class="chart-host"></div></div>
        <aside class="coach glass">
          <div class="coach-top"><div class="coach-bear">${bear}</div><div class="coach-name">Piraki</div><div class="spacer"></div><span class="step-count"></span></div>
          <div class="say-bubble"><p class="say"></p></div>
          <div class="dots"></div>
          <div class="nav-row"><button class="tool-btn prev">‹ ${t('back')}</button><div class="spacer"></div><button class="run-btn next"></button></div>
          <div class="run-slot"></div>
        </aside>
      </div>`;
    cur = { key: null };
    main.querySelector('.prev').onclick = () => go(-1);
    main.querySelector('.next').onclick = () => go(1);
    updateFlowStep(lesson, k, true);
  }
  function go(d) {
    const isFlow = st.view === 'flowLesson';
    const list = isFlow ? FLOW_LESSONS : PSEUDO_LESSONS;
    const lesson = list[st.lesson];
    const total = isFlow ? lesson.steps.length : pseudoSteps(lesson).length;
    const n = st.step + d;
    if (n < 0) return;
    stopRun();
    if (n >= total) {
      markDone(lesson.id);
      const nxt = list[st.lesson + 1];
      location.hash = nxt ? `#/learn/${st.course}/${nxt.id}` : (isFlow ? '#/learn/flowchart/quiz' : '#/learn/pseudocode/quiz');
      return;
    }
    st.step = n;
    if (isFlow) updateFlowStep(lesson, n, false); else updatePseudoStep(lesson, n, false);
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
    setCrumbs([{ text: t('learn'), href: '#/learn' }, { text: t('pseudo'), href: '#/learn/pseudocode' }, { text: `${st.lesson + 1}. ${L(lesson.title, ui())}` }]);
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
          <div class="coach-top"><div class="coach-bear">${bear}</div><div class="coach-name">Piraki</div><div class="spacer"></div><span class="step-count"></span></div>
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

  // keyboard: ← → for lessons
  document.addEventListener('keydown', (e) => {
    if (section.hidden || (st.view !== 'flowLesson' && st.view !== 'pseudoLesson')) return;
    if (e.target.closest('input, textarea')) return;
    const rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowRight') go(rtl ? -1 : 1);
    if (e.key === 'ArrowLeft') go(rtl ? 1 : -1);
  });

  // ---------------------------------------------------------------- quiz
  function quizSetup() {
    st.view = 'quizSetup'; renderCw();
    const isFlow = st.course === 'flowchart';
    setCrumbs([{ text: t('learn'), href: '#/learn' }, { text: t(isFlow ? 'flow' : 'pseudo'), href: `#/learn/${st.course}` }, { text: t('quiz') }]);
    const topics = TOPICS[isFlow ? 'flow' : 'pseudo'];
    const sel = st.quizPrefs || { count: 10, topic: 'all' };
    main.innerHTML = `
      <div class="quiz-setup glass">
        <div class="qs-bear">${bear}</div>
        <h1>🧠 ${t('quiz')} · ${t(isFlow ? 'flow' : 'pseudo')}</h1>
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
      st.quiz = { course: isFlow ? 'flow' : 'pseudo', topic: prefs.topic, total: prefs.count, n: 0, right: 0, answered: false, q: null };
      nextQuestion();
    };
  }
  function nextQuestion() {
    const qz = st.quiz;
    if (qz.total && qz.n >= qz.total) return renderQuizEnd();
    qz.q = makeQuestion(qz.course, qz.topic);
    qz.qLang = ui();
    qz.n++; qz.answered = false; qz.choice = null;
    renderQuestion();
  }
  function renderQuestion() {
    const qz = st.quiz;
    if (!qz || !qz.q) return quizSetup();
    st.view = 'quiz'; renderCw();
    const q = qz.q;
    const isFlow = qz.course === 'flow';
    setCrumbs([{ text: t('learn'), href: '#/learn' }, { text: t(isFlow ? 'flow' : 'pseudo'), href: `#/learn/${st.course}` }, { text: t('quiz') }]);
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
    if (q.shape) {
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
          <a class="tool-btn" href="#/learn/${st.course}">${t('toCourse')}</a>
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
    setCrumbs([{ text: t('learn'), href: '#/learn' }, { text: t('flow'), href: '#/learn/flowchart' }, { text: t('cheat') }]);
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

  return { route, refresh, stop: () => { stopRun(); clearInterval(typer.timer); } };
}
