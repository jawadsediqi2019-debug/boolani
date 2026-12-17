// Boo's brain for Python.
import { findMissingCommas, tokenEnd, shorten, closestName } from './common.js';

const PY_BUILTINS = ['print', 'input', 'int', 'float', 'str', 'len', 'range', 'list', 'dict', 'sum', 'max', 'min', 'abs', 'round', 'sorted', 'True', 'False', 'None'];

const PY_COMMA_OPTS = { quotes: ['"', "'"], lineComment: '#', blockComments: false, skipHashLines: false };

function base(lang, line, col, lines) {
  const t = lines[line - 1] || '';
  return { lang, severity: 'error', line, col, endLine: line, endCol: col > t.length ? col : tokenEnd(t, col), params: {}, fix: null };
}

export function analyzePythonSyntax(res, code) {
  if (!res || res.ok || res.kind === 'ok') return [];
  const lines = code.split('\n');
  const msg = res.msg || '';
  const line = res.line || 1;
  const col = res.col || 1;
  const t = lines[line - 1] || '';
  const p = base('python', line, col, lines);
  p.raw = msg;
  p.source = 'compiler';

  const commas = findMissingCommas(code, PY_COMMA_OPTS);
  if (/forgot a comma|^invalid syntax$/.test(msg) && commas.length) {
    const c = commas.find((x) => x.line === line) || commas[0];
    return [{ ...p, id: 'missing-comma', line: c.line, col: c.col, endLine: c.line, endCol: c.col, source: 'boo',
      params: { text: shorten(c.text.slice(1, -1)) }, fix: { line: c.line, col: c.col, endLine: c.line, endCol: c.col, text: ',' } }];
  }
  let m;
  if (/^expected ':'/.test(msg)) {
    const end = t.replace(/\s+$/, '').length + 1;
    Object.assign(p, { id: 'py-missing-colon', col: end, endCol: end, fix: { line, col: end, endLine: line, endCol: end, text: ':' } });
  } else if ((m = /^'(.)' was never closed/.exec(msg))) {
    p.id = m[1] === '{' ? 'missing-brace' : 'missing-paren';
  } else if (/unterminated (triple-quoted )?string literal/.test(msg)) {
    Object.assign(p, { id: 'unclosed-string', endCol: t.length + 1 });
  } else if (/forgot a comma/.test(msg)) {
    p.id = 'missing-comma'; p.params = { text: '' };
    if (res.endCol) p.endCol = res.endCol;
  } else if (/^expected an indented block/.test(msg)) {
    p.id = 'py-indent-expected'; p.col = 1; p.endCol = Math.max(2, t.length + 1);
    p.fix = { line, col: 1, endLine: line, endCol: 1, text: '    ' };
  } else if (/^unexpected indent/.test(msg)) {
    const ws = (/^\s*/.exec(t) || [''])[0].length;
    Object.assign(p, { id: 'py-unexpected-indent', col: 1, endCol: ws + 1, fix: { line, col: 1, endLine: line, endCol: ws + 1, text: '' } });
  } else if (/^unindent does not match/.test(msg)) {
    p.id = 'py-indent-mismatch'; p.col = 1; p.endCol = (t.search(/\S/) + 1) || 2;
  } else if (/Maybe you meant '==' or ':=' instead of '='/.test(msg) || /cannot assign to .* here\. Maybe you meant '=='/.test(msg)) {
    const eq = t.indexOf('=', col - 1 >= 0 ? Math.max(0, col - 2) : 0);
    p.id = 'assign-in-condition';
    if (eq >= 0) Object.assign(p, { col: eq + 1, endCol: eq + 2, fix: { line, col: eq + 2, endLine: line, endCol: eq + 2, text: '=' } });
  } else if (/^Missing parentheses in call to 'print'/.test(msg)) {
    p.id = 'py-print-parens';
  } else if (/^invalid character/.test(msg)) {
    p.id = 'py-invalid-char'; p.endCol = col + 1;
  } else if (/^unmatched '/.test(msg)) {
    p.id = 'py-unmatched'; p.endCol = col + 1; p.fix = { line, col, endLine: line, endCol: col + 1, text: '' };
  } else {
    p.id = 'py-syntax';
  }
  return [p];
}

export function analyzePythonRuntime(res, code) {
  if (!res || res.kind !== 'runtime') return [];
  const lines = code.split('\n');
  const line = res.line || 1;
  const t = lines[line - 1] || '';
  const p = base('python', line, res.col || (t.search(/\S/) + 1) || 1, lines);
  p.endCol = res.endCol || t.length + 1;
  p.raw = `${res.type}: ${res.msg}`;
  p.source = 'runtime';
  const msg = res.msg || '';
  let m;
  if (res.type === 'NameError' && (m = /name '(\w+)' is not defined(?:\. Did you mean: '(\w+)'\?)?/.exec(msg))) {
    p.id = 'py-name-error'; p.params = { name: m[1], suggestion: m[2] || closestName(m[1], code, PY_BUILTINS) };
    const at = t.indexOf(m[1]);
    if (at >= 0) { p.col = at + 1; p.endCol = at + 1 + m[1].length; }
    if (p.params.suggestion && at >= 0) p.fix = { line, col: p.col, endLine: line, endCol: p.endCol, text: p.params.suggestion };
  } else if (/can only concatenate str/.test(msg)) {
    p.id = /=\s*input\(/.test(code) ? 'py-input-is-text' : 'py-str-concat';
  } else if (/unsupported operand type\(s\).*'str'|not supported between instances of '(str|int|float)' and '(str|int|float)'/.test(msg)) {
    p.id = 'py-input-is-text';
  } else if ((m = /invalid literal for (?:int|float)\(\)(?: with base 10)?: '(.*)'/.exec(msg)) || /could not convert string to float: '(.*)'/.test(msg)) {
    m = m || /could not convert string to float: '(.*)'/.exec(msg);
    p.id = 'py-int-convert'; p.params = { value: m[1] };
  } else if (res.type === 'ZeroDivisionError') {
    p.id = 'runtime-div-zero';
  } else if (res.type === 'IndexError') {
    p.id = 'py-index';
  } else if (res.type === 'KeyError') {
    p.id = 'py-key'; p.params = { name: msg };
  } else if (res.type === 'RecursionError') {
    p.id = 'runtime-recursion';
  } else if (res.type === 'TypeError') {
    p.id = 'py-type';
  } else {
    p.id = 'py-runtime'; p.params = { type: res.type };
  }
  return [p];
}
