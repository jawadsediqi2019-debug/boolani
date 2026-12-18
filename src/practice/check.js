// Code Practice — runs the student's program with test inputs and explains what is different.

// Run once with fixed input. Resolves { out, problems, info, used, wantedMore }.
export function runOnce(engines, lang, code, inputs, timeoutMs = 20000) {
  return new Promise((resolve) => {
    let out = '', problems = [], used = 0, wantedMore = false, done = false;
    // Building C/C++ can take a while the first time: the clock starts when the program starts.
    let timer = setTimeout(() => { if (!done) engines.stop(true); }, 180000);
    engines.run(lang, code, {
      onStatus: (st) => {
        if (st === 'running') { clearTimeout(timer); timer = setTimeout(() => { if (!done) engines.stop(true); }, timeoutMs); }
      },
      onOutput: (text, stream) => { if (stream !== 'err') out += text; },
      onNeedInput: () => {
        if (used < inputs.length) {
          const v = String(inputs[used++]);
          setTimeout(() => engines.sendInput(v), 0);
        } else {
          wantedMore = true;
          setTimeout(() => engines.stop(true), 0);
        }
      },
      onProblems: (list) => { problems = list; },
      onExit: (info) => { done = true; clearTimeout(timer); resolve({ out, problems, info, used, wantedMore }); },
    });
  });
}

// ---------- comparing output ----------
export const norm = (s) => String(s).toLowerCase().replace(/[\t ]+/g, ' ').replace(/\s*([=:,!?])\s*/g, '$1').trim();
const rawLines = (out) => out.split('\n').map((l) => l.trim()).filter((l) => norm(l));
// The line is the expected text, maybe after a prompt ("Enter n: 5" ends with "5").
function same(line, exp) {
  if (line === exp) return true;
  if (!line.endsWith(exp)) return false;
  return /[ :?>)!.]/.test(line[line.length - exp.length - 1]);
}

export function compare(out, test) {
  const raw = rawLines(out);
  const got = raw.map(norm);
  const exp = test.out.map(norm).filter(Boolean);
  for (const bad of (test.not || []).map(norm)) {
    const i = got.findIndex((l) => same(l, bad));
    if (i >= 0) return { ok: false, kind: 'not', line: test.not.find((x) => norm(x) === bad), at: i };
  }
  if (!exp.length) return { ok: true };
  if (test.tight) {
    let best = { n: -1, start: 0 };
    for (let s = 0; s < got.length; s++) {
      let n = 0;
      while (n < exp.length && s + n < got.length && same(got[s + n], exp[n])) n++;
      if (n === exp.length) return { ok: true };
      if (n > best.n) best = { n, start: s };
    }
    const k = Math.max(0, best.n);
    return { ok: false, kind: 'missing', index: k, expected: test.out[k], near: raw[best.start + k], tight: k > 0 };
  }
  let pos = 0;
  for (let k = 0; k < exp.length; k++) {
    let i = pos;
    while (i < got.length && !same(got[i], exp[k])) i++;
    if (i === got.length) {
      const anywhere = got.findIndex((l) => same(l, exp[k]));
      const ci = closest(got.slice(pos), exp[k]);
      return { ok: false, kind: anywhere >= 0 ? 'order' : 'missing', index: k, expected: test.out[k], near: ci < 0 ? null : raw[pos + ci] };
    }
    pos = i + 1;
  }
  return { ok: true };
}

function closest(list, exp) {
  let best = -1, score = -1;
  list.forEach((l, i) => {
    const s = similarity(l, exp);
    if (s > score) { score = s; best = i; }
  });
  return score >= 0.45 ? best : -1;
}
function similarity(a, b) {
  // longest common substring-ish: shared 2-letter pieces
  const grams = (s) => { const g = new Map(); for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); g.set(k, (g.get(k) || 0) + 1); } return g; };
  const A = grams(a.slice(-b.length - 6)), B = grams(b);
  let common = 0, total = 0;
  for (const [k, v] of B) { total += v; common += Math.min(v, A.get(k) || 0); }
  return total ? common / total : 0;
}

// A friendly sentence about the difference between two lines.
export function whyDifferent(gotLine, exp) {
  if (!gotLine) return '';
  const g = norm(gotLine), e = norm(exp);
  const tail = g.slice(-e.length - 4);
  const num = (s) => (s.match(/-?\d+(\.\d+)?/g) || []).join(' ');
  if (tail.replace(/[^a-z]/g, '') === e.replace(/[^a-z]/g, '') && num(tail) !== num(e)) return 'The words are right but the <b>number</b> is different — check your math.';
  if (tail.replace(/\s/g, '').endsWith(e.replace(/\s/g, ''))) return 'Almost! Only the <b>spaces</b> are different.';
  if (tail.replace(/[^a-z0-9]/g, '').endsWith(e.replace(/[^a-z0-9]/g, ''))) return 'Almost! Check the <b>punctuation</b> ( : , ! = ).';
  return 'Compare it letter by letter with the expected line.';
}

// Check the code text itself (e.g. "use a for loop here").
const RX = {
  for: { default: /\bfor\s*\(/, python: /\bfor\s+\w+\s+in\b/ },
  for2: { default: /\bfor\s*\([\s\S]*\bfor\s*\(/, python: /\bfor\s+\w+\s+in\b[\s\S]*\bfor\s+\w+\s+in\b/ },
  while: { default: /\bwhile\s*\(/, python: /\bwhile\b/ },
  dowhile: { default: /\bdo\s*\{?[\s\S]*\}\s*while\s*\(/, python: /\bwhile\s+True\s*:[\s\S]*\bbreak\b/ },
  if: { default: /\bif\s*\(/, python: /\bif\b/ },
  else: { default: /\belse\b/, python: /\belse\s*:/ },
  elif: { default: /\belse\s+if\s*\(/, python: /\belif\b/ },
  switch: { default: /\bswitch\s*\(/, python: /\bif\b/ },
  and: { default: /&&/, python: /\band\b/ },
  or: { default: /\|\|/, python: /\bor\b/ },
};
const WHY = {
  for: 'This step wants a <b>for loop</b>.', for2: 'This step needs a loop <b>inside</b> another loop.',
  while: 'This step wants a <b>while loop</b>.', dowhile: 'This step wants a <b>do … while</b> loop.',
  if: 'This step needs an <b>if</b>.', else: 'This step needs an <b>else</b>.', elif: 'This step needs an <b>else if</b>.',
  switch: 'This step wants a <b>switch</b>.', and: 'Join the two conditions with <b>AND</b>.', or: 'Join the two conditions with <b>OR</b>.',
};
const stripComments = (code, lang) => (lang === 'python' ? code.replace(/#.*$/gm, '') : code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''));

export function checkMust(code, lang, must = []) {
  const full = stripComments(code, lang);
  const src = full.replace(/"(?:\\.|[^"\\])*"/g, '""');
  for (const m of must) {
    const [kind, arg] = m.split(/:(.*)/s);
    if (RX[kind]) {
      const rx = RX[kind][lang] || RX[kind].default;
      if (!rx.test(src)) return WHY[kind];
    } else if (kind === 'var') {
      const rx = lang === 'python' ? new RegExp(`\\b${arg}\\s*=`) : lang === 'js' ? new RegExp(`\\b(let|var|const)\\s+${arg}\\b`) : new RegExp(`\\b(int|double|float|long|char|string|String|bool|boolean)\\s+${arg}\\b`);
      if (!rx.test(src)) return `Make a variable called <code>${arg}</code> (the tests look for that name).`;
    } else if (kind === 'func') {
      const rx = lang === 'python' ? new RegExp(`\\bdef\\s+${arg}\\s*\\(`) : lang === 'js' ? new RegExp(`(function\\s+${arg}\\s*\\(|\\b${arg}\\s*=)`) : new RegExp(`\\b\\w+(\\[\\])?\\s+${arg}\\s*\\(`);
      if (!rx.test(src)) return `Write a function called <code>${arg}</code>.`;
      const calls = full.match(new RegExp(`\\b${arg}\\s*\\(`, 'g')) || [];
      if (calls.length < 2) return `You wrote <code>${arg}</code> — now <b>call</b> it, too.`;
    } else if (kind === 'uses') {
      const flat = full.replace(/\s+/g, '');
      if (!arg.split('|').some((a) => flat.includes(a.replace(/\s+/g, '')))) return `Use <code>${arg.split('|')[0]}</code> in your code (let the computer do the math).`;
    }
  }
  return null;
}
