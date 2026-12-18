// Boo's brain for JavaScript.
import { parse } from 'acorn';
import { findMissingCommas, tokenEnd, shorten, closestName } from './common.js';

const JS_GLOBALS = ['console', 'prompt', 'alert', 'readline', 'process', 'Math', 'Number', 'String', 'parseInt', 'parseFloat', 'Array', 'JSON'];

const JS_COMMA_OPTS = { quotes: ['"', "'", '`'], lineComment: '//', blockComments: true, skipHashLines: false };

function count(code, ch) { return code.split(ch).length - 1; }

// Assignments inside if/while conditions, like: if (x = 5)
function assignInCondition(code) {
  const out = [];
  code.split('\n').forEach((t, i) => {
    const m = /\b(if|while)\s*\((.*)\)/.exec(t);
    if (!m) return;
    const inner = m[2];
    const start = t.indexOf(m[2], m.index);
    const re = /[^=!<>+\-*/%&|^]=(?![=>])/g;
    let mm;
    while ((mm = re.exec(inner))) {
      const col = start + mm.index + 2; // 1-based column of '='
      out.push({ id: 'assign-in-condition', lang: 'js', severity: 'warning', source: 'boo', line: i + 1, col, endLine: i + 1, endCol: col + 1,
        params: {}, fix: { line: i + 1, col: col + 1, endLine: i + 1, endCol: col + 1, text: '==' } });
      break;
    }
  });
  return out;
}

export function checkJs(code) {
  const lines = code.split('\n');
  const problems = [];
  try {
    parse(code, { ecmaVersion: 'latest', sourceType: 'script', locations: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });
  } catch (e) {
    const line = e.loc ? e.loc.line : 1;
    const col = e.loc ? e.loc.column + 1 : 1;
    const t = lines[line - 1] || '';
    const msg = String(e.message).replace(/\s*\(\d+:\d+\)$/, '');
    const p = { lang: 'js', severity: 'error', line, col, endLine: line, endCol: col > t.length ? col : tokenEnd(t, col), params: {}, raw: msg, fix: null, source: 'compiler' };
    const commas = findMissingCommas(code, JS_COMMA_OPTS);
    const c = commas.find((x) => x.line === line);
    if (c) {
      problems.push({ ...p, id: 'missing-comma', col: c.col, endCol: c.col, source: 'boo', params: { text: shorten(c.text.slice(1, -1)) },
        fix: { line, col: c.col, endLine: line, endCol: c.col, text: ',' } });
    } else if (/Unterminated (string|template)/.test(msg)) {
      problems.push({ ...p, id: 'unclosed-string', endCol: t.length + 1 });
    } else if (/Unexpected token/.test(msg) && e.pos >= code.trimEnd().length) {
      p.id = count(code, '{') > count(code, '}') ? 'missing-brace' : count(code, '(') > count(code, ')') ? 'missing-paren' : 'js-syntax';
      problems.push(p);
    } else if (/Unexpected token/.test(msg) && count(code, '(') > count(code, ')') && /[;{]/.test(t[col - 1] || '')) {
      problems.push({ ...p, id: 'missing-paren' });
    } else {
      problems.push({ ...p, id: 'js-syntax' });
    }
    return problems;
  }
  return assignInCondition(code);
}

export function analyzeJsRuntime(err, code) {
  const lines = code.split('\n');
  let line = err.line && err.line >= 1 && err.line <= lines.length ? err.line : null;
  const msg = err.message || '';
  const p = { lang: 'js', severity: 'error', line: line || 1, col: 1, endLine: line || 1, endCol: 1, params: {}, raw: `${err.name}: ${msg}`, fix: null, source: 'runtime' };
  let m, name = '';
  if (err.name === 'ReferenceError' && (m = /^(\w+) is not defined/.exec(msg))) {
    p.id = 'js-not-defined'; name = m[1];
    const s = closestName(name, code, JS_GLOBALS);
    if (s) { p.id = 'typo-suggestion'; p.params.suggestion = s; }
  }
  else if ((m = /^([\w.$]+) is not a function/.exec(msg))) { p.id = 'js-not-function'; name = m[1]; }
  else if ((m = /Cannot read propert(?:y|ies) of (?:undefined|null) \(reading '(.+)'\)/.exec(msg))) { p.id = 'js-undefined-prop'; name = m[1]; }
  else if (/Assignment to constant variable/.test(msg)) { p.id = 'js-const'; }
  else if (/Maximum call stack size exceeded/.test(msg)) { p.id = 'runtime-recursion'; }
  else { p.id = 'js-runtime'; p.params = { type: err.name }; }
  if (name) p.params.name = name;
  // Find the spot on the line (or the first line that mentions the name).
  if (!line && name) {
    const idx = lines.findIndex((t) => t.includes(name.split('.').pop()));
    if (idx >= 0) line = idx + 1;
  }
  if (line) {
    const t = lines[line - 1];
    const key = name ? name.split('.').pop() : '';
    const at = key ? t.indexOf(key) : -1;
    p.line = p.endLine = line;
    if (at >= 0) {
      p.col = at + 1; p.endCol = at + 1 + key.length;
      if (p.params.suggestion) p.fix = { line, col: p.col, endLine: line, endCol: p.endCol, text: p.params.suggestion };
    } else { p.col = (t.search(/\S/) + 1) || 1; p.endCol = t.length + 1; }
  }
  return [p];
}
