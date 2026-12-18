// Hardware & Software course — the math engine.
// Every number, table, simplification and K-map answer in the course is COMPUTED here,
// so lessons and quizzes can never show a wrong answer.

export const DIG = '0123456789ABCDEF';
export const SUB = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
export const SUP = (n) => String(n).replace(/[-\d]/g, (d) => (d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
export const BASE_NAME = { 2: 'binary', 8: 'octal', 10: 'decimal', 12: 'duodecimal', 16: 'hexadecimal' };
/** "~A" → A with a bar (combining macron). Lessons are written with ~ for NOT. */
export const bar = (s) => String(s).replace(/~([A-Za-z])/g, '$1\u0304');

// ------------------------------------------------------------------ numbers
/** Is `s` a valid number in base b?  (allows one '.') */
export function validIn(s, b) {
  const t = String(s).toUpperCase().trim();
  if (!t || !/^[0-9A-F]*\.?[0-9A-F]*$/.test(t) || t === '.') return false;
  return [...t.replace('.', '')].every((c) => DIG.indexOf(c) >= 0 && DIG.indexOf(c) < b);
}
/** Value of a number string in base b (exact for the sizes we use). */
export function toDec(s, b) {
  const t = String(s).toUpperCase();
  const [w, f = ''] = t.split('.');
  let v = 0;
  for (const c of w) v = v * b + DIG.indexOf(c);
  let p = 1 / b;
  for (const c of f) { v += DIG.indexOf(c) * p; p /= b; }
  return v;
}
/** Place-value breakdown: [{d, pos, weight, value}] */
export function places(s, b) {
  const t = String(s).toUpperCase();
  const [w, f = ''] = t.split('.');
  const out = [];
  [...w].forEach((c, i) => { const pos = w.length - 1 - i; out.push({ d: c, pos, weight: b ** pos, value: DIG.indexOf(c) * b ** pos }); });
  [...f].forEach((c, i) => { const pos = -(i + 1); out.push({ d: c, pos, weight: b ** pos, value: DIG.indexOf(c) * b ** pos, frac: true }); });
  return out;
}
/** Whole number → base b, with the division ladder. */
export function divSteps(n, b) {
  const steps = [];
  let x = Math.floor(n);
  if (x === 0) return { steps: [{ n: 0, q: 0, r: 0 }], digits: '0' };
  while (x > 0) { steps.push({ n: x, q: Math.floor(x / b), r: x % b }); x = Math.floor(x / b); }
  return { steps, digits: steps.map((s) => DIG[s.r]).reverse().join('') };
}
/** Fraction (0 ≤ f < 1) → base b by repeated multiplication. */
export function fracSteps(f, b, max = 6) {
  const steps = [];
  let x = f;
  const seen = new Set();
  while (x > 1e-12 && steps.length < max) {
    const key = x.toFixed(10);
    if (seen.has(key)) break;
    seen.add(key);
    const p = x * b;
    const d = Math.floor(p + 1e-9);
    steps.push({ f: x, p, d });
    x = p - d;
    if (Math.abs(x) < 1e-9) x = 0;
  }
  return { steps, digits: steps.map((s) => DIG[s.d]).join(''), exact: x === 0 };
}
/** Decimal → base b string (whole + fraction digits). */
export function fromDec(n, b, fracMax = 6) {
  const w = divSteps(Math.floor(n), b).digits;
  const fr = n - Math.floor(n);
  if (fr < 1e-12) return w;
  return w + '.' + fracSteps(fr, b, fracMax).digits;
}
export function convert(s, from, to) {
  return fromDec(toDec(s, from), to);
}
/** Group bits in groups of `size` (3 → octal, 4 → hex), padding away from the point. */
export function groupBits(bin, size) {
  let [w, f = ''] = String(bin).split('.');
  w = w.replace(/^0+(?=.)/, '');
  while (w.length % size) w = '0' + w;
  while (f.length % size) f = f + '0';
  const gw = w.match(new RegExp(`.{${size}}`, 'g')) || [];
  const gf = f ? f.match(new RegExp(`.{${size}}`, 'g')) : [];
  const digit = (g) => DIG[parseInt(g, 2)];
  return { whole: gw.map((g) => ({ g, d: digit(g) })), frac: gf.map((g) => ({ g, d: digit(g) })) };
}
export function fmtNum(v) {
  if (Number.isInteger(v)) return String(v);
  return String(+v.toFixed(6));
}

// ------------------------------------------------------------------ binary arithmetic
/** Column addition in base b. Returns columns right→left with carries. */
export function addCols(a, c, b = 2) {
  const n = Math.max(a.length, c.length);
  const A = a.padStart(n, '0'), B = c.padStart(n, '0');
  const cols = [];
  let carry = 0;
  for (let i = n - 1; i >= 0; i--) {
    const x = DIG.indexOf(A[i]), y = DIG.indexOf(B[i]);
    const s = x + y + carry;
    cols.push({ i, x, y, cin: carry, d: s % b, cout: s >= b ? 1 : 0, sum: s });
    carry = s >= b ? 1 : 0;
  }
  const res = (carry ? '1' : '') + cols.map((k) => DIG[k.d]).reverse().join('');
  return { A, B, cols, carry, res };
}
/** Column subtraction (a ≥ c) in base b with borrows. */
export function subCols(a, c, b = 2) {
  const n = Math.max(a.length, c.length);
  const A = a.padStart(n, '0'), B = c.padStart(n, '0');
  const cols = [];
  let borrow = 0;
  for (let i = n - 1; i >= 0; i--) {
    let x = DIG.indexOf(A[i]) - borrow;
    const y = DIG.indexOf(B[i]);
    const bin = borrow;
    let bout = 0;
    if (x < y) { x += b; bout = 1; }
    cols.push({ i, top: DIG.indexOf(A[i]), x, y, bin, bout, d: x - y });
    borrow = bout;
  }
  const res = cols.map((k) => DIG[k.d]).reverse().join('').replace(/^0+(?=.)/, '');
  return { A, B, cols, res };
}
/** Shift-and-add binary multiplication. */
export function mulRows(a, c) {
  const rows = [...c].reverse().map((bit, k) => (bit === '1' ? a + '0'.repeat(k) : '0'.repeat(a.length + k)));
  const res = (parseInt(a, 2) * parseInt(c, 2)).toString(2);
  return { rows, res };
}

// ------------------------------------------------------------------ complements
/** (r−1)'s and r's complement of the digit string s (keeps the number of digits). */
export function complements(s, b) {
  const t = String(s).toUpperCase();
  const max = DIG[b - 1];
  const dim = [...t].map((c) => DIG[b - 1 - DIG.indexOf(c)]).join('');
  // r's = (r−1)'s + 1, kept to n digits
  const n = t.length;
  const v = (toDec(dim, b) + 1) % b ** n;
  const rad = divSteps(v, b).digits.padStart(n, '0');
  return { max: max.repeat(n), dim, rad, n };
}
/** The 2's complement shortcut: copy from the right up to and including the first 1, flip the rest. */
export function twosShortcut(bits) {
  const i = bits.lastIndexOf('1');
  if (i < 0) return { keep: bits.length, res: bits };
  const res = [...bits].map((c, k) => (k < i ? (c === '1' ? '0' : '1') : c)).join('');
  return { keep: bits.length - i, res };
}

// ------------------------------------------------------------------ Boolean algebra
// Grammar:  expr := term ('+' term)* ;  term := xor (('·'|implicit) xor)* ;
// xor handled at OR level with '⊕' ;  factor := VAR | 0 | 1 | '(' expr ')' ; postfix ′ or ' = NOT ; prefix ~ = NOT
export function parse(src) {
  const s = bar(String(src)).normalize('NFD').replace(/\s+/g, '');
  let i = 0;
  const peek = () => s[i];
  function expr() {
    let l = xterm();
    while (peek() === '+') { i++; l = { op: 'or', a: l, b: xterm() }; }
    return l;
  }
  function xterm() {
    let l = term();
    while (peek() === '⊕' || peek() === '^') { i++; l = { op: 'xor', a: l, b: term() }; }
    return l;
  }
  function term() {
    let l = fac();
    for (;;) {
      if (peek() === '·' || peek() === '*' || peek() === '.') { i++; l = { op: 'and', a: l, b: fac() }; continue; }
      if (peek() && /[A-Za-z01(~]/.test(peek())) { l = { op: 'and', a: l, b: fac() }; continue; }
      return l;
    }
  }
  function fac() {
    let n;
    const c = peek();
    if (c === '~') { i++; return { op: 'not', a: fac() }; }
    if (c === '(') { i++; n = expr(); if (peek() !== ')') throw new Error('Missing )'); i++; }
    else if (c === '0' || c === '1') { i++; n = { op: 'const', v: +c }; }
    else if (c && /[A-Za-z]/.test(c)) {
      let name = c; i++;
      // allow names like Cin / Co (a capital followed by lowercase letters)
      while (peek() && /[a-z]/.test(peek()) && /[A-Z]/.test(name[0])) { name += peek(); i++; }
      n = { op: 'var', name };
    } else throw new Error(c ? `Unexpected "${c}"` : 'Unexpected end');
    for (;;) {
      if (peek() === '\u0304' || peek() === '\u0305') { i++; n = { op: 'not', a: n }; continue; }
      if (peek() === "'" || peek() === '′') { i++; n = { op: 'not', a: n }; continue; }
      return n;
    }
  }
  const tree = expr();
  if (i < s.length) throw new Error(`Unexpected "${s[i]}"`);
  return tree;
}
export function varsOf(tree, set = new Set()) {
  if (tree.op === 'var') set.add(tree.name);
  if (tree.a) varsOf(tree.a, set);
  if (tree.b) varsOf(tree.b, set);
  return set;
}
export function sortVars(vs) {
  const order = ['A', 'B', 'C', 'D', 'Cin', 'X', 'Y', 'Z', 'x', 'y', 'z', 'w'];
  return [...vs].sort((p, q) => (order.indexOf(p) + 1 || 99) - (order.indexOf(q) + 1 || 99) || p.localeCompare(q));
}
export function evalB(tree, env) {
  switch (tree.op) {
    case 'var': return env[tree.name] ? 1 : 0;
    case 'const': return tree.v;
    case 'not': return evalB(tree.a, env) ? 0 : 1;
    case 'and': return evalB(tree.a, env) & evalB(tree.b, env);
    case 'or': return evalB(tree.a, env) | evalB(tree.b, env);
    case 'xor': return evalB(tree.a, env) ^ evalB(tree.b, env);
    default: return 0;
  }
}
const PREC = { or: 1, xor: 2, and: 3, not: 4, var: 5, const: 5 };
/** Pretty text with bars (combining macron) on single letters and ′ on groups. */
export function show(tree, parent = 0) {
  let s;
  switch (tree.op) {
    case 'var': return tree.name;
    case 'const': return String(tree.v);
    case 'not':
      if (tree.a.op === 'var') return tree.a.name.length === 1 ? tree.a.name + '\u0304' : tree.a.name + '′';
      return (tree.a.op === 'const' ? show(tree.a) : '(' + show(tree.a) + ')') + '′';
    case 'and': s = show(tree.a, 3) + andSep(tree) + show(tree.b, 3); break;
    case 'or': s = show(tree.a, 1) + ' + ' + show(tree.b, 1); break;
    case 'xor': s = show(tree.a, 2) + ' ⊕ ' + show(tree.b, 2); break;
    default: s = '?';
  }
  return PREC[tree.op] < parent ? '(' + s + ')' : s;
}
function andSep(t) {
  // write AB for single letters, A·(…) or Cin·… otherwise
  const simple = (x) => (x.op === 'var' && x.name.length === 1) || (x.op === 'not' && x.a.op === 'var' && x.a.name.length === 1) || x.op === 'and';
  return simple(t.a) && simple(t.b) ? '' : '·';
}
export function truthTable(exprs, vars) {
  const trees = exprs.map((e) => (typeof e === 'string' ? parse(e) : e));
  const vs = vars || sortVars(trees.reduce((s, t) => varsOf(t, s), new Set()));
  const rows = [];
  for (let m = 0; m < 2 ** vs.length; m++) {
    const env = {};
    vs.forEach((v, k) => { env[v] = (m >> (vs.length - 1 - k)) & 1; });
    rows.push({ m, env, out: trees.map((t) => evalB(t, env)) });
  }
  return { vars: vs, rows, trees };
}
export function minterms(expr, vars) {
  const { rows } = truthTable([expr], vars);
  return rows.filter((r) => r.out[0]).map((r) => r.m);
}
export function equivalent(e1, e2, vars) {
  const t1 = typeof e1 === 'string' ? parse(e1) : e1, t2 = typeof e2 === 'string' ? parse(e2) : e2;
  const vs = vars || sortVars(varsOf(t2, varsOf(t1)));
  const { rows } = truthTable([t1, t2], vs);
  return rows.every((r) => r.out[0] === r.out[1]);
}
/** Sub-expressions worth showing as columns in a truth table (bottom-up, no duplicates). */
export function subColumns(tree) {
  const out = [];
  const seen = new Set();
  (function rec(t) {
    if (t.op === 'var' || t.op === 'const') return;
    if (t.a) rec(t.a);
    if (t.b) rec(t.b);
    const k = show(t);
    if (!seen.has(k)) { seen.add(k); out.push(t); }
  })(tree);
  return out;
}

// ------------------------------------------------------------------ K-maps
const GRAY = { 1: [0, 1], 2: [0, 1, 3, 2] };
/** Layout of a K-map for n variables: rows/cols are gray-ordered bit patterns. */
export function kmapShape(vars) {
  const n = vars.length;
  const rv = n === 4 ? 2 : 1;            // A | AB on the rows
  const cv = n - rv;                     // B | BC | CD on the columns
  const rows = GRAY[rv], cols = GRAY[cv];
  const cell = (r, c) => (rows[r] << cv) | cols[c];
  return { n, rv, cv, rows, cols, cell, rowVars: vars.slice(0, rv), colVars: vars.slice(rv) };
}
export const bits = (v, n) => v.toString(2).padStart(n, '0');

/** Cubes: {mask, val} — mask bit 1 = variable kept. All prime implicants of the ones. */
function primes(ones, n) {
  const onesSet = new Set(ones);
  const all = [];
  for (let mask = 0; mask < 2 ** n; mask++) {
    for (let val = 0; val < 2 ** n; val++) {
      if ((val & ~mask) !== 0) continue;
      // every minterm covered by this cube must be a 1
      let ok = true;
      const cells = [];
      for (let m = 0; m < 2 ** n && ok; m++) if ((m & mask) === val) { cells.push(m); if (!onesSet.has(m)) ok = false; }
      if (ok) all.push({ mask, val, cells });
    }
  }
  // keep cubes not contained in a bigger valid cube
  return all.filter((c) => !all.some((d) => d !== c && d.cells.length > c.cells.length && c.cells.every((m) => d.cells.includes(m))));
}
function cubeTerm(c, vars) {
  const n = vars.length;
  let s = '';
  for (let k = 0; k < n; k++) {
    const bit = 1 << (n - 1 - k);
    if (c.mask & bit) s += (c.val & bit) ? vars[k] : '~' + vars[k];
  }
  return s || '1';
}
/** Minimal sum of products (exact, by searching covers of prime implicants). */
export function minimize(ones, vars) {
  const n = vars.length;
  if (!ones.length) return { groups: [], expr: '0' };
  if (ones.length === 2 ** n) return { groups: [{ mask: 0, val: 0, cells: ones.slice(), term: '1' }], expr: '1' };
  const P = primes(ones, n);
  const lits = (c) => c.mask.toString(2).split('1').length - 1;
  let best = null;
  const k = P.length;
  // try covers of growing size
  for (let size = 1; size <= k && !best; size++) {
    const idx = [];
    (function choose(start) {
      if (idx.length === size) {
        const cov = new Set(idx.flatMap((i) => P[i].cells));
        if (ones.every((m) => cov.has(m))) {
          const cost = idx.reduce((a, i) => a + lits(P[i]), 0);
          if (!best || cost < best.cost) best = { cost, idx: idx.slice() };
        }
        return;
      }
      for (let i = start; i < k; i++) { idx.push(i); choose(i + 1); idx.pop(); }
    })(0);
  }
  const groups = best.idx.map((i) => ({ ...P[i], term: cubeTerm(P[i], vars) }))
    .sort((a, b) => b.cells.length - a.cells.length || Math.min(...a.cells) - Math.min(...b.cells));
  return { groups, expr: groups.map((g) => g.term).join(' + ') };
}
/** Group (cube) given as a term like "~AB" → its cells. */
export function termCells(term, vars) {
  return minterms(term, vars);
}
