// Piraki the tutor: understands a typed question, picks the right kind of help, and draws the cards.
// A good tutor does not hand over the answer at once. Errors and logic slips come as a "hint ladder":
// 1) where to look + a guiding question, 2) why it happens, 3) the fix.
// Programs come as: the plan → hints → a skeleton to fill in → only then the full code.
import { KB, findConcepts, byId, findInCode, norm } from './kb.js';
import { PROGRAMS, findProgram } from './programs.js';
import { explainLine, walkthrough, review } from './analyze.js';
import { explain } from '../helper/catalog.js';

const LANG_LABEL = { c: 'C', cpp: 'C++', python: 'Python', js: 'JavaScript', csharp: 'C#', java: 'Java' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const code = (s, cls = '') => `<pre class="boo-code ${cls}" dir="ltr">${esc(s)}</pre>`;

// Small labels in the three site languages (the teaching text itself is English).
const T = {
  en: { look: 'Look at line {n}', think: 'Think about it', why: 'Why this happens', fix: 'How to fix it', another: 'Another hint', showFix: 'Show me the fix', plan: 'The plan', hints: 'Hints', skel: 'Fill in the blanks', full: 'Full program', nextStep: 'Next hint', skelBtn: 'Give me a skeleton', fullBtn: 'Show the full program', copy: 'Copy', copied: 'Copied', inYour: 'In your code', simpler: 'Explain it simpler', example: 'Example', mistake: 'Common mistake', tip: 'Tip', related: 'Related', prev: 'Previous line', next: 'Next line', ownFix: 'You fixed it yourself — that is the best way to learn! 🎉', noCode: 'Your editor is empty. Write a few lines first, then ask me again.', tryIt: 'Try it in your editor, then press Run.', found: 'I read your code. No error message, but I see {n} thing(s) worth checking:', clean: 'I read your code and found no common traps. If the answer is still wrong, let us debug it together:', walk: 'Your {lang} program, step by step:', lineEmpty: 'Line {n} is empty.', ideas: 'Here are things I can teach you step by step. Pick one, or type your own question:', progs: 'Programs', topics: 'Topics', stuckQ: 'Where do you feel stuck?', home: 'Here I can explain programming ideas and help you plan a program. For help with your own code, open the editor and ask me there.', miss: 'I am not sure I can answer that one well yet — I would rather not guess. Try asking it with other words, or about one line of your code.' },
  tr: { look: '{n}. satıra bak', think: 'Bir düşün', why: 'Neden oluyor', fix: 'Nasıl düzeltilir', another: 'Bir ipucu daha', showFix: 'Düzeltmeyi göster', plan: 'Plan', hints: 'İpuçları', skel: 'Boşlukları doldur', full: 'Tam program', nextStep: 'Sonraki ipucu', skelBtn: 'Bir iskelet ver', fullBtn: 'Tam programı göster', copy: 'Kopyala', copied: 'Kopyalandı', inYour: 'Senin kodunda', simpler: 'Daha basit anlat', example: 'Örnek', mistake: 'Sık yapılan hata', tip: 'İpucu', related: 'İlgili', prev: 'Önceki satır', next: 'Sonraki satır', ownFix: 'Kendin düzelttin — öğrenmenin en iyi yolu bu! 🎉', noCode: 'Editörün boş. Önce birkaç satır yaz, sonra tekrar sor.', tryIt: 'Editöründe dene, sonra Çalıştır’a bas.', found: 'Kodunu okudum. Hata mesajı yok ama kontrol edilmesi gereken {n} şey var:', clean: 'Kodunu okudum, bilinen tuzakların hiçbirini görmedim. Cevap hâlâ yanlışsa birlikte arayalım:', walk: '{lang} programın adım adım:', lineEmpty: '{n}. satır boş.', ideas: 'Adım adım öğretebileceğim şeyler. Birini seç ya da kendi sorunu yaz:', progs: 'Programlar', topics: 'Konular', stuckQ: 'Nerede takıldın?', home: 'Burada programlama fikirlerini açıklayabilir ve bir programı planlamana yardım edebilirim. Kendi kodun için editörü aç ve orada bana sor.', miss: 'Buna henüz iyi bir cevap veremem — tahmin etmek istemem. Başka kelimelerle sor ya da kodundaki bir satırı sor.' },
  fa: { look: 'به خط {n} نگاه کن', think: 'فکر کن', why: 'چرا این اتفاق می‌افتد', fix: 'چطور درستش کنم', another: 'یک راهنمایی دیگر', showFix: 'راه‌حل را نشان بده', plan: 'نقشه', hints: 'راهنمایی', skel: 'جاهای خالی را پر کن', full: 'برنامهٔ کامل', nextStep: 'راهنمایی بعدی', skelBtn: 'یک اسکلت بده', fullBtn: 'برنامهٔ کامل را نشان بده', copy: 'کپی', copied: 'کپی شد', inYour: 'در کد تو', simpler: 'ساده‌تر توضیح بده', example: 'مثال', mistake: 'اشتباه رایج', tip: 'نکته', related: 'مرتبط', prev: 'خط قبلی', next: 'خط بعدی', ownFix: 'خودت درستش کردی — این بهترین راه یادگیری است! 🎉', noCode: 'ویرایشگر خالی است. اول چند خط بنویس، بعد دوباره بپرس.', tryIt: 'در ویرایشگر امتحانش کن و بعد اجرا را بزن.', found: 'کدت را خواندم. پیام خطایی نیست، اما {n} چیز ارزش بررسی دارد:', clean: 'کدت را خواندم و هیچ‌کدام از دام‌های رایج را ندیدم. اگر جواب هنوز غلط است، با هم پیدایش کنیم:', walk: 'برنامهٔ {lang} تو، قدم به قدم:', lineEmpty: 'خط {n} خالی است.', ideas: 'چیزهایی که می‌توانم قدم به قدم یادت بدهم. یکی را انتخاب کن یا سؤالت را بنویس:', progs: 'برنامه‌ها', topics: 'موضوع‌ها', stuckQ: 'کجا گیر کرده‌ای؟', home: 'اینجا می‌توانم مفاهیم برنامه‌نویسی را توضیح بدهم و در برنامه‌ریزی یک برنامه کمکت کنم. برای کمک با کد خودت، ویرایشگر را باز کن و آنجا از من بپرس.', miss: 'هنوز نمی‌توانم جواب خوبی به این بدهم — نمی‌خواهم حدس بزنم. با کلمات دیگری بپرس یا دربارهٔ یک خط از کدت بپرس.' },
};
export const tt = (ui, k, v = {}) => ((T[ui] || T.en)[k] || T.en[k]).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');

// A guiding question for each kind of error — the first rung of the ladder.
const HINT_Q = {
  'missing-semicolon': 'Every statement in this language ends with a small mark. Look at the very end of the line — is it there?',
  'missing-comma': 'Between items in a list (or arguments in a call) there must be a separator. Is one missing?',
  'missing-paren': 'Count the ( and the ) on this line. Do they match?',
  'missing-brace': 'Count your { and }. Every block you open must be closed. Which one is never closed?',
  'expected-expression': 'Something is missing where a value should be. Read the line slowly — is there an empty spot?',
  'unclosed-string': 'Text starts with a quote ". Where does it end?',
  'undeclared-variable': 'The computer does not know this name. Did you create it before using it, and is it spelled the same way?',
  'typo-suggestion': 'Compare this name letter by letter with the name you created. Upper and lower case count too.',
  'missing-include': 'This function lives in a library. Which line at the top brings that library in?',
  'undeclared-function': 'Is this function written somewhere — and is it spelled exactly the same?',
  'scanf-missing-amp': 'scanf needs to know WHERE to store the number. What symbol gives the address of a variable?',
  'scanf-trailing-space': 'Look inside the quotes of scanf. Is there something extra at the end?',
  'scanf-string-amp': 'A char array already points to its first box. Does it need the & in front?',
  'wrong-format': 'Look at the % code and the type of the variable. Do they match (int ↔ %d, double ↔ %lf / %f, char ↔ %c)?',
  'format-missing-arg': 'Count the % codes in the text, then count the values after the comma. Same number?',
  'format-extra-arg': 'Count the % codes in the text, then count the values after the comma. Same number?',
  'assign-in-condition': 'Inside the if, do you want to STORE a value or COMPARE two values? Which symbol does each?',
  'comparison-unused': 'This line compares, but the result goes nowhere. Did you mean to store a value instead?',
  'empty-body': 'Look at the very end of this line. A ; right there ends the statement — what happens to the block under it?',
  uninitialized: 'What value is inside this variable the first time it is used?',
  'missing-return': 'This function promises to give back a value. Does every path reach a return?',
  'array-out-of-range': 'An array with N boxes has indexes 0 to N−1. Which index does this line use?',
  'string-assign': 'In C, text cannot be copied into an array with =. Which function copies text?',
  'string-compare': 'Two pieces of text are compared character by character. Which function does that in C?',
  'too-few-args': 'Look at how the function is defined. How many values does it expect?',
  'too-many-args': 'Look at how the function is defined. How many values does it expect?',
  redefinition: 'Is this name created twice?',
  'stray-else': 'An else must come right after the closing } of an if. Is something in between — maybe a ; ?',
  'type-mismatch': 'What type does this value have, and what type does the variable want?',
  'infinite-loop': 'Look at the loop condition. Inside the loop, which line makes it become false one day?',
  'runtime-div-zero': 'Which number is being divided, and by what? Could that second number be 0?',
  'runtime-memory': 'Is the program reading a box that does not exist — like index 5 in an array of 5?',
  'runtime-recursion': 'Every recursive function needs a stopping case. Where does yours stop?',
  'py-missing-colon': 'In Python, lines starting with if, for, while, def, else end with a special mark. Which one?',
  'py-indent-expected': 'After a line ending with :, the next lines must be pushed to the right. Are they?',
  'py-unexpected-indent': 'This line is pushed right, but nothing above asks for a block. Should it start at the left?',
  'py-indent-mismatch': 'Lines in the same block must start at exactly the same column. Do they?',
  'py-print-parens': 'In Python 3, print is a function. What do functions need around their values?',
  'py-name-error': 'Python does not know this name. Created before? Spelled the same?',
  'py-input-is-text': 'input() always gives back text. What turns text into a number?',
  'py-str-concat': 'You are joining text with a number. What turns a number into text?',
  'py-int-convert': 'int() can only turn digits into a number. What did the user type?',
  'py-index': 'A list with N items has indexes 0 to N−1. Which index is used here?',
  'py-key': 'Is this key really in the dictionary? Check the spelling.',
  'js-not-defined': 'JavaScript does not know this name. Declared with let / const? Spelled the same?',
  'js-not-function': 'You are calling something with ( ) — is it really a function?',
  'js-const': 'This was made with const. Can a const be given a new value?',
};

// ------------------------------------------------------------------ understanding the question
const ERR_WORDS = /\b(error|errors|mistake|mistakes|wrong|bug|bugs|broken|crash|crashes|fails?|not work|doesn'?t work|does not work|isn'?t working|not compil|won'?t (run|compile)|fix (it|my|this))\b|hata|yanlış|çalışmıyor|خطا|اشتباه|کار نمی/i;
const WHAT_IS = /\b(what is|what's|what are|difference|explain what|meaning of|define)\b|nedir|nedır|چیست|یعنی چه/i;
const LINE_REF = /\b(?:line|ln|satır|satir)\s*(?:no\.?|number|#)?\s*(\d{1,4})\b|(?:خط)\s*(\d{1,4}|[۰-۹]{1,4})|(\d{1,4})\.\s*satır/i;
const THIS_LINE = /\b(this line|current line|my line|that line|line i'?m on|bu satır)\b|این خط/i;
const WALK = /\b(explain|walk me through|go through|what does)\b.*\b(my|this|the)\s+(code|program)\b|\bexplain (it|everything)\b|\bstep by step\b|kodu açıkla|programı açıkla|کد را توضیح|کدم را توضیح/i;
const LOGIC = /\b(check|review|look at|read)\b.*\b(logic|code|program)\b|\blogic\b|\bwrong (answer|output|result)\b|\boutput is wrong\b|mantık|منطق/i;
const MAKE = /\b(write|make|create|build|code|program|how (do|can|to|would) (i|you)?|show me|give me|need|help me)\b|yaz|nasıl|بنویس|چطور/i;
const fa2en = (s) => String(s).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

const LANG_WORDS = [['cpp', /\bc\+\+|\bcpp\b/i], ['csharp', /\bc#|\bc sharp\b|\bcsharp\b/i], ['java', /\bjava\b(?!script)/i], ['js', /\bjavascript\b|\bjs\b/i], ['python', /\bpython\b|\bpy\b/i], ['c', /\bin c\b|\bc language\b|\busing c\b/i]];
const namedLang = (q) => (LANG_WORDS.find(([, re]) => re.test(q)) || [])[0] || null;

export function route(q, { code: src, lang, problems, cursor }) {
  const text = String(q);
  const hasCode = src.trim().length > 0;
  // 1) A line: "line 5", "explain this line"
  const lm = LINE_REF.exec(text);
  if (lm || THIS_LINE.test(text)) {
    if (!hasCode) return { type: 'tu', kind: 'empty' };
    const n = lm ? +fa2en(lm[1] || lm[2] || lm[3]) : cursor;
    // "error on line 5" with a problem on that line → the hint ladder for that problem.
    const p = problems.find((x) => x.line === n);
    if (p && ERR_WORDS.test(text)) return { type: 'tu', kind: 'hint', p, level: 1 };
    return { type: 'tu', kind: 'line', n };
  }
  // 2) A program to write: "how do I check if a number is prime"
  const prog = findProgram(text);
  if (prog && (MAKE.test(text) || norm(text).split(' ').length < 7)) return { type: 'tu', kind: 'program', id: prog.id, level: 0, lang: namedLang(text) || lang };
  // 3) Something is wrong
  if (ERR_WORDS.test(text) && !WHAT_IS.test(text)) {
    if (!hasCode) return { type: 'tu', kind: 'empty' };
    if (problems.length) return { type: 'tu', kind: 'hint', p: problems[0], level: 1 };
    return { type: 'tu', kind: 'review' };
  }
  // 4) Explain my code
  if (WALK.test(text) && !WHAT_IS.test(text)) return hasCode ? { type: 'tu', kind: 'walk' } : { type: 'tu', kind: 'empty' };
  // 5) Check my logic
  if (LOGIC.test(text) && !WHAT_IS.test(text)) return hasCode ? { type: 'tu', kind: 'review' } : { type: 'tu', kind: 'empty' };
  // 6) A programming idea
  const c = findConcepts(text);
  if (c.length && c[0].s >= 3) return { type: 'tu', kind: 'concept', id: c[0].e.id, lang: namedLang(text) || lang };
  // 7) Stuck / help
  if (/\b(stuck|help|don'?t know|no idea|confused|lost|where do i start|how do i start)\b|takıldım|yardım|کمک|گیر کرده/i.test(text)) return { type: 'tu', kind: 'ideas' };
  return null;
}

// What the chips under the chat offer right now.
export function chips(problems, ui) {
  const L = {
    err: { en: 'Help me with my error', tr: 'Hatamda yardım et', fa: 'در خطایم کمکم کن' },
    line: { en: 'Explain this line', tr: 'Bu satırı açıkla', fa: 'این خط را توضیح بده' },
    logic: { en: 'Check my logic', tr: 'Mantığımı kontrol et', fa: 'منطقم را بررسی کن' },
    walk: { en: 'Explain my code', tr: 'Kodumu açıkla', fa: 'کدم را توضیح بده' },
    ideas: { en: 'Teach me something', tr: 'Bana bir şey öğret', fa: 'چیزی یادم بده' },
  };
  const ICO = {
    err: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
    line: '<path d="M4 6h16M4 12h10M4 18h16"/><path d="M17 10l3 2-3 2"/>',
    logic: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8.5 11l2 2 3.5-4"/>',
    walk: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    ideas: '<path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6"/>',
  };
  const list = problems.length ? ['err', 'line', 'walk', 'ideas'] : ['line', 'logic', 'walk', 'ideas'];
  return list.map((k) => ({ tu: k, ico: ICO[k], label: L[k][ui] || L[k].en }));
}

// ------------------------------------------------------------------ cards
const btn = (act, label, extra = '') => `<button class="tu-btn" data-tu="${act}" ${extra}>${esc(label)}</button>`;
const lineBtn = (n) => `<button class="tu-ln" data-tu-line="${n}">${n}</button>`;

export function cardHtml(m, i, ctx) {
  const { ui, getCode, getCodeLang, getLine } = ctx;
  const src = getCode();
  const lang = getCodeLang();
  switch (m.kind) {
    case 'empty': return `<p>${esc(tt(ui, 'noCode'))}</p>`;
    case 'own-fix': return `<p class="tu-win">${esc(tt(ui, 'ownFix'))}</p>`;

    case 'line': {
      const e = explainLine(src, lang, m.n);
      const nLines = src.split('\n').length;
      const nav = `<div class="tu-row">${m.n > 1 ? btn('line-prev', '‹ ' + tt(ui, 'prev'), `data-i="${i}"`) : ''}${m.n < nLines ? btn('line-next', tt(ui, 'next') + ' ›', `data-i="${i}"`) : ''}</div>`;
      if (!e.text) return `<p>${esc(tt(ui, 'lineEmpty', { n: m.n }))}</p>${nav}`;
      const parts = e.parts && e.parts.length ? `<ul class="tu-parts">${e.parts.map((p) => `<li>${p}</li>`).join('')}</ul>` : '';
      return `<div class="tu-head">${lineBtn(m.n)}<span>Line ${m.n}</span></div>${code(e.text, 'line')}<p>${e.what}</p>${parts}${nav}`;
    }

    case 'walk': {
      const steps = walkthrough(src, lang, 16);
      if (!steps.length) return `<p>${esc(tt(ui, 'noCode'))}</p>`;
      return `<p class="lead">${esc(tt(ui, 'walk', { lang: LANG_LABEL[lang] }))}</p><ol class="tu-walk">${steps.map((s) => `<li>${lineBtn(s.line)}<div><code dir="ltr">${esc(s.text.length > 46 ? s.text.slice(0, 44) + '…' : s.text)}</code><span>${s.what}</span></div></li>`).join('')}</ol><p class="follow">Tap a line number to jump there, or ask me about any line.</p>`;
    }

    case 'hint': {
      // A compile/runtime error from the checker, one rung at a time.
      const p = m.p;
      const ex = explain(p, 'en');
      const q = HINT_Q[p.id] || 'Read the line slowly, the way the computer does. What is different from what you meant?';
      const lineText = (getLine(p.line) || '').trim();
      let h = `<div class="tu-head"><span class="pill ${p.severity === 'warning' ? 'warn' : 'err'}">${p.severity === 'warning' ? 'Warning' : 'Error'}</span>${lineBtn(p.line)}<b>${esc(ex.title)}</b></div>`;
      h += `<p class="tu-step"><span>1</span>${esc(tt(ui, 'look', { n: p.line }))}</p>`;
      if (lineText) h += code(lineText, 'line');
      h += `<p class="tu-q">🤔 ${esc(q)}</p>`;
      if (m.level >= 2) h += `<p class="tu-step"><span>2</span>${esc(tt(ui, 'why'))}</p><p>${esc(ex.why)}</p>`;
      if (m.level < 2) h += `<div class="tu-row">${btn('more', tt(ui, 'another'), `data-i="${i}"`)}${btn('fix', tt(ui, 'showFix'), `data-i="${i}"`)}</div>`;
      else h += `<div class="tu-row">${btn('fix', tt(ui, 'showFix'), `data-i="${i}"`)}</div>`;
      return h;
    }

    case 'review': {
      const found = review(src, lang).filter((f) => f.sev !== 'low' || m.all);
      const low = review(src, lang).filter((f) => f.sev === 'low');
      if (!found.length) {
        const d = byId('debug');
        return `<p>${esc(tt(ui, 'clean'))}</p><p>${d.a}</p>${low.length && !m.all ? `<div class="tu-row">${btn('review-all', `Small things (${low.length})`, `data-i="${i}"`)}</div>` : ''}`;
      }
      const lv = m.levels || {};
      return `<p class="lead">${esc(tt(ui, 'found', { n: found.length }))}</p>` + found.map((f, k) => {
        const level = lv[k] || 1;
        let c = `<div class="tu-find ${f.sev}"><div class="tu-head">${lineBtn(f.line)}<b>${esc(f.title)}</b></div><p class="tu-q">🤔 ${esc(f.hint)}</p>`;
        if (level >= 2) c += `<p><b>${esc(tt(ui, 'why'))}:</b> ${esc(f.why)}</p>`;
        if (level >= 3) c += `<p><b>${esc(tt(ui, 'fix'))}:</b> ${esc(f.fix)}</p>`;
        if (level < 3) c += `<div class="tu-row">${btn('find-more', level === 1 ? tt(ui, 'another') : tt(ui, 'showFix'), `data-i="${i}" data-k="${k}"`)}</div>`;
        return c + '</div>';
      }).join('');
    }

    case 'program': {
      const p = PROGRAMS.find((x) => x.id === m.id);
      const pl = p.code[m.lang] ? m.lang : lang;
      let h = `<p class="lead">${esc(p.t)} — ${esc(LANG_LABEL[pl])}</p><p class="tu-step"><span>1</span>${esc(tt(ui, 'plan'))}</p><ol class="tu-plan">${p.plan.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
      const hints = p.hints || [];
      const shown = Math.min(hints.length, Math.max(0, m.level));
      if (shown) h += `<p class="tu-step"><span>2</span>${esc(tt(ui, 'hints'))}</p>` + hints.slice(0, shown).map((x) => `<p class="tu-q">💡 ${esc(x)}</p>`).join('');
      const skel = p.skel && (p.skel[pl] || (['c', 'cpp', 'csharp', 'java'].includes(pl) ? null : p.skel.python));
      const afterHints = hints.length + 1;
      if (skel && m.level >= afterHints) h += `<p class="tu-step"><span>3</span>${esc(tt(ui, 'skel'))}</p>${code(skel)}`;
      const fullAt = skel ? afterHints + 1 : afterHints;
      if (m.level >= fullAt) h += `<p class="tu-step"><span>${skel ? 4 : 3}</span>${esc(tt(ui, 'full'))}</p>${code(p.code[pl])}<div class="tu-row">${btn('copy', tt(ui, 'copy'), `data-i="${i}"`)}</div><p class="follow">${esc(tt(ui, 'tryIt'))} Change one thing and see what happens — that is how it sticks.</p>`;
      else {
        const next = m.level < hints.length ? tt(ui, 'nextStep') : skel && m.level < afterHints ? tt(ui, 'skelBtn') : tt(ui, 'fullBtn');
        h += `<p class="follow">Try writing it yourself first. Stuck? Take one more step:</p><div class="tu-row">${btn('prog-more', next, `data-i="${i}"`)}${m.level < fullAt - 1 ? btn('prog-full', tt(ui, 'fullBtn'), `data-i="${i}"`) : ''}</div>`;
      }
      return h;
    }

    case 'concept': {
      const e = byId(m.id);
      const cl = m.lang;
      let h = `<p class="lead">${esc(e.t)}</p>`;
      h += m.simple && e.simple ? `<p>${esc(e.simple)}</p>` : `<p>${e.a}</p>`;
      const ex = e.ex && (e.ex[cl] || e.ex[lang]);
      if (ex) h += `<p class="tu-sub">${esc(tt(ui, 'example'))} (${LANG_LABEL[e.ex[cl] ? cl : lang]})</p>${code(ex)}`;
      if (src.trim()) {
        const hits = findInCode(e, src, lang).slice(0, 4);
        if (hits.length) h += `<p class="tu-sub">${esc(tt(ui, 'inYour'))}</p><div class="tu-hits">${hits.map((x) => `<div>${lineBtn(x.line)}<code dir="ltr">${esc(x.text.length > 40 ? x.text.slice(0, 38) + '…' : x.text)}</code></div>`).join('')}</div>`;
      }
      if (e.mistake) h += `<p class="tu-warn"><b>${esc(tt(ui, 'mistake'))}:</b> ${esc(e.mistake)}</p>`;
      if (e.tip) h += `<p class="follow"><b>${esc(tt(ui, 'tip'))}:</b> ${esc(e.tip)}</p>`;
      const rel = (e.rel || []).map(byId).filter(Boolean).slice(0, 3);
      h += `<div class="tu-row">${e.simple && !m.simple ? btn('simpler', tt(ui, 'simpler'), `data-i="${i}"`) : ''}${rel.map((r) => btn('concept', r.t, `data-id="${r.id}"`)).join('')}</div>`;
      return h;
    }

    case 'ideas': {
      const progs = ['even-odd', 'largest-three', 'sum-n', 'factorial', 'prime', 'fibonacci', 'reverse', 'bubble-sort'];
      const topics = ['variable', 'input', 'if', 'for', 'while', 'array', 'function', 'debug'];
      return `${m.miss ? `<p>${esc(tt(ui, 'miss'))}</p>` : ''}${m.home ? `<p>${esc(tt(ui, 'home'))}</p>` : ''}<p>${esc(tt(ui, 'ideas'))}</p><p class="tu-sub">${esc(tt(ui, 'progs'))}</p><div class="tu-row wrap">${progs.map((id) => btn('program', PROGRAMS.find((p) => p.id === id).t, `data-id="${id}"`)).join('')}</div><p class="tu-sub">${esc(tt(ui, 'topics'))}</p><div class="tu-row wrap">${topics.map((id) => btn('concept', byId(id).t, `data-id="${id}"`)).join('')}</div>`;
    }
  }
  return '';
}

export { KB, PROGRAMS };
