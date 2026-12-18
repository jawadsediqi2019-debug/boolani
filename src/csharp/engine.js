// Boolani C# — part 2: checking and running.
// "compile" walks the tree, checks types like the real C# compiler does
// (so beginners get real C# mistakes), and turns every piece into a small
// JavaScript function. "run" then calls those functions.
import { parse, CsError } from './parser.js';

// ---------------------------------------------------------------- runtime basics
export class CsThrow { constructor(ex) { this.ex = ex; } }   // a C# exception flying through the program
const BRK = 1, CNT = 2, RET = 3;                                // signals returned by statements

let rt = { out: () => {}, readLine: () => null, line: 1 };
// 'cs' for C#, 'java' for Java. Both languages share this engine; small differences are switched by this flag.
let DIALECT = 'cs';
const isJava = () => DIALECT === 'java';

// The engine uses C# exception names inside; in Java the student sees the Java names and messages.
const JAVA_EX = {
  FormatException: 'NumberFormatException', IndexOutOfRangeException: 'ArrayIndexOutOfBoundsException',
  ArgumentOutOfRangeException: 'IndexOutOfBoundsException', DivideByZeroException: 'ArithmeticException',
  NullReferenceException: 'NullPointerException', ArgumentNullException: 'NullPointerException',
  OverflowException: 'NumberFormatException', ArgumentException: 'IllegalArgumentException',
  InvalidCastException: 'ClassCastException', StackOverflowException: 'StackOverflowError',
  InvalidOperationException: 'IllegalStateException', KeyNotFoundException: 'NoSuchElementException',
};
function exObj(type, message, data = {}) {
  if (isJava() && JAVA_EX[type]) {
    const jt = JAVA_EX[type];
    if (type === 'DivideByZeroException') message = '/ by zero';
    else if ((type === 'IndexOutOfRangeException' || type === 'ArgumentOutOfRangeException') && data.index !== undefined) message = `Index ${data.index} out of bounds for length ${data.length}`;
    else if (type === 'FormatException' && data.value !== undefined) message = `For input string: "${data.value}"`;
    else if (type === 'InvalidOperationException' && /modified/.test(message)) { return { __ex: true, type: 'ConcurrentModificationException', message: null, ...data }; }
    else if (type === 'InvalidOperationException' && /no elements/.test(message)) { return { __ex: true, type: 'NoSuchElementException', message: 'No value present', ...data }; }
    type = jt;
  }
  return { __ex: true, type, message, ...data };
}
function fail(type, message, data) { throw new CsThrow(exObj(type, message, data)); }

class CsList { constructor(items = []) { this.items = items; this.ver = 0; } }
class CsDict { constructor() { this.map = new Map(); this.ver = 0; } }
class CsRandom { next() { return Math.random(); } }

// ---------------------------------------------------------------- types
const INTEGRAL = new Set(['int', 'long', 'char', 'short', 'byte', 'uint', 'ulong']);
const FLOATING = new Set(['double', 'float', 'decimal']);
const isNum = (t) => INTEGRAL.has(t) || FLOATING.has(t);
const isArr = (t) => typeof t === 'string' && t.endsWith('[]');
const elemOf = (t) => t.slice(0, -2);
function gen(t) {
  const m = /^([\w.]+)<(.*)>$/.exec(t || '');
  if (!m) return null;
  const args = []; let depth = 0, cur = '';
  for (const ch of m[2]) {
    if (ch === '<') depth++;
    if (ch === '>') depth--;
    if (ch === ',' && depth === 0) { args.push(cur); cur = ''; } else cur += ch;
  }
  args.push(cur);
  return { name: m[1], args: args.map((a) => a.trim()) };
}
const NORMAL = { short: 'int', byte: 'int', uint: 'int', ulong: 'long', String: 'string', Int32: 'int', Int64: 'long', Double: 'double', Boolean: 'bool', Char: 'char', Object: 'object', Single: 'float', Decimal: 'decimal' };
// Java type names -> the names the engine uses inside
const NORMAL_JAVA = { String: 'string', boolean: 'bool', Boolean: 'bool', Integer: 'int', Double: 'double', Character: 'char', Long: 'long', Float: 'float', Short: 'int', Byte: 'int', short: 'int', byte: 'int', Object: 'object', ArrayList: 'List', List: 'List', LinkedList: 'List', HashMap: 'Dictionary', Map: 'Dictionary', TreeMap: 'Dictionary', LinkedHashMap: 'Dictionary', 'Map.Entry': 'KeyValuePair' };
function norm(t) {
  if (!t) return t;
  if (isJava()) {
    if (isArr(t)) return norm(elemOf(t)) + '[]';
    const g0 = gen(t);
    if (g0) return `${NORMAL_JAVA[g0.name] || g0.name}<${g0.args.map(norm).join(',')}>`;
    return NORMAL_JAVA[t] || t;
  }
  if (isArr(t)) return norm(elemOf(t)) + '[]';
  const g = gen(t);
  if (g) return `${g.name}<${g.args.map(norm).join(',')}>`;
  return NORMAL[t] || t;
}
function arith(a, b) {
  if (a === 'double' || b === 'double') return 'double';
  if (a === 'decimal' || b === 'decimal') return 'decimal';
  if (a === 'float' || b === 'float') return 'float';
  if (a === 'long' || b === 'long') return 'long';
  return 'int';
}
const REF_LIKE = (t) => t === 'string' || t === 'object' || isArr(t) || !!gen(t) || t === 'Random' || /^[A-Z]/.test(t || '');

function defaultOf(t) {
  if (isNum(t)) return 0;
  if (t === 'bool') return false;
  return null;
}

const CLR = { int: 'Int32', long: 'Int64', double: 'Double', float: 'Single', decimal: 'Decimal', string: 'String', char: 'Char', bool: 'Boolean', object: 'Object' };
const clrName = (t) => (isArr(t) ? clrName(elemOf(t)) + '[]' : gen(t) ? `System.Collections.Generic.${gen(t).name}\`${gen(t).args.length}[${gen(t).args.map((a) => 'System.' + clrName(a)).join(',')}]` : (CLR[t] || t));

// ---------------------------------------------------------------- printing & formatting
// How Java prints a double: 5.0, 0.1, 1.0E7, 1.0E-4, Infinity
function fmtDoubleJava(x) {
  if (Number.isNaN(x)) return 'NaN';
  if (x === Infinity) return 'Infinity';
  if (x === -Infinity) return '-Infinity';
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e7) { const s = String(x); return /[.e]/.test(s) ? s : s + '.0'; }
  let [m, e] = x.toExponential().split('e');
  if (!m.includes('.')) m += '.0';
  return `${m}E${Number(e)}`;
}

let objIds = new WeakMap(), nextObjId = 0x1b6d3586;
function javaHash(o) { if (!objIds.has(o)) { objIds.set(o, nextObjId); nextObjId += 0x2f0a1; } return objIds.get(o).toString(16); }
const JAVA_ARR = { int: 'I', double: 'D', char: 'C', bool: 'Z', long: 'J', float: 'F', string: 'Ljava.lang.String;' };

function toStrJava(v, t) {
  if (v === null || v === undefined) return 'null';
  if (t === 'char') return String.fromCharCode(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'number') return (FLOATING.has(t) || (t === 'object' && !Number.isInteger(v))) ? fmtDoubleJava(v) : String(v);
  if (typeof v === 'string') return v;
  if (v.__ex) return `java.lang.${v.type}${v.message !== null && v.message !== undefined ? ': ' + v.message : ''}`;
  if (v.__c) {
    const m = findMethod(v.__c, 'toString', 0);
    if (m) return toStrJava(callUser(m, v, []), 'string');
    return `${v.__c.name}@${javaHash(v)}`;
  }
  if (Array.isArray(v)) { const et = t && isArr(t) ? elemOf(t) : 'object'; return `[${JAVA_ARR[et] || 'L' + et + ';'}@${javaHash(v)}`; }
  const g = gen(t || '');
  if (v instanceof CsList) return '[' + v.items.map((x) => toStrJava(x, g ? g.args[0] : 'object')).join(', ') + ']';
  if (v instanceof CsDict) return '{' + [...v.map.entries()].map(([k, x]) => `${toStrJava(k, g ? g.args[0] : 'object')}=${toStrJava(x, g ? g.args[1] : 'object')}`).join(', ') + '}';
  if (v.kv) return `${toStrJava(v.k, v.kt)}=${toStrJava(v.v, v.vt)}`;
  if (v instanceof CsRandom) return `java.util.Random@${javaHash(v)}`;
  if (v.scanner) return 'java.util.Scanner';
  return String(v);
}

function fmtDouble(x) {
  if (Number.isNaN(x)) return 'NaN';
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '-∞';
  let s = String(x);
  if (/e/.test(s)) {
    const [m, e] = s.split('e');
    const n = Number(e);
    s = `${m}E${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(2, '0')}`;
  }
  return s;
}

function toStr(v, t) {
  if (isJava()) return toStrJava(v, t);
  if (v === null || v === undefined) return '';
  if (t === 'char') return String.fromCharCode(v);
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return (FLOATING.has(t) || (t === 'object' && !Number.isInteger(v))) ? fmtDouble(v) : String(v);
  if (typeof v === 'string') return v;
  if (v.__ex) return `System.${v.type}: ${v.message}`;
  if (v.__c) {
    const m = findMethod(v.__c, 'ToString', 0);
    if (m && m.cls.name !== '__object') return toStr(callUser(m, v, []), 'string');
    return v.__c.name;
  }
  if (Array.isArray(v)) return `System.${clrName(t && isArr(t) ? t : 'object[]')}`;
  if (v instanceof CsList || v instanceof CsDict) return clrName(t || 'object');
  if (v instanceof CsRandom) return 'System.Random';
  if (v.kv) return `[${toStr(v.k, v.kt)}, ${toStr(v.v, v.vt)}]`;
  return String(v);
}

function roundEven(x, digits = 0) {
  const p = 10 ** digits;
  const y = x * p;
  const r = Math.round(y);
  const isHalf = Math.abs(Math.abs(y % 1) - 0.5) < 1e-9;
  return (isHalf ? (r % 2 === 0 ? r : r - 1) : r) / p;
}

function formatNum(v, t, fmt) {
  if (v === null || v === undefined) return '';
  if (typeof v !== 'number' || !fmt) return toStr(v, t);
  let m = /^([FfNnDdPpCcEeXx])(\d*)$/.exec(fmt);
  if (m) {
    const k = m[1].toUpperCase();
    const d = m[2] === '' ? null : Number(m[2]);
    switch (k) {
      case 'F': return v.toFixed(d ?? 2);
      case 'N': return v.toLocaleString('en-US', { minimumFractionDigits: d ?? 2, maximumFractionDigits: d ?? 2 });
      case 'D': return (v < 0 ? '-' : '') + String(Math.abs(Math.trunc(v))).padStart(d ?? 0, '0');
      case 'P': return (v * 100).toFixed(d ?? 2) + ' %';
      case 'C': return '¤' + v.toLocaleString('en-US', { minimumFractionDigits: d ?? 2, maximumFractionDigits: d ?? 2 });
      case 'E': { const s = v.toExponential(d ?? 6); const [a, e] = s.split('e'); const n = Number(e); return `${a}${m[1] === 'e' ? 'e' : 'E'}${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(3, '0')}`; }
      case 'X': { const s = (v >>> 0).toString(16); return (m[1] === 'X' ? s.toUpperCase() : s).padStart(d ?? 0, '0'); }
      default: break;
    }
  }
  m = /^([0#,]*)(?:\.([0#]+))?$/.exec(fmt);
  if (m) {
    const req = (m[2] || '').replace(/#/g, '').length;
    const max = (m[2] || '').length;
    const grouped = m[1].includes(',');
    let s = v.toLocaleString('en-US', { minimumFractionDigits: req, maximumFractionDigits: max, useGrouping: grouped });
    const minInt = (m[1].replace(/[#,]/g, '')).length;
    if (minInt > 1) { const [ip, fp] = s.split('.'); s = ip.padStart(minInt, '0') + (fp ? '.' + fp : ''); }
    if (minInt === 0 && /^0\./.test(s) && m[1].includes('#')) s = s.slice(1);
    return s;
  }
  return toStr(v, t);
}

function align(s, n) {
  if (n === null || n === undefined || Number.isNaN(n)) return s;
  return n < 0 ? s.padEnd(-n) : s.padStart(n);
}

function composite(fmt, vals, types) {
  return fmt.replace(/\{\{|\}\}|\{(\d+)(?:,\s*(-?\d+))?(?::([^}]*))?\}/g, (all, i, al, f) => {
    if (all === '{{') return '{';
    if (all === '}}') return '}';
    const k = Number(i);
    if (k >= vals.length) fail('FormatException', 'Index (zero based) must be greater than or equal to zero and less than the size of the argument list.', { formatIndex: k });
    return align(f ? formatNum(vals[k], types[k], f) : toStr(vals[k], types[k]), al === undefined ? null : Number(al));
  });
}

// ---------------------------------------------------------------- Java printf / String.format
export class JavaExit { constructor(code) { this.code = code; } }

function javaFormat(fmt, vals, types) {
  let k = 0;
  return String(fmt).replace(/%(-)?(0)?(,)?(\d+)?(?:\.(\d+))?([dsSfnxXcbBeE%])/g, (all, left, zero, comma, width, prec, conv) => {
    if (conv === 'n') return '\n';
    if (conv === '%') return '%';
    if (k >= vals.length) fail('MissingFormatArgumentException', `Format specifier '${all}'`);
    const v = vals[k], t = types[k]; k++;
    let out;
    switch (conv) {
      case 'd':
        if (!INTEGRAL.has(t) || t === 'char') fail('IllegalFormatConversionException', `d != java.lang.${t === 'string' ? 'String' : t === 'char' ? 'Character' : 'Double'}`, { conv: 'd', got: t });
        out = comma ? Math.trunc(v).toLocaleString('en-US') : String(Math.trunc(v));
        break;
      case 'f': case 'e': case 'E':
        if (!isNum(t) || t === 'char') fail('IllegalFormatConversionException', `${conv} != java.lang.${t === 'string' ? 'String' : 'Integer'}`, { conv, got: t });
        if (conv === 'f') out = comma ? v.toLocaleString('en-US', { minimumFractionDigits: prec === undefined ? 6 : +prec, maximumFractionDigits: prec === undefined ? 6 : +prec }) : v.toFixed(prec === undefined ? 6 : +prec);
        else { const [m, e] = v.toExponential(prec === undefined ? 6 : +prec).split('e'); out = `${m}${conv}${e[0] === '-' ? '-' : '+'}${e.replace(/[-+]/, '').padStart(2, '0')}`; }
        break;
      case 'x': case 'X': out = (v >>> 0).toString(16); if (conv === 'X') out = out.toUpperCase(); break;
      case 'c': out = typeof v === 'number' ? String.fromCharCode(v) : String(v); break;
      case 'b': case 'B': out = v === null || v === undefined ? 'false' : typeof v === 'boolean' ? String(v) : 'true'; if (conv === 'B') out = out.toUpperCase(); break;
      default: out = toStrJava(v, t); if (prec !== undefined) out = out.slice(0, +prec); if (conv === 'S') out = out.toUpperCase();
    }
    if (width) out = left ? out.padEnd(+width) : (zero && conv !== 's' ? out.padStart(+width, '0') : out.padStart(+width));
    return out;
  });
}

// Java's Scanner reads "tokens" (words separated by spaces) across lines, exactly like real Java.
// So after nextInt(), nextLine() returns the empty rest of that line — the classic beginner surprise.
function makeScanner() { return { scanner: true, buf: null }; }
function scanToken(sc) {
  for (;;) {
    if (sc.buf !== null) {
      const m = /^\s*(\S+)/.exec(sc.buf);
      if (m) { sc.buf = sc.buf.slice(m[0].length); return m[1]; }
    }
    const line = rt.readLine();
    if (line === null) fail('NoSuchElementException', null, { noInput: true });
    sc.buf = line;
  }
}
function scanPeek(sc) {
  for (;;) {
    if (sc.buf !== null) { const m = /^\s*(\S+)/.exec(sc.buf); if (m) return m[1]; }
    const line = rt.readLine();
    if (line === null) return null;
    sc.buf = line;
  }
}
function scanLine(sc) {
  if (sc.buf === null) {
    const line = rt.readLine();
    if (line === null) fail('NoSuchElementException', 'No line found', { noInput: true });
    return line;
  }
  const rest = sc.buf;
  sc.buf = null;
  return rest;
}
function scanInt(sc, kind = 'int') {
  const tok = scanToken(sc);
  if (!/^[+-]?\d+$/.test(tok) || (kind === 'int' && Math.abs(Number(tok)) > 2147483648)) {
    sc.buf = tok + ' ' + (sc.buf || '');
    fail('InputMismatchException', `For input string: "${tok}"`, { value: tok, target: kind });
  }
  return Number(tok);
}
function scanDouble(sc) {
  const tok = scanToken(sc);
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(tok)) { sc.buf = tok + ' ' + (sc.buf || ''); fail('InputMismatchException', `For input string: "${tok}"`, { value: tok, target: 'double' }); }
  return Number(tok);
}

// ---------------------------------------------------------------- parsing numbers (int.Parse etc.)
function parseIntCs(s, type = 'int') {
  if (s === null || s === undefined) fail('ArgumentNullException', 'Value cannot be null.');
  const str = String(s).trim();
  if (!/^[+-]?\d+$/.test(str)) fail('FormatException', `The input string '${s}' was not in a correct format.`, { value: s, target: type });
  const n = Number(str);
  if (type === 'int' && (n > 2147483647 || n < -2147483648)) fail('OverflowException', 'Value was either too large or too small for an Int32.', { value: s });
  return n;
}
function parseDoubleCs(s) {
  if (s === null || s === undefined) fail('ArgumentNullException', 'Value cannot be null.');
  const str = String(s).trim();
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(str)) fail('FormatException', `The input string '${s}' was not in a correct format.`, { value: s, target: 'double' });
  return Number(str);
}

// ---------------------------------------------------------------- user classes at runtime
function findMethod(cls, name, argc) {
  for (let c = cls; c; c = c.baseInfo) {
    const list = c.methods.get(name);
    if (list) { const m = list.find((x) => x.params.length === argc); if (m) return m; }
  }
  return null;
}

function callUser(m, self, args) {
  // Virtual dispatch: use the most specific override of the real object.
  if (self && self.__c && !m.isStatic && self.__c !== m.cls) {
    const o = findMethod(self.__c, m.name, m.params.length);
    if (o) m = o;
  }
  const f = new Array(m.nslots);
  f.self = self;
  for (let i = 0; i < args.length; i++) f[i] = args[i];
  const s = m.code(f);
  return s === RET ? f.rv : undefined;
}

// ---------------------------------------------------------------- compiler
const KNOWN_TYPES = ['Console', 'Math', 'Convert', 'String', 'Char', 'Array', 'Random', 'List', 'Dictionary', 'int', 'double', 'string', 'char', 'bool', 'long', 'Int32', 'Double', 'Boolean', 'ConsoleColor', 'Exception', 'float', 'decimal'];
const EXCEPTIONS = new Set(['Exception', 'ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'FormatException', 'DivideByZeroException', 'IndexOutOfRangeException', 'InvalidOperationException', 'NullReferenceException', 'OverflowException', 'KeyNotFoundException', 'NotImplementedException', 'SystemException', 'ApplicationException', 'InvalidCastException']);
const JAVA_EXCEPTIONS = ['Throwable', 'Error', 'RuntimeException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException', 'StringIndexOutOfBoundsException', 'IndexOutOfBoundsException', 'NullPointerException', 'NumberFormatException', 'IllegalArgumentException', 'IllegalStateException', 'InputMismatchException', 'NoSuchElementException', 'ClassCastException', 'UnsupportedOperationException', 'ConcurrentModificationException', 'IllegalFormatConversionException', 'StackOverflowError'];
for (const e of JAVA_EXCEPTIONS) EXCEPTIONS.add(e);
const EX_BASE = {
  Exception: 'Throwable', Error: 'Throwable', StackOverflowError: 'Error', RuntimeException: 'Exception',
  ArithmeticException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException', ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException',
  StringIndexOutOfBoundsException: 'IndexOutOfBoundsException', NullPointerException: 'RuntimeException', IllegalArgumentException: 'RuntimeException',
  NumberFormatException: 'IllegalArgumentException', IllegalStateException: 'RuntimeException', NoSuchElementException: 'RuntimeException',
  InputMismatchException: 'NoSuchElementException', ClassCastException: 'RuntimeException', UnsupportedOperationException: 'RuntimeException',
  ConcurrentModificationException: 'RuntimeException', IllegalFormatConversionException: 'IllegalArgumentException', SystemException: 'Exception', ApplicationException: 'Exception', ArgumentException: 'SystemException', ArgumentNullException: 'ArgumentException', ArgumentOutOfRangeException: 'ArgumentException', FormatException: 'SystemException', DivideByZeroException: 'ArithmeticException', ArithmeticException: 'SystemException', OverflowException: 'ArithmeticException', IndexOutOfRangeException: 'SystemException', InvalidOperationException: 'SystemException', NullReferenceException: 'SystemException', KeyNotFoundException: 'SystemException', NotImplementedException: 'SystemException', InvalidCastException: 'SystemException' };
function exIs(type, want) {
  for (let t = type; t; t = EX_BASE[t]) if (t === want) return true;
  if (isJava()) return want === 'Throwable' || (want === 'Exception' && !/Error$/.test(type));
  return want === 'Exception';
}

function editDist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function suggest(name, candidates) {
  const lower = name.toLowerCase();
  const exact = candidates.find((c) => c.toLowerCase() === lower);
  if (exact) return { s: exact, caseOnly: true };
  let best = null, bd = 99;
  for (const c of new Set(candidates)) { const d = editDist(lower, c.toLowerCase()); if (d < bd) { bd = d; best = c; } }
  return bd <= Math.max(1, Math.floor(name.length / 3)) ? { s: best, caseOnly: false } : null;
}
function nameError(tok, name, candidates, kindId = 'undeclared-variable') {
  const sg = suggest(name, candidates);
  const fix = sg ? { line: tok.line, col: tok.col, endLine: tok.line, endCol: tok.col + name.length, text: sg.s } : null;
  if (sg && sg.caseOnly) return new CsError('cs-case', tok, { name, suggestion: sg.s }, { fix });
  if (sg) return new CsError('typo-suggestion', tok, { name, suggestion: sg.s }, { fix });
  return new CsError(kindId, tok, { name });
}

class Scope {
  constructor(parent) { this.parent = parent; this.vars = new Map(); }
  find(name) { for (let s = this; s; s = s.parent) { const v = s.vars.get(name); if (v) return v; } return null; }
  allNames() { const out = []; for (let s = this; s; s = s.parent) out.push(...s.vars.keys()); return out; }
}

function tokEnd(tok, len) { return { line: tok.line, col: tok.col, endLine: tok.line, endCol: tok.col + len }; }

export function compile(src, dialect = 'cs') {
  DIALECT = dialect;
  const J = dialect === 'java';
  const KNOWN = J
    ? ['System', 'Math', 'Integer', 'Double', 'Long', 'String', 'Character', 'Boolean', 'Arrays', 'Collections', 'Scanner', 'Random', 'ArrayList', 'HashMap', 'List', 'Map', 'Object', 'int', 'double', 'char', 'long', 'float', 'boolean', 'Exception']
    : KNOWN_TYPES;
  const ast = parse(src, dialect);
  const warnings = ast.warnings || [];
  const classes = new Map();

  // pseudo class for top-level statements / local functions
  const allClasses = [...ast.classes];
  if (ast.top.length || ast.topMethods.length) {
    allClasses.push({ name: '__top', tok: { line: 1, col: 1 }, base: null, fields: [], props: [], ctors: [],
      methods: [...ast.topMethods, { name: 'Main', tok: { line: 1, col: 1 }, ret: 'void', params: [], body: { k: 'block', body: ast.top, line: 1 }, isStatic: true, mods: new Set(), isTop: true }] });
  }
  for (const c of allClasses) {
    if (classes.has(c.name)) throw new CsError('redefinition', c.tok, { name: c.name });
    const info = { name: c.name, ast: c, base: c.base, baseInfo: null, fields: new Map(), props: new Map(), methods: new Map(), ctors: [], statics: {}, staticInits: [] };
    for (const f of c.fields) { if (info.fields.has(f.name)) throw new CsError('redefinition', f.tok, { name: f.name }); info.fields.set(f.name, { ...f, type: norm(f.type) }); }
    for (const p of c.props) info.props.set(p.name, { ...p, type: norm(p.type) });
    for (const m of c.methods) {
      const mm = { ...m, ret: norm(m.ret), params: m.params.map((p) => ({ ...p, type: norm(p.type) })), cls: info };
      if (!info.methods.has(m.name)) info.methods.set(m.name, []);
      info.methods.get(m.name).push(mm);
    }
    for (const k of c.ctors) info.ctors.push({ ...k, ret: 'void', params: k.params.map((p) => ({ ...p, type: norm(p.type) })), cls: info, isStatic: false, isCtor: true });
    classes.set(c.name, info);
  }
  for (const info of classes.values()) {
    if (info.base) {
      const b = classes.get(info.base);
      if (b) info.baseInfo = b;
      else if (!/^I[A-Z]/.test(info.base)) throw new CsError('cs-unsupported', info.ast.tok, { what: `inheriting from ${info.base}` });
    }
  }

  const isClass = (t) => classes.has(t);
  const derives = (from, to) => { for (let c = classes.get(from); c; c = c.baseInfo) if (c.name === to) return true; return false; };

  function canConvert(from, to) {
    from = norm(from); to = norm(to);
    if (from === to || to === 'var') return true;
    if (to === 'object') return true;
    if (from === 'null') return REF_LIKE(to) || to.endsWith('?');
    if (from === 'int') return ['long', 'float', 'double', 'decimal'].includes(to);
    if (from === 'char') return ['int', 'long', 'float', 'double', 'decimal'].includes(to);
    if (from === 'long') return ['float', 'double', 'decimal'].includes(to);
    if (from === 'float') return to === 'double';
    if (isClass(from) && isClass(to)) return derives(from, to);
    if (EXCEPTIONS.has(from) && EXCEPTIONS.has(to)) return exIs(from, to);
    if (from === 'object') return false;
    return false;
  }

  function convError(tok, from, to, expr) {
    let hint = '';
    if (from === 'string' && ['int', 'long'].includes(to)) hint = 'parse-int';
    else if (from === 'string' && FLOATING.has(to)) hint = 'parse-double';
    else if (FLOATING.has(from) && INTEGRAL.has(to)) hint = 'cast-int';
    else if (from === 'double' && to === 'float') hint = 'float-f';
    else if (isNum(from) && to === 'string') hint = 'tostring';
    else if (to === 'bool') hint = 'bool';
    else if (from === 'string' && to === 'char') hint = 'char-quote';
    let fix = null;
    if (hint === 'float-f' && expr && expr.k === 'lit') fix = { line: expr.tok.endLine, col: expr.tok.endCol, endLine: expr.tok.endLine, endCol: expr.tok.endCol, text: 'f' };
    return new CsError('cs-convert', tok, { from: friendly(from), to: friendly(to), hint }, { fix });
  }
  // Type names as the student knows them (Java: String, boolean, ArrayList<Integer>...)
  const JNAME = { string: 'String', bool: 'boolean', object: 'Object', List: 'ArrayList', Dictionary: 'HashMap', KeyValuePair: 'Map.Entry' };
  const JBOX = { int: 'Integer', double: 'Double', char: 'Character', bool: 'Boolean', long: 'Long', float: 'Float', string: 'String' };
  const friendly = (t) => {
    if (t === 'null' || !J || !t) return t;
    if (isArr(t)) return friendly(elemOf(t)) + '[]';
    const g = gen(t);
    if (g) return `${JNAME[g.name] || g.name}<${g.args.map((a) => JBOX[a] || friendly(a)).join(', ')}>`;
    return JNAME[t] || t;
  };

  function expectType(c, to, tok, exprAst) {
    if (!canConvert(c.t, to)) {
      // int constants fit in char/long etc. in real C#; keep it simple: allow int literal -> double/long handled above
      if (c.c !== undefined && c.t === 'int' && (to === 'char' || to === 'byte' || to === 'short')) return c;
      throw convError(tok, c.t, to, exprAst);
    }
    return c;
  }

  // ---------- compile a method ----------
  function compileMethod(m) {
    if (m.code) return;
    const ctx = { cls: m.cls, method: m, isStatic: m.isStatic, scope: new Scope(null), nslots: 0, loops: 0, switches: 0 };
    m.code = () => 0; // placeholder for recursion during compile
    for (const p of m.params) {
      if (ctx.scope.vars.has(p.name)) throw new CsError('redefinition', p.tok, { name: p.name });
      ctx.scope.vars.set(p.name, { slot: ctx.nslots++, type: p.type, assigned: p.mod !== 'out', isRef: p.mod === 'out' || p.mod === 'ref' });
    }
    if (!m.body) { m.code = () => 0; m.nslots = ctx.nslots; return; }
    let pre = null;
    if (m.isCtor) {
      // field initializers + base(...) call run before the constructor body
      const baseInfo = m.cls.baseInfo;
      if (m.baseArgs && baseInfo) {
        const args = m.baseArgs.map((a) => compileExpr(a.e, ctx));
        const k = pickOverload(baseInfo.ctors, args, m.tok, baseInfo.name);
        const conv = args.map((a) => a.ev);
        pre = (f) => { callCtor(k, f.self, conv.map((ev) => ev(f))); };
      } else if (baseInfo && baseInfo.ctors.length) {
        const k = baseInfo.ctors.find((x) => x.params.length === 0);
        if (!k) throw new CsError('cs-base-ctor', m.tok, { name: baseInfo.name });
        pre = (f) => callCtor(k, f.self, []);
      }
    }
    const body = compileBlock(m.body, ctx, true);
    if (m.ret !== 'void' && !m.isCtor && !alwaysReturns(m.body)) throw new CsError('missing-return', m.tok, { name: m.name });
    m.nslots = ctx.nslots;
    m.code = pre ? (f) => { pre(f); return body(f); } : body;
  }

  function callCtor(k, self, args) {
    if (!k.code) compileMethod(k);
    const f = new Array(k.nslots);
    f.self = self;
    for (let i = 0; i < args.length; i++) f[i] = args[i];
    k.code(f);
  }

  function newObject(info) {
    const o = { __c: info };
    const chain = [];
    for (let c = info; c; c = c.baseInfo) chain.unshift(c);
    for (const c of chain) {
      for (const fd of c.fields.values()) if (!fd.isStatic) o[fd.name] = fd.initEv ? fd.initEv({ self: o }) : defaultOf(fd.type);
      for (const pd of c.props.values()) if (!pd.isStatic && pd.auto) o[pd.name] = pd.initEv ? pd.initEv({ self: o }) : defaultOf(pd.type);
    }
    return o;
  }

  function alwaysReturns(s) {
    if (!s) return false;
    switch (s.k) {
      case 'return': case 'throw': return true;
      case 'block': return s.body.some(alwaysReturns);
      case 'if': return !!s.b && alwaysReturns(s.a) && alwaysReturns(s.b);
      case 'while': return s.c.k === 'lit' && s.c.v === true && !hasBreak(s.body);
      case 'for': return !s.c && !hasBreak(s.body);
      case 'do': return alwaysReturns(s.body);
      case 'switch': return s.sections.some((x) => x.labels.some((l) => l.def)) && s.sections.every((x) => x.body.some(alwaysReturns) && !x.body.some(hasBreak));
      case 'try': return alwaysReturns(s.body) && s.catches.every((c) => alwaysReturns(c.body));
      default: return false;
    }
  }
  function hasBreak(s) {
    if (!s) return false;
    if (s.k === 'break') return true;
    if (s.k === 'block') return s.body.some(hasBreak);
    if (s.k === 'if') return hasBreak(s.a) || hasBreak(s.b);
    if (s.k === 'try') return hasBreak(s.body) || s.catches.some((c) => hasBreak(c.body));
    return false; // breaks inside inner loops/switches belong to them
  }

  // ---------- statements ----------
  function compileBlock(b, ctx, keepScope = false) {
    const saved = ctx.scope;
    if (!keepScope) ctx.scope = new Scope(ctx.scope);
    const list = b.body.map((s) => compileStmt(s, ctx));
    ctx.scope = saved;
    const n = list.length;
    if (n === 1) return list[0];
    return (f) => {
      for (let i = 0; i < n; i++) { const r = list[i](f); if (r) return r; }
      return 0;
    };
  }

  function declareLocal(ctx, name, type, tok, assigned) {
    if (ctx.scope.find(name)) throw new CsError('redefinition', tok, { name });
    const v = { slot: ctx.nslots++, type, assigned };
    ctx.scope.vars.set(name, v);
    return v;
  }

  function cond(e, ctx, kw) {
    const c = compileExpr(e, ctx);
    if (c.t !== 'bool') {
      if (e.k === 'assign' && e.op === '=') {
        throw new CsError('assign-in-condition', e.opTok, {}, { fix: { line: e.opTok.line, col: e.opTok.col + 1, endLine: e.opTok.line, endCol: e.opTok.col + 1, text: '=' } });
      }
      throw new CsError('cs-not-bool', e.tok, { kw, type: c.t });
    }
    return c.ev;
  }

  // Java: new ArrayList<>() takes its type from the variable it goes into.
  function fixDiamond(init, targetType) {
    if (init && init.k === 'new' && /<>$/.test(init.type)) {
      const g = gen(targetType || '');
      if (!g) throw new CsError('cs-unsupported', init.tok, { what: '<> here (write the full type)' });
      init.type = init.type.slice(0, -2) + '<' + g.args.join(',') + '>';
    }
  }

  function compileDecl(s, ctx) {
    let type = norm(s.type);
    const isVar = type === 'var';
    if (type !== 'var' && !isKnownType(type)) throw nameError(s.typeTok, s.type, [...KNOWN, ...classes.keys()], 'cs-unknown-type');
    const steps = [];
    for (const v of s.vars) {
      let initC = null;
      const type = v.type ? norm(v.type) : norm(s.type);
      let vt = type;
      fixDiamond(v.init, v.type || s.type);
      if (v.init) {
        if (v.init.k === 'arrinit') {
          if (!isArr(type)) throw new CsError('cs-arrinit', v.init.tok, { type });
          initC = compileArrInit(v.init, elemOf(type), ctx);
        } else {
          initC = compileExpr(v.init, ctx);
          if (isVar) {
            if (initC.t === 'null') throw new CsError('cs-var-null', v.tok, { name: v.name });
            if (initC.t === 'void') throw new CsError('cs-void-value', v.init.tok, {});
            vt = initC.t;
          } else expectType(initC, type, v.init.tok, v.init);
        }
      } else if (isVar) throw new CsError('cs-var-null', v.tok, { name: v.name });
      const local = declareLocal(ctx, v.name, vt, v.tok, !!v.init);
      const slot = local.slot;
      const ev = initC ? initC.ev : null;
      const coerce = coercer(initC ? initC.t : vt, vt);
      steps.push(ev ? (f) => { f[slot] = coerce(ev(f)); } : (f) => { f[slot] = defaultOf(vt); });
    }
    return (f) => { for (const st of steps) st(f); return 0; };
  }

  function isKnownType(t) {
    t = norm(t);
    if (['int', 'long', 'double', 'float', 'decimal', 'bool', 'char', 'string', 'object', 'void', 'Random', 'ConsoleColor'].includes(t)) return true;
    if (J && ['Scanner', 'PrintStream', 'InputStream'].includes(t)) return true;
    if (isArr(t)) return isKnownType(elemOf(t));
    const g = gen(t);
    if (g) return ['List', 'Dictionary', 'KeyValuePair'].includes(g.name) && g.args.every(isKnownType);
    return classes.has(t) || EXCEPTIONS.has(t);
  }

  // Runtime conversions (int <- double after a cast etc. are done in cast itself).
  function coercer(from, to) {
    if (to === 'int' && from === 'char') return (x) => x;
    return (x) => x;
  }

  function stmtLine(s, fn) {
    const L = s.line;
    return (f) => { rt.line = L; return fn(f); };
  }

  function compileStmt(s, ctx) {
    switch (s.k) {
      case 'block': return compileBlock(s, ctx);
      case 'empty': return () => 0;
      case 'decl': return stmtLine(s, compileDecl(s, ctx));
      case 'expr': {
        const c = compileExpr(s.e, ctx, true);
        const ev = c.ev;
        return stmtLine(s, (f) => { ev(f); return 0; });
      }
      case 'if': {
        const c = cond(s.c, ctx, 'if');
        const a = compileStmt(s.a, ctx);
        const b = s.b ? compileStmt(s.b, ctx) : null;
        return stmtLine(s, b ? (f) => (c(f) ? a(f) : b(f)) : (f) => (c(f) ? a(f) : 0));
      }
      case 'while': {
        const c = cond(s.c, ctx, 'while');
        ctx.loops++; const body = compileStmt(s.body, ctx); ctx.loops--;
        const L = s.line;
        return (f) => {
          for (;;) {
            rt.line = L;
            if (!c(f)) return 0;
            const r = body(f);
            if (r === BRK) return 0;
            if (r === RET) return r;
          }
        };
      }
      case 'do': {
        ctx.loops++; const body = compileStmt(s.body, ctx); ctx.loops--;
        const c = cond(s.c, ctx, 'while');
        const L = s.line;
        return (f) => {
          for (;;) {
            const r = body(f);
            if (r === BRK) return 0;
            if (r === RET) return r;
            rt.line = L;
            if (!c(f)) return 0;
          }
        };
      }
      case 'for': {
        const saved = ctx.scope; ctx.scope = new Scope(ctx.scope);
        let init = () => 0;
        if (s.init && s.init.k === 'decl') init = compileDecl(s.init, ctx);
        else if (s.init) { const es = s.init.es.map((e) => compileExpr(e, ctx, true).ev); init = (f) => { for (const e of es) e(f); return 0; }; }
        const c = s.c ? cond(s.c, ctx, 'for') : () => true;
        const iters = s.iter.map((e) => compileExpr(e, ctx, true).ev);
        ctx.loops++; const body = compileStmt(s.body, ctx); ctx.loops--;
        ctx.scope = saved;
        const L = s.line;
        return (f) => {
          rt.line = L;
          for (init(f); ; ) {
            rt.line = L;
            if (!c(f)) return 0;
            const r = body(f);
            if (r === BRK) return 0;
            if (r === RET) return r;
            rt.line = L;
            for (const it of iters) it(f);
          }
        };
      }
      case 'foreach': {
        const coll = compileExpr(s.coll, ctx);
        let et;
        let kind;
        if (isArr(coll.t)) { et = elemOf(coll.t); kind = 'arr'; }
        else if (coll.t === 'string') { et = 'char'; kind = 'str'; }
        else if (gen(coll.t) && gen(coll.t).name === 'List') { et = gen(coll.t).args[0]; kind = 'list'; }
        else if (gen(coll.t) && gen(coll.t).name === 'Dictionary') { const g = gen(coll.t); et = `KeyValuePair<${g.args[0]},${g.args[1]}>`; kind = 'dict'; }
        else throw new CsError('cs-foreach', s.coll.tok, { type: coll.t });
        const declared = norm(s.type);
        if (declared !== 'var' && !canConvert(et, declared)) throw convError(s.tok, et, declared);
        const saved = ctx.scope; ctx.scope = new Scope(ctx.scope);
        const v = declareLocal(ctx, s.name, declared === 'var' ? et : declared, s.tok, true);
        v.readonly = true;
        ctx.loops++; const body = compileStmt(s.body, ctx); ctx.loops--;
        ctx.scope = saved;
        const slot = v.slot, L = s.line, cev = coll.ev;
        const kvT = kind === 'dict' ? gen(et).args : null;
        return (f) => {
          rt.line = L;
          const c = cev(f);
          if (c === null || c === undefined) fail('NullReferenceException', 'Object reference not set to an instance of an object.');
          let items, owner = null, ver = 0;
          if (kind === 'arr') items = c;
          else if (kind === 'str') items = Array.from(c, (ch) => ch.charCodeAt(0));
          else if (kind === 'list') { items = c.items; owner = c; ver = c.ver; }
          else { items = [...c.map.entries()].map(([k, val]) => ({ kv: true, k, v: val, kt: kvT[0], vt: kvT[1] })); owner = c; ver = c.ver; }
          for (let i = 0; i < items.length; i++) {
            if (owner && owner.ver !== ver) fail('InvalidOperationException', 'Collection was modified; enumeration operation may not execute.');
            f[slot] = items[i];
            const r = body(f);
            if (r === BRK) return 0;
            if (r === RET) return r;
          }
          if (owner && owner.ver !== ver) fail('InvalidOperationException', 'Collection was modified; enumeration operation may not execute.');
          return 0;
        };
      }
      case 'switch': {
        const e = compileExpr(s.e, ctx);
        const sections = s.sections.map((sec, idx) => {
          const labels = sec.labels.map((l) => {
            if (l.def) return { def: true };
            const c = compileExpr(l.e, ctx);
            if (!canConvert(c.t, e.t) && !canConvert(e.t, c.t)) throw convError(l.e.tok, c.t, e.t);
            return { ev: c.ev };
          });
          const last = sec.body[sec.body.length - 1];
          const ends = last && ['break', 'return', 'throw', 'continue'].includes(last.k) || (last && alwaysReturns(last));
          // C# needs a break at the end of every case; Java allows "falling through" into the next case.
          if (!J && sec.body.length && !ends) throw new CsError('cs-switch-break', sec.tok, {}, { fix: null });
          if (!J && !sec.body.length && idx === s.sections.length - 1) throw new CsError('cs-switch-break', sec.tok);
          const saved = ctx.scope; ctx.scope = new Scope(ctx.scope);
          ctx.switches++;
          const body = compileBlock({ body: sec.body }, ctx, true);
          ctx.switches--;
          ctx.scope = saved;
          return { labels, body, empty: !sec.body.length };
        });
        const L = s.line;
        return (f) => {
          rt.line = L;
          const v = e.ev(f);
          let start = -1;
          for (let i = 0; i < sections.length && start < 0; i++) {
            for (const l of sections[i].labels) if (!l.def && l.ev(f) === v) { start = i; break; }
          }
          if (start < 0) start = sections.findIndex((x) => x.labels.some((l) => l.def));
          if (start < 0) return 0;
          for (let i = start; i < sections.length; i++) { // runs on into the next case until a break
            if (sections[i].empty) continue;
            const r = sections[i].body(f);
            if (r) return r === BRK ? 0 : r;
          }
          return 0;
        };
      }
      case 'break':
        if (!ctx.loops && !ctx.switches) throw new CsError('cs-break-outside', s.tok, { kw: 'break' });
        return () => BRK;
      case 'continue':
        if (!ctx.loops) throw new CsError('cs-break-outside', s.tok, { kw: 'continue' });
        return () => CNT;
      case 'return': {
        const m = ctx.method;
        if (!s.e) {
          if (m.ret !== 'void' && !m.isCtor) throw new CsError('cs-return-missing', s.tok, { type: m.ret });
          return stmtLine(s, () => RET);
        }
        if (m.ret === 'void' || m.isCtor) throw new CsError('cs-return-void', s.tok, { name: m.isTop ? 'Main' : m.name });
        const c = expectType(compileExpr(s.e, ctx), m.ret, s.e.tok, s.e);
        const ev = c.ev;
        return stmtLine(s, (f) => { f.rv = ev(f); return RET; });
      }
      case 'throw': {
        if (!s.e) return stmtLine(s, (f) => { if (f.cur) throw f.cur; fail('InvalidOperationException', 'Nothing to throw'); });
        const c = compileExpr(s.e, ctx);
        if (!EXCEPTIONS.has(c.t)) throw new CsError('cs-throw', s.e.tok, { type: c.t });
        const ev = c.ev;
        return stmtLine(s, (f) => { throw new CsThrow(ev(f)); });
      }
      case 'try': {
        const body = compileBlock(s.body, ctx);
        const catches = s.catches.map((cc) => {
          const saved = ctx.scope; ctx.scope = new Scope(ctx.scope);
          const type = norm(cc.type);
          if (!EXCEPTIONS.has(type)) throw new CsError('cs-unknown-type', s.tok, { name: type });
          const v = cc.name ? declareLocal(ctx, cc.name, type, s.tok, true) : null;
          const b = compileBlock(cc.body, ctx, true);
          ctx.scope = saved;
          return { type, slot: v ? v.slot : -1, b };
        });
        const fin = s.fin ? compileBlock(s.fin, ctx) : null;
        return (f) => {
          try {
            return body(f);
          } catch (err) {
            const ex = toCsException(err);
            if (!ex) throw err;
            for (const c of catches) {
              if (exIs(ex.type, c.type)) {
                if (c.slot >= 0) f[c.slot] = ex;
                f.cur = err instanceof CsThrow ? err : new CsThrow(ex);
                return c.b(f);
              }
            }
            throw err;
          } finally {
            if (fin) fin(f);
          }
        };
      }
      default: throw new CsError('cs-unsupported', s.tok || { line: s.line, col: 1 }, { what: s.k });
    }
  }

  // ---------- expressions ----------
  // Every compiled expression: { t: type, ev: (frame) => value, set?: (frame, value) => void, c?: constant }
  function compileArrInit(init, elem, ctx) {
    const items = init.items.map((it) => {
      if (it.k === 'arrinit') { if (!isArr(elem)) throw new CsError('cs-arrinit', it.tok, { type: elem }); return compileArrInit(it, elemOf(elem), ctx); }
      return expectType(compileExpr(it, ctx), elem, it.tok, it);
    });
    const evs = items.map((x) => x.ev);
    return { t: elem + '[]', ev: (f) => evs.map((e) => e(f)) };
  }

  function compileExpr(e, ctx, asStatement = false) {
    const c = compileExprInner(e, ctx, asStatement);
    if (c.kind === 'type' && !asStatement) throw new CsError('cs-type-as-value', e.tok, { name: c.name });
    return c;
  }

  function lookupName(name, tok, ctx, forWrite = false) {
    const v = ctx.scope.find(name);
    if (v) {
      const slot = v.slot;
      if (!v.assigned && !forWrite) throw new CsError('cs-unassigned', tokEnd(tok, name.length), { name });
      if (v.isRef) return { t: v.type, v, ev: (f) => f[slot].get(), set: (f, x) => f[slot].set(x), local: v };
      return { t: v.type, v, ev: (f) => f[slot], set: v.readonly ? null : (f, x) => { f[slot] = x; }, local: v };
    }
    // fields and properties of this class (and base classes)
    for (let c = ctx.cls; c; c = c.baseInfo) {
      const fd = c.fields.get(name);
      if (fd) {
        if (fd.isStatic) { const st = c.statics; return { t: fd.type, ev: () => st[name], set: (f, x) => { st[name] = x; } }; }
        if (ctx.isStatic) throw new CsError('cs-static-instance', tokEnd(tok, name.length), { name });
        return { t: fd.type, ev: (f) => f.self[name], set: (f, x) => { f.self[name] = x; } };
      }
      const pd = c.props.get(name);
      if (pd) return propAccess(pd, c, ctx.isStatic ? null : (f) => f.self, tok, ctx);
    }
    if (classes.has(name) || KNOWN.includes(name) || EXCEPTIONS.has(name)) return { kind: 'type', name: norm(name), t: 'type' };
    if (ctx.cls.methods.has(name)) throw new CsError('cs-method-no-call', tokEnd(tok, name.length), { name });
    const cands = [...ctx.scope.allNames(), ...KNOWN, ...classes.keys()];
    for (let c = ctx.cls; c; c = c.baseInfo) cands.push(...c.fields.keys(), ...c.props.keys(), ...c.methods.keys());
    throw nameError(tokEnd(tok, name.length), name, cands.filter((n) => n !== '__top'));
  }

  function propAccess(pd, cls, selfEv, tok, ctx) {
    if (!pd.isStatic && !selfEv) throw new CsError('cs-static-instance', tokEnd(tok, pd.name.length), { name: pd.name });
    const name = pd.name;
    if (pd.auto) {
      if (pd.isStatic) { const st = cls.statics; return { t: pd.type, ev: () => st[name], set: (f, x) => { st[name] = x; } }; }
      return { t: pd.type, ev: (f) => selfEv(f)[name], set: (f, x) => { selfEv(f)[name] = x; } };
    }
    const getter = pd.get ? getAccessor(pd, cls, 'get') : null;
    const setter = pd.set ? getAccessor(pd, cls, 'set') : null;
    return {
      t: pd.type,
      ev: (f) => { if (!getter) fail('InvalidOperationException', `Property ${name} has no get`); const self = pd.isStatic ? null : nullCheck(selfEv(f)); return callUser(getter, self, []); },
      set: setter ? (f, x) => { const self = pd.isStatic ? null : nullCheck(selfEv(f)); callUser(setter, self, [x]); } : null,
    };
  }

  function getAccessor(pd, cls, kind) {
    const key = '__' + kind + '_' + pd.name;
    let m = (cls.methods.get(key) || [])[0];
    if (!m) {
      m = { name: key, tok: pd.tok, ret: kind === 'get' ? pd.type : 'void', params: kind === 'set' ? [{ type: pd.type, name: 'value', tok: pd.tok }] : [], body: pd[kind], isStatic: pd.isStatic, cls };
      cls.methods.set(key, [m]);
      compileMethod(m);
    }
    return m;
  }

  function nullCheck(o) {
    if (o === null || o === undefined) fail('NullReferenceException', 'Object reference not set to an instance of an object.');
    return o;
  }

  function compileExprInner(e, ctx, asStatement) {
    switch (e.k) {
      case 'lit': { const v = e.v; return { t: e.type, ev: () => v, c: v }; }
      case 'istr': {
        const parts = e.parts.map((p) => (typeof p === 'string' ? p : { ...compileExpr(p.e, ctx), align: p.align, fmt: p.fmt }));
        return { t: 'string', ev: (f) => { let s = ''; for (const p of parts) s += typeof p === 'string' ? p : align(p.fmt ? formatNum(p.ev(f), p.t, p.fmt) : toStr(p.ev(f), p.t), p.align); return s; } };
      }
      case 'name': return lookupName(e.name, e.tok, ctx);
      case 'this':
        if (ctx.isStatic) throw new CsError('cs-static-instance', e.tok, { name: 'this' });
        return { t: ctx.cls.name, ev: (f) => f.self };
      case 'base':
        if (ctx.isStatic || !ctx.cls.baseInfo) throw new CsError('cs-unsupported', e.tok, { what: 'base' });
        return { t: ctx.cls.baseInfo.name, ev: (f) => f.self, isBase: true };
      case 'member': return compileMember(e, ctx);
      case 'call': return compileCall(e, ctx);
      case 'index': return compileIndex(e, ctx);
      case 'new': return compileNew(e, ctx);
      case 'newarr': {
        let elem = e.elem ? norm(e.elem) : null;
        if (e.size) {
          if (!isKnownType(elem)) throw nameError(e.tok, elem, [...KNOWN, ...classes.keys()], 'cs-unknown-type');
          const size = compileExpr(e.size, ctx);
          if (!INTEGRAL.has(size.t)) throw convError(e.size.tok, size.t, 'int');
          const d = defaultOf(elem);
          const init = e.init ? compileArrInit(e.init, elem, ctx) : null;
          return {
            t: elem + '[]',
            ev: (f) => {
              const n = size.ev(f);
              if (n < 0) fail('OverflowException', 'Arithmetic operation resulted in an overflow.');
              if (init) { const arr = init.ev(f); if (arr.length !== n) fail('InvalidOperationException', 'Array size does not match'); return arr; }
              return new Array(n).fill(d);
            },
          };
        }
        if (!elem) { // new[] {1,2}
          const first = compileExpr(e.init.items[0], ctx);
          elem = first.t;
        }
        return compileArrInit(e.init, elem, ctx);
      }
      case 'arrinit': throw new CsError('cs-arrinit', e.tok, { type: '?' });
      case 'un': {
        const a = compileExpr(e.e, ctx);
        const ev = a.ev;
        if (e.op === '!') { if (a.t !== 'bool') throw convError(e.e.tok, a.t, 'bool'); return { t: 'bool', ev: (f) => !ev(f) }; }
        if (!isNum(a.t)) throw new CsError('cs-operator', e.tok, { op: e.op, a: a.t, b: '' });
        const t = a.t === 'char' ? 'int' : a.t;
        if (e.op === '-') return { t, ev: t === 'int' ? (f) => (-ev(f)) | 0 : (f) => -ev(f), c: a.c !== undefined ? -a.c : undefined };
        if (e.op === '~') return { t, ev: (f) => ~ev(f) };
        return { t, ev };
      }
      case 'pre': case 'post': {
        const target = compileTarget(e.e, ctx);
        if (!isNum(target.t)) throw new CsError('cs-operator', e.tok, { op: e.op, a: target.t, b: '' });
        const d = e.op === '++' ? 1 : -1;
        const wrap = target.t === 'int' ? (x) => x | 0 : (x) => x;
        const { ev, set } = target;
        if (e.k === 'pre') return { t: target.t, ev: (f) => { const v = wrap(ev(f) + d); set(f, v); return v; } };
        return { t: target.t, ev: (f) => { const old = ev(f); set(f, wrap(old + d)); return old; } };
      }
      case 'bin': return compileBinary(e, ctx);
      case 'assign': return compileAssign(e, ctx);
      case 'cond': {
        const c = cond(e.c, ctx, '?:');
        const a = compileExpr(e.a, ctx), b = compileExpr(e.b, ctx);
        let t = a.t;
        if (a.t !== b.t) {
          if (canConvert(a.t, b.t)) t = b.t;
          else if (canConvert(b.t, a.t)) t = a.t;
          else throw convError(e.b.tok, b.t, a.t);
        }
        return { t, ev: (f) => (c(f) ? a.ev(f) : b.ev(f)) };
      }
      case 'cast': {
        const a = compileExpr(e.e, ctx);
        const to = norm(e.type);
        const ev = a.ev;
        if (to === a.t || to === 'object') return { t: to, ev };
        if (isNum(to) && isNum(a.t)) {
          if (to === 'int') return { t: to, ev: (f) => { const v = ev(f); return Number.isFinite(v) ? Math.trunc(v) | 0 : -2147483648; } };
          if (to === 'long') return { t: to, ev: (f) => Math.trunc(ev(f)) };
          if (to === 'char') return { t: to, ev: (f) => Math.trunc(ev(f)) & 0xffff };
          if (to === 'float') return { t: to, ev: (f) => Math.fround(ev(f)) };
          return { t: to, ev };
        }
        if (a.t === 'object') {
          return { t: to, ev: (f) => { const v = ev(f); if (to === 'string' && typeof v !== 'string') fail('InvalidCastException', 'Unable to cast object.'); return v; } };
        }
        if (isClass(a.t) && isClass(to) && derives(to, a.t)) {
          return { t: to, ev: (f) => { const v = ev(f); if (v && !derives(v.__c.name, to)) fail('InvalidCastException', `Unable to cast object of type '${v.__c.name}' to type '${to}'.`); return v; } };
        }
        throw convError(e.tok, a.t, to, null);
      }
      case 'is': {
        const a = compileExpr(e.e, ctx);
        const to = norm(e.type);
        return { t: 'bool', ev: (f) => { const v = a.ev(f); if (v === null || v === undefined) return false; if (v.__c) return derives(v.__c.name, to); if (to === 'string') return typeof v === 'string'; if (to === 'int' || to === 'double') return typeof v === 'number'; if (to === 'bool') return typeof v === 'boolean'; return a.t === to; } };
      }
      case 'as': {
        const a = compileExpr(e.e, ctx);
        const to = norm(e.type);
        return { t: to, ev: (f) => { const v = a.ev(f); if (v && v.__c) return derives(v.__c.name, to) ? v : null; return typeof v === 'string' && to === 'string' ? v : null; } };
      }
      case 'default': { const t = e.type ? norm(e.type) : 'null'; const d = defaultOf(t); return { t, ev: () => d }; }
      default: throw new CsError('cs-unsupported', e.tok, { what: e.k });
    }
  }

  function compileTarget(e, ctx) {
    let c;
    if (e.k === 'name') c = lookupName(e.name, e.tok, ctx);
    else c = compileExpr(e, ctx);
    if (!c.set) {
      if (c.local && c.local.readonly) throw new CsError('cs-foreach-assign', e.tok, { name: e.name });
      throw new CsError('cs-not-assignable', e.tok, {});
    }
    return c;
  }

  function compileAssign(e, ctx) {
    let target;
    if (J && e.value && e.value.k === 'new' && /<>$/.test(e.value.type)) {
      const tt = compileTarget(e.target, ctx).t;
      e.value.type = e.value.type.slice(0, -2) + '<' + (gen(tt) ? gen(tt).args.join(',') : '') + '>';
    }
    if (e.target.k === 'name') {
      target = lookupName(e.target.name, e.target.tok, ctx, e.op === '=');
      if (!target.set) {
        if (target.local && target.local.readonly) throw new CsError('cs-foreach-assign', e.target.tok, { name: e.target.name });
        throw new CsError('cs-not-assignable', e.target.tok, {});
      }
    } else target = compileTarget(e.target, ctx);
    let value;
    if (e.value.k === 'arrinit') {
      if (!isArr(target.t)) throw new CsError('cs-arrinit', e.value.tok, { type: target.t });
      value = compileArrInit(e.value, elemOf(target.t), ctx);
    } else value = compileExpr(e.value, ctx);
    const { set, ev } = target;
    const vev = value.ev;
    if (e.op === '=') {
      if (value.t === 'void') throw new CsError('cs-void-value', e.value.tok, {});
      expectType(value, target.t, e.value.tok, e.value);
      if (target.local) target.local.assigned = true;
      return { t: target.t, ev: (f) => { const v = vev(f); set(f, v); return v; } };
    }
    if (target.local && !target.local.assigned) throw new CsError('cs-unassigned', e.target.tok, { name: e.target.name });
    const op = e.op.slice(0, -1);
    if (op === '??') return { t: target.t, ev: (f) => { let v = ev(f); if (v === null || v === undefined) { v = vev(f); set(f, v); } return v; } };
    const fn = binaryOp(op, { t: target.t }, value, e.opTok);
    const res = fn.t;
    // compound assignment converts back to the target type (int += 1.5 is allowed)
    if (res !== target.t && !canConvert(res, target.t) && !(isNum(res) && isNum(target.t))) throw convError(e.value.tok, res, target.t);
    const back = target.t === 'int' && res !== 'int' ? (x) => Math.trunc(x) | 0 : target.t === 'char' ? (x) => x & 0xffff : (x) => x;
    const calc = fn.op;
    return { t: target.t, ev: (f) => { const v = back(calc(ev(f), vev(f))); set(f, v); return v; } };
  }

  // Returns { t, op(a, b) } for a binary operator, or throws a friendly error.
  function binaryOp(op, a, b, opTok) {
    const ta = a.t, tb = b.t;
    if (op === '+' && (ta === 'string' || tb === 'string')) return { t: 'string', op: (x, y) => toStr(x, ta) + toStr(y, tb) };
    if (['+', '-', '*', '/', '%'].includes(op)) {
      if (!isNum(ta) || !isNum(tb)) {
        throw new CsError('cs-operator', opTok, { op, a: ta, b: tb });
      }
      const t = arith(ta, tb);
      const isInt = t === 'int', isLong = t === 'long';
      switch (op) {
        case '+': return { t, op: isInt ? (x, y) => (x + y) | 0 : (x, y) => x + y };
        case '-': return { t, op: isInt ? (x, y) => (x - y) | 0 : (x, y) => x - y };
        case '*': return { t, op: isInt ? (x, y) => Math.imul(x, y) : (x, y) => x * y };
        case '/':
          if (isInt || isLong) return { t, op: (x, y) => { if (y === 0) fail('DivideByZeroException', 'Attempted to divide by zero.'); return isInt ? (Math.trunc(x / y) | 0) : Math.trunc(x / y); } };
          return { t, op: (x, y) => x / y };
        case '%':
          if (isInt || isLong) return { t, op: (x, y) => { if (y === 0) fail('DivideByZeroException', 'Attempted to divide by zero.'); return x % y; } };
          return { t, op: (x, y) => x % y };
        default: break;
      }
    }
    if (['<', '>', '<=', '>='].includes(op)) {
      if (!isNum(ta) || !isNum(tb)) throw new CsError('cs-operator', opTok, { op, a: ta, b: tb });
      const fns = { '<': (x, y) => x < y, '>': (x, y) => x > y, '<=': (x, y) => x <= y, '>=': (x, y) => x >= y };
      return { t: 'bool', op: fns[op] };
    }
    if (op === '==' || op === '!=') {
      const ok = ta === tb || (isNum(ta) && isNum(tb)) || ta === 'null' || tb === 'null' || canConvert(ta, tb) || canConvert(tb, ta);
      if (!ok) throw new CsError('cs-operator', opTok, { op, a: ta, b: tb });
      const eq = (x, y) => (x === undefined ? null : x) === (y === undefined ? null : y);
      return { t: 'bool', op: op === '==' ? eq : (x, y) => !eq(x, y) };
    }
    if (op === '&&' || op === '||') {
      if (ta !== 'bool' || tb !== 'bool') throw new CsError('cs-operator', opTok, { op, a: ta, b: tb });
      return { t: 'bool', op: null };
    }
    if (op === '&' || op === '|' || op === '^') {
      if (ta === 'bool' && tb === 'bool') return { t: 'bool', op: { '&': (x, y) => x && y, '|': (x, y) => x || y, '^': (x, y) => x !== y }[op] };
      if (INTEGRAL.has(ta) && INTEGRAL.has(tb)) return { t: arith(ta, tb), op: { '&': (x, y) => x & y, '|': (x, y) => x | y, '^': (x, y) => x ^ y }[op] };
      throw new CsError('cs-operator', opTok, { op, a: ta, b: tb });
    }
    if (op === '<<' || op === '>>') return { t: 'int', op: op === '<<' ? (x, y) => x << y : (x, y) => x >> y };
    if (op === '??') return { t: ta === 'null' ? tb : ta, op: null };
    throw new CsError('cs-operator', opTok, { op, a: ta, b: tb });
  }

  function compileBinary(e, ctx) {
    const a = compileExpr(e.a, ctx);
    const b = compileExpr(e.b, ctx);
    const res = binaryOp(e.op, a, b, e.opTok);
    const A = a.ev, B = b.ev;
    if (e.op === '&&') return { t: 'bool', ev: (f) => A(f) && B(f) };
    if (e.op === '||') return { t: 'bool', ev: (f) => A(f) || B(f) };
    if (e.op === '??') return { t: res.t, ev: (f) => { const v = A(f); return v === null || v === undefined ? B(f) : v; } };
    const op = res.op;
    if (J && (e.op === '==' || e.op === '!=') && a.t === 'string' && b.t === 'string') {
      warnings.push({ id: 'java-string-equals', tok: { line: e.opTok.line, col: e.opTok.col, endLine: e.opTok.line, endCol: e.opTok.col + 2 }, params: {} });
    }
    const out = { t: res.t, ev: (f) => op(A(f), B(f)) };
    if (a.c !== undefined && b.c !== undefined && (e.op === '/' || e.op === '%') && INTEGRAL.has(res.t) && b.c === 0) throw new CsError('division-by-zero-warn', e.opTok, {});
    return out;
  }

  // ---------- member access ----------
  function compileMember(e, ctx) {
    const objC = e.obj.k === 'name' ? lookupNameOrType(e.obj, ctx) : compileExprInner(e.obj, ctx);
    const name = e.name;
    const ntok = tokEnd(e.nameTok, name.length);
    if (objC.kind === 'type') return staticMember(objC.name, name, ntok, ctx);
    const t = objC.t;
    const ev = objC.ev;
    const props = J ? jInstanceProps(t) : instanceProps(t);
    if (props && props[name]) { const p = props[name]; return { t: p.t, ev: (f) => p.get(nullCheck(ev(f))), set: p.set ? (f, x) => p.set(nullCheck(ev(f)), x) : null }; }
    if (isClass(t)) {
      for (let c = classes.get(t); c; c = c.baseInfo) {
        const fd = c.fields.get(name);
        if (fd) {
          if (fd.isStatic) { const st = c.statics; return { t: fd.type, ev: () => st[name], set: (f, x) => { st[name] = x; } }; }
          return { t: fd.type, ev: (f) => nullCheck(ev(f))[name], set: (f, x) => { nullCheck(ev(f))[name] = x; } };
        }
        const pd = c.props.get(name);
        if (pd) return propAccess(pd, c, ev, e.nameTok, ctx);
      }
      const cands = [];
      for (let c = classes.get(t); c; c = c.baseInfo) cands.push(...c.fields.keys(), ...c.props.keys(), ...c.methods.keys());
      const m = classes.get(t).methods.has(name);
      if (m) throw new CsError('cs-method-no-call', ntok, { name });
      throw memberError(ntok, t, name, cands);
    }
    const methods = J ? jInstanceMethodNames(t) : instanceMethodNames(t);
    if (methods.includes(name)) throw new CsError('cs-method-no-call', ntok, { name });
    throw memberError(ntok, t, name, [...Object.keys(props || {}), ...methods]);
  }

  function memberError(tok, type, name, cands) {
    const sg = suggest(name, cands);
    const fix = sg ? { line: tok.line, col: tok.col, endLine: tok.line, endCol: tok.col + name.length, text: sg.s } : null;
    if (sg && sg.caseOnly) return new CsError('cs-case', tok, { name, suggestion: sg.s }, { fix });
    if (sg) return new CsError('typo-suggestion', tok, { name, suggestion: sg.s }, { fix });
    return new CsError('cs-no-member', tok, { name, type: friendly(type) });
  }

  function lookupNameOrType(e, ctx) {
    const name = e.name;
    if (!ctx.scope.find(name)) {
      if (classes.has(name) || KNOWN.includes(name) || EXCEPTIONS.has(name)) {
        // a field with the same name as a type? prefer the field
        let isField = false;
        for (let c = ctx.cls; c; c = c.baseInfo) if (c.fields.has(name) || c.props.has(name)) isField = true;
        if (!isField) return { kind: 'type', name: J && (JSTATIC_METHODS[name] || JSTATIC_PROPS[name]) ? name : norm(name), t: 'type' };
      }
      const lower = name.toLowerCase();
      const typeCase = [...KNOWN, ...classes.keys()].find((k) => k.toLowerCase() === lower && k !== name);
      if (typeCase && !ctx.scope.find(name)) {
        let isField = false;
        for (let c = ctx.cls; c; c = c.baseInfo) if (c.fields.has(name) || c.props.has(name)) isField = true;
        if (!isField) throw new CsError('cs-case', tokEnd(e.tok, name.length), { name, suggestion: typeCase }, { fix: { line: e.tok.line, col: e.tok.col, endLine: e.tok.line, endCol: e.tok.col + name.length, text: typeCase } });
      }
    }
    return lookupName(name, e.tok, ctx);
  }

  function staticMember(type, name, tok, ctx) {
    if (classes.has(type)) {
      const c = classes.get(type);
      for (let k = c; k; k = k.baseInfo) {
        const fd = k.fields.get(name);
        if (fd) {
          if (!fd.isStatic) throw new CsError('cs-instance-static', tok, { name, type });
          const st = k.statics; return { t: fd.type, ev: () => st[name], set: (f, x) => { st[name] = x; } };
        }
        const pd = k.props.get(name);
        if (pd) { if (!pd.isStatic) throw new CsError('cs-instance-static', tok, { name, type }); return propAccess(pd, k, null, tok, ctx); }
      }
      if (c.methods.has(name)) throw new CsError('cs-method-no-call', tok, { name });
      throw memberError(tok, type, name, [...c.fields.keys(), ...c.props.keys(), ...c.methods.keys()]);
    }
    const S = (J ? JSTATIC_PROPS : STATIC_PROPS)[type] || {};
    if (S[name]) return S[name];
    const methods = Object.keys((J ? JSTATIC_METHODS : STATIC_METHODS)[type] || {});
    if (methods.includes(name)) throw new CsError('cs-method-no-call', tok, { name });
    throw memberError(tok, type, name, [...Object.keys(S), ...methods]);
  }

  // ---------- indexing ----------
  function compileIndex(e, ctx) {
    const o = compileExpr(e.obj, ctx);
    const i = compileExpr(e.idx, ctx);
    const O = o.ev, I = i.ev;
    if (isArr(o.t)) {
      if (!INTEGRAL.has(i.t)) throw convError(e.idx.tok, i.t, 'int');
      const check = (arr, k) => { nullCheck(arr); if (k < 0 || k >= arr.length) fail('IndexOutOfRangeException', 'Index was outside the bounds of the array.', { index: k, length: arr.length }); };
      return { t: elemOf(o.t), ev: (f) => { const arr = O(f), k = I(f); check(arr, k); return arr[k]; }, set: (f, x) => { const arr = O(f), k = I(f); check(arr, k); arr[k] = x; } };
    }
    if (o.t === 'string') {
      if (!INTEGRAL.has(i.t)) throw convError(e.idx.tok, i.t, 'int');
      return { t: 'char', ev: (f) => { const s = nullCheck(O(f)), k = I(f); if (k < 0 || k >= s.length) fail('IndexOutOfRangeException', 'Index was outside the bounds of the array.', { index: k, length: s.length }); return s.charCodeAt(k); }, set: null, strIndex: true };
    }
    const g = gen(o.t);
    if (g && g.name === 'List') {
      if (!INTEGRAL.has(i.t)) throw convError(e.idx.tok, i.t, 'int');
      const check = (l, k) => { nullCheck(l); if (k < 0 || k >= l.items.length) fail('ArgumentOutOfRangeException', 'Index was out of range. Must be non-negative and less than the size of the collection.', { index: k, length: l.items.length }); };
      return { t: g.args[0], ev: (f) => { const l = O(f), k = I(f); check(l, k); return l.items[k]; }, set: (f, x) => { const l = O(f), k = I(f); check(l, k); l.items[k] = x; } };
    }
    if (g && g.name === 'Dictionary') {
      expectType(i, g.args[0], e.idx.tok, e.idx);
      return {
        t: g.args[1],
        ev: (f) => { const d = nullCheck(O(f)), k = I(f); if (!d.map.has(k)) fail('KeyNotFoundException', `The given key '${toStr(k, g.args[0])}' was not present in the dictionary.`, { key: toStr(k, g.args[0]) }); return d.map.get(k); },
        set: (f, x) => { const d = nullCheck(O(f)); const k = I(f); if (!d.map.has(k)) d.ver++; d.map.set(k, x); },
      };
    }
    throw new CsError('cs-no-index', e.obj.tok, { type: o.t });
  }

  // ---------- new ----------
  function compileNew(e, ctx) {
    const type = norm(e.type);
    const args = e.args.map((a) => compileArg(a, ctx));
    const g = gen(type);
    if (g && g.name === 'List') {
      if (!g.args.every(isKnownType)) throw new CsError('cs-unknown-type', e.tok, { name: g.args.join(',') });
      const T = g.args[0];
      let fromEv = null;
      if (args.length === 1 && INTEGRAL.has(args[0].t)) fromEv = null; // capacity
      else if (args.length === 1) { const a = args[0]; if (!(isArr(a.t) || gen(a.t))) throw convError(e.tok, a.t, type); fromEv = a.ev; }
      const init = (e.init || []).map((it) => { if (!it.e) throw new CsError('cs-unsupported', e.tok, { what: 'this initializer' }); return expectType(compileExpr(it.e, ctx), T, it.e.tok, it.e).ev; });
      return { t: type, ev: (f) => { const src = fromEv ? fromEv(f) : null; const l = new CsList(src ? [...(Array.isArray(src) ? src : src.items)] : []); for (const it of init) l.items.push(it(f)); return l; } };
    }
    if (g && g.name === 'Dictionary') {
      const [K, V] = g.args;
      const init = (e.init || []).map((it) => {
        if (it.kv) return [expectType(compileExpr(it.kv[0], ctx), K, it.tok).ev, expectType(compileExpr(it.kv[1], ctx), V, it.tok).ev];
        throw new CsError('cs-unsupported', e.tok, { what: 'this initializer' });
      });
      return { t: type, ev: (f) => { const d = new CsDict(); for (const [k, v] of init) d.map.set(k(f), v(f)); return d; } };
    }
    if (type === 'Random') return { t: 'Random', ev: () => new CsRandom() };
    if (J && type === 'Scanner') {
      if (args.length !== 1 || args[0].t !== 'InputStream') throw new CsError('java-scanner-in', e.tok, {});
      return { t: 'Scanner', ev: () => makeScanner() };
    }
    if (EXCEPTIONS.has(type)) {
      const msg = args[0] ? args[0].ev : null;
      return { t: type, ev: (f) => exObj(type, msg ? msg(f) : `Exception of type 'System.${type}' was thrown.`) };
    }
    if (type === 'string') {
      // new string(chars)  or  new string('*', 5)
      if (args.length === 1 && args[0].t === 'char[]') { const A = args[0].ev; return { t: 'string', ev: (f) => String.fromCharCode(...nullCheck(A(f))) }; }
      if (args.length === 2 && args[0].t === 'char' && INTEGRAL.has(args[1].t)) { const C = args[0].ev, N = args[1].ev; return { t: 'string', ev: (f) => String.fromCharCode(C(f)).repeat(Math.max(0, N(f))) }; }
      throw new CsError('cs-unsupported', e.tok, { what: 'this kind of new string(...)' });
    }
    if (classes.has(type)) {
      const info = classes.get(type);
      const k = info.ctors.length ? pickOverload(info.ctors, args, e.tok, type) : null;
      if (!k && args.length) throw new CsError('too-many-args', e.tok, { func: type });
      const evs = k ? argEvs(k, args, ctx) : [];
      // new Person { Name = "Ali", Age = 20 }
      const inits = (e.init || []).map((it) => {
        if (!it.prop) throw new CsError('cs-unsupported', e.tok, { what: 'this initializer' });
        let member = null, owner = null;
        for (let c = info; c && !member; c = c.baseInfo) { member = c.fields.get(it.prop) || c.props.get(it.prop); owner = c; }
        if (!member || member.isStatic) throw memberError(tokEnd(it.tok, it.prop.length), type, it.prop, [...info.fields.keys(), ...info.props.keys()]);
        const v = expectType(compileExpr(it.e, ctx), member.type, it.e.tok, it.e).ev;
        const setter = member.set && !member.auto ? getAccessor(member, owner, 'set') : null;
        const name = it.prop;
        return setter ? (f, o) => { callUser(setter, o, [v(f)]); } : (f, o) => { o[name] = v(f); };
      });
      return {
        t: type,
        ev: (f) => {
          const o = newObject(info);
          if (k) callCtor(k, o, evs.map((x) => x(f)));
          for (const it of inits) it(f, o);
          return o;
        },
      };
    }
    throw nameError(tokEnd(e.tok, 3), type, [...KNOWN, ...classes.keys()], 'cs-unknown-type');
  }

  // ---------- calls ----------
  function compileArg(a, ctx) {
    if (a.mod === 'out' || a.mod === 'ref') {
      if (a.declType) {
        const dt = norm(a.declType);
        const v = declareLocal(ctx, a.name, dt, a.tok, true);
        const slot = v.slot;
        return { t: dt, out: true, declVar: v, ev: (f) => ({ get: () => f[slot], set: (x) => { f[slot] = x; } }), refTarget: { t: dt, set: (f, x) => { f[slot] = x; } } };
      }
      const target = a.e.k === 'name' ? lookupName(a.e.name, a.e.tok, ctx, a.mod === 'out') : compileTarget(a.e, ctx);
      if (!target.set) throw new CsError('cs-not-assignable', a.e.tok, {});
      if (target.local) target.local.assigned = true;
      return { t: target.t, out: true, ev: (f) => ({ get: () => target.ev(f), set: (x) => target.set(f, x) }), refTarget: target };
    }
    const c = compileExpr(a.e, ctx);
    return { ...c, tok: a.e.tok, ast: a.e };
  }

  function pickOverload(cands, args, tok, name) {
    const byCount = cands.filter((m) => args.length <= m.params.length && args.length >= m.params.filter((p) => !p.def).length);
    if (!byCount.length) {
      const counts = cands.map((m) => m.params.length);
      throw new CsError(args.length < Math.min(...counts) ? 'too-few-args' : 'too-many-args', tok, { func: name });
    }
    for (const m of byCount) {
      if (args.every((a, i) => canConvert(a.t, m.params[i].type) || (a.c !== undefined && a.t === 'int' && m.params[i].type === 'char'))) return m;
    }
    const m = byCount[0];
    const bad = args.findIndex((a, i) => !canConvert(a.t, m.params[i].type));
    throw convError(args[bad].tok || tok, args[bad].t, m.params[bad].type, args[bad].ast);
  }

  function argEvs(m, args, ctx) {
    const evs = args.map((a) => a.ev);
    for (let i = args.length; i < m.params.length; i++) {
      const d = compileExpr(m.params[i].def, ctx);
      evs.push(d.ev);
    }
    return evs;
  }

  function compileCall(e, ctx) {
    const fn = e.fn;
    const args = e.args.map((a) => compileArg(a, ctx));
    const argTypes = args.map((a) => a.t);
    // Foo(...) — a method of this class
    if (fn.k === 'name') {
      const name = fn.name;
      const cands = [];
      for (let c = ctx.cls; c; c = c.baseInfo) if (c.methods.has(name)) cands.push(...c.methods.get(name));
      const top = classes.get('__top');
      if (!cands.length && top && top.methods.has(name)) cands.push(...top.methods.get(name));
      if (!cands.length) {
        if (ctx.scope.find(name)) throw new CsError('cs-not-method', tokEnd(fn.tok, name.length), { name });
        const all = [];
        for (let c = ctx.cls; c; c = c.baseInfo) all.push(...c.methods.keys());
        if (top) all.push(...top.methods.keys());
        const sg = suggest(name, all.filter((n) => !n.startsWith('__')));
        if (sg) return nameErrorThrow(fn.tok, name, sg);
        throw new CsError('undeclared-function', tokEnd(fn.tok, name.length), { name });
      }
      const m = pickOverload(cands, args, fn.tok, name);
      if (!m.isStatic && ctx.isStatic && m.cls !== classes.get('__top')) throw new CsError('cs-static-instance', tokEnd(fn.tok, name.length), { name });
      const evs = argEvs(m, args, ctx);
      const isStatic = m.isStatic;
      return { t: m.ret, ev: (f) => callUser(m, isStatic ? null : f.self, evs.map((x) => x(f))) };
    }
    if (fn.k !== 'member') throw new CsError('cs-not-method', fn.tok, { name: '' });
    const name = fn.name;
    const ntok = tokEnd(fn.nameTok, name.length);
    const objC = fn.obj.k === 'name' ? lookupNameOrType(fn.obj, ctx) : compileExprInner(fn.obj, ctx);
    if (objC.kind === 'type') {
      const type = objC.name;
      if (classes.has(type)) {
        const info = classes.get(type);
        const cands = [];
        for (let c = info; c; c = c.baseInfo) if (c.methods.has(name)) cands.push(...c.methods.get(name));
        if (!cands.length) throw memberError(ntok, type, name, [...info.methods.keys()].filter((n) => !n.startsWith('__')));
        const m = pickOverload(cands, args, fn.nameTok, name);
        if (!m.isStatic) throw new CsError('cs-instance-static', ntok, { name, type });
        const evs = argEvs(m, args, ctx);
        return { t: m.ret, ev: (f) => callUser(m, null, evs.map((x) => x(f))) };
      }
      const table = (J ? JSTATIC_METHODS : STATIC_METHODS)[type] || {};
      const impl = table[name];
      if (!impl) throw memberError(ntok, type, name, [...Object.keys(table), ...Object.keys((J ? JSTATIC_PROPS : STATIC_PROPS)[type] || {})]);
      return impl(args, { tok: fn.nameTok, argTypes, ctx, call: e });
    }
    // instance call
    const t = objC.t;
    const O = objC.ev;
    if (objC.isBase || isClass(t)) {
      const info = classes.get(t);
      const cands = [];
      for (let c = info; c; c = c.baseInfo) if (c.methods.has(name)) cands.push(...c.methods.get(name));
      if (cands.length) {
        const m = pickOverload(cands, args, fn.nameTok, name);
        const evs = argEvs(m, args, ctx);
        if (objC.isBase) return { t: m.ret, ev: (f) => { const self = f.self; const fr = new Array(m.nslots); fr.self = self; const vals = evs.map((x) => x(f)); for (let i = 0; i < vals.length; i++) fr[i] = vals[i]; const s = m.code(fr); return s === RET ? fr.rv : undefined; } };
        return { t: m.ret, ev: (f) => callUser(m, m.isStatic ? null : nullCheck(O(f)), evs.map((x) => x(f))) };
      }
      if (name === (J ? 'toString' : 'ToString') && !args.length) return { t: 'string', ev: (f) => toStr(nullCheck(O(f)), t) };
      if (name === (J ? 'equals' : 'Equals') && args.length === 1) return { t: 'bool', ev: (f) => nullCheck(O(f)) === args[0].ev(f) };
      if (J && name === 'hashCode' && !args.length) return { t: 'int', ev: (f) => parseInt(javaHash(nullCheck(O(f))), 16) | 0 };
      if (name === 'GetType') throw new CsError('cs-unsupported', ntok, { what: 'GetType()' });
      const cand = [];
      for (let c = info; c; c = c.baseInfo) cand.push(...c.methods.keys(), ...c.fields.keys(), ...c.props.keys());
      throw memberError(ntok, t, name, [...cand.filter((n) => !n.startsWith('__')), ...(J ? ['toString', 'equals'] : ['ToString', 'Equals'])]);
    }
    const impl = J ? jInstanceMethod(t, name) : instanceMethod(t, name);
    if (!impl) throw memberError(ntok, t, name, J ? [...jInstanceMethodNames(t), ...Object.keys(jInstanceProps(t) || {})] : [...instanceMethodNames(t), ...Object.keys(instanceProps(t) || {})]);
    return impl(O, args, { tok: fn.nameTok, argTypes, objType: t, ctx });
  }

  function nameErrorThrow(tok, name, sg) {
    const fix = { line: tok.line, col: tok.col, endLine: tok.line, endCol: tok.col + name.length, text: sg.s };
    throw new CsError(sg.caseOnly ? 'cs-case' : 'typo-suggestion', tokEnd(tok, name.length), { name, suggestion: sg.s }, { fix });
  }

  // ================================================================ built-in library
  function needArgs(args, n, tok, name, max = n) {
    if (args.length < n) throw new CsError('too-few-args', tok, { func: name });
    if (args.length > max) throw new CsError('too-many-args', tok, { func: name });
  }
  function needType(a, to, name) { if (!canConvert(a.t, to)) throw convError(a.tok, a.t, to, a.ast); }

  const write = (args, info, nl) => {
    if (!args.length) return { t: 'void', ev: () => { rt.out(nl ? '\n' : ''); } };
    if (args[0].t === 'void') throw new CsError('cs-void-value', args[0].tok, {});
    if (args.length > 1 && args[0].t === 'string') {
      const F = args[0].ev, rest = args.slice(1), evs = rest.map((a) => a.ev), ts = rest.map((a) => a.t);
      return { t: 'void', ev: (f) => { rt.out(composite(F(f), evs.map((e) => e(f)), ts) + (nl ? '\n' : '')); } };
    }
    if (args.length > 1) throw new CsError('cs-write-args', info.tok, { func: nl ? 'WriteLine' : 'Write' });
    const A = args[0].ev, t = args[0].t;
    return { t: 'void', ev: (f) => { rt.out(toStr(A(f), t) + (nl ? '\n' : '')); } };
  };

  const mathNum = (fn, outT) => (args, info) => {
    args.forEach((a) => { if (!isNum(a.t)) throw convError(a.tok, a.t, 'double', a.ast); });
    const evs = args.map((a) => a.ev);
    const t = outT || args.map((a) => a.t).reduce(arith);
    return { t, ev: (f) => fn(...evs.map((e) => e(f))) };
  };

  const parseFn = (target) => (args, info) => {
    needArgs(args, 1, info.tok, `${target}.Parse`);
    needType(args[0], 'string');
    const A = args[0].ev;
    return { t: target, ev: (f) => (target === 'int' || target === 'long' ? parseIntCs(A(f), target) : target === 'bool' ? parseBool(A(f)) : parseDoubleCs(A(f))) };
  };
  const tryParseFn = (target) => (args, info) => {
    needArgs(args, 2, info.tok, `${target}.TryParse`);
    needType(args[0], 'string');
    if (!args[1].out) throw new CsError('cs-out-needed', args[1].tok || info.tok, { func: `${target}.TryParse` });
    if (args[1].declVar && args[1].t === 'var') args[1].declVar.type = target;
    else if (args[1].t !== target && args[1].t !== 'var') throw convError(info.tok, target, args[1].t);
    if (args[1].declVar) args[1].declVar.type = target;
    const A = args[0].ev, R = args[1].ev;
    return {
      t: 'bool',
      ev: (f) => {
        const ref = R(f);
        try { ref.set(target === 'int' || target === 'long' ? parseIntCs(A(f), target) : parseDoubleCs(A(f))); return true; } catch (err) { if (err instanceof CsThrow) { ref.set(0); return false; } throw err; }
      },
    };
  };
  function parseBool(s) { const v = String(s).trim().toLowerCase(); if (v === 'true') return true; if (v === 'false') return false; return fail('FormatException', `String '${s}' was not recognized as a valid Boolean.`, { value: s, target: 'bool' }); }

  const toInt32 = (outT) => (args, info) => {
    needArgs(args, 1, info.tok, 'Convert.ToInt32');
    const a = args[0], A = a.ev;
    if (a.t === 'string') return { t: outT, ev: (f) => parseIntCs(A(f), outT) };
    if (FLOATING.has(a.t)) return { t: outT, ev: (f) => roundEven(A(f)) };
    if (a.t === 'bool') return { t: outT, ev: (f) => (A(f) ? 1 : 0) };
    return { t: outT, ev: A };
  };

  const STATIC_METHODS = {
    Console: {
      WriteLine: (a, i) => write(a, i, true),
      Write: (a, i) => write(a, i, false),
      ReadLine: (a, i) => { needArgs(a, 0, i.tok, 'ReadLine'); return { t: 'string', ev: () => rt.readLine() }; },
      ReadKey: () => ({ t: 'object', ev: () => { rt.readLine(); return null; } }),
      Read: () => ({ t: 'int', ev: () => { const l = rt.readLine(); return l ? l.charCodeAt(0) : -1; } }),
      Clear: () => ({ t: 'void', ev: () => {} }),
      ResetColor: () => ({ t: 'void', ev: () => {} }),
      Beep: () => ({ t: 'void', ev: () => {} }),
    },
    Math: {
      Abs: mathNum(Math.abs), Max: mathNum(Math.max), Min: mathNum(Math.min),
      Pow: mathNum(Math.pow, 'double'), Sqrt: mathNum(Math.sqrt, 'double'), Cbrt: mathNum(Math.cbrt, 'double'),
      Floor: mathNum(Math.floor, 'double'), Ceiling: mathNum(Math.ceil, 'double'), Truncate: mathNum(Math.trunc, 'double'),
      Round: (a, i) => { const r = mathNum((x, d) => roundEven(x, d || 0), 'double')(a, i); return r; },
      Sign: mathNum(Math.sign, 'int'), Log: mathNum(Math.log, 'double'), Log10: mathNum(Math.log10, 'double'), Log2: mathNum(Math.log2, 'double'), Exp: mathNum(Math.exp, 'double'),
      Sin: mathNum(Math.sin, 'double'), Cos: mathNum(Math.cos, 'double'), Tan: mathNum(Math.tan, 'double'),
      Clamp: mathNum((x, lo, hi) => Math.min(Math.max(x, lo), hi)),
    },
    Convert: {
      ToInt32: toInt32('int'), ToInt64: toInt32('long'), ToInt16: toInt32('int'),
      ToDouble: (a, i) => { needArgs(a, 1, i.tok, 'Convert.ToDouble'); const A = a[0].ev; return { t: 'double', ev: a[0].t === 'string' ? (f) => parseDoubleCs(A(f)) : a[0].t === 'bool' ? (f) => (A(f) ? 1 : 0) : A }; },
      ToDecimal: (a, i) => { needArgs(a, 1, i.tok, 'Convert.ToDecimal'); const A = a[0].ev; return { t: 'decimal', ev: a[0].t === 'string' ? (f) => parseDoubleCs(A(f)) : A }; },
      ToSingle: (a, i) => { needArgs(a, 1, i.tok, 'Convert.ToSingle'); const A = a[0].ev; return { t: 'float', ev: a[0].t === 'string' ? (f) => parseDoubleCs(A(f)) : A }; },
      ToString: (a, i) => { needArgs(a, 1, i.tok, 'Convert.ToString'); const A = a[0].ev, t = a[0].t; return { t: 'string', ev: (f) => toStr(A(f), t) }; },
      ToBoolean: (a, i) => { needArgs(a, 1, i.tok, 'Convert.ToBoolean'); const A = a[0].ev; return { t: 'bool', ev: a[0].t === 'string' ? (f) => parseBool(A(f)) : (f) => !!A(f) }; },
      ToChar: (a, i) => { needArgs(a, 1, i.tok, 'Convert.ToChar'); const A = a[0].ev; return { t: 'char', ev: a[0].t === 'string' ? (f) => { const s = A(f); if (!s || s.length !== 1) fail('FormatException', 'String must be exactly one character long.', { value: s, target: 'char' }); return s.charCodeAt(0); } : A }; },
    },
    int: { Parse: parseFn('int'), TryParse: tryParseFn('int') },
    long: { Parse: parseFn('long'), TryParse: tryParseFn('long') },
    double: { Parse: parseFn('double'), TryParse: tryParseFn('double') },
    float: { Parse: parseFn('float'), TryParse: tryParseFn('float') },
    decimal: { Parse: parseFn('decimal'), TryParse: tryParseFn('decimal') },
    bool: { Parse: parseFn('bool') },
    char: {
      IsDigit: charTest((c) => c >= 48 && c <= 57), IsLetter: charTest((c) => /\p{L}/u.test(String.fromCharCode(c))),
      IsLetterOrDigit: charTest((c) => /[\p{L}\d]/u.test(String.fromCharCode(c))), IsUpper: charTest((c) => /\p{Lu}/u.test(String.fromCharCode(c))),
      IsLower: charTest((c) => /\p{Ll}/u.test(String.fromCharCode(c))), IsWhiteSpace: charTest((c) => /\s/.test(String.fromCharCode(c))),
      IsPunctuation: charTest((c) => /\p{P}/u.test(String.fromCharCode(c))),
      ToUpper: charMap((s) => s.toUpperCase()), ToLower: charMap((s) => s.toLowerCase()),
      GetNumericValue: (a) => { const A = a[0].ev; return { t: 'double', ev: (f) => { const c = A(f); return c >= 48 && c <= 57 ? c - 48 : -1; } }; },
      Parse: (a) => { const A = a[0].ev; return { t: 'char', ev: (f) => { const s = A(f); if (!s || s.length !== 1) fail('FormatException', 'String must be exactly one character long.', { value: s, target: 'char' }); return s.charCodeAt(0); } }; },
    },
    string: {
      Join: (a, i) => {
        needArgs(a, 2, i.tok, 'string.Join', 99);
        const S = a[0].ev, st = a[0].t;
        if (a.length === 2 && (isArr(a[1].t) || gen(a[1].t))) {
          const A = a[1].ev, et = isArr(a[1].t) ? elemOf(a[1].t) : gen(a[1].t).args[0];
          return { t: 'string', ev: (f) => { const v = nullCheck(A(f)); const items = Array.isArray(v) ? v : v.items; return items.map((x) => toStr(x, et)).join(toStr(S(f), st)); } };
        }
        const rest = a.slice(1);
        return { t: 'string', ev: (f) => rest.map((x) => toStr(x.ev(f), x.t)).join(toStr(S(f), st)) };
      },
      IsNullOrEmpty: (a) => { const A = a[0].ev; return { t: 'bool', ev: (f) => { const s = A(f); return s === null || s === undefined || s === ''; } }; },
      IsNullOrWhiteSpace: (a) => { const A = a[0].ev; return { t: 'bool', ev: (f) => { const s = A(f); return s === null || s === undefined || s.trim() === ''; } }; },
      Concat: (a) => ({ t: 'string', ev: (f) => a.map((x) => toStr(x.ev(f), x.t)).join('') }),
      Format: (a, i) => { needArgs(a, 1, i.tok, 'string.Format', 99); const F = a[0].ev, rest = a.slice(1); return { t: 'string', ev: (f) => composite(F(f), rest.map((x) => x.ev(f)), rest.map((x) => x.t)) }; },
      Compare: (a) => { const A = a[0].ev, B = a[1].ev; return { t: 'int', ev: (f) => cmpStr(A(f), B(f)) }; },
      Equals: (a) => { const A = a[0].ev, B = a[1].ev; return { t: 'bool', ev: (f) => A(f) === B(f) }; },
    },
    Array: {
      Sort: (a, i) => { needArgs(a, 1, i.tok, 'Array.Sort'); const A = a[0].ev, et = isArr(a[0].t) ? elemOf(a[0].t) : 'object'; return { t: 'void', ev: (f) => { nullCheck(A(f)).sort(et === 'string' ? cmpStr : (x, y) => x - y); } }; },
      Reverse: (a, i) => { needArgs(a, 1, i.tok, 'Array.Reverse'); const A = a[0].ev; return { t: 'void', ev: (f) => { nullCheck(A(f)).reverse(); } }; },
      IndexOf: (a, i) => { needArgs(a, 2, i.tok, 'Array.IndexOf'); const A = a[0].ev, B = a[1].ev; return { t: 'int', ev: (f) => nullCheck(A(f)).indexOf(B(f)) }; },
      Fill: (a) => { const A = a[0].ev, B = a[1].ev; return { t: 'void', ev: (f) => { nullCheck(A(f)).fill(B(f)); } }; },
      Clear: (a) => { const A = a[0].ev, et = isArr(a[0].t) ? elemOf(a[0].t) : 'object'; return { t: 'void', ev: (f) => { nullCheck(A(f)).fill(defaultOf(et)); } }; },
    },
  };
  STATIC_METHODS.String = STATIC_METHODS.string;
  STATIC_METHODS.Char = STATIC_METHODS.char;
  STATIC_METHODS.Int32 = STATIC_METHODS.int;
  STATIC_METHODS.Double = STATIC_METHODS.double;
  STATIC_METHODS.Boolean = STATIC_METHODS.bool;

  function charTest(fn) { return (a, i) => { needArgs(a, 1, i.tok, 'char'); needType(a[0], 'char'); const A = a[0].ev; return { t: 'bool', ev: (f) => fn(A(f)) }; }; }
  function charMap(fn) { return (a, i) => { needArgs(a, 1, i.tok, 'char'); needType(a[0], 'char'); const A = a[0].ev; return { t: 'char', ev: (f) => fn(String.fromCharCode(A(f))).charCodeAt(0) }; }; }

  const STATIC_PROPS = {
    Math: { PI: { t: 'double', ev: () => Math.PI }, E: { t: 'double', ev: () => Math.E } },
    int: { MaxValue: { t: 'int', ev: () => 2147483647 }, MinValue: { t: 'int', ev: () => -2147483648 } },
    long: { MaxValue: { t: 'long', ev: () => Number.MAX_SAFE_INTEGER }, MinValue: { t: 'long', ev: () => Number.MIN_SAFE_INTEGER } },
    double: { MaxValue: { t: 'double', ev: () => Number.MAX_VALUE }, MinValue: { t: 'double', ev: () => -Number.MAX_VALUE }, PositiveInfinity: { t: 'double', ev: () => Infinity }, NegativeInfinity: { t: 'double', ev: () => -Infinity }, NaN: { t: 'double', ev: () => NaN }, Epsilon: { t: 'double', ev: () => 5e-324 } },
    string: { Empty: { t: 'string', ev: () => '' } },
    Console: {
      ForegroundColor: { t: 'ConsoleColor', ev: () => 'Gray', set: () => {} },
      BackgroundColor: { t: 'ConsoleColor', ev: () => 'Black', set: () => {} },
      Title: { t: 'string', ev: () => '', set: () => {} },
    },
    ConsoleColor: Object.fromEntries(['Black', 'Blue', 'Cyan', 'DarkBlue', 'DarkCyan', 'DarkGray', 'DarkGreen', 'DarkMagenta', 'DarkRed', 'DarkYellow', 'Gray', 'Green', 'Magenta', 'Red', 'White', 'Yellow'].map((c) => [c, { t: 'ConsoleColor', ev: () => c }])),
  };
  STATIC_PROPS.String = STATIC_PROPS.string;
  STATIC_PROPS.Int32 = STATIC_PROPS.int;
  STATIC_PROPS.Double = STATIC_PROPS.double;

  // ---- instance properties (Length, Count, Key, Message...) ----
  function instanceProps(t) {
    if (t === 'string') return { Length: { t: 'int', get: (s) => s.length } };
    if (isArr(t)) return { Length: { t: 'int', get: (a) => a.length } };
    const g = gen(t);
    if (g && g.name === 'List') return { Count: { t: 'int', get: (l) => l.items.length }, Capacity: { t: 'int', get: (l) => l.items.length } };
    if (g && g.name === 'Dictionary') return { Count: { t: 'int', get: (d) => d.map.size }, Keys: { t: `List<${g.args[0]}>`, get: (d) => new CsList([...d.map.keys()]) }, Values: { t: `List<${g.args[1]}>`, get: (d) => new CsList([...d.map.values()]) } };
    if (g && g.name === 'KeyValuePair') return { Key: { t: g.args[0], get: (kv) => kv.k }, Value: { t: g.args[1], get: (kv) => kv.v } };
    if (EXCEPTIONS.has(t)) return { Message: { t: 'string', get: (e) => e.message } };
    return null;
  }

  function instanceMethodNames(t) {
    if (t === 'string') return Object.keys(STRING_M);
    if (isArr(t)) return ['Sum', 'Max', 'Min', 'Average', 'Contains', 'Count', 'ToList', 'ToString'];
    const g = gen(t);
    if (g && g.name === 'List') return [...Object.keys(LIST_M), 'Sum', 'Max', 'Min', 'Average'];
    if (g && g.name === 'Dictionary') return Object.keys(DICT_M);
    if (t === 'Random') return ['Next', 'NextDouble'];
    return ['ToString', 'Equals', 'CompareTo'];
  }

  function cmpStr(a, b) { return a === b ? 0 : (a === null ? -1 : b === null ? 1 : a.localeCompare(b, 'en', { sensitivity: 'variant' }) < 0 ? -1 : 1); }
  const str = (fn, t, n = [0, 9]) => (O, a, info) => {
    if (a.length < n[0] || a.length > n[1]) throw new CsError(a.length < n[0] ? 'too-few-args' : 'too-many-args', info.tok, { func: info.name || '' });
    const evs = a.map((x) => x.ev), ts = a.map((x) => x.t);
    return { t, ev: (f) => fn(nullCheck(O(f)), evs.map((e) => e(f)), ts) };
  };
  const asText = (v, t) => (t === 'char' ? String.fromCharCode(v) : v);
  const STRING_M = {
    ToUpper: str((s) => s.toUpperCase(), 'string', [0, 0]), ToLower: str((s) => s.toLowerCase(), 'string', [0, 0]),
    ToUpperInvariant: str((s) => s.toUpperCase(), 'string', [0, 0]), ToLowerInvariant: str((s) => s.toLowerCase(), 'string', [0, 0]),
    Trim: str((s) => s.trim(), 'string', [0, 1]), TrimStart: str((s) => s.trimStart(), 'string', [0, 1]), TrimEnd: str((s) => s.trimEnd(), 'string', [0, 1]),
    Contains: str((s, [x], [t]) => s.includes(asText(x, t)), 'bool', [1, 1]),
    StartsWith: str((s, [x], [t]) => s.startsWith(asText(x, t)), 'bool', [1, 1]), EndsWith: str((s, [x], [t]) => s.endsWith(asText(x, t)), 'bool', [1, 1]),
    IndexOf: str((s, [x, st], [t]) => s.indexOf(asText(x, t), st || 0), 'int', [1, 2]), LastIndexOf: str((s, [x], [t]) => s.lastIndexOf(asText(x, t)), 'int', [1, 1]),
    Substring: str((s, [a, n]) => {
      if (a < 0 || a > s.length) fail('ArgumentOutOfRangeException', 'startIndex cannot be larger than length of string.', { index: a, length: s.length });
      if (n !== undefined && (n < 0 || a + n > s.length)) fail('ArgumentOutOfRangeException', 'Index and length must refer to a location within the string.', { index: a + n, length: s.length });
      return n === undefined ? s.slice(a) : s.substr(a, n);
    }, 'string', [1, 2]),
    Replace: str((s, [a, b], [ta, tb]) => s.split(asText(a, ta)).join(asText(b, tb) ?? ''), 'string', [2, 2]),
    Split: str((s, seps, ts) => (seps.length ? s.split(new RegExp(seps.map((x, k) => String(asText(x, ts[k])).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'))) : s.split(/\s/)), 'string[]', [0, 3]),
    ToCharArray: str((s) => Array.from(s, (c) => c.charCodeAt(0)), 'char[]', [0, 0]),
    Equals: str((s, [x]) => s === x, 'bool', [1, 1]), CompareTo: str((s, [x]) => cmpStr(s, x), 'int', [1, 1]),
    PadLeft: str((s, [n, c], [, tc]) => s.padStart(n, c === undefined ? ' ' : asText(c, tc)), 'string', [1, 2]),
    PadRight: str((s, [n, c], [, tc]) => s.padEnd(n, c === undefined ? ' ' : asText(c, tc)), 'string', [1, 2]),
    Insert: str((s, [i, x]) => s.slice(0, i) + x + s.slice(i), 'string', [2, 2]),
    Remove: str((s, [i, n]) => (n === undefined ? s.slice(0, i) : s.slice(0, i) + s.slice(i + n)), 'string', [1, 2]),
    ToString: str((s) => s, 'string', [0, 0]),
  };
  const lst = (fn, t, n = [0, 9]) => (O, a, info) => {
    if (a.length < n[0] || a.length > n[1]) throw new CsError(a.length < n[0] ? 'too-few-args' : 'too-many-args', info.tok, { func: '' });
    const g = gen(info.objType);
    if (g && (info.name === 'Add' || info.name === 'Insert' || info.name === 'Remove' || info.name === 'Contains' || info.name === 'IndexOf')) {
      const vi = info.name === 'Insert' ? 1 : 0;
      if (a[vi]) needType(a[vi], g.args[0]);
    }
    const evs = a.map((x) => x.ev);
    return { t: typeof t === 'function' ? t(info.objType) : t, ev: (f) => fn(nullCheck(O(f)), evs.map((e) => e(f)), info.objType) };
  };
  const LIST_M = {
    Add: lst((l, [x]) => { l.items.push(x); l.ver++; }, 'void', [1, 1]),
    AddRange: lst((l, [x]) => { l.items.push(...(Array.isArray(x) ? x : x.items)); l.ver++; }, 'void', [1, 1]),
    Insert: lst((l, [i, x]) => { if (i < 0 || i > l.items.length) fail('ArgumentOutOfRangeException', 'Index must be within the bounds of the List.', { index: i, length: l.items.length }); l.items.splice(i, 0, x); l.ver++; }, 'void', [2, 2]),
    Remove: lst((l, [x]) => { const i = l.items.indexOf(x); if (i < 0) return false; l.items.splice(i, 1); l.ver++; return true; }, 'bool', [1, 1]),
    RemoveAt: lst((l, [i]) => { if (i < 0 || i >= l.items.length) fail('ArgumentOutOfRangeException', 'Index was out of range.', { index: i, length: l.items.length }); l.items.splice(i, 1); l.ver++; }, 'void', [1, 1]),
    Contains: lst((l, [x]) => l.items.includes(x), 'bool', [1, 1]),
    IndexOf: lst((l, [x]) => l.items.indexOf(x), 'int', [1, 1]),
    Clear: lst((l) => { l.items.length = 0; l.ver++; }, 'void', [0, 0]),
    Sort: lst((l, a, t) => { l.items.sort(gen(t).args[0] === 'string' ? cmpStr : (x, y) => x - y); l.ver++; }, 'void', [0, 0]),
    Reverse: lst((l) => { l.items.reverse(); l.ver++; }, 'void', [0, 0]),
    ToArray: lst((l) => [...l.items], (t) => gen(t).args[0] + '[]', [0, 0]),
    ToString: lst((l, a, t) => clrName(t), 'string', [0, 0]),
  };
  const DICT_M = {
    Add: lst((d, [k, v], t) => { if (d.map.has(k)) fail('ArgumentException', `An item with the same key has already been added. Key: ${toStr(k, gen(t).args[0])}`); d.map.set(k, v); d.ver++; }, 'void', [2, 2]),
    ContainsKey: lst((d, [k]) => d.map.has(k), 'bool', [1, 1]),
    ContainsValue: lst((d, [v]) => [...d.map.values()].includes(v), 'bool', [1, 1]),
    Remove: lst((d, [k]) => { const had = d.map.delete(k); if (had) d.ver++; return had; }, 'bool', [1, 1]),
    Clear: lst((d) => { d.map.clear(); d.ver++; }, 'void', [0, 0]),
    TryGetValue: (O, a, info) => {
      needArgs(a, 2, info.tok, 'TryGetValue');
      if (!a[1].out) throw new CsError('cs-out-needed', info.tok, { func: 'TryGetValue' });
      const g = gen(info.objType);
      if (a[1].declVar && a[1].declVar.type === 'var') a[1].declVar.type = g.args[1];
      const K = a[0].ev, R = a[1].ev;
      return { t: 'bool', ev: (f) => { const d = nullCheck(O(f)), k = K(f), ref = R(f); if (d.map.has(k)) { ref.set(d.map.get(k)); return true; } ref.set(defaultOf(g.args[1])); return false; } };
    },
  };
  const linq = (name, et) => (O, a, info) => {
    const isList = !isArr(info.objType);
    const items = (v) => (isList ? nullCheck(v).items : nullCheck(v));
    const t = et;
    const B = a[0] ? a[0].ev : null;
    switch (name) {
      case 'Sum': return { t: t === 'char' ? 'int' : t, ev: (f) => items(O(f)).reduce((s, x) => s + x, 0) };
      case 'Max': return { t, ev: (f) => { const it = items(O(f)); if (!it.length) fail('InvalidOperationException', 'Sequence contains no elements'); return it.reduce((m, x) => (x > m ? x : m)); } };
      case 'Min': return { t, ev: (f) => { const it = items(O(f)); if (!it.length) fail('InvalidOperationException', 'Sequence contains no elements'); return it.reduce((m, x) => (x < m ? x : m)); } };
      case 'Average': return { t: 'double', ev: (f) => { const it = items(O(f)); if (!it.length) fail('InvalidOperationException', 'Sequence contains no elements'); return it.reduce((s, x) => s + x, 0) / it.length; } };
      case 'Contains': return { t: 'bool', ev: (f) => items(O(f)).includes(B(f)) };
      case 'Count': return { t: 'int', ev: (f) => items(O(f)).length };
      case 'ToList': return { t: `List<${et}>`, ev: (f) => new CsList([...items(O(f))]) };
      case 'ToArray': return { t: `${et}[]`, ev: (f) => [...items(O(f))] };
      default: return null;
    }
  };

  function instanceMethod(t, name) {
    if (t === 'string') { const m = STRING_M[name]; return m ? (O, a, info) => m(O, a, { ...info, name }) : null; }
    if (isArr(t)) {
      if (['Sum', 'Max', 'Min', 'Average', 'Contains', 'Count', 'ToList'].includes(name)) return linq(name, elemOf(t));
      if (name === 'ToString') return (O) => ({ t: 'string', ev: (f) => toStr(O(f), t) });
      return null;
    }
    const g = gen(t);
    if (g && g.name === 'List') {
      if (['Sum', 'Max', 'Min', 'Average'].includes(name)) return linq(name, g.args[0]);
      const m = LIST_M[name]; return m ? (O, a, info) => m(O, a, { ...info, name }) : null;
    }
    if (g && g.name === 'Dictionary') { const m = DICT_M[name]; return m ? (O, a, info) => m(O, a, { ...info, name }) : null; }
    if (t === 'Random') {
      if (name === 'Next') return (O, a) => { const evs = a.map((x) => x.ev); return { t: 'int', ev: (f) => { nullCheck(O(f)); const v = evs.map((e) => e(f)); const lo = v.length === 2 ? v[0] : 0; const hi = v.length ? v[v.length - 1] : 2147483647; if (hi < lo) fail('ArgumentOutOfRangeException', "'minValue' cannot be greater than maxValue."); return lo + Math.floor(Math.random() * (hi - lo)); } }; };
      if (name === 'NextDouble') return (O) => ({ t: 'double', ev: (f) => { nullCheck(O(f)); return Math.random(); } });
      return null;
    }
    if (EXCEPTIONS.has(t) && name === 'ToString') return (O) => ({ t: 'string', ev: (f) => toStr(O(f), t) });
    if (name === 'ToString') return (O, a) => { const F = a[0] ? a[0].ev : null; return { t: 'string', ev: (f) => (F ? formatNum(O(f), t, F(f)) : toStr(O(f), t)) }; };
    if (name === 'Equals') return (O, a) => ({ t: 'bool', ev: (f) => O(f) === a[0].ev(f) });
    if (name === 'CompareTo') return (O, a) => ({ t: 'int', ev: (f) => { const x = O(f), y = a[0].ev(f); return x < y ? -1 : x > y ? 1 : 0; } });
    return null;
  }

  // ================================================================ Java library
  // Same idea as the C# library above, with Java's names: System.out.println, Scanner, Integer.parseInt...
  const jm = (fn, t, n = [0, 9], check) => (O, a, info) => {
    if (a.length < n[0] || a.length > n[1]) throw new CsError(a.length < n[0] ? 'too-few-args' : 'too-many-args', info.tok, { func: info.name || '' });
    if (check) check(a, info);
    const evs = a.map((x) => x.ev), ts = a.map((x) => x.t);
    return { t: typeof t === 'function' ? t(info.objType, a) : t, ev: (f) => fn(nullCheck(O(f)), evs.map((e) => e(f)), ts, info.objType) };
  };
  const jcmp = (x, y) => { for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x.charCodeAt(i) - y.charCodeAt(i); return x.length - y.length; };
  const strBounds = (s, i) => { if (i < 0 || i >= s.length) fail('StringIndexOutOfBoundsException', `Index ${i} out of bounds for length ${s.length}`, { index: i, length: s.length }); };
  const listBounds = (l, i, n = l.items.length) => { if (i < 0 || i >= n) fail('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${l.items.length}`, { index: i, length: l.items.length }); };
  const needInt = (a) => { if (a[0] && !INTEGRAL.has(a[0].t)) throw convError(a[0].tok, a[0].t, 'int', a[0].ast); };

  const JSTRING_M = {
    length: jm((s) => s.length, 'int', [0, 0]),
    charAt: jm((s, [i]) => { strBounds(s, i); return s.charCodeAt(i); }, 'char', [1, 1], needInt),
    substring: jm((s, [a, b]) => {
      const e = b === undefined ? s.length : b;
      if (a < 0 || e > s.length || a > e) fail('StringIndexOutOfBoundsException', `begin ${a}, end ${e}, length ${s.length}`, { index: a < 0 || a > e ? a : e, length: s.length });
      return s.slice(a, e);
    }, 'string', [1, 2], needInt),
    indexOf: jm((s, [x, from], [t]) => s.indexOf(asText(x, t), from || 0), 'int', [1, 2]),
    lastIndexOf: jm((s, [x], [t]) => s.lastIndexOf(asText(x, t)), 'int', [1, 1]),
    contains: jm((s, [x], [t]) => s.includes(asText(x, t)), 'bool', [1, 1]),
    equals: jm((s, [x]) => s === x, 'bool', [1, 1]),
    equalsIgnoreCase: jm((s, [x]) => x !== null && s.toLowerCase() === String(x).toLowerCase(), 'bool', [1, 1]),
    toUpperCase: jm((s) => s.toUpperCase(), 'string', [0, 0]),
    toLowerCase: jm((s) => s.toLowerCase(), 'string', [0, 0]),
    trim: jm((s) => s.trim(), 'string', [0, 0]),
    strip: jm((s) => s.trim(), 'string', [0, 0]),
    isEmpty: jm((s) => s.length === 0, 'bool', [0, 0]),
    isBlank: jm((s) => s.trim().length === 0, 'bool', [0, 0]),
    startsWith: jm((s, [x]) => s.startsWith(x), 'bool', [1, 1]),
    endsWith: jm((s, [x]) => s.endsWith(x), 'bool', [1, 1]),
    replace: jm((s, [a, b], [ta, tb]) => s.split(asText(a, ta)).join(asText(b, tb)), 'string', [2, 2]),
    replaceAll: jm((s, [re, r]) => s.replace(new RegExp(re, 'g'), String(r).replace(/\$(\d)/g, '$$$1')), 'string', [2, 2]),
    split: jm((s, [re, lim]) => { const parts = s.split(new RegExp(re)); if (!lim) while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop(); return parts; }, 'string[]', [1, 2]),
    compareTo: jm((s, [x]) => jcmp(s, x), 'int', [1, 1]),
    compareToIgnoreCase: jm((s, [x]) => jcmp(s.toLowerCase(), String(x).toLowerCase()), 'int', [1, 1]),
    toCharArray: jm((s) => Array.from(s, (c) => c.charCodeAt(0)), 'char[]', [0, 0]),
    concat: jm((s, [x]) => s + x, 'string', [1, 1]),
    repeat: jm((s, [n]) => s.repeat(Math.max(0, n)), 'string', [1, 1]),
    matches: jm((s, [re]) => new RegExp('^(?:' + re + ')$').test(s), 'bool', [1, 1]),
    toString: jm((s) => s, 'string', [0, 0]),
    hashCode: jm((s) => { let h = 0; for (const c of s) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0; return h; }, 'int', [0, 0]),
  };

  const elemT = (t) => (gen(t) ? gen(t).args[0] : 'object');
  const checkElem = (idx) => (a, info) => { const T = elemT(info.objType); if (a[idx] && !canConvert(a[idx].t, T)) throw convError(a[idx].tok, a[idx].t, T, a[idx].ast); };
  const JLIST_M = {
    add: (O, a, info) => {
      if (a.length === 2) return jm((l, [i, x]) => { listBounds(l, i, l.items.length + 1); l.items.splice(i, 0, x); l.ver++; }, 'void', [2, 2], checkElem(1))(O, a, info);
      return jm((l, [x]) => { l.items.push(x); l.ver++; return true; }, 'bool', [1, 1], checkElem(0))(O, a, info);
    },
    get: jm((l, [i]) => { listBounds(l, i); return l.items[i]; }, (t) => elemT(t), [1, 1], needInt),
    set: jm((l, [i, x]) => { listBounds(l, i); const old = l.items[i]; l.items[i] = x; return old; }, (t) => elemT(t), [2, 2], checkElem(1)),
    size: jm((l) => l.items.length, 'int', [0, 0]),
    isEmpty: jm((l) => l.items.length === 0, 'bool', [0, 0]),
    clear: jm((l) => { l.items.length = 0; l.ver++; }, 'void', [0, 0]),
    contains: jm((l, [x]) => l.items.includes(x), 'bool', [1, 1]),
    indexOf: jm((l, [x]) => l.items.indexOf(x), 'int', [1, 1]),
    lastIndexOf: jm((l, [x]) => l.items.lastIndexOf(x), 'int', [1, 1]),
    remove: (O, a, info) => {
      // list.remove(2) removes position 2; list.remove("Ali") removes that value
      if (a[0] && INTEGRAL.has(a[0].t) && a[0].t !== 'char') return jm((l, [i]) => { listBounds(l, i); l.ver++; return l.items.splice(i, 1)[0]; }, (t) => elemT(t), [1, 1])(O, a, info);
      return jm((l, [x]) => { const i = l.items.indexOf(x); if (i < 0) return false; l.items.splice(i, 1); l.ver++; return true; }, 'bool', [1, 1])(O, a, info);
    },
    addAll: jm((l, [x]) => { l.items.push(...(Array.isArray(x) ? x : x.items)); l.ver++; return true; }, 'bool', [1, 1]),
    toString: jm((l, a, ts, t) => toStr(l, t), 'string', [0, 0]),
  };
  const kvT = (t) => (gen(t) ? gen(t).args : ['object', 'object']);
  const JMAP_M = {
    put: jm((d, [k, v]) => { const old = d.map.has(k) ? d.map.get(k) : null; if (!d.map.has(k)) d.ver++; d.map.set(k, v); return old; }, (t) => kvT(t)[1], [2, 2]),
    get: jm((d, [k]) => (d.map.has(k) ? d.map.get(k) : null), (t) => kvT(t)[1], [1, 1]),
    getOrDefault: jm((d, [k, x]) => (d.map.has(k) ? d.map.get(k) : x), (t) => kvT(t)[1], [2, 2]),
    containsKey: jm((d, [k]) => d.map.has(k), 'bool', [1, 1]),
    containsValue: jm((d, [v]) => [...d.map.values()].includes(v), 'bool', [1, 1]),
    remove: jm((d, [k]) => { const old = d.map.has(k) ? d.map.get(k) : null; if (d.map.delete(k)) d.ver++; return old; }, (t) => kvT(t)[1], [1, 1]),
    size: jm((d) => d.map.size, 'int', [0, 0]),
    isEmpty: jm((d) => d.map.size === 0, 'bool', [0, 0]),
    clear: jm((d) => { d.map.clear(); d.ver++; }, 'void', [0, 0]),
    putIfAbsent: jm((d, [k, v]) => { if (d.map.has(k)) return d.map.get(k); d.map.set(k, v); d.ver++; return null; }, (t) => kvT(t)[1], [2, 2]),
    keySet: jm((d) => new CsList([...d.map.keys()]), (t) => `List<${kvT(t)[0]}>`, [0, 0]),
    values: jm((d) => new CsList([...d.map.values()]), (t) => `List<${kvT(t)[1]}>`, [0, 0]),
    entrySet: jm((d, a, ts, t) => new CsList([...d.map.entries()].map(([k, v]) => ({ kv: true, k, v, kt: kvT(t)[0], vt: kvT(t)[1] }))), (t) => `List<KeyValuePair<${kvT(t).join(',')}>>`, [0, 0]),
    toString: jm((d, a, ts, t) => toStr(d, t), 'string', [0, 0]),
  };
  const JENTRY_M = {
    getKey: jm((kv) => kv.k, (t) => kvT(t)[0], [0, 0]),
    getValue: jm((kv) => kv.v, (t) => kvT(t)[1], [0, 0]),
  };
  const JSCANNER_M = {
    nextInt: jm((sc) => scanInt(sc, 'int'), 'int', [0, 0]),
    nextLong: jm((sc) => scanInt(sc, 'long'), 'long', [0, 0]),
    nextDouble: jm((sc) => scanDouble(sc), 'double', [0, 0]),
    nextFloat: jm((sc) => scanDouble(sc), 'float', [0, 0]),
    nextBoolean: jm((sc) => { const t = scanToken(sc).toLowerCase(); if (t !== 'true' && t !== 'false') fail('InputMismatchException', `For input string: "${t}"`, { value: t, target: 'boolean' }); return t === 'true'; }, 'bool', [0, 0]),
    next: jm((sc) => scanToken(sc), 'string', [0, 0]),
    nextLine: jm((sc) => scanLine(sc), 'string', [0, 0]),
    hasNext: jm((sc) => scanPeek(sc) !== null, 'bool', [0, 0]),
    hasNextInt: jm((sc) => { const p = scanPeek(sc); return p !== null && /^[+-]?\d+$/.test(p); }, 'bool', [0, 0]),
    hasNextDouble: jm((sc) => { const p = scanPeek(sc); return p !== null && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(p); }, 'bool', [0, 0]),
    hasNextLine: jm((sc) => { if (sc.buf !== null) return true; const l = rt.readLine(); if (l === null) return false; sc.buf = l; return true; }, 'bool', [0, 0]),
    close: jm(() => {}, 'void', [0, 0]),
  };
  const jprint = (nl) => (O, a, info) => {
    if (a.length > 1) throw new CsError('cs-write-args', info.tok, { func: nl ? 'println' : 'print' });
    if (a[0] && a[0].t === 'void') throw new CsError('cs-void-value', a[0].tok, {});
    const A = a[0] ? a[0].ev : null, t = a[0] ? a[0].t : null;
    const toChars = t === 'char[]';
    return { t: 'void', ev: (f) => { const v = A ? A(f) : ''; rt.out((A ? (toChars && v ? String.fromCharCode(...v) : toStr(v, t)) : '') + (nl ? '\n' : '')); } };
  };
  const jprintf = (O, a, info) => {
    if (!a.length) throw new CsError('too-few-args', info.tok, { func: 'printf' });
    const F = a[0].ev, rest = a.slice(1), evs = rest.map((x) => x.ev), ts = rest.map((x) => x.t);
    return { t: 'void', ev: (f) => { rt.out(javaFormat(F(f), evs.map((e) => e(f)), ts)); } };
  };
  const JPRINT_M = { println: jprint(true), print: jprint(false), printf: jprintf, format: jprintf, flush: jm(() => {}, 'void', [0, 0]) };
  const JRANDOM_M = {
    nextInt: (O, a) => { const evs = a.map((x) => x.ev); return { t: 'int', ev: (f) => { nullCheck(O(f)); const v = evs.map((e) => e(f)); if (!v.length) return (Math.random() * 4294967296 - 2147483648) | 0; const lo = v.length === 2 ? v[0] : 0, hi = v[v.length - 1]; if (hi <= lo) fail('IllegalArgumentException', 'bound must be positive'); return lo + Math.floor(Math.random() * (hi - lo)); } }; },
    nextDouble: jm(() => Math.random(), 'double', [0, 0]),
    nextBoolean: jm(() => Math.random() < 0.5, 'bool', [0, 0]),
  };
  const JEX_M = {
    getMessage: jm((e) => e.message ?? null, 'string', [0, 0]),
    toString: jm((e) => toStr(e, 'Exception'), 'string', [0, 0]),
    printStackTrace: jm((e) => { (rt.err || rt.out)(toStr(e, 'Exception') + '\n\tat Main.main(Main.java)\n'); }, 'void', [0, 0]),
  };

  function jInstanceProps(t) {
    if (isArr(t)) return { length: { t: 'int', get: (a) => a.length } };
    return null;
  }
  function jTable(t) {
    if (t === 'string') return JSTRING_M;
    const g = gen(t);
    if (g && g.name === 'List') return JLIST_M;
    if (g && g.name === 'Dictionary') return JMAP_M;
    if (g && g.name === 'KeyValuePair') return JENTRY_M;
    if (t === 'Scanner') return JSCANNER_M;
    if (t === 'PrintStream') return JPRINT_M;
    if (t === 'Random') return JRANDOM_M;
    if (EXCEPTIONS.has(t)) return JEX_M;
    return null;
  }
  function jInstanceMethodNames(t) { return Object.keys(jTable(t) || {}); }
  function jInstanceMethod(t, name) {
    const table = jTable(t);
    const m = table && table[name];
    return m ? (O, a, info) => m(O, a, { ...info, name }) : null;
  }

  // static helpers: Integer.parseInt, Math.max, Arrays.toString...
  const js = (fn, t, n = [0, 9]) => (a, info) => {
    if (a.length < n[0] || a.length > n[1]) throw new CsError(a.length < n[0] ? 'too-few-args' : 'too-many-args', info.tok, { func: '' });
    const evs = a.map((x) => x.ev), ts = a.map((x) => x.t);
    return { t: typeof t === 'function' ? t(a) : t, ev: (f) => fn(evs.map((e) => e(f)), ts) };
  };
  const jparseInt = (s, kind = 'int') => {
    if (s === null || s === undefined) fail('NumberFormatException', 'Cannot parse null string: null', { value: 'null', target: kind });
    const str = String(s);
    if (!/^[+-]?\d+$/.test(str) || (kind === 'int' && (Number(str) > 2147483647 || Number(str) < -2147483648))) fail('NumberFormatException', `For input string: "${str}"`, { value: str, target: kind });
    return Number(str);
  };
  const jparseDouble = (s) => {
    if (s === null || s === undefined) fail('NullPointerException', null);
    const str = String(s).trim();
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[dDfF]?$/.test(str)) fail('NumberFormatException', `For input string: "${s}"`, { value: s, target: 'double' });
    return parseFloat(str);
  };
  const numT = (a) => a.map((x) => x.t).reduce(arith, 'int');
  const itemsOf = (v) => (Array.isArray(v) ? v : nullCheck(v).items);
  const jcmpAny = (x, y) => (typeof x === 'string' ? jcmp(x, y) : x - y);
  const JSTATIC_METHODS = {
    System: {
      exit: js(([c]) => { throw new JavaExit(c); }, 'void', [1, 1]),
      currentTimeMillis: js(() => Date.now(), 'long', [0, 0]),
      nanoTime: js(() => Math.round(performance.now() * 1e6), 'long', [0, 0]),
    },
    Math: {
      abs: (a, i) => mathNum(Math.abs)(a, i), max: (a, i) => mathNum(Math.max)(a, i), min: (a, i) => mathNum(Math.min)(a, i),
      pow: mathNum(Math.pow, 'double'), sqrt: mathNum(Math.sqrt, 'double'), cbrt: mathNum(Math.cbrt, 'double'),
      floor: mathNum(Math.floor, 'double'), ceil: mathNum(Math.ceil, 'double'), rint: mathNum((x) => roundEven(x), 'double'),
      round: (a, i) => mathNum((x) => Math.floor(x + 0.5), a[0] && a[0].t === 'float' ? 'int' : 'long')(a, i),
      random: js(() => Math.random(), 'double', [0, 0]),
      log: mathNum(Math.log, 'double'), log10: mathNum(Math.log10, 'double'), exp: mathNum(Math.exp, 'double'),
      sin: mathNum(Math.sin, 'double'), cos: mathNum(Math.cos, 'double'), tan: mathNum(Math.tan, 'double'),
      hypot: mathNum(Math.hypot, 'double'), signum: mathNum(Math.sign, 'double'),
      toRadians: mathNum((x) => (x * Math.PI) / 180, 'double'), toDegrees: mathNum((x) => (x * 180) / Math.PI, 'double'),
      floorMod: mathNum((x, y) => { if (y === 0) fail('DivideByZeroException', ''); return ((x % y) + y) % y; }, 'int'),
      floorDiv: mathNum((x, y) => { if (y === 0) fail('DivideByZeroException', ''); return Math.floor(x / y); }, 'int'),
    },
    Integer: {
      parseInt: js(([s]) => jparseInt(s), 'int', [1, 2]), valueOf: js(([s], [t]) => (t === 'string' ? jparseInt(s) : s), 'int', [1, 1]),
      toString: js(([x]) => String(x), 'string', [1, 1]), max: js(([x, y]) => Math.max(x, y), 'int', [2, 2]), min: js(([x, y]) => Math.min(x, y), 'int', [2, 2]),
      sum: js(([x, y]) => (x + y) | 0, 'int', [2, 2]), compare: js(([x, y]) => (x < y ? -1 : x > y ? 1 : 0), 'int', [2, 2]),
      toBinaryString: js(([x]) => (x >>> 0).toString(2), 'string', [1, 1]),
    },
    Long: { parseLong: js(([s]) => jparseInt(s, 'long'), 'long', [1, 1]), valueOf: js(([s], [t]) => (t === 'string' ? jparseInt(s, 'long') : s), 'long', [1, 1]), toString: js(([x]) => String(x), 'string', [1, 1]) },
    Double: {
      parseDouble: js(([s]) => jparseDouble(s), 'double', [1, 1]), valueOf: js(([s], [t]) => (t === 'string' ? jparseDouble(s) : s), 'double', [1, 1]),
      toString: js(([x]) => fmtDoubleJava(x), 'string', [1, 1]), compare: js(([x, y]) => (x < y ? -1 : x > y ? 1 : 0), 'int', [2, 2]),
      isNaN: js(([x]) => Number.isNaN(x), 'bool', [1, 1]),
    },
    Boolean: { parseBoolean: js(([s]) => String(s).toLowerCase() === 'true', 'bool', [1, 1]), valueOf: js(([s], [t]) => (t === 'string' ? String(s).toLowerCase() === 'true' : s), 'bool', [1, 1]), toString: js(([x]) => String(x), 'string', [1, 1]) },
    String: {
      valueOf: (a) => { const A = a[0].ev, t = a[0].t; return { t: 'string', ev: (f) => (t === 'char[]' ? String.fromCharCode(...A(f)) : toStr(A(f), t)) }; },
      format: (a, i) => { if (!a.length) throw new CsError('too-few-args', i.tok, { func: 'String.format' }); const F = a[0].ev, rest = a.slice(1); return { t: 'string', ev: (f) => javaFormat(F(f), rest.map((x) => x.ev(f)), rest.map((x) => x.t)) }; },
      join: (a, i) => {
        if (a.length < 2) throw new CsError('too-few-args', i.tok, { func: 'String.join' });
        const S = a[0].ev;
        if (a.length === 2 && (isArr(a[1].t) || gen(a[1].t))) { const A = a[1].ev; return { t: 'string', ev: (f) => itemsOf(A(f)).join(S(f)) }; }
        const rest = a.slice(1);
        return { t: 'string', ev: (f) => rest.map((x) => toStr(x.ev(f), x.t)).join(S(f)) };
      },
    },
    Character: {
      isDigit: charTest((c) => c >= 48 && c <= 57), isLetter: charTest((c) => /\p{L}/u.test(String.fromCharCode(c))), isAlphabetic: charTest((c) => /\p{L}/u.test(String.fromCharCode(c))),
      isLetterOrDigit: charTest((c) => /[\p{L}\d]/u.test(String.fromCharCode(c))), isUpperCase: charTest((c) => /\p{Lu}/u.test(String.fromCharCode(c))),
      isLowerCase: charTest((c) => /\p{Ll}/u.test(String.fromCharCode(c))), isWhitespace: charTest((c) => /\s/.test(String.fromCharCode(c))),
      toUpperCase: charMap((x) => x.toUpperCase()), toLowerCase: charMap((x) => x.toLowerCase()),
      getNumericValue: (a) => { const A = a[0].ev; return { t: 'int', ev: (f) => { const c = A(f); return c >= 48 && c <= 57 ? c - 48 : /[a-z]/i.test(String.fromCharCode(c)) ? String.fromCharCode(c).toLowerCase().charCodeAt(0) - 87 : -1; } }; },
      toString: js(([c]) => String.fromCharCode(c), 'string', [1, 1]),
    },
    Arrays: {
      toString: (a, i) => { needArgs(a, 1, i.tok, 'Arrays.toString'); const A = a[0].ev, et = isArr(a[0].t) ? elemOf(a[0].t) : 'object'; return { t: 'string', ev: (f) => { const v = A(f); return v === null ? 'null' : '[' + v.map((x) => toStr(x, et)).join(', ') + ']'; } }; },
      sort: js(([arr]) => { nullCheck(arr).sort(jcmpAny); }, 'void', [1, 1]),
      fill: js(([arr, v]) => { nullCheck(arr).fill(v); }, 'void', [2, 2]),
      copyOf: (a) => { const A = a[0].ev, N = a[1].ev, et = isArr(a[0].t) ? elemOf(a[0].t) : 'object'; return { t: a[0].t, ev: (f) => { const src = nullCheck(A(f)), n = N(f); return Array.from({ length: n }, (_, k) => (k < src.length ? src[k] : defaultOf(et))); } }; },
      equals: js(([x, y]) => x === y || (!!x && !!y && x.length === y.length && x.every((v, k) => v === y[k])), 'bool', [2, 2]),
      asList: (a) => {
        if (a.length === 1 && isArr(a[0].t)) { const A = a[0].ev; return { t: `List<${elemOf(a[0].t)}>`, ev: (f) => new CsList([...nullCheck(A(f))]) }; }
        const evs = a.map((x) => x.ev); return { t: `List<${a[0] ? a[0].t : 'object'}>`, ev: (f) => new CsList(evs.map((e) => e(f))) };
      },
    },
    Collections: {
      sort: js(([l]) => { nullCheck(l).items.sort(jcmpAny); l.ver++; }, 'void', [1, 1]),
      reverse: js(([l]) => { nullCheck(l).items.reverse(); l.ver++; }, 'void', [1, 1]),
      shuffle: js(([l]) => { const it = nullCheck(l).items; for (let k = it.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [it[k], it[j]] = [it[j], it[k]]; } l.ver++; }, 'void', [1, 1]),
      max: (a) => { const A = a[0].ev; return { t: elemT(a[0].t), ev: (f) => { const it = nullCheck(A(f)).items; if (!it.length) fail('NoSuchElementException', null); return it.reduce((m, x) => (jcmpAny(x, m) > 0 ? x : m)); } }; },
      min: (a) => { const A = a[0].ev; return { t: elemT(a[0].t), ev: (f) => { const it = nullCheck(A(f)).items; if (!it.length) fail('NoSuchElementException', null); return it.reduce((m, x) => (jcmpAny(x, m) < 0 ? x : m)); } }; },
      frequency: js(([l, x]) => nullCheck(l).items.filter((v) => v === x).length, 'int', [2, 2]),
      swap: js(([l, i, j]) => { const it = nullCheck(l).items; [it[i], it[j]] = [it[j], it[i]]; }, 'void', [3, 3]),
    },
  };
  void numT;
  const JSTATIC_PROPS = {
    System: { out: { t: 'PrintStream', ev: () => 'stdout' }, err: { t: 'PrintStream', ev: () => 'stderr' }, in: { t: 'InputStream', ev: () => 'stdin' } },
    Math: { PI: { t: 'double', ev: () => Math.PI }, E: { t: 'double', ev: () => Math.E } },
    Integer: { MAX_VALUE: { t: 'int', ev: () => 2147483647 }, MIN_VALUE: { t: 'int', ev: () => -2147483648 } },
    Long: { MAX_VALUE: { t: 'long', ev: () => Number.MAX_SAFE_INTEGER }, MIN_VALUE: { t: 'long', ev: () => Number.MIN_SAFE_INTEGER } },
    Double: { MAX_VALUE: { t: 'double', ev: () => Number.MAX_VALUE }, MIN_VALUE: { t: 'double', ev: () => 5e-324 }, POSITIVE_INFINITY: { t: 'double', ev: () => Infinity }, NEGATIVE_INFINITY: { t: 'double', ev: () => -Infinity }, NaN: { t: 'double', ev: () => NaN } },
  };

  // ================================================================ compile all classes
  // 1) static field/property initializers, 2) every method body (to find all mistakes before running)
  for (const info of classes.values()) {
    const sctx = { cls: info, method: { ret: 'void' }, isStatic: true, scope: new Scope(null), nslots: 0, loops: 0, switches: 0 };
    const ictx = { cls: info, method: { ret: 'void' }, isStatic: false, scope: new Scope(null), nslots: 0, loops: 0, switches: 0 };
    for (const fd of info.fields.values()) {
      if (!isKnownType(fd.type)) throw nameError(fd.tok, fd.type, [...KNOWN, ...classes.keys()], 'cs-unknown-type');
      if (J && fd.init && fd.init.k === 'new' && /<>$/.test(fd.init.type)) fd.init.type = fd.init.type.slice(0, -2) + '<' + (gen(fd.type) ? gen(fd.type).args.join(',') : '') + '>';
      if (fd.init) {
        const c = fd.init.k === 'arrinit' ? compileArrInit(fd.init, elemOf(fd.type), fd.isStatic ? sctx : ictx) : expectType(compileExpr(fd.init, fd.isStatic ? sctx : ictx), fd.type, fd.init.tok, fd.init);
        fd.initEv = c.ev;
      }
      if (fd.isStatic) info.staticInits.push(() => { info.statics[fd.name] = fd.initEv ? fd.initEv([]) : defaultOf(fd.type); });
    }
    for (const pd of info.props.values()) {
      if (pd.init) pd.initEv = expectType(compileExpr(pd.init, pd.isStatic ? sctx : ictx), pd.type, pd.init.tok, pd.init).ev;
      if (pd.isStatic && pd.auto) info.staticInits.push(() => { info.statics[pd.name] = pd.initEv ? pd.initEv([]) : defaultOf(pd.type); });
      if (pd.get) getAccessor(pd, info, 'get');
      if (pd.set) getAccessor(pd, info, 'set');
    }
  }
  for (const info of classes.values()) {
    for (const list of info.methods.values()) for (const m of list) compileMethod(m);
    for (const k of info.ctors) compileMethod(k);
  }

  // find Main
  let main = null;
  for (const info of classes.values()) {
    const list = info.methods.get(J ? 'main' : 'Main');
    if (list) { const m = list.find((x) => x.isStatic); if (m) { main = m; break; } }
  }
  if (!main) {
    let lower = null;
    const want = J ? 'main' : 'Main';
    for (const info of classes.values()) for (const k of info.methods.keys()) if (k.toLowerCase() === 'main') lower = info.methods.get(k)[0];
    if (lower && !lower.isStatic && lower.name === want) throw new CsError('cs-main-static', lower.tok, {});
    if (lower) throw new CsError('cs-case', tokEnd(lower.tok, 4), { name: lower.name, suggestion: want }, { fix: { line: lower.tok.line, col: lower.tok.col, endLine: lower.tok.line, endCol: lower.tok.col + 4, text: want } });
    throw new CsError('cs-no-main', { line: 1, col: 1, endLine: 1, endCol: 2 }, {});
  }

  return {
    warnings,
    run(io) {
      DIALECT = dialect;
      rt = { out: io.out, err: io.err || io.out, readLine: io.readLine, line: 1 };
      try {
        for (const info of classes.values()) for (const init of info.staticInits) init();
        const args = main.params.length ? [[]] : [];
        callUser(main, null, args);
      } catch (err) {
        if (err instanceof JavaExit) return; // System.exit(...)
        throw err;
      }
    },
    get line() { return rt.line; },
  };
}

// Turn a JavaScript error into a C# exception when it is one (stack overflow).
export function toCsException(err) {
  if (err instanceof CsThrow) return err.ex;
  if (err instanceof RangeError && /call stack/i.test(err.message)) return exObj('StackOverflowException', 'Stack overflow.');
  return null;
}
