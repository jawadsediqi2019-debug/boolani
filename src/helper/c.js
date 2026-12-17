// Boo's brain for C and C++.
// 1) Our own checks for beginner mistakes (they run instantly).
// 2) Clang's real messages, translated into simple problems with exact positions.
import { findMissingCommas, tokenEnd, shorten } from './common.js';

const DIAG = /^(main\.(?:c|cpp)):(\d+):(\d+): (fatal error|error|warning|note): (.*)$/;
const FIXIT = /^fix-it:"(main\.(?:c|cpp))":\{(\d+):(\d+)-(\d+):(\d+)\}:"(.*)"$/;

function unescapeC(s) {
  return s.replace(/\\(n|t|"|\\)/g, (_, c) => ({ n: '\n', t: '\t', '"': '"', '\\': '\\' }[c]));
}

export function parseClang(stderr) {
  const diags = [];
  let last = null;
  for (const raw of stderr.split('\n')) {
    const line = raw.trimEnd();
    let m = DIAG.exec(line);
    if (m) {
      const d = { severity: m[4].replace('fatal ', ''), line: +m[2], col: +m[3], msg: m[5], fixits: [], notes: [] };
      if (d.severity === 'note' && last) { last.notes.push(d); d.parent = last; }
      else { diags.push(d); last = d; }
      last._lastAdded = d;
      continue;
    }
    m = FIXIT.exec(line);
    if (m && last) {
      const target = last._lastAdded || last;
      target.fixits.push({ line: +m[2], col: +m[3], endLine: +m[4], endCol: +m[5], text: unescapeC(m[6]) });
    }
  }
  return diags;
}

// Name of the function being called just before `col` on this line.
function calledFunction(lineText, col) {
  const left = lineText.slice(0, col);
  const all = [...left.matchAll(/([A-Za-z_]\w*)\s*\(/g)];
  return all.length ? all[all.length - 1][1] : '';
}

function argAt(lineText, col) {
  const m = /^[&*]?[\w.\[\]>-]+/.exec(lineText.slice(col - 1));
  return m ? m[0] : '';
}

const SPEC = {
  'int': '%d', 'unsigned int': '%u', 'long': '%ld', 'double': '%f', 'char *': '%s', 'char': '%c',
  'int *': '%d', 'float *': '%f', 'double *': '%lf', 'long *': '%ld', 'unsigned int *': '%u',
};

const CPP_STD = new Set(['cout', 'cin', 'endl', 'string', 'vector', 'getline', 'cerr']);

function mapDiag(d, lines, lang) {
  const msg = d.msg;
  const text = lines[d.line - 1] || '';
  const p = { id: 'unknown', lang, severity: d.severity === 'warning' ? 'warning' : 'error', line: d.line, col: d.col, params: {}, raw: msg, fix: null };
  const firstFix = () => d.fixits[0] || (d.notes.find((n) => n.fixits.length) || {}).fixits?.[0] || null;
  let m;

  if ((m = /^expected ';' after (class|struct)/.exec(msg))) { p.id = 'class-semicolon'; p.fix = firstFix() || { line: d.line, col: d.col, endLine: d.line, endCol: d.col, text: ';' }; }
  else if (/^expected ';'/.test(msg)) { p.id = 'missing-semicolon'; p.fix = firstFix() || { line: d.line, col: d.col, endLine: d.line, endCol: d.col, text: ';' }; }
  else if (/^expected '\)'/.test(msg)) { p.id = 'missing-paren'; p.fix = firstFix(); }
  else if (/^expected '\}'/.test(msg)) { p.id = 'missing-brace'; }
  else if (/^expected expression/.test(msg) && /^\s*else\b/.test(text.slice(d.col - 1))) { p.id = 'stray-else'; }
  else if (/^expected (expression|identifier or '\(')/.test(msg)) { p.id = 'expected-expression'; }
  else if (/^missing terminating '?["']'? character/.test(msg)) { p.id = 'unclosed-string'; p.severity = 'error'; }
  else if ((m = /^use of undeclared identifier '(\w+)'; did you mean '([\w:]+)'\?/.exec(msg))) {
    p.id = 'typo-suggestion'; p.params = { name: m[1], suggestion: m[2] };
    p.fix = firstFix() || { line: d.line, col: d.col, endLine: d.line, endCol: d.col + m[1].length, text: m[2] };
  }
  else if ((m = /^use of undeclared identifier '(\w+)'/.exec(msg))) {
    if (lang === 'cpp' && CPP_STD.has(m[1])) { p.id = 'cpp-std'; p.params = { name: m[1] }; p.fix = { line: d.line, col: d.col, endLine: d.line, endCol: d.col, text: 'std::' }; }
    else { p.id = 'undeclared-variable'; p.params = { name: m[1] }; }
  }
  else if ((m = /^no (?:member|type) named '(\w+)' in namespace 'std'/.exec(msg))) {
    p.id = 'missing-include'; p.params = { func: m[1], header: m[1] === 'string' ? '<string>' : m[1] === 'vector' ? '<vector>' : '<iostream>' };
  }
  else if ((m = /^call to undeclared library function '(\w+)'/.exec(msg))) {
    const note = d.notes.map((n) => /include the header (<[\w./]+>)/.exec(n.msg)).find(Boolean);
    p.id = 'missing-include'; p.params = { func: m[1], header: note ? note[1] : '<stdio.h>' };
  }
  else if ((m = /^call to undeclared function '(\w+)'.*?(?:did you mean '(\w+)')?/.exec(msg))) {
    const sugg = m[2] || (d.notes.map((n) => /did you mean '(\w+)'/.exec(n.msg)).find(Boolean) || [])[1];
    if (sugg) { p.id = 'typo-suggestion'; p.params = { name: m[1], suggestion: sugg }; p.fix = firstFix() || { line: d.line, col: d.col, endLine: d.line, endCol: d.col + m[1].length, text: sugg }; }
    else { p.id = 'undeclared-function'; p.params = { name: m[1] }; }
  }
  else if ((m = /^use of undeclared identifier|^unknown type name '(\w+)'/.exec(msg))) { p.id = 'undeclared-variable'; p.params = { name: m[1] || '' }; }
  else if ((m = /^format specifies type '([^']+)' but the argument has type '([^']+)'/.exec(msg))) {
    const func = calledFunction(text, d.col);
    const arg = argAt(text, d.col);
    if (/scanf/.test(func) && /\*$/.test(m[1]) && !/\*|\[/.test(m[2])) {
      p.id = 'scanf-missing-amp'; p.severity = 'error'; p.params = { name: arg, ampName: '&' + arg }; p.fix = { line: d.line, col: d.col, endLine: d.line, endCol: d.col, text: '&' };
    } else if (/scanf/.test(func) && /\(\*\)\[\d+\]/.test(m[2]) && arg.startsWith('&')) {
      p.id = 'scanf-string-amp'; p.params = { name: arg.slice(1) }; p.fix = { line: d.line, col: d.col, endLine: d.line, endCol: d.col + 1, text: '' };
    } else {
      p.id = 'wrong-format'; p.params = { spec: SPEC[m[1]] || 'this %', expected: m[1], got: m[2] };
    }
  }
  else if (/^more '%' conversions than data arguments/.test(msg)) { p.id = 'format-missing-arg'; }
  else if (/^data argument not used by format string/.test(msg)) { p.id = 'format-extra-arg'; }
  else if (/^using the result of an assignment as a condition/.test(msg)) {
    p.id = 'assign-in-condition';
    if (text[d.col - 1] === '=') p.fix = { line: d.line, col: d.col + 1, endLine: d.line, endCol: d.col + 1, text: '=' };
  }
  else if (/^(equality|relational) comparison result unused/.test(msg)) {
    p.id = 'comparison-unused';
    if (text.slice(d.col - 1, d.col + 1) === '==') p.fix = { line: d.line, col: d.col, endLine: d.line, endCol: d.col + 2, text: '=' };
  }
  else if ((m = /^(if statement|for loop|while loop|switch statement) has empty body/.exec(msg))) {
    p.id = 'empty-body'; p.params = { kw: m[1].split(' ')[0] };
    p.fix = { line: d.line, col: d.col, endLine: d.line, endCol: d.col + 1, text: '' };
  }
  else if ((m = /^variable '(\w+)' is (?:uninitialized when used here|used uninitialized)/.exec(msg))) { p.id = 'uninitialized'; p.params = { name: m[1] }; }
  else if (/^non-void function does not return a value/.test(msg)) { p.id = 'missing-return'; }
  else if (/'main' must return 'int'/.test(msg)) { p.id = 'main-return-int'; p.fix = firstFix(); }
  else if ((m = /^array index (-?\d+) is (?:past the end|before the beginning) of the array \(that has type '[^']*\[(\d+)\]'\)/.exec(msg))) {
    p.id = 'array-out-of-range'; p.params = { index: m[1], size: m[2], last: String(+m[2] - 1) };
  }
  else if (/^array type '[^']+' is not assignable/.test(msg)) { p.id = 'string-assign'; }
  else if (/comparison against a string literal is unspecified/.test(msg)) { p.id = 'string-compare'; }
  else if (/^too few arguments to function call/.test(msg)) { p.id = 'too-few-args'; p.params = { func: calledFunction(text, d.col) || '()' }; }
  else if (/^too many arguments to function call/.test(msg)) { p.id = 'too-many-args'; p.params = { func: calledFunction(text, d.col) || '()' }; }
  else if ((m = /^redefinition of '(\w+)'/.exec(msg))) { p.id = 'redefinition'; p.params = { name: m[1] }; }
  else if ((m = /^'([^']+)' file not found/.exec(msg))) { p.id = 'file-not-found'; p.params = { header: `<${m[1]}>` }; }
  else if (/^division by zero is undefined|^remainder by zero is undefined/.test(msg)) { p.id = 'division-by-zero-warn'; }
  else if (/^(incompatible|invalid operands|assigning to|cannot initialize)/.test(msg)) { p.id = 'type-mismatch'; p.params = { detail: shorten(msg, 80) }; }

  // How much of the line to box: the token under the arrow.
  if (p.fix) {
    p.endLine = p.fix.endLine; p.endCol = p.fix.endCol;
    p.line = p.fix.line; p.col = p.fix.col;
  } else {
    const t = lines[p.line - 1] || '';
    p.endLine = p.line;
    p.endCol = p.col > t.length ? p.col : tokenEnd(t, p.col);
  }
  return p;
}

// scanf("%s ", name): a space (or \n) at the END of a scanf format makes scanf wait
// for one more non-space input. Real C does this too, and it confuses beginners.
function scanfTrailingSpace(code, lang) {
  const out = [];
  code.split('\n').forEach((t, i) => {
    const re = /\bscanf\s*\(\s*"((?:[^"\\]|\\.)*)"/g;
    let m;
    while ((m = re.exec(t))) {
      const fmt = m[1];
      const tail = /(?:\s|\\n|\\t)+$/.exec(fmt);
      if (!tail || tail[0].length === fmt.length) continue;
      const strStart = m.index + m[0].length - fmt.length - 1; // 0-based index of fmt start
      const col = strStart + tail.index + 1;
      out.push({ id: 'scanf-trailing-space', lang, severity: 'warning', source: 'boo', line: i + 1, col, endLine: i + 1, endCol: col + tail[0].length,
        params: { fmt: fmt.trim().replace(/(\\n|\\t)+$/, '') }, fix: { line: i + 1, col, endLine: i + 1, endCol: col + tail[0].length, text: '' } });
    }
  });
  return out;
}

export function ownChecksC(code, lang) {
  return [...scanfTrailingSpace(code, lang), ...findMissingCommas(code).map((m) => ({
    id: 'missing-comma', lang, severity: 'error', source: 'boo',
    line: m.line, col: m.col, endLine: m.line, endCol: m.col,
    params: { text: shorten(m.text.slice(1, -1)) },
    fix: { line: m.line, col: m.col, endLine: m.line, endCol: m.col, text: ',' },
  }))];
}

// Combine our checks with clang's messages, without saying the same thing twice.
export function analyzeC(code, stderr, lang) {
  const lines = code.split('\n');
  const own = ownChecksC(code, lang);
  const ownLines = new Set(own.filter((p) => p.severity === 'error').map((p) => p.line));
  const problems = [...own];
  for (const d of parseClang(stderr)) {
    if (d.severity === 'note') continue;
    if (ownLines.has(d.line)) continue; // our message for this line is clearer
    const p = mapDiag(d, lines, lang);
    p.source = 'compiler';
    if (!problems.some((q) => q.line === p.line && q.col === p.col && q.id === p.id)) problems.push(p);
  }
  // An unclosed string confuses the compiler: keep only that message for the line.
  for (const s of problems.filter((x) => x.id === 'unclosed-string')) {
    for (let i = problems.length - 1; i >= 0; i--) if (problems[i] !== s && problems[i].line === s.line) problems.splice(i, 1);
  }
  // "n has no value" is just a side effect of a missing & in scanf.
  const amp = new Set(problems.filter((x) => x.id === 'scanf-missing-amp').map((x) => x.params.name));
  for (let i = problems.length - 1; i >= 0; i--) if (problems[i].id === 'uninitialized' && amp.has(problems[i].params.name)) problems.splice(i, 1);
  problems.sort((a, b) => (a.severity === b.severity ? a.line - b.line : a.severity === 'error' ? -1 : 1));
  return problems;
}
