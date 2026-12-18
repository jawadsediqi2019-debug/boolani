// Boolani C# — part 1: reading the code.
// The lexer cuts the text into tokens (words, numbers, symbols), and the parser
// turns the tokens into a tree that describes the program.
// It understands the C# that beginners write: console programs, variables,
// if/else, loops, switch, arrays, List, Dictionary, methods, and simple classes.

export class CsError extends Error {
  // id = a key in the explanation catalog, tok = where the mistake is
  constructor(id, tok, params = {}, extra = {}) {
    super(id);
    this.id = id;
    this.tok = tok;
    this.params = params;
    Object.assign(this, extra);
  }
}

const KEYWORDS = new Set([
  'using', 'namespace', 'class', 'struct', 'static', 'public', 'private', 'protected', 'internal', 'void',
  'if', 'else', 'while', 'do', 'for', 'foreach', 'in', 'return', 'break', 'continue', 'new', 'true', 'false',
  'null', 'switch', 'case', 'default', 'try', 'catch', 'finally', 'throw', 'this', 'base', 'const', 'readonly',
  'out', 'ref', 'params', 'is', 'as', 'virtual', 'override', 'abstract', 'sealed', 'interface', 'enum', 'get', 'set',
]);
// Java's keywords (the C# list above has words like "out" that are normal names in Java: System.out).
const KEYWORDS_JAVA = new Set([
  'abstract', 'break', 'case', 'catch', 'class', 'continue', 'default', 'do', 'else', 'enum', 'extends', 'final',
  'finally', 'for', 'if', 'implements', 'import', 'instanceof', 'interface', 'new', 'null', 'package', 'private',
  'protected', 'public', 'return', 'static', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws', 'try',
  'void', 'while', 'true', 'false', 'transient', 'volatile', 'native', 'strictfp',
]);
// Words that are keywords only in some places (they can still be variable names).
const SOFT = new Set(['get', 'set', 'var', 'value']);

export const PRIMITIVES = new Set(['int', 'long', 'short', 'byte', 'double', 'float', 'decimal', 'bool', 'char', 'string', 'object', 'var', 'uint', 'ulong']);

const OPS = ['<<=', '>>=', '??=', '=>', '->', '::', '==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '??', '?.',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '&', '|', '^', '~', '?', ':', ';', ',', '.', '(', ')', '[', ']', '{', '}'];

// ---------------------------------------------------------------- lexer
export function lex(src, line0 = 1, col0 = 1, dialect = 'cs') {
  const java = dialect === 'java';
  const KW = java ? KEYWORDS_JAVA : KEYWORDS;
  const toks = [];
  let i = 0, line = line0, col = col0;
  const at = (k = 0) => src[i + k];
  const adv = (n = 1) => {
    for (let k = 0; k < n; k++) {
      if (src[i] === '\n') { line++; col = 1; } else col++;
      i++;
    }
  };
  const push = (t, v, sl, sc, extra) => toks.push({ t, v, line: sl, col: sc, endLine: line, endCol: col, ...extra });

  while (i < src.length) {
    const c = at();
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { adv(); continue; }
    if (c === '/' && at(1) === '/') { while (i < src.length && at() !== '\n') adv(); continue; }
    if (c === '/' && at(1) === '*') {
      const sl = line, sc = col;
      adv(2);
      while (i < src.length && !(at() === '*' && at(1) === '/')) adv();
      if (i >= src.length) throw new CsError('cs-comment', { line: sl, col: sc, endLine: sl, endCol: sc + 2 });
      adv(2);
      continue;
    }
    if (!java && c === '#') { while (i < src.length && at() !== '\n') adv(); continue; } // #region etc.
    // Java annotations like @Override are only notes for the compiler: skip them.
    if (java && c === '@' && /[A-Za-z]/.test(at(1) || '')) {
      adv();
      while (/[A-Za-z0-9_.]/.test(at() || '')) adv();
      if (at() === '(') { let d = 0; do { if (at() === '(') d++; if (at() === ')') d--; adv(); } while (i < src.length && d > 0); }
      continue;
    }
    const sl = line, sc = col;

    // numbers
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(at(1) || ''))) {
      let s = '';
      let isFloat = false;
      if (c === '0' && /[xX]/.test(at(1) || '')) {
        adv(2);
        while (/[0-9a-fA-F_]/.test(at() || '')) { s += at(); adv(); }
        push('num', parseInt(s.replace(/_/g, ''), 16), sl, sc, { ntype: 'int' });
        continue;
      }
      while (/[0-9_]/.test(at() || '')) { s += at(); adv(); }
      if (at() === '.' && /[0-9]/.test(at(1) || '')) {
        isFloat = true; s += '.'; adv();
        while (/[0-9_]/.test(at() || '')) { s += at(); adv(); }
      }
      if (/[eE]/.test(at() || '') && /[0-9+-]/.test(at(1) || '')) {
        isFloat = true; s += 'e'; adv();
        if (/[+-]/.test(at())) { s += at(); adv(); }
        while (/[0-9]/.test(at() || '')) { s += at(); adv(); }
      }
      let ntype = isFloat ? 'double' : 'int';
      const suf = (at() || '').toLowerCase();
      if (suf === 'f') { ntype = 'float'; adv(); }
      else if (suf === 'd') { ntype = 'double'; adv(); }
      else if (suf === 'm') { ntype = 'decimal'; adv(); }
      else if (suf === 'l') { ntype = 'long'; adv(); }
      else if (suf === 'u') { adv(); if (/[lL]/.test(at() || '')) adv(); ntype = 'long'; }
      const v = Number(s.replace(/_/g, ''));
      if (ntype === 'int' && Math.abs(v) > 2147483647) ntype = 'long';
      push('num', v, sl, sc, { ntype });
      continue;
    }

    // identifiers / keywords (also @verbatim names)
    if (/[A-Za-z_]/.test(c) || (java && c === '$') || (!java && c === '@' && /[A-Za-z_]/.test(at(1) || ''))) {
      if (c === '@') adv();
      let s = '';
      while (/[A-Za-z0-9_$]/.test(at() || '')) { s += at(); adv(); }
      push(KW.has(s) && !SOFT.has(s) ? 'kw' : 'id', s, sl, sc);
      continue;
    }

    // strings: "..."  @"..."  $"..."  $@"..."  @$"..."
    if (c === '"' || (!java && (c === '@' || c === '$') && (at(1) === '"' || ((at(1) === '@' || at(1) === '$') && at(2) === '"')))) {
      let interp = false, verbatim = false;
      while (at() !== '"') { if (at() === '$') interp = true; if (at() === '@') verbatim = true; adv(); }
      adv(); // opening quote
      const parts = [];
      let buf = '';
      for (;;) {
        if (i >= src.length || (!verbatim && at() === '\n')) {
          throw new CsError('unclosed-string', { line: sl, col: sc, endLine: sl, endCol: col });
        }
        const ch = at();
        if (ch === '"') {
          if (verbatim && at(1) === '"') { buf += '"'; adv(2); continue; }
          adv();
          break;
        }
        if (!verbatim && ch === '\\') {
          const e = at(1);
          const map = { n: '\n', t: '\t', r: '\r', '0': '\0', '\\': '\\', '"': '"', "'": "'", a: '\x07', b: '\b', f: '\f', v: '\v' };
          if (e === 'u') { buf += String.fromCharCode(parseInt(src.substr(i + 2, 4), 16)); adv(6); continue; }
          if (e in map) { buf += map[e]; adv(2); continue; }
          throw new CsError('cs-escape', { line, col, endLine: line, endCol: col + 2 }, { text: '\\' + (e || '') });
        }
        if (interp && ch === '{') {
          if (at(1) === '{') { buf += '{'; adv(2); continue; }
          parts.push(buf); buf = '';
          adv();
          const hl = line, hc = col;
          let depth = 0, inner = '';
          while (i < src.length && !(depth === 0 && (at() === '}' || at() === ':' || at() === ','))) {
            const x = at();
            if (x === '\n' && !verbatim) throw new CsError('unclosed-string', { line: sl, col: sc, endLine: sl, endCol: col });
            if (x === '(' || x === '[' || x === '{') depth++;
            if (x === ')' || x === ']' || x === '}') depth--;
            if (x === '"') { // nested simple string inside a hole
              inner += x; adv();
              while (i < src.length && at() !== '"' && at() !== '\n') { if (at() === '\\') { inner += at(); adv(); } inner += at(); adv(); }
            }
            inner += at(); adv();
          }
          let align = null, fmt = null;
          if (at() === ',') { adv(); let a = ''; while (i < src.length && at() !== '}' && at() !== ':') { a += at(); adv(); } align = parseInt(a.trim(), 10); }
          if (at() === ':') { adv(); let f = ''; while (i < src.length && at() !== '}') { f += at(); adv(); } fmt = f; }
          if (at() !== '}') throw new CsError('unclosed-string', { line: sl, col: sc, endLine: sl, endCol: col });
          adv();
          parts.push({ src: inner, line: hl, col: hc, align, fmt });
          continue;
        }
        if (interp && ch === '}' && at(1) === '}') { buf += '}'; adv(2); continue; }
        buf += ch;
        adv();
      }
      parts.push(buf);
      if (interp) push('istr', parts, sl, sc);
      else push('str', parts[0], sl, sc);
      continue;
    }

    // characters: 'a'
    if (c === "'") {
      adv();
      let s = '';
      while (i < src.length && at() !== "'" && at() !== '\n') {
        if (at() === '\\') { s += at(); adv(); }
        s += at(); adv();
      }
      if (at() !== "'") throw new CsError('unclosed-char', { line: sl, col: sc, endLine: sl, endCol: col });
      adv();
      const map = { '\\n': '\n', '\\t': '\t', '\\r': '\r', '\\0': '\0', '\\\\': '\\', "\\'": "'", '\\"': '"' };
      const v = map[s] ?? s;
      if (v.length !== 1) throw new CsError('cs-char-literal', { line: sl, col: sc, endLine: sl, endCol: col }, { text: s });
      push('char', v.charCodeAt(0), sl, sc);
      continue;
    }

    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) { adv(op.length); push('op', op, sl, sc); continue; }
    throw new CsError('cs-bad-char', { line: sl, col: sc, endLine: sl, endCol: sc + 1 }, { text: c });
  }
  toks.push({ t: 'eof', v: '', line, col, endLine: line, endCol: col });
  return toks;
}

// ---------------------------------------------------------------- parser
const MODIFIERS = new Set(['public', 'private', 'protected', 'internal', 'static', 'readonly', 'const', 'virtual', 'override', 'abstract', 'sealed', 'final', 'synchronized', 'transient', 'volatile', 'native', 'strictfp']);
const ASSIGN_OPS = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '??=']);

export function parse(src, dialect = 'cs') {
  const toks = lex(src, 1, 1, dialect);
  const p = new Parser(toks, dialect);
  const prog = p.program();
  prog.warnings = p.warnings;
  return prog;
}

class Parser {
  constructor(toks, dialect = 'cs') { this.toks = toks; this.pos = 0; this.warnings = []; this.dialect = dialect; this.java = dialect === 'java'; }
  // if (x); { ... }  — the ; ends the if right away. Real C# only warns, so we warn too.
  emptyBodyWarning(kw) {
    const t = this.peek();
    this.warnings.push({ id: 'empty-body', tok: t, params: { kw }, fix: { line: t.line, col: t.col, endLine: t.line, endCol: t.col + 1, text: '' } });
  }
  peek(k = 0) { return this.toks[Math.min(this.pos + k, this.toks.length - 1)]; }
  next() { return this.toks[this.pos++]; }
  prev() { return this.toks[this.pos - 1] || this.toks[0]; }
  is(v, k = 0) { const t = this.peek(k); return (t.t === 'op' || t.t === 'kw') && t.v === v; }
  isId(k = 0) { return this.peek(k).t === 'id'; }
  accept(v) { if (this.is(v)) { return this.next(); } return null; }

  // A missing ; ) } gets a precise message: we point just after the previous token.
  expect(v) {
    if (this.is(v)) return this.next();
    const prev = this.prev();
    const t = this.peek();
    if (v === ';') {
      throw new CsError('missing-semicolon', { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol },
        {}, { fix: { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol, text: ';' } });
    }
    if (v === ')') {
      throw new CsError('missing-paren', { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol },
        {}, { fix: { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol, text: ')' } });
    }
    if (v === '}' || (v === '{' && t.t === 'eof')) throw new CsError('missing-brace', t.t === 'eof' ? prev : t);
    if (v === ']') throw new CsError('cs-expected', t, { what: ']' });
    if (t.t === 'eof') throw new CsError('missing-brace', prev);
    throw new CsError('cs-expected', t, { what: v, got: t.v });
  }
  ident() {
    const t = this.peek();
    if (t.t === 'id') return this.next();
    throw new CsError(t.t === 'kw' ? 'cs-keyword-name' : 'cs-expected', t, { what: 'a name', got: String(t.v), name: String(t.v) });
  }

  // ---------- types ----------
  // Returns a type string like "int", "int[]", "List<int>", "Dictionary<string,int>", or null if not a type here.
  tryType() {
    const save = this.pos;
    const t = this.peek();
    let name;
    if ((t.t === 'kw' && t.v === 'void') || (t.t === 'id')) { name = this.next().v; }
    else return null;
    if (this.java && name === 'Map' && this.is('.') && this.isId(1) && this.peek(1).v === 'Entry') { this.next(); this.next(); name = 'Map.Entry'; }
    if (name === 'System' && this.is('.')) { this.next(); if (!this.isId()) { this.pos = save; return null; } name = this.next().v; }
    while (this.is('.') && this.isId(1) && /^[A-Z]/.test(this.peek(1).v) && (name === 'Collections' || name === 'Generic')) { this.next(); name = this.next().v; }
    if (this.is('<')) {
      const s2 = this.pos;
      this.next();
      const args = [];
      for (;;) {
        const a = this.tryType();
        if (!a) { this.pos = s2; break; }
        args.push(a);
        if (this.accept(',')) continue;
        if (this.is('>')) { this.next(); name = `${name}<${args.join(',')}>`; break; }
        if (this.is('>>')) { // List<List<int>> : split >> into two >
          const tok = this.peek();
          this.toks.splice(this.pos, 1, { ...tok, v: '>', endCol: tok.col + 1 }, { ...tok, v: '>', col: tok.col + 1 });
          this.next(); name = `${name}<${args.join(',')}>`; break;
        }
        this.pos = s2; break;
      }
      if (this.pos === s2) { this.pos = save; return null; }
    }
    if (this.is('?') && !(this.peek(1).t === 'id' || this.peek(1).t === 'num' || this.peek(1).t === 'str')) this.next(); // nullable int?
    while (this.is('[') && (this.is(']', 1) || this.is(',', 1))) {
      if (this.is(',', 1)) throw new CsError('cs-unsupported', this.peek(), { what: 'multi-dimensional arrays [,]' });
      this.next(); this.next(); name += '[]';
    }
    return name;
  }

  // ---------- program ----------
  program() {
    const classes = [];
    const top = [];
    const topMethods = [];
    while ((this.is('using') && !this.is('(', 1)) || (this.java && (this.is('import') || this.is('package')))) {
      this.next();
      while (!this.is(';') && this.peek().t !== 'eof') {
        if (this.peek().line !== this.prev().line && this.prev().v !== 'import' && this.prev().v !== 'package' && this.prev().v !== 'using') break;
        this.next();
      }
      this.expect(';');
    }
    const members = () => {
      while (this.peek().t !== 'eof' && !this.is('}')) {
        if (this.is('namespace')) {
          this.next();
          this.ident(); while (this.accept('.')) this.ident();
          if (this.accept(';')) continue; // file-scoped namespace
          this.expect('{');
          members();
          this.expect('}');
          continue;
        }
        const save = this.pos;
        const mods = this.modifiers();
        if (this.is('class') || this.is('struct')) { classes.push(this.classDecl(mods)); continue; }
        if (this.is('interface') || this.is('enum')) throw new CsError('cs-unsupported', this.peek(), { what: this.peek().v });
        this.pos = save;
        if (classes.length || this.java) throw new CsError(this.java && (this.is('import') || this.is('package')) ? 'java-import-top' : 'cs-outside-class', this.peek());
        // top-level statements (C# 9+) and local functions
        const fn = this.tryMethodHeader(true);
        if (fn) { topMethods.push(fn); continue; }
        top.push(this.statement());
      }
    };
    members();
    if (this.is('}')) throw new CsError('cs-extra-brace', this.peek(), {}, { fix: { line: this.peek().line, col: this.peek().col, endLine: this.peek().line, endCol: this.peek().col + 1, text: '' } });
    return { classes, top, topMethods };
  }

  skipThrows() {
    if (this.java && this.accept('throws')) { this.tryType(); while (this.accept(',')) this.tryType(); }
  }

  modifiers() {
    const mods = new Set();
    while (this.peek().t === 'kw' && MODIFIERS.has(this.peek().v)) mods.add(this.next().v);
    return mods;
  }

  classDecl(mods) {
    this.next();
    const nameTok = this.ident();
    let base = null;
    if (this.is('<')) throw new CsError('cs-unsupported', this.peek(), { what: 'generic classes <T>' });
    if (this.accept(':') || (this.java && this.accept('extends'))) {
      const b = this.tryType();
      base = b;
      while (this.accept(',')) this.tryType();
    }
    if (this.java && this.accept('implements')) { this.tryType(); while (this.accept(',')) this.tryType(); }
    this.expect('{');
    const cls = { name: nameTok.v, tok: nameTok, base, fields: [], props: [], methods: [], ctors: [] };
    while (!this.is('}')) {
      if (this.peek().t === 'eof') throw new CsError('missing-brace', this.prev());
      const m = this.modifiers();
      const isStatic = m.has('static') || m.has('const');
      if ((this.is('class') || this.is('struct'))) throw new CsError('cs-unsupported', this.peek(), { what: 'classes inside classes' });
      // constructor: Name(
      if (this.isId() && this.peek().v === cls.name && this.is('(', 1)) {
        const tok = this.next();
        const params = this.paramList();
        this.skipThrows();
        let baseArgs = null;
        if (this.accept(':')) {
          const kw = this.next();
          if (kw.v !== 'base' && kw.v !== 'this') throw new CsError('cs-expected', kw, { what: 'base', got: kw.v });
          baseArgs = this.args();
        }
        const body = this.block();
        // Java: super(...) as the first line of a constructor calls the parent constructor
        const first = body.body[0];
        if (this.java && first && first.k === 'expr' && first.e.k === 'call' && first.e.fn.k === 'base') { baseArgs = first.e.args; body.body.shift(); }
        cls.ctors.push({ name: cls.name, tok, params, body, baseArgs });
        continue;
      }
      const type = this.tryType();
      if (!type) throw new CsError('cs-expected', this.peek(), { what: 'a type', got: String(this.peek().v) });
      const nameTok2 = this.ident();
      if (this.is('(')) {
        const params = this.paramList();
        this.skipThrows();
        let body;
        if (this.accept('=>')) { const e = this.expr(); this.expect(';'); body = { k: 'block', body: [type === 'void' ? { k: 'expr', e, line: e.tok.line } : { k: 'return', e, line: e.tok.line }] }; }
        else if (this.accept(';')) body = null; // abstract
        else body = this.block();
        cls.methods.push({ name: nameTok2.v, tok: nameTok2, ret: type, params, body, isStatic, mods: m });
        continue;
      }
      if (this.is('{')) { // property
        this.next();
        const prop = { name: nameTok2.v, tok: nameTok2, type, isStatic, get: null, set: null, auto: true, init: null };
        while (!this.is('}')) {
          this.modifiers();
          const acc = this.next();
          if (acc.v !== 'get' && acc.v !== 'set') throw new CsError('cs-expected', acc, { what: 'get or set', got: acc.v });
          if (this.accept(';')) continue;
          prop.auto = false;
          let b;
          if (this.accept('=>')) { const e = this.expr(); this.expect(';'); b = { k: 'block', body: [acc.v === 'get' ? { k: 'return', e, line: e.tok.line } : { k: 'expr', e, line: e.tok.line }] }; }
          else b = this.block();
          prop[acc.v] = b;
        }
        this.expect('}');
        if (this.accept('=')) { prop.init = this.varInit(); this.expect(';'); }
        cls.props.push(prop);
        continue;
      }
      if (this.is('=>')) { // expression-bodied read-only property
        this.next();
        const e = this.expr();
        this.expect(';');
        cls.props.push({ name: nameTok2.v, tok: nameTok2, type, isStatic, auto: false, get: { k: 'block', body: [{ k: 'return', e, line: e.tok.line }] }, set: null });
        continue;
      }
      // fields: Type a = 1, b;
      let nt = nameTok2;
      for (;;) {
        const init = this.accept('=') ? this.varInit() : null;
        cls.fields.push({ name: nt.v, tok: nt, type, init, isStatic });
        if (!this.accept(',')) break;
        nt = this.ident();
      }
      this.expect(';');
    }
    this.expect('}');
    return cls;
  }

  // "static int Add(int a, int b) { ... }" at the top level (local function)
  tryMethodHeader() {
    const save = this.pos;
    const mods = this.modifiers();
    const type = this.tryType();
    if (type && this.isId() && this.is('(', 1)) {
      const nameTok = this.next();
      const paramsSave = this.pos;
      try {
        const params = this.paramList();
        if (this.is('{') || this.is('=>')) {
          let body;
          if (this.accept('=>')) { const e = this.expr(); this.expect(';'); body = { k: 'block', body: [type === 'void' ? { k: 'expr', e, line: e.tok.line } : { k: 'return', e, line: e.tok.line }] }; }
          else body = this.block();
          return { name: nameTok.v, tok: nameTok, ret: type, params, body, isStatic: true, mods };
        }
      } catch (e) { if (!(e instanceof CsError)) throw e; }
      this.pos = paramsSave;
    }
    this.pos = save;
    return null;
  }

  paramList() {
    this.expect('(');
    const params = [];
    if (!this.is(')')) {
      for (;;) {
        let mod = null;
        if (this.is('out') || this.is('ref') || this.is('params')) mod = this.next().v;
        const type = this.tryType();
        if (!type) throw new CsError('cs-expected', this.peek(), { what: 'a type', got: String(this.peek().v) });
        const nameTok = this.ident();
        let ptype = type;
        while (this.java && this.is('[') && this.is(']', 1)) { this.next(); this.next(); ptype += '[]'; } // String args[]
        const def = this.accept('=') ? this.expr() : null;
        params.push({ type: ptype, name: nameTok.v, tok: nameTok, mod, def });
        if (!this.accept(',')) break;
      }
    }
    this.expect(')');
    return params;
  }

  // ---------- statements ----------
  block() {
    const open = this.peek();
    if (!this.is('{')) throw new CsError('cs-expected', open, { what: '{', got: String(open.v) });
    this.next();
    const body = [];
    while (!this.is('}')) {
      if (this.peek().t === 'eof') throw new CsError('missing-brace', this.prev(), {}, { open });
      body.push(this.statement());
    }
    this.next();
    return { k: 'block', body, line: open.line };
  }

  embedded() { return this.statement(true); }

  statement(embedded = false) {
    const t = this.peek();
    const line = t.line;
    if (this.is('{')) return this.block();
    if (this.is(';')) { this.next(); return { k: 'empty', line, tok: t }; }
    if (t.t === 'kw') {
      switch (t.v) {
        case 'if': {
          this.next(); this.expect('(');
          const c = this.expr(); this.expect(')');
          if (this.is(';')) this.emptyBodyWarning('if');
          const a = this.embedded();
          const b = this.accept('else') ? this.embedded() : null;
          return { k: 'if', c, a, b, line, tok: t };
        }
        case 'else': throw new CsError('stray-else', t);
        case 'while': {
          this.next(); this.expect('(');
          const c = this.expr(); this.expect(')');
          if (this.is(';')) this.emptyBodyWarning('while');
          return { k: 'while', c, body: this.embedded(), line, tok: t };
        }
        case 'do': {
          this.next();
          const body = this.embedded();
          this.expect('while'); this.expect('(');
          const c = this.expr(); this.expect(')'); this.expect(';');
          return { k: 'do', c, body, line, tok: t };
        }
        case 'for': {
          this.next();
          // for (int i = 0, i < 5, i++)  ->  commas instead of semicolons
          if (this.is('(')) {
            let depth = 0, semis = 0, firstComma = null, colon = false;
            for (let k = this.pos; k < this.toks.length; k++) {
              const tk = this.toks[k];
              if (tk.t === 'eof') break;
              if (tk.t === 'op' && tk.v === '(') depth++;
              if (tk.t === 'op' && tk.v === ')') { depth--; if (depth === 0) break; }
              if (depth === 1 && tk.t === 'op' && tk.v === ';') semis++;
              if (depth === 1 && tk.t === 'op' && tk.v === ',' && !firstComma) firstComma = tk;
              if (depth === 1 && tk.t === 'op' && tk.v === ':') colon = true;
            }
            if (semis === 0 && firstComma && !(this.java && colon)) throw new CsError('cs-for-semicolons', firstComma, {}, { fix: { line: firstComma.line, col: firstComma.col, endLine: firstComma.line, endCol: firstComma.col + 1, text: ';' } });
          }
          this.expect('(');
          if (this.java) { // Java's for-each:  for (int x : numbers)
            const sv = this.pos;
            const type = this.tryType();
            if (type && this.isId() && this.is(':', 1)) {
              const nameTok = this.next(); this.next();
              const coll = this.expr(); this.expect(')');
              return { k: 'foreach', type, name: nameTok.v, tok: nameTok, coll, body: this.embedded(), line };
            }
            this.pos = sv;
          }
          let init = null;
          if (!this.is(';')) {
            init = this.tryDecl();
            if (!init) { const es = [this.expr()]; while (this.accept(',')) es.push(this.expr()); init = { k: 'exprs', es }; }
          }
          if (this.is(',') || (this.is(')') && init)) throw new CsError('cs-for-semicolons', this.peek());
          this.expect(';');
          const c = this.is(';') ? null : this.expr();
          if (this.is(',')) throw new CsError('cs-for-semicolons', this.peek());
          this.expect(';');
          const iter = [];
          if (!this.is(')')) { iter.push(this.expr()); while (this.accept(',')) iter.push(this.expr()); }
          this.expect(')');
          if (this.is(';')) this.emptyBodyWarning('for');
          return { k: 'for', init, c, iter, body: this.embedded(), line, tok: t };
        }
        case 'foreach': {
          this.next(); this.expect('(');
          const type = this.tryType();
          if (!type) throw new CsError('cs-expected', this.peek(), { what: 'a type', got: String(this.peek().v) });
          const nameTok = this.ident();
          if (!this.is('in')) throw new CsError('cs-expected', this.peek(), { what: 'in', got: String(this.peek().v) });
          this.next();
          const coll = this.expr(); this.expect(')');
          return { k: 'foreach', type, name: nameTok.v, tok: nameTok, coll, body: this.embedded(), line };
        }
        case 'switch': {
          this.next(); this.expect('(');
          const e = this.expr(); this.expect(')'); this.expect('{');
          const sections = [];
          while (!this.is('}')) {
            if (this.peek().t === 'eof') throw new CsError('missing-brace', this.prev());
            const labels = [];
            while (this.is('case') || this.is('default')) {
              const lt = this.next();
              if (lt.v === 'default') labels.push({ def: true, tok: lt });
              else labels.push({ e: this.expr(), tok: lt });
              if (!this.is(':')) throw new CsError('cs-expected', this.peek(), { what: ':', got: String(this.peek().v) }, { fix: { line: this.prev().endLine, col: this.prev().endCol, endLine: this.prev().endLine, endCol: this.prev().endCol, text: ':' } });
              this.next();
            }
            if (!labels.length) throw new CsError('cs-expected', this.peek(), { what: 'case', got: String(this.peek().v) });
            const body = [];
            while (!this.is('case') && !this.is('default') && !this.is('}')) {
              if (this.peek().t === 'eof') throw new CsError('missing-brace', this.prev());
              body.push(this.statement());
            }
            sections.push({ labels, body, tok: labels[0].tok });
          }
          this.next();
          return { k: 'switch', e, sections, line, tok: t };
        }
        case 'break': this.next(); this.expect(';'); return { k: 'break', line, tok: t };
        case 'continue': this.next(); this.expect(';'); return { k: 'continue', line, tok: t };
        case 'return': {
          this.next();
          const e = this.is(';') ? null : this.expr();
          this.expect(';');
          return { k: 'return', e, line, tok: t };
        }
        case 'throw': {
          this.next();
          const e = this.is(';') ? null : this.expr();
          this.expect(';');
          return { k: 'throw', e, line, tok: t };
        }
        case 'try': {
          this.next();
          const body = this.block();
          const catches = [];
          while (this.is('catch')) {
            this.next();
            let type = 'Exception', name = null;
            if (this.accept('(')) {
              type = this.tryType() || 'Exception';
              if (this.isId()) name = this.next().v;
              this.expect(')');
            }
            catches.push({ type, name, body: this.block() });
          }
          const fin = this.accept('finally') ? this.block() : null;
          if (!catches.length && !fin) throw new CsError('cs-expected', this.peek(), { what: 'catch', got: String(this.peek().v) });
          return { k: 'try', body, catches, fin, line, tok: t };
        }
        case 'final':
        case 'const': {
          this.next();
          const d = this.tryDecl();
          if (!d) throw new CsError('cs-expected', this.peek(), { what: 'a type', got: String(this.peek().v) });
          this.expect(';');
          return d;
        }
        default: break;
      }
    }
    if (embedded && this.tryDeclPeek()) throw new CsError('cs-embedded-decl', t);
    const d = this.tryDecl();
    if (d) { this.expect(';'); return d; }
    const e = this.expr();
    if (!['assign', 'call', 'post', 'pre', 'new'].includes(e.k)) {
      if (e.k === 'bin' && e.op === '==') throw new CsError('comparison-unused', e.opTok, {}, { fix: { line: e.opTok.line, col: e.opTok.col, endLine: e.opTok.line, endCol: e.opTok.col + 2, text: '=' } });
      if (this.is(';') || this.peek().line !== this.prev().endLine) throw new CsError('cs-not-statement', e.tok);
    }
    this.expect(';');
    return { k: 'expr', e, line, tok: t };
  }

  tryDeclPeek() { const s = this.pos; const d = this.tryDeclHeader(); this.pos = s; return !!d; }
  tryDeclHeader() {
    const s = this.pos;
    const type = this.tryType();
    if (type && type !== 'void' && this.isId() && (this.is('=', 1) || this.is(';', 1) || this.is(',', 1) || this.is(')', 1) || this.peek(1).t === 'eof' || this.peek(1).line > this.peek().line || this.is('in', 1) || (this.java && this.is('[', 1) && this.is(']', 2)))) return type;
    this.pos = s;
    return null;
  }
  tryDecl() {
    const line = this.peek().line;
    const typeTok = this.peek();
    const type = this.tryDeclHeader();
    if (!type) return null;
    const vars = [];
    for (;;) {
      const nameTok = this.ident();
      let vtype = null;
      while (this.java && this.is('[') && this.is(']', 1)) { this.next(); this.next(); vtype = (vtype || type) + '[]'; } // int numbers[]
      const init = this.accept('=') ? this.varInit() : null;
      vars.push({ name: nameTok.v, tok: nameTok, init, type: vtype });
      if (!this.accept(',')) break;
    }
    return { k: 'decl', type, typeTok, vars, line };
  }
  varInit() {
    if (this.is('{')) { // int[] a = {1, 2, 3};
      const t = this.next();
      const items = [];
      while (!this.is('}')) { items.push(this.is('{') ? this.varInit() : this.expr()); if (!this.accept(',')) break; }
      this.expect('}');
      return { k: 'arrinit', items, tok: t };
    }
    return this.expr();
  }

  // ---------- expressions ----------
  expr() { return this.assignment(); }

  assignment() {
    const left = this.conditional();
    const t = this.peek();
    if (t.t === 'op' && ASSIGN_OPS.has(t.v)) {
      this.next();
      const value = this.is('{') && t.v === '=' ? this.varInit() : this.assignment();
      return { k: 'assign', op: t.v, target: left, value, tok: left.tok, opTok: t };
    }
    if (t.t === 'op' && (t.v === '=>' || t.v === '->')) throw new CsError('cs-unsupported', t, { what: `lambdas (${t.v})` });
    return left;
  }

  conditional() {
    const c = this.binary(0);
    if (this.is('?')) {
      const q = this.next();
      const a = this.assignment();
      this.expect(':');
      const b = this.assignment();
      return { k: 'cond', c, a, b, tok: c.tok, qTok: q };
    }
    return c;
  }

  binary(level) {
    const LEVELS = [['??'], ['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>=', 'is', 'as', 'instanceof'], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
    if (level >= LEVELS.length) return this.unary();
    let a = this.binary(level + 1);
    for (;;) {
      const t = this.peek();
      if (!((t.t === 'op' || t.t === 'kw') && LEVELS[level].includes(t.v))) break;
      this.next();
      if (t.v === 'is' || t.v === 'as' || t.v === 'instanceof') {
        const type = this.tryType();
        if (!type) throw new CsError('cs-expected', this.peek(), { what: 'a type', got: String(this.peek().v) });
        a = { k: t.v === 'instanceof' ? 'is' : t.v, e: a, type, tok: a.tok };
        continue;
      }
      const b = level === 0 ? this.binary(level) : this.binary(level + 1); // ?? is right-associative
      a = { k: 'bin', op: t.v, a, b, tok: a.tok, opTok: t };
      if (level === 0) break;
    }
    return a;
  }

  unary() {
    const t = this.peek();
    if (t.t === 'op' && ['!', '-', '+', '~'].includes(t.v)) { this.next(); return { k: 'un', op: t.v, e: this.unary(), tok: t }; }
    if (t.t === 'op' && (t.v === '++' || t.v === '--')) { this.next(); return { k: 'pre', op: t.v, e: this.unary(), tok: t }; }
    // cast: (int)x
    if (this.is('(') && (this.peek(1).t === 'id') && PRIMITIVES.has(this.peek(1).v) && this.is(')', 2)) {
      const after = this.peek(3);
      if (after.t !== 'op' || ['(', '-', '!', '+'].includes(after.v)) {
        this.next(); const type = this.next().v; this.next();
        return { k: 'cast', type, e: this.unary(), tok: t };
      }
    }
    return this.postfix(this.primary());
  }

  args() {
    this.expect('(');
    const args = [];
    if (!this.is(')')) {
      for (;;) {
        const at = this.peek();
        if (at.t === 'eof' || this.is(';') || this.is('{')) {
          const prev = this.prev();
          throw new CsError('missing-paren', { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol }, {}, { fix: { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol, text: ')' } });
        }
        if (this.is('out') || this.is('ref')) {
          const mt = this.next();
          const s = this.pos;
          const type = this.tryType();
          if (type && this.isId()) { const nt = this.next(); args.push({ mod: mt.v, declType: type, name: nt.v, tok: nt }); }
          else { this.pos = s; const e = this.unary(); args.push({ mod: mt.v, e, tok: e.tok }); }
        } else {
          const e = this.expr();
          args.push({ e, tok: e.tok });
        }
        if (this.accept(',')) continue;
        if (this.is(')')) break;
        const bad = this.peek();
        if (bad.t === 'id' || bad.t === 'str' || bad.t === 'num' || bad.t === 'istr' || bad.t === 'char') {
          const prev = this.prev();
          throw new CsError('missing-comma', { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol }, { text: '' },
            { fix: { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol, text: ',' } });
        }
        const prev = this.prev();
        throw new CsError('missing-paren', { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol }, {}, { fix: { line: prev.endLine, col: prev.endCol, endLine: prev.endLine, endCol: prev.endCol, text: ')' } });
      }
    }
    this.next();
    return args;
  }

  primary() {
    const t = this.peek();
    switch (t.t) {
      case 'num': this.next(); return { k: 'lit', type: t.ntype, v: t.v, tok: t };
      case 'str': this.next(); return { k: 'lit', type: 'string', v: t.v, tok: t };
      case 'char': this.next(); return { k: 'lit', type: 'char', v: t.v, tok: t };
      case 'istr': {
        this.next();
        const parts = t.v.map((part) => {
          if (typeof part === 'string') return part;
          const sub = new Parser(lex(part.src, part.line, part.col, this.dialect), this.dialect);
          if (sub.peek().t === 'eof') throw new CsError('expected-expression', { line: part.line, col: part.col, endLine: part.line, endCol: part.col + 1 });
          const e = sub.expr();
          if (sub.peek().t !== 'eof') throw new CsError('cs-expected', sub.peek(), { what: '}', got: String(sub.peek().v) });
          return { e, align: part.align, fmt: part.fmt };
        });
        return { k: 'istr', parts, tok: t };
      }
      case 'id': this.next(); return { k: 'name', name: t.v, tok: t };
      case 'kw':
        if (t.v === 'true' || t.v === 'false') { this.next(); return { k: 'lit', type: 'bool', v: t.v === 'true', tok: t }; }
        if (t.v === 'null') { this.next(); return { k: 'lit', type: 'null', v: null, tok: t }; }
        if (t.v === 'this') { this.next(); return { k: 'this', tok: t }; }
        if (t.v === 'base' || t.v === 'super') { this.next(); return { k: 'base', tok: t }; }
        if (t.v === 'new') return this.newExpr();
        if (t.v === 'default') { this.next(); if (this.accept('(')) { const type = this.tryType(); this.expect(')'); return { k: 'default', type, tok: t }; } return { k: 'default', type: null, tok: t }; }
        break;
      case 'op':
        if (t.v === '(') {
          this.next();
          const e = this.expr();
          this.expect(')');
          return { ...e, paren: true };
        }
        break;
      default: break;
    }
    if (t.t === 'eof') throw new CsError('missing-brace', this.prev());
    throw new CsError('expected-expression', t, { got: String(t.v) });
  }

  newExpr() {
    const t = this.next();
    if (this.is('[')) { // new[] { 1, 2 }
      this.next(); this.expect(']');
      const init = this.varInit();
      return { k: 'newarr', elem: null, size: null, init, tok: t };
    }
    // element type without [] (we read [size] ourselves)
    const s = this.pos;
    let type = this.peek().t === 'id' ? this.next().v : null;
    if (!type) throw new CsError('cs-expected', this.peek(), { what: 'a type', got: String(this.peek().v) });
    if (this.java && this.is('<') && this.is('>', 1)) { this.next(); this.next(); type += '<>'; } // new ArrayList<>()
    else if (this.is('<')) { this.pos = s; type = this.tryType(); }
    if (this.is('[')) {
      this.next();
      if (this.accept(']')) {
        let elem = type;
        while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); elem += '[]'; }
        const init = this.varInit();
        return { k: 'newarr', elem, size: null, init, tok: t };
      }
      const size = this.expr();
      if (this.is(',')) throw new CsError('cs-unsupported', this.peek(), { what: 'multi-dimensional arrays [,]' });
      this.expect(']');
      let elem = type;
      while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); elem += '[]'; }
      const init = this.is('{') ? this.varInit() : null;
      return { k: 'newarr', elem, size, init, tok: t };
    }
    let args = [];
    if (this.is('(')) args = this.args();
    let init = null;
    if (this.is('{')) { // new List<int> { 1, 2 }  or  new Person { Name = "Ali" }
      this.next();
      init = [];
      while (!this.is('}')) {
        if (this.peek().t === 'eof') throw new CsError('missing-brace', this.prev());
        if (this.is('{')) { const it = this.next(); const k = this.expr(); this.expect(','); const v = this.expr(); this.expect('}'); init.push({ kv: [k, v], tok: it }); }
        else if (this.isId() && this.is('=', 1)) { const nt = this.next(); this.next(); init.push({ prop: nt.v, tok: nt, e: this.expr() }); }
        else init.push({ e: this.expr() });
        if (!this.accept(',')) break;
      }
      this.expect('}');
    }
    return { k: 'new', type, args, init, tok: t };
  }

  postfix(e) {
    for (;;) {
      const t = this.peek();
      if (this.is('.') || this.is('?.')) {
        this.next();
        const nt = this.peek();
        if (nt.t !== 'id') throw new CsError('cs-expected', nt, { what: 'a name', got: String(nt.v) });
        this.next();
        e = { k: 'member', obj: e, name: nt.v, tok: e.tok, nameTok: nt, nullSafe: t.v === '?.' };
      } else if (this.is('(')) {
        const args = this.args();
        e = { k: 'call', fn: e, args, tok: e.tok, endTok: this.prev() };
      } else if (this.is('[')) {
        this.next();
        const idx = this.expr();
        if (this.is(',')) throw new CsError('cs-unsupported', this.peek(), { what: 'multi-dimensional arrays [,]' });
        this.expect(']');
        e = { k: 'index', obj: e, idx, tok: e.tok, endTok: this.prev() };
      } else if (this.is('++') || this.is('--')) {
        this.next();
        e = { k: 'post', op: t.v, e, tok: e.tok };
      } else return e;
    }
  }
}
