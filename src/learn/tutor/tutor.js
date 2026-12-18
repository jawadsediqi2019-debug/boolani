// "Have a question?" — Piraki the tutor inside every Learn lesson.
// Offline and rule-based: a knowledge base of the course, an exercise solver, and a friendly way of talking.
import { KB, byId, SYNONYMS } from './kb.js';
import { solve } from './solve.js';
import { makeHwQuestion } from '../hw/quiz.js';
import { makeQuestion } from '../quiz.js';
import { bar } from '../hw/core.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rand = (a) => a[Math.floor(Math.random() * a.length)];
// "Place value" → "place value", but keep "AND", "K-maps", "Boolean"…
const nice = (t) => (/^[A-Z][a-z]/.test(t) && !/^(Boolean|Karnaugh|De Morgan|FizzBuzz|Celsius)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);

// ---------------------------------------------------------------- how Piraki talks
const LEAD = ['Good question!', 'Sure — let me explain.', 'Okay, here is the idea.', 'Happy to help with that!', 'Ah, nice one. So…', 'Great that you asked!'];
const LEAD_SOLVE = ['Let\'s solve it together, step by step.', 'Okay, I\'ll show you every step.', 'Nice exercise! Here we go:', 'Let me work it out with you:'];
const LEAD_SIMPLE = ['No problem — let me say it another way.', 'Okay, let\'s make it simpler.', 'Totally normal to find this hard. Try this picture:', 'Let me explain it like to a friend:'];
const LEAD_EX = ['Here\'s an example:', 'Let\'s look at a real example:', 'An example makes it clearer:'];
const FOLLOW = ['Does that make sense?', 'Is it clearer now?', 'Want me to go deeper?', 'Shall I give you an example?', 'Want to try a quick question on it?'];
const PRAISE = ['Correct! 🎉', 'Yes! Exactly right. ✅', 'Perfect! 💪', 'You got it! 🌟'];
const NOPE = ['Not quite — but close!', 'Hmm, not this one.', 'Almost! Let\'s see why.'];

// Words that show how the student feels / what they want.
const RX = {
  greet: /^(hi|hello|hey|heyy|salam|selam|merhaba|good (morning|afternoon|evening)|yo)\b/,
  thanks: /\b(thanks|thank you|thx|tysm|ty|teşekkür|tesekkur|merci|mersi|sağol|sagol)\b/,
  who: /(who are you|what are you|your name|are you (an )?ai|are you real|are you a bot)/,
  bye: /^(bye|goodbye|see you|cya)\b/,
  yes: /^(yes|yeah|yep|yup|sure|ok|okay|please|yes please|go on|continue|more|go ahead|why not|of course|evet|tamam)\b/,
  no: /^(no|nope|nah|not now|no thanks|hayır|hayir)\b/,
  confused: /(don'?t|do not|didn'?t|did not|can'?t|cannot|cant) (really )?(understand|get|follow|see)|confus|i'?m lost|makes no sense|doesn'?t make sense|^what\??$|^huh|too hard|so hard|difficult|explain (it )?again|i'?m stuck|anlamad|anlamıyorum|what do you mean|not clear/,
  simpler: /simpl(er|e|ify it)|easier|like i'?m (5|five|a kid)|in simple words|explain like|dumb it down|plain english/,
  example: /\b(example|examples|show me|for instance|e\.g\.|örnek|ornek)\b/,
  why: /^why\b|why is|why do|why does|why are|how come/,
  tip: /\b(exam|tip|tips|trick|teacher|marks|test question|common mistake)\b/,
  quiz: /(quiz me|test me|ask me|practice|question for me|give me a question|check me|another question|one more question)/,
  step: /(this step|this part|current step|what you said|explain this|what does (this|that) mean|this slide|here)/,
  compare: /\b(difference|differences|vs|versus|compare|compared|between|instead of)\b|when (should|do|would) (i|we) use|which (one|is better)/,
  help: /^(can you |could you |please )?(help|help me|i need help|need help)\b/,
  next: /(what (should|do) i do|how do i continue|next step|where do i click)/,
};

function normalize(raw) {
  let s = ' ' + raw.toLowerCase().replace(/[’`]/g, "'") + ' ';
  for (const [rx, to] of SYNONYMS) s = s.replace(rx, to);
  return s.replace(/\s+/g, ' ').trim();
}
const short = (k) => k.length <= 3 || /^[a-z]+$/.test(k) && k.length <= 4;
function contains(text, raw, key) {
  if (/^[A-Z]{2,}$/.test(key)) return new RegExp(`(^|[^A-Za-z])${key}([^A-Za-z]|$)`).test(raw); // AND, OR, NOT in capitals
  const k = key.toLowerCase();
  if (short(k)) return new RegExp(`(^|[^a-z0-9'])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(text);
  return text.includes(k);
}
// Everyday words that appear in many questions: they count, but only a little.
const GENERIC = new Set(['start', 'end', 'stop', 'begin', 'read', 'print', 'set', 'process', 'input', 'output', 'count', 'sum', 'total', 'max', 'loop', 'repeat', 'group', 'base', 'bases', 'digits allowed', 'display', 'get', 'circle', 'bar over', 'invert']);
function rank(text, raw, lessonId) {
  const out = [];
  for (const e of KB) {
    let s = 0;
    for (const k of e.keys) if (contains(text, raw, k)) s += GENERIC.has(k) ? 1.5 : 2 + k.split(' ').length * 2 + (k.length > 7 ? 1 : 0);
    if (text.includes(e.t.toLowerCase())) s += 4;
    if (s && lessonId && e.les.includes(lessonId)) s += 1.5;
    if (s && e.cmp) s += RX.compare.test(text) ? 3 : -4;
    if (s > 0) out.push({ e, s });
  }
  return out.sort((a, b) => b.s - a.s);
}
// close matches for "did you mean…?" (typos)
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function fuzzy(text) {
  const words = text.split(/[^a-z0-9']+/).filter((w) => w.length >= 4);
  const scores = [];
  for (const e of KB) {
    if (e.cmp) continue;
    let best = 99;
    for (const k of e.keys) for (const kw of k.toLowerCase().split(' ')) if (kw.length >= 4) for (const w of words) best = Math.min(best, lev(w, kw) / Math.max(w.length, kw.length));
    if (best < 0.34) scores.push({ e, best });
  }
  return scores.sort((a, b) => a.best - b.best).slice(0, 3).map((x) => x.e);
}

// Which quiz topic fits a lesson
function quizFor(ctx) {
  const id = ctx.lessonId || '';
  if (ctx.course === 'hardware') {
    const map = { 2: 'numbers', 3: 'math', 4: 'gates', 5: 'boolean', 6: 'kmap' };
    const code = { 'cc-convert': 'numbers', 'cc-math': 'math', 'cc-comp': 'math', 'cc-gates': 'gates', 'cc-bool': 'boolean', 'cc-kmap': 'kmap', 'cc-adders': 'kmap' };
    return () => makeHwQuestion(code[id] || map[ctx.part] || 'all');
  }
  const flowTopic = { what: 'shapes', shapes: 'shapes', rules: 'rules', types: 'types', bigger: 'conditions', evenodd: 'conditions', grades: 'conditions', max3: 'conditions', battery: 'conditions', loop: 'loops', sum: 'loops', squares: 'loops', patterns: 'loops', until: 'loops', mistakes: 'rules' };
  if (ctx.course === 'pseudocode') return () => makeQuestion('pseudo', 'all');
  return () => makeQuestion('flow', flowTopic[id] || 'all');
}
function textOnly(q) { return q && !q.chart && !q.shape && q.options && q.options.length >= 2; }

// ================================================================= the chat window
export function createTutor(host, { getContext, bear }) {
  const fab = document.createElement('button');
  fab.className = 'tut-fab';
  fab.innerHTML = `<span class="tut-face">${bear}</span><span class="tut-label">Have a question?</span>`;
  const panel = document.createElement('section');
  panel.className = 'boo-panel tut-panel';
  panel.setAttribute('dir', 'ltr');
  panel.innerHTML = `
    <header class="boo-head"><div class="boo-avatar">${bear}</div><div><div class="boo-name">Piraki</div><div class="boo-sub">Ask me about any lesson</div></div><button class="icon-btn tut-close" aria-label="close">✕</button></header>
    <div class="boo-msgs"></div><div class="boo-chips"></div>
    <form class="boo-form"><input class="boo-text" autocomplete="off" placeholder="Ask anything… e.g. “why read the remainders upwards?”"><button class="boo-send" type="submit">➤</button></form>`;
  host.append(fab, panel);
  const msgsEl = panel.querySelector('.boo-msgs'), chipsEl = panel.querySelector('.boo-chips'), form = panel.querySelector('.boo-form'), input = panel.querySelector('.boo-text');

  let messages = [];      // {who:'me'|'pk'|'think'|'note', html}
  let chips = [];         // [{label, say}] — "say" is what the chip sends
  let busy = false, open = false;
  let last = null;        // last KB entry we talked about
  let quiz = null;        // a question waiting for the answer
  let lastLesson = null;
  let gen = 0;            // bumps on reset, so late replies are dropped

  // ----- rendering
  function render() {
    msgsEl.innerHTML = messages.slice(-40).map((m) => {
      if (m.who === 'me') return `<div class="msg user" dir="auto">${esc(m.text)}</div>`;
      if (m.who === 'note') return `<div class="tut-note">${m.html}</div>`;
      if (m.who === 'think') return `<div class="msg boo thinking"><div class="msg-av">${bear}</div><div class="msg-body" aria-label="Piraki is thinking"><i></i><i></i><i></i></div></div>`;
      return `<div class="msg boo"><div class="msg-av">${bear}</div><div class="msg-body">${m.html}</div></div>`;
    }).join('');
    chipsEl.innerHTML = chips.map((c, i) => `<button type="button" data-chip="${i}">${esc(c.label)}</button>`).join('');
    const lastEl = msgsEl.lastElementChild;
    if (lastEl && messages.length && messages[messages.length - 1].who === 'pk' && lastEl.offsetHeight > msgsEl.clientHeight * 0.7) msgsEl.scrollTop = lastEl.offsetTop - msgsEl.offsetTop - 6;
    else msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  const pk = (html) => messages.push({ who: 'pk', html });

  function greet() {
    const ctx = getContext();
    const topic = lessonTopic(ctx);
    messages.push({ who: 'pk', html: `<p>Hi! I'm Piraki 👋 ${ctx.lessonTitle ? `We're in <b>${esc(ctx.lessonTitle)}</b>.` : ''} Ask me anything about the lessons — nothing is a silly question.</p><p>I can also <b>solve exercises step by step</b>, like <i>“convert 357 from base 8 to base 16”</i>, <i>“2's complement of 0110”</i>, <i>“simplify AB + AB'”</i> or <i>“truth table of A xor B”</i>.</p>` });
    chips = defaultChips(ctx, topic);
    lastLesson = ctx.lessonId;
  }
  function lessonTopic(ctx) { return ctx.lessonId ? KB.find((e) => !e.cmp && e.les.includes(ctx.lessonId)) : null; }
  function defaultChips(ctx, topic) {
    const c = [{ label: '😕 I don\'t understand this step', say: 'I don\'t understand this step' }];
    if (topic) c.push({ label: `❓ What is ${nice(topic.t.replace(/\s*\(.*\)$/, ''))}?`, say: `what is ${topic.t}` });
    c.push({ label: '💡 Give me an example', say: 'give me an example' }, { label: '🎯 Quiz me', say: 'quiz me' });
    const more = ctx.lessonId ? KB.filter((e) => e !== topic && !e.cmp && e.les.includes(ctx.lessonId)).slice(0, 1) : [];
    more.forEach((e) => c.push({ label: `❓ ${e.t}`, say: `explain ${e.t}` }));
    return c;
  }
  function topicChips(e) {
    const c = [{ label: '💡 Example', say: 'example' }, { label: '🧸 Easier please', say: 'explain it simpler' }, { label: '📝 Exam tip', say: 'exam tip' }];
    (e.rel || []).slice(0, 2).forEach((id) => byId[id] && c.push({ label: `→ ${byId[id].t}`, say: `explain ${byId[id].t}` }));
    c.push({ label: '🎯 Quiz me', say: 'quiz me' });
    return c;
  }

  // ----- the brain
  function answerEntry(e, mode = 'a', lead) {
    last = e;
    const body = mode === 'simple' ? `<p>${e.simple}</p><p><b>Example:</b></p><pre class="tut-pre">${esc(e.ex)}</pre>`
      : mode === 'ex' ? `<pre class="tut-pre">${esc(e.ex)}</pre><p>${e.simple}</p>`
      : mode === 'tip' ? `<p>📝 ${e.tip}</p>`
      : mode === 'why' ? `<p>${e.why}</p>${e.ex ? `<pre class="tut-pre">${esc(e.ex)}</pre>` : ''}`
      : `<p>${e.a}</p>${e.ex ? `<pre class="tut-pre">${esc(e.ex)}</pre>` : ''}`;
    pk(`<p class="lead">${lead || rand(LEAD)}</p>${mode === 'a' || mode === 'why' ? `<div class="tut-topic">${esc(e.t)}</div>` : ''}${body}<p class="follow">${rand(FOLLOW)}</p>`);
    chips = topicChips(e);
  }
  function compare(a, b) {
    last = a;
    pk(`<p class="lead">Good question — these two are easy to mix up.</p><div class="tut-cmp"><div><b>${esc(a.t)}</b><p>${a.a}</p></div><div><b>${esc(b.t)}</b><p>${b.a}</p></div></div><p class="follow">See the difference? Want an example of each?</p>`);
    chips = [{ label: `💡 Example of ${a.t}`, say: `example of ${a.t}` }, { label: `💡 Example of ${b.t}`, say: `example of ${b.t}` }, { label: '🎯 Quiz me', say: 'quiz me' }];
  }
  function startQuiz(ctx) {
    const gen = quizFor(ctx);
    let q = null;
    for (let i = 0; i < 12 && !textOnly(q); i++) { try { q = gen(); } catch { q = null; } }
    if (!textOnly(q)) { pk('<p>Hmm, I couldn\'t make a good question here. Try the <b>Quiz</b> page of this course — it has endless questions!</p>'); return; }
    quiz = q;
    const letters = 'ABCD';
    pk(`<p class="lead">${rand(['Okay, quiz time! 🎯', 'Let\'s test you! 🎯', 'Here\'s one for you:'])}</p><p><b>${esc(bar(q.prompt))}</b></p>${q.pseudo ? `<pre class="tut-pre">${esc(q.pseudo)}</pre>` : ''}<ol class="tut-opts">${q.options.map((o, i) => `<li><b>${letters[i]}</b> ${esc(bar(o.t))}</li>`).join('')}</ol><p class="follow">Tap an answer below (or type A, B, C…).</p>`);
    chips = q.options.map((o, i) => ({ label: `${letters[i]}: ${bar(o.t).slice(0, 34)}`, say: letters[i] }));
  }
  function checkQuiz(text) {
    const q = quiz;
    const letters = 'abcd';
    let i = letters.indexOf(text.trim().toLowerCase().replace(/[^a-d]/g, '').slice(0, 1));
    if (!(text.trim().length <= 3 && i >= 0)) i = q.options.findIndex((o) => o.t.toLowerCase() === text.trim().toLowerCase());
    if (i < 0) return false;
    quiz = null;
    const ok = q.options[i].ok;
    const right = q.options.find((o) => o.ok);
    pk(`<p class="lead">${ok ? rand(PRAISE) : rand(NOPE)}</p>${ok ? '' : `<p>The right answer is <b>${esc(bar(right.t))}</b>.</p>`}<p>${esc(bar(q.explain || ''))}</p><p class="follow">${ok ? 'Another one?' : 'Want to try another one?'}</p>`);
    chips = [{ label: '🎯 Another question', say: 'quiz me' }, { label: '😕 Explain this topic', say: 'I don\'t understand' }];
    return true;
  }

  function respond(raw) {
    const ctx = getContext();
    const text = normalize(raw);
    if (quiz && checkQuiz(raw)) return;
    if (quiz && /^[a-d]$/i.test(raw.trim())) return;
    quiz = quiz && RX.quiz.test(text) ? null : quiz;

    if (RX.greet.test(text) && text.split(' ').length <= 4) { pk(`<p>${rand(['Hey there! 😊', 'Hi! Nice to see you.', 'Hello!'])} What would you like to understand better? I'm all ears. 🐼</p>`); chips = defaultChips(ctx, lessonTopic(ctx)); return; }
    if (RX.thanks.test(text) && text.split(' ').length <= 6) { pk(`<p>${rand(['You\'re welcome! 😊', 'Anytime!', 'Happy to help! 🐼'])} ${rand(['You\'re doing great — keep going.', 'Ask me again whenever something is unclear.', 'Learning step by step is the right way.'])}</p>`); return; }
    if (RX.who.test(text)) { pk('<p>I\'m Piraki, Boolani\'s panda helper 🐼. I live inside your browser, so I work without internet. I know everything in these courses, I can solve exercises step by step, and I never get tired of explaining things again.</p>'); return; }
    if (RX.help.test(text) && text.split(' ').length <= 5) { pk(`<p>Of course! 😊 What are you stuck on? Tell me the word, the step, or paste an exercise — I'll go through it with you slowly.</p>`); chips = defaultChips(ctx, lessonTopic(ctx)); return; }
    if (RX.bye.test(text)) { pk('<p>Bye! Good luck with your studies — you\'ve got this! 💪</p>'); return; }

    // 1) an exercise to solve?
    const solved = solve(raw);
    if (solved) {
      pk(`<p class="lead">${rand(LEAD_SOLVE)}</p>${solved.html}<p class="follow">${rand(['Want me to explain any step?', 'Try a similar one yourself — I\'ll check it!', 'Clear? Ask me about any line.'])}</p>`);
      last = solved.topic ? byId[solved.topic] || last : last;
      chips = [{ label: '😕 Explain the method', say: 'I don\'t understand the method' }, { label: '🎯 Give me one to try', say: 'quiz me' }];
      return;
    }
    if (RX.quiz.test(text)) { startQuiz(ctx); return; }

    const ranked = rank(text, raw, ctx.lessonId);
    const top = ranked[0] && ranked[0].s >= 4 ? ranked[0].e : null;

    // 2) comparisons
    if (RX.compare.test(text)) {
      const cmp = ranked.find((r) => r.e.cmp && r.s >= 6);
      if (cmp) { answerEntry(cmp.e, 'a', 'Good question — these two are easy to mix up.'); return; }
      const two = ranked.filter((r) => !r.e.cmp && r.s >= 4).slice(0, 2);
      if (two.length === 2) { compare(two[0].e, two[1].e); return; }
    }
    // 3) how does the student feel / what do they want?
    const confused = RX.confused.test(text), simpler = RX.simpler.test(text);
    if (confused || simpler) {
      const e = top || last || lessonTopic(ctx);
      if (!e) { pk('<p>That\'s okay! Tell me which word or step is confusing, and I\'ll explain it slowly. 🙂</p>'); return; }
      let stepNote = '';
      if (RX.step.test(text) && ctx.stepText && !top) stepNote = `<p class="tut-quote">Right now I'm saying: “${esc(ctx.stepText.slice(0, 220))}${ctx.stepText.length > 220 ? '…' : ''}”</p><p>Here's the idea behind it in simpler words:</p>`;
      last = e;
      pk(`<p class="lead">${rand(LEAD_SIMPLE)}</p>${stepNote}<div class="tut-topic">${esc(e.t)}</div><p>${e.simple}</p><pre class="tut-pre">${esc(e.ex)}</pre><p class="follow">${rand(['Which part is still confusing? Tell me the word or the step.', 'Better? If not, tell me exactly where you get lost.', 'Did that help? You can also ask me to solve an example with your own numbers.'])}</p>`);
      chips = [{ label: '✅ Got it!', say: 'thanks, got it' }, { label: '💡 Another example', say: 'another example' }, { label: '🎯 Quiz me', say: 'quiz me' }];
      return;
    }
    if (RX.why.test(text) && !top && last && last.why) { answerEntry(last, 'why', 'Good "why" question!'); return; }
    if (RX.example.test(text) && !top) {
      const e = last || lessonTopic(ctx);
      if (e) { answerEntry(e, 'ex', rand(LEAD_EX)); return; }
    }
    if (RX.tip.test(text) && !top) {
      const e = last || lessonTopic(ctx);
      if (e) { answerEntry(e, 'tip', rand(['Here\'s what helps in the exam:', 'An exam tip from me:'])); return; }
    }
    if (RX.yes.test(text) && text.split(' ').length <= 3) {
      const e = last || lessonTopic(ctx);
      if (e) { answerEntry(e, 'ex', 'Great! Here\'s an example:'); return; }
    }
    if (RX.no.test(text) && text.split(' ').length <= 3) { pk('<p>Okay! 😊 I\'m right here whenever you need me.</p>'); return; }
    if (RX.next.test(text)) { pk('<p>Press <b>Next ›</b> under my speech bubble to go to the next step, or <b>‹ Back</b> to hear the last one again (🔁 repeats what I said). If a step is unclear, just ask me here!</p>'); return; }

    // 4) a topic question
    if (top) {
      if (RX.why.test(text)) { answerEntry(top, top.why ? 'why' : 'a', rand(['Good "why" question — that\'s how real understanding starts!', 'Love a "why" question!'])); return; }
      if (RX.example.test(text)) { answerEntry(top, 'ex', rand(LEAD_EX)); return; }
      if (RX.tip.test(text)) { answerEntry(top, 'tip', 'Here\'s what helps in the exam:'); return; }
      answerEntry(top);
      return;
    }
    // 5) about the step on the screen
    if (RX.step.test(text) && ctx.stepText) {
      const e = lessonTopic(ctx);
      pk(`<p class="lead">Let's look at this step together.</p><p class="tut-quote">“${esc(ctx.stepText.slice(0, 260))}${ctx.stepText.length > 260 ? '…' : ''}”</p>${e ? `<p>The idea: ${e.simple}</p>` : ''}<p class="follow">Which word or part should I explain?</p>`);
      if (e) { last = e; chips = topicChips(e); }
      return;
    }
    // 6) not sure
    const guess = fuzzy(text);
    pk(`<p>${rand(['Hmm, I\'m not sure I understood that. 🤔', 'Sorry, I didn\'t quite catch that.', 'I want to get this right for you —'])} ${guess.length ? 'Did you mean one of these?' : 'Could you ask it another way? Use the words from the lesson — like “binary”, “2\'s complement”, “decision shape” or “WHILE loop”.'}</p>${guess.length ? '' : '<p>You can also give me an exercise, like “13 to binary” or “simplify A + AB”.</p>'}`);
    chips = guess.length ? guess.map((e) => ({ label: `❓ ${e.t}`, say: `explain ${e.t}` })) : defaultChips(ctx, lessonTopic(ctx));
  }

  // ----- thinking, then answering
  function ask(text) {
    if (busy || !text.trim()) return;
    messages.push({ who: 'me', text });
    chips = [];
    busy = true; form.classList.add('busy');
    messages.push({ who: 'think' });
    render();
    const ms = Math.min(3800, 750 + text.length * 26 + Math.random() * 400);
    const g = gen;
    setTimeout(() => {
      if (g !== gen) return;   // the student moved to another page meanwhile
      messages = messages.filter((m) => m.who !== 'think');
      try { respond(text); } catch (err) { pk('<p>Oops, I got confused myself. 😅 Could you ask that another way?</p>'); console.error(err); }
      busy = false; form.classList.remove('busy');
      render();
    }, ms);
  }

  form.onsubmit = (e) => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); };
  chipsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-chip]'); if (b && chips[+b.dataset.chip]) ask(chips[+b.dataset.chip].say); });
  function show() {
    open = true; panel.classList.add('open'); fab.classList.add('active');
    const ctx = getContext();
    if (!messages.length) greet();
    else if (ctx.lessonId !== lastLesson) {
      lastLesson = ctx.lessonId;
      if (ctx.lessonTitle) messages.push({ who: 'note', html: `— now in <b>${esc(ctx.lessonTitle)}</b> —` });
      chips = defaultChips(ctx, lessonTopic(ctx));
    }
    render();
    setTimeout(() => input.focus({ preventScroll: true }), 250);
  }
  function hide() { open = false; panel.classList.remove('open'); fab.classList.remove('active'); }
  fab.onclick = () => (open ? hide() : show());
  panel.querySelector('.tut-close').onclick = hide;

  return {
    reset() { gen++; form.classList.remove('busy'); hide(); messages = []; chips = []; last = null; quiz = null; lastLesson = null; busy = false; render(); },
    setVisible(v) { fab.hidden = !v; if (!v) hide(); document.body.classList.toggle('has-tutor', !!v); },
    hide,
  };
}
