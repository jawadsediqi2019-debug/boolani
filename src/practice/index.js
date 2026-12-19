// Code Practice — the lesson list (its own screen) and the lesson panel next to the editor.
import './practice.css';
import { LANGUAGES } from '../templates.js';
import { PRACTICE, PRACTICE_PARTS, TIPS } from './lessons.js';
import { codeFor, snippet } from './gen.js';
import { runOnce, compare, whyDifferent, checkMust } from './check.js';
import DEMOS from './demos.json';
import { MARK_RX } from '../editor.js';
import { speak, stopVoice, voice } from '../learn/voice.js';

const NAMES = { c: 'C', cpp: 'C++', csharp: 'C#', java: 'Java', python: 'Python', js: 'JavaScript' };
const PRINT = { c: 'printf', cpp: 'cout', csharp: 'Console.WriteLine', java: 'System.out.println', python: 'print', js: 'console.log' };
const READ = { c: 'scanf', cpp: 'cin', csharp: 'Console.ReadLine', java: 'Scanner', python: 'input', js: 'prompt' };
const ORDER = ['c', 'cpp', 'csharp', 'java', 'python', 'js'];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (html, lang) => String(html).replace(/\{P\}/g, PRINT[lang]).replace(/\{R\}/g, READ[lang]).replace(/\{L\}/g, NAMES[lang]);

export const lessonById = (id) => PRACTICE.find((l) => l.id === id);
export const PRACTICE_LANGS = ORDER;

// ---------- progress (this visit only) ----------
// Nothing is saved in the browser: every lesson opens fresh, as if the student had never been there.
// (Only the main code editor keeps the student's code.)
const MEM = new Map();
const KEY = (lang, id) => `${lang}.${id}`;
export function loadLesson(lang, id) { return MEM.get(KEY(lang, id)) || {}; }
function saveLesson(lang, id, data) { MEM.set(KEY(lang, id), { ...loadLesson(lang, id), ...data }); }
export function forgetLesson(lang, id) { MEM.delete(KEY(lang, id)); }
// remove what older versions of the site saved
try { for (const k of Object.keys(localStorage)) if (k.startsWith('boolani.pr.')) localStorage.removeItem(k); } catch { /* ignore */ }
const doneSteps = (lang, id) => loadLesson(lang, id).done || 0;

export function starterFor(lang, lesson, k) {
  return codeFor(lang, lesson.program, k, { starter: true, todo: lesson.steps[k - 1].todo });
}
export function answerFor(lang, lesson, k) {
  return codeFor(lang, lesson.program, k);
}
// The lines a step adds (compared with its starter) — Piraki gives them out as "pieces".
export function newCodeFor(lang, lesson, k) {
  const st = starterFor(lang, lesson, k).split('\n').filter((l) => !MARK_RX.test(l) && !(lang === 'python' && l.trim() === 'pass'));
  const an = answerFor(lang, lesson, k).split('\n');
  const A = st.map((l) => l.trim()), B = an.map((l) => l.trim());
  const L = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const groups = [];
  let cur = null, i = 0, j = 0;
  while (j < B.length) {
    if (i < A.length && A[i] === B[j]) { i++; j++; cur = null; continue; }
    if (i < A.length && L[i + 1][j] >= L[i][j + 1]) { i++; continue; }
    if (B[j]) { if (!cur) groups.push((cur = [])); cur.push(an[j]); }
    j++;
  }
  return groups.map((g) => {
    const ind = Math.min(...g.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return g.map((l) => l.slice(ind)).join('\n');
  });
}

// The code to show when a lesson opens: always the starting code.
export function codeToOpen(lang, id) {
  const lesson = lessonById(id);
  forgetLesson(lang, id);   // a lesson always opens fresh
  const saved = loadLesson(lang, id);
  if (saved.code) return saved.code;
  return starterFor(lang, lesson, Math.min(Math.max(saved.step || 1, 1), lesson.steps.length));
}
export function rememberCode(lang, id, code) { saveLesson(lang, id, { code }); }

// =====================================================================
// The lesson list screen: /practice
// =====================================================================
export function renderHub(el, { logoHtml, searchHtml, lang }) {
  const total = (l) => PRACTICE.reduce((n, x) => n + x.steps.length, 0) && PRACTICE.reduce((n, x) => n + Math.min(doneSteps(l, x.id), x.steps.length), 0);
  const all = PRACTICE.reduce((n, x) => n + x.steps.length, 0);
  const finished = PRACTICE.filter((x) => doneSteps(lang, x.id) >= x.steps.length).length;
  const next = PRACTICE.find((x) => doneSteps(lang, x.id) < x.steps.length) || PRACTICE[0];
  el.innerHTML = `
    <header class="topbar learn-bar">
      ${logoHtml}
      <nav class="crumbs"><span>Learn Coding</span></nav>
      <div class="spacer"></div>
      ${searchHtml || ''}
      <div class="ui-switch"></div>
    </header>
    <main class="pr-hub" dir="ltr">
      <div class="pr-hero">
        <div>
          <h1>Learn <span class="grad">Coding</span></h1>
          <p>Build real programs step by step. You write the code — Piraki shows an example, checks your program with tests and helps when something is wrong.</p>
        </div>
        <a class="pr-continue" href="/practice/${lang}/${next.id}"><span class="pc-play"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></span><span><small>${doneSteps(lang, next.id) ? 'Continue' : 'Start with'}</small><b>${esc(next.title)}</b></span><span class="arrow">→</span></a>
      </div>
      <div class="pr-langs">
        ${ORDER.map((l) => {
          const pct = Math.round((100 * total(l)) / all);
          const L = LANGUAGES.find((x) => x.id === l);
          return `<button class="pr-lang ${l === lang ? 'on' : ''}" data-plang="${l}"><span class="lx lx-${L.id} ${L.badge.length > 2 ? 'long' : ''}">${L.badge}</span><b>${NAMES[l]}</b></button>`;
        }).join('')}
      </div>
      <div class="pr-sum">${PRACTICE.length} lessons · ${PRACTICE_PARTS.length} parts · every step checked by Piraki</div>
      ${PRACTICE_PARTS.map((part) => `
        <section class="pr-part">
          <h2><span>${PRACTICE_PARTS.indexOf(part) + 1}</span>${part.title}</h2>
          <div class="pr-grid">
            ${PRACTICE.filter((x) => x.part === part.id).map((x) => {
              const d = Math.min(doneSteps(lang, x.id), x.steps.length);
              const n = PRACTICE.indexOf(x) + 1;
              return `<a class="pr-card ${d >= x.steps.length ? 'done' : d ? 'started' : ''}" href="/practice/${lang}/${x.id}">
                <span class="pr-ico">${String(n).padStart(2, '0')}</span>
                <span class="pr-txt"><small>Lesson ${n}</small><b>${esc(x.title)}</b><em>${esc(x.about)}</em></span>
                <span class="pr-steps">${x.steps.map((_, i) => `<i class="${i < d ? 'on' : ''}"></i>`).join('')}</span>
                ${d >= x.steps.length ? '<span class="pr-tick">✓</span>' : ''}
              </a>`;
            }).join('')}
          </div>
        </section>`).join('')}
    </main>`;
}

// =====================================================================
// The lesson panel next to the editor: /practice/<lang>/<lesson>
// =====================================================================
export function createPanel(el, ctx) {
  // ctx: { editor, engines, toast, setProblems(list, fromRun), celebrate(), ensureEngine(lang) }
  let lang = null, lesson = null, view = 0, fails = 0, hintN = 0, busy = false, passed = false;

  function open(l, id) {
    lang = l; lesson = lessonById(id);
    forgetLesson(lang, id);
    const saved = loadLesson(lang, id);
    view = saved.step || 0;
    if (view > lesson.steps.length) view = lesson.steps.length + 1;
    fails = 0; hintN = 0; passed = false; busy = false;
    render();
    if (view === 0) sayBuild();
  }
  function close() { stopVoice(); lesson = null; ctx.editor.setGuide(null); }

  function sayBuild() { if (voice.on) speak("Let's build this!", { force: true }); }

  function goStep(k, { fresh = false } = {}) {
    view = k; fails = 0; hintN = 0; passed = false; pieceN = 0; pkOpen = false; doneSay = '';
    saveLesson(lang, lesson.id, { step: k });
    if (k >= 1 && k <= lesson.steps.length && fresh) {
      ctx.editor.setCode(starterFor(lang, lesson, k));
      rememberCode(lang, lesson.id, ctx.editor.getCode());
      ctx.setProblems([]);
    }
    render();
    el.scrollTop = 0;
    if (!ctx.editor.gotoMarker(k)) ctx.editor.focus();
  }

  function header() {
    const n = PRACTICE.indexOf(lesson) + 1;
    return `<div class="pp-top"><span class="pp-ico">${String(n).padStart(2, '0')}</span><span class="pp-name"><small>Lesson ${n} · ${NAMES[lang]}</small><b>${esc(lesson.title)}</b></span></div>
      <div class="pp-dots">${['Goal', ...lesson.steps.map((s, i) => `${i + 1}`)].map((t, i) => `<button class="${i === view ? 'cur' : ''} ${i && i <= doneSteps(lang, lesson.id) ? 'ok' : ''}" data-go="${i}" ${i > doneSteps(lang, lesson.id) + 1 ? 'disabled' : ''}>${i && i <= doneSteps(lang, lesson.id) ? '✓' : t}</button>`).join('<span></span>')}</div>`;
  }

  function demoHtml() {
    const d = DEMOS[lesson.id];
    if (!d) return '';
    return `<div class="pp-term"><div class="pp-term-h"><i></i><i></i><i></i><span>what your program will do</span></div><pre>${d.map((p) => (p.i !== undefined ? `<span class="in">${esc(p.i)}</span>\n` : esc(p.o))).join('')}</pre></div>`;
  }

  let pieceN = 0, pkOpen = false, doneSay = '';
  function guide(extra = {}) {
    if (!lesson || view < 1 || view > lesson.steps.length) { ctx.editor.setGuide(null); return; }
    const st = lesson.steps[view - 1];
    const parts = newCodeFor(lang, lesson, view);
    const first = (parts[0] || '').split('\n')[0];
    const all = parts.join('\n   ⋯\n');
    const piece = pieceN === 1 ? first + (all.trim() !== first.trim() ? '\n…' : '') : pieceN >= 2 ? all : '';
    ctx.editor.setGuide({
      step: view,
      open: pkOpen,
      mini: doneSay ? '✅ Step done!' : 'Want help?',
      say: doneSay || fill(st.say, lang),
      piece,
      pieceTitle: pieceN === 1 ? 'Start with this line:' : 'The new code — type it yourself:',
      canPiece: !doneSay && pieceN < 2 && parts.length > 0,
      pieceLabel: pieceN === 0 ? 'Give me a piece' : 'Show the whole piece',
      on: (a) => {
        if (a === 'check') check();
        else if (a === 'piece') givePiece();
        else if (a === 'open' || a === 'close') { pkOpen = a === 'open'; guide(); }
      },
      ...extra,
    });
  }
  function givePiece() {
    pieceN = Math.min(pieceN + 1, 2);
    pkOpen = true;
    guide();
    ctx.editor.gotoMarker(view);
  }

  function render() {
    if (!lesson) return;
    guide();
    if (view === 0) {
      el.innerHTML = `${header()}
        <div class="pp-body">
          <h2 class="pp-goal-t">The goal</h2>
          <p class="pp-p">${fill(lesson.goal, lang)}</p>
          <div class="pp-howto">
            <div><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/></svg></span><b>Read</b><small>a short example</small></div>
            <div><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg></span><b>Write</b><small>where Piraki waits in the code</small></div>
            <div><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></span><b>Check</b><small>Piraki tests your program</small></div>
          </div>
          <button class="pp-go big" data-start>Let's build this! <span>▶</span></button>
          ${demoHtml()}
          <ol class="pp-plan">${lesson.steps.map((s, i) => `<li><b>Step ${i + 1}</b> ${esc(s.title)}</li>`).join('')}</ol>
          <p class="pp-small">You write every part yourself. Stuck? Use 💡 hints — after 3 tries you can see the answer.</p>
        </div>`;
      return;
    }
    if (view > lesson.steps.length) {
      const i = PRACTICE.indexOf(lesson);
      const nxt = PRACTICE[i + 1];
      el.innerHTML = `${header()}
        <div class="pp-body pp-done">
          <div class="pp-trophy">🏆</div>
          <h2>Lesson complete!</h2>
          <p class="pp-p">You built <b>${esc(lesson.title)}</b> in ${NAMES[lang]} — all by yourself. Press ▶ Run and play with your program, or change it and see what happens.</p>
          ${nxt ? `<a class="pp-go big" href="/practice/${lang}/${nxt.id}">Next: ${nxt.icon} ${esc(nxt.title)} <span>→</span></a>` : '<p class="pp-p"><b>You finished every lesson! 🎉</b></p>'}
          <a class="pp-link" href="/practice">← All lessons</a>
          <button class="pp-link" data-go="1">↺ Do this lesson again</button>
        </div>`;
      return;
    }
    const st = lesson.steps[view - 1];
    const tips = (st.tips || []).map((t) => TIPS[t] && (TIPS[t][lang] || TIPS[t].default)).filter(Boolean);
    const ex = st.show ? snippet(lang, st.show) : '';
    el.innerHTML = `${header()}
      <div class="pp-body">
        <div class="pp-how"><span><i>1</i>Read</span><em></em><span><i>2</i>Write in the code ✏️</span><em></em><span><i>3</i>Press ✓ Check</span></div>
        <div class="pp-stepno">Step ${view} of ${lesson.steps.length}</div>
        <h2>${esc(st.title)}</h2>
        <p class="pp-p">${fill(st.explain, lang)}</p>
        ${ex ? `<div class="pp-ex"><div class="pp-ex-h">Example in ${NAMES[lang]}</div><pre>${esc(ex)}</pre>${tips.map((t) => `<p class="pp-tip">${t}</p>`).join('')}</div>` : ''}
        <div class="pp-task"><div class="pp-task-h">✏️ Your turn</div><div>${fill(st.task, lang)}</div><button class="pp-where" data-where>📍 Where do I write? <b>Show me in the code →</b></button></div>
        <div class="pp-btns">
          <button class="pp-go" data-check>✓ Check my code</button>
          <button class="pp-sec" data-run title="Run it yourself and type the input (Ctrl+Enter)">▶ Try it</button>
        </div>
        <div class="pp-help"><span>Stuck?</span>
          <button class="pp-chip" data-hint>💡 Hint</button>
          <button class="pp-chip" data-piece>🧩 A piece of code</button>
          <button class="pp-chip" data-reset title="Start this step again">↺ Start over</button>
        </div>
        <div class="pp-hints"></div>
        <div class="pp-result"></div>
      </div>`;
    renderHints();
  }

  function renderHints() {
    const st = lesson.steps[view - 1];
    const box = el.querySelector('.pp-hints');
    if (!box) return;
    const hs = (st.hints || []).slice(0, hintN);
    box.innerHTML = hs.map((h, i) => `<div class="pp-hint"><b>Hint ${i + 1}</b> ${fill(h, lang)}</div>`).join('')
      + (fails >= 3 || hintN > (st.hints || []).length ? `<button class="pp-sec pp-answer" data-answer>👀 Show me the answer</button>` : '');
    const hb = el.querySelector('[data-hint]');
    if (hb) hb.disabled = hintN > (st.hints || []).length;
  }

  function result(html, kind) {
    const box = el.querySelector('.pp-result');
    if (!box) return;
    if (ctx.show && kind) ctx.show('lesson');
    box.className = 'pp-result ' + (kind || '');
    box.innerHTML = html;
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  async function check() {
    if (busy) return;
    const st = lesson.steps[view - 1];
    const code = ctx.editor.getCode();
    busy = true;
    if (ctx.show) ctx.show('lesson');
    const btn = el.querySelector('[data-check]');
    if (btn) { btn.disabled = true; btn.innerHTML = '⏳ Checking…'; }
    try {
      const mustMsg = checkMust(code, lang, st.must);
      if (mustMsg) { fail(`<div class="pp-r-h">🤔 Not yet</div><p>${mustMsg}</p>`); return; }
      if (code.includes(`✏️ Step ${view}`) && code.replace(/\s/g, '') === starterFor(lang, lesson, view).replace(/\s/g, '')) {
        fail(`<div class="pp-r-h">✏️ Write your code first</div><p>The program is still the same as the starter. Write your code where it says <code>✏️ Step ${view}</code>.</p>`, false);
        return;
      }
      await ctx.ensureEngine(lang, (msg) => result(`<p class="pp-wait">⏳ ${msg}</p>`));
      for (let t = 0; t < st.tests.length; t++) {
        const test = st.tests[t];
        result(`<p class="pp-wait">⏳ Running test ${t + 1} of ${st.tests.length}…</p>`);
        const r = await runOnce(ctx.engines, lang, code, test.in);
        if (r.info.blocked || r.info.crashed || r.info.endless) {
          ctx.setProblems(r.problems, true);
          const what = r.info.endless ? 'Your program never stopped — is there an <b>endless loop</b>? (Does the loop change its variable?)'
            : r.info.blocked ? 'Your code has a <b>mistake</b>, so it can\'t run yet. Look at the red marks in the editor and press <b>Why?</b> — Piraki explains it.'
            : 'Your program <b>crashed</b> while running. Look at the red mark — Piraki explains what happened.';
          fail(`<div class="pp-r-h">🛑 ${r.info.endless ? 'Endless loop' : r.info.blocked ? 'Fix the mistake first' : 'It crashed'}</div><p>${what}</p>`);
          return;
        }
        if (r.info.unsupported) { fail('<p>This browser can\'t run programs. Try Chrome or Edge.</p>', false); return; }
        const typed = test.in.length ? `<div class="pp-typed">Typed: ${test.in.map((v) => `<code>${esc(v)}</code>`).join(' ')}</div>` : '';
        const shown = `<div class="pp-cols"><div><small>Expected to see</small><pre>${esc(test.out.join('\n') || '(nothing special)')}</pre></div><div><small>Your program printed</small><pre>${esc(r.out.trimEnd().split('\n').slice(-14).join('\n')) || '<i>(nothing)</i>'}</pre></div></div>`;
        if (r.wantedMore) {
          fail(`<div class="pp-r-h">⌨️ It asked for too much</div><p>Your program wanted <b>more input</b> than this test types. Do you read a value too many — or does a loop never end?</p>${typed}${shown}`);
          return;
        }
        if (r.used < test.in.length) {
          fail(`<div class="pp-r-h">⌨️ It stopped too early</div><p>The test typed ${test.in.length} value${test.in.length > 1 ? 's' : ''}, but your program read only <b>${r.used}</b>. ${r.used === 0 ? 'Does it read the input at all?' : 'Is your loop running enough times?'}</p>${typed}${shown}`);
          return;
        }
        const c = compare(r.out, test);
        if (!c.ok) {
          let msg;
          if (!r.out.trim()) msg = 'Your program printed <b>nothing</b>. Did you forget to print?';
          else if (c.kind === 'not') msg = `This line should <b>not</b> be printed here: <code>${esc(c.line)}</code>`;
          else if (c.kind === 'order') msg = `<code>${esc(c.expected)}</code> is there, but in the <b>wrong order</b>.`;
          else if (c.tight) msg = `After <code>${esc(test.out[c.index - 1])}</code> the next line should be <code>${esc(c.expected)}</code>.${c.near ? ` Yours is <code>${esc(c.near)}</code>.` : ''}`;
          else msg = `Piraki is looking for the line <code>${esc(c.expected)}</code> but can't find it.${c.near ? `<br>Closest line: <code>${esc(c.near)}</code> — ${whyDifferent(c.near, c.expected)}` : ''}`;
          fail(`<div class="pp-r-h">🔍 Test ${t + 1} of ${st.tests.length} is not right yet</div><p>${msg}</p>${typed}${shown}`);
          return;
        }
      }
      // all tests passed
      passed = true;
      ctx.setProblems([]);
      const done = Math.max(doneSteps(lang, lesson.id), view);
      saveLesson(lang, lesson.id, { done });
      ctx.celebrate();
      const last = view === lesson.steps.length;
      doneSay = `✅ <b>${last ? 'Your program works!' : 'Step done!'}</b> Press <b>${last ? 'Finish' : 'Next step'}</b> on the left.`;
      guide();
      result(`<div class="pp-r-h">✅ ${last ? 'Your program works!' : 'Step ' + view + ' done!'}</div>
        <p>${['Great job!', 'Nailed it!', 'Perfect!', 'You did it!'][view % 4]} All ${st.tests.length} test${st.tests.length > 1 ? 's' : ''} passed${fails ? ` after ${fails + 1} tries — that's how programmers work 💪` : ' on the first try 🔥'}.</p>
        <button class="pp-go" data-next>${last ? 'Finish the lesson 🎉' : 'Next step →'}</button>`, 'ok');
    } finally {
      busy = false;
      const b = el.querySelector('[data-check]');
      if (b) { b.disabled = false; b.innerHTML = '✓ Check my code'; }
    }
  }

  function fail(html, count = true) {
    if (count) fails++;
    result(html + (fails === 2 ? '<p class="pp-small">Tip: press 💡 Hint for help.</p>' : ''), 'bad');
    renderHints();
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button, a');
    if (!b || !lesson) return;
    if (b.matches('[data-start]')) { sayBuild(); goStep(1, { fresh: !loadLesson(lang, lesson.id).code }); }
    else if (b.matches('[data-go]')) {
      const k = Number(b.dataset.go);
      if (k === view) return;
      if (k === 0) { goStep(0); return; }
      if (view > lesson.steps.length && k === 1) { goStep(1, { fresh: true }); return; }
      if (k > doneSteps(lang, lesson.id)) goStep(k, { fresh: !ctx.editor.getCode().includes(`✏️ Step ${k}`) });
      else goStep(k, { fresh: confirm(`Load the starting code of step ${k}? (OK = start that step again, Cancel = just read it)`) });
    }
    else if (b.matches('[data-check]')) check();
    else if (b.matches('[data-where]')) { ctx.show && ctx.show('code'); if (!ctx.editor.gotoMarker(view)) ctx.toast('The ✏️ line is gone — just write your code in main.'); }
    else if (b.matches('[data-piece]')) { ctx.show && ctx.show('code'); givePiece(); }
    else if (b.matches('[data-run]')) ctx.run();
    else if (b.matches('[data-hint]')) { hintN++; renderHints(); }
    else if (b.matches('[data-reset]')) {
      if (confirm('Start this step again? Your code for this step will be replaced by the starting code.')) { ctx.editor.setCode(starterFor(lang, lesson, view)); rememberCode(lang, lesson.id, ctx.editor.getCode()); result(''); }
    } else if (b.matches('[data-answer]')) {
      if (confirm('Show the answer? Your code will be replaced. Try to understand every line — then press Check.')) {
        ctx.editor.setCode(answerFor(lang, lesson, view));
        rememberCode(lang, lesson.id, ctx.editor.getCode());
        result('<div class="pp-r-h">👀 Here is one way to write it</div><p>Read it line by line, press ▶ Run to try it, then press <b>✓ Check my code</b>.</p>');
      }
    } else if (b.matches('[data-next]')) {
      if (view === lesson.steps.length) {
        saveLesson(lang, lesson.id, { step: lesson.steps.length + 1 });
        view = lesson.steps.length + 1;
        render();
        if (voice.on) speak('You did it! Lesson complete.', { force: true });
      } else goStep(view + 1, { fresh: true });
    }
  });

  return { open, close, get lesson() { return lesson; }, get lang() { return lang; }, get passed() { return passed; } };
}
