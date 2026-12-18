// Boolani C# — part 3: what the rest of the website uses.
// checkCSharp: find mistakes while typing.  runCSharp: run the program.
import { CsError } from './parser.js';
import { compile, toCsException } from './engine.js';

function lineLen(code, line) { return (code.split('\n')[line - 1] || '').length; }

function errToProblem(err, code, severity = 'error', lang = 'csharp') {
  const tok = err.tok || { line: 1, col: 1 };
  const line = tok.line || 1;
  const col = tok.col || 1;
  let endCol = tok.endLine === line && tok.endCol > col ? tok.endCol : col + 1;
  if (err.id === 'unclosed-string' || err.id === 'unclosed-char') endCol = lineLen(code, line) + 1;
  // For "cannot convert" box the whole value, up to the ; on that line.
  if (err.id === 'cs-convert' && !err.fix) {
    const text = code.split('\n')[line - 1] || '';
    const semi = text.indexOf(';', col - 1);
    if (semi > col - 1) endCol = semi + 1;
  }
  return {
    id: err.id, lang, severity, source: 'compiler', line, col, endLine: line, endCol,
    params: err.params || {}, raw: err.id, fix: err.fix || null,
  };
}

export function checkCSharp(code, dialect = 'csharp') {
  try {
    const prog = compile(code, dialect);
    return prog.warnings.map((w) => errToProblem(w, code, 'warning', dialect));
  } catch (err) {
    if (err instanceof CsError) return [errToProblem(err, code, 'error', dialect)];
    return [{ id: 'unknown', lang: dialect, severity: 'error', source: 'compiler', line: 1, col: 1, endLine: 1, endCol: 2, params: {}, raw: String(err && err.message || err), fix: null }];
  }
}

function runtimeProblem(ex, line, code, lang = 'csharp') {
  const p = { lang, severity: 'error', source: 'runtime', line, col: 1, endLine: line, endCol: 1, params: {}, raw: `${ex.type}: ${ex.message}`, fix: null };
  const text = code.split('\n')[line - 1] || '';
  p.col = (text.search(/\S/) + 1) || 1;
  p.endCol = text.length + 1;
  switch (ex.type) {
    case 'FormatException': p.id = 'cs-format'; p.params = { value: ex.value ?? '', target: ex.target || 'int' }; break;
    case 'IndexOutOfRangeException':
    case 'ArgumentOutOfRangeException':
      p.id = ex.index !== undefined ? 'cs-index' : 'cs-exception';
      p.params = { index: ex.index, length: ex.length, last: ex.length - 1, type: ex.type, msg: ex.message };
      break;
    case 'DivideByZeroException': p.id = 'runtime-div-zero'; break;
    case 'NullReferenceException': case 'ArgumentNullException': p.id = 'cs-null'; break;
    case 'KeyNotFoundException': p.id = 'py-key'; p.params = { name: ex.key }; break;
    case 'StackOverflowException': p.id = 'runtime-recursion'; break;
    case 'OverflowException': p.id = 'cs-overflow'; p.params = { value: ex.value ?? '' }; break;
    // Java names
    case 'NumberFormatException': case 'InputMismatchException':
      p.id = 'cs-format'; p.params = { value: ex.value ?? '', target: ex.target || 'int' }; break;
    case 'ArrayIndexOutOfBoundsException': case 'StringIndexOutOfBoundsException': case 'IndexOutOfBoundsException':
      p.id = ex.index !== undefined ? 'cs-index' : 'cs-exception';
      p.params = { index: ex.index, length: ex.length, last: ex.length - 1, type: ex.type, msg: ex.message };
      break;
    case 'ArithmeticException': p.id = /zero/.test(ex.message || '') ? 'runtime-div-zero' : 'cs-exception'; p.params = { type: ex.type, msg: ex.message }; break;
    case 'NullPointerException': p.id = 'cs-null'; break;
    case 'StackOverflowError': p.id = 'runtime-recursion'; break;
    case 'NoSuchElementException': p.id = 'java-no-input'; p.params = { type: ex.type, msg: ex.message }; break;
    default: p.id = 'cs-exception'; p.params = { type: ex.type, msg: ex.message };
  }
  return p;
}

// Runs the program. Returns { problems } if something went wrong, otherwise {}.
export function runCSharp(code, io, dialect = 'csharp') {
  let prog;
  try {
    prog = compile(code, dialect);
  } catch (err) {
    if (err instanceof CsError) return { problems: [errToProblem(err, code, 'error', dialect)], blocked: true };
    throw err;
  }
  try {
    prog.run(io);
    return {};
  } catch (err) {
    const ex = toCsException(err);
    if (!ex) throw err;
    return { problems: [runtimeProblem(ex, prog.line, code, dialect)], crashed: true };
  }
}

export const checkJava = (code) => checkCSharp(code, 'java');
export const runJava = (code, io) => runCSharp(code, io, 'java');
