// Practice: students TYPE the answer. A wrong answer is diagnosed — Piraki says WHICH mistake it was
// (reversed remainders, forgot the carry, wrong complement…) and can show the full solution.
import * as C from './core.js';
import { GATE_FN } from './w-logic.js';
import { SIMPLE } from './quiz.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const S = C.SUB;
const rev = (s) => [...s].reverse().join('');
/** Clean up a typed number: capitals, no spaces/subscripts, no useless zeros. */
export function normNum(s) {
  let t = String(s).toUpperCase().replace(/[\s_₀-₉]/g, '').replace(/^\+/, '');
  if (t.startsWith('.')) t = '0' + t;
  if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, '');
  t = t.replace(/^0+(?=[0-9A-F])/, '');
  return t;
}
const digitsOk = (s, b) => /^[0-9A-Z]*\.?[0-9A-Z]*$/.test(s) && [...s.replace('.', '')].every((c) => C.DIG.indexOf(c) >= 0 && C.DIG.indexOf(c) < b);
const badDigit = (s, b) => [...s.replace('.', '')].find((c) => !(C.DIG.indexOf(c) >= 0 && C.DIG.indexOf(c) < b));
const allowed = (b) => (b <= 10 ? `0–${b - 1}` : `0–9 and A–${C.DIG[b - 1]}`);
const right = (msg = '') => ({ ok: true, msg });
const wrong = (msg) => ({ ok: false, msg });

// ------------------------------------------------------------------ conversions
const FRACS = [0.5, 0.25, 0.75, 0.125, 0.375, 0.625, 0.875];
function convertProblem() {
  const kind = pick(['10-2', '10-2', '2-10', '2-10', '10-8', '8-10', '10-16', '16-10', '2-16', '16-2', '2-8', '8-2', '8-16', 'f10-2', 'f2-10']);
  const fracQ = kind.startsWith('f');
  const [from, to] = kind.replace('f', '').split('-').map(Number);
  let val;
  if (fracQ) val = rnd(2, 30) + pick(FRACS);
  else if (from === 2 || to === 2) val = rnd(10, 160);
  else if (from === 16 || to === 16) val = rnd(30, 999);
  else val = rnd(20, 500);
  const num = C.fromDec(val, from);
  const ans = C.fromDec(val, to);
  return {
    prompt: `Convert ${num}${S(from)} to base ${to}.`,
    fields: [{ label: `answer in base ${to}`, ph: to === 16 ? 'e.g. 3F' : to === 10 ? 'e.g. 45' : 'e.g. 101101' }],
    answer: `${ans}${S(to)}`,
    solution: { type: 'convert', num, from, to },
    check([raw]) {
      const a = normNum(raw);
      if (!a) return wrong('Type your answer first.');
      if (!digitsOk(a, to)) {
        const b = badDigit(a, to);
        if (to === 16 && /^1[0-5]$/.test(b + '')) return wrong('In hex, numbers 10–15 are ONE letter: 10 = A, 11 = B, 12 = C, 13 = D, 14 = E, 15 = F.');
        return wrong(`"${b}" is not a digit in base ${to}. Base ${to} only uses ${allowed(to)}.${to === 2 ? ' Remainders when dividing by 2 can only be 0 or 1.' : ''}`);
      }
      if (a === ans) return right();
      const [aw, af = ''] = a.split('.');
      const [rw, rf = ''] = ans.split('.');
      if (rf && !af && aw === rw) return wrong(`The whole part ${rw} is right ✓ — but you forgot the part after the point! Multiply ${C.fmtNum(val - Math.floor(val))} by ${to} again and again.`);
      const rawW = String(raw).toUpperCase().replace(/[\s_₀-₉]/g, '').split('.')[0];
      if (aw !== rw && rawW.length > 1 && rev(rawW).replace(/^0+(?=.)/, '') === rw) return wrong('You read the remainders from TOP to BOTTOM. The first remainder is the LAST digit (the 1s place) — read them from the BOTTOM up.');
      if (aw === rw && af && rf && rev(af) === rf) return wrong(`The whole part ${rw} is right ✓. But the fraction digits are backwards: the FIRST multiplication gives the FIRST digit after the point — read them top DOWN.`);
      if (aw === rw && af && rf && af !== rf) return wrong(`The whole part ${rw} is right ✓. The fraction is not: multiply only the part after the point by ${to}, take the digit before the point each time.`);
      if (from === 2 && (to === 8 || to === 16)) {
        const size = to === 8 ? 3 : 4;
        let b = num; while (b.length % size) b += '0';
        const leftGroups = b.match(new RegExp(`.{${size}}`, 'g')).map((g) => C.DIG[parseInt(g, 2)]).join('');
        if (a === leftGroups.replace(/^0+(?=.)/, '')) return wrong(`You grouped from the LEFT. Always start the groups of ${size} at the RIGHT end (at the point) and add zeros on the LEFT.`);
      }
      if (to === 10 && !fracQ) {
        const sum = [...num].reduce((s, c) => s + C.DIG.indexOf(c), 0);
        if (Number(a) === sum) return wrong('You only added the digits together. First multiply each digit by its place weight (1, ' + from + ', ' + from * from + ' …), then add.');
        if (from === 16) {
          const off = [...num].reduce((s, c) => s * 16 + (C.DIG.indexOf(c) > 9 ? C.DIG.indexOf(c) + 1 : C.DIG.indexOf(c)), 0);
          if (Number(a) === off) return wrong('Check your hex letters: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15 (not 11 … 16).');
        }
        const r2 = C.toDec(rev(num), from);
        if (Number(a) === r2) return wrong('You used the place weights from the wrong side. The RIGHTMOST digit has weight 1, the next one ' + from + ', then ' + from * from + ' …');
      }
      const v = C.toDec(a, to);
      const diff = v - val;
      let hint = '';
      if (to !== 10 && Math.abs(diff) === 1) hint = ' Very close — check the last division/remainder.';
      else if (to !== 10 && Number.isInteger(Math.log(Math.abs(diff)) / Math.log(to))) hint = ' One digit is wrong — look again at that remainder.';
      return wrong(`Not quite. Your answer ${a}${S(to)} is worth ${C.fmtNum(v)}${S(10)}, but ${num}${S(from)} is ${C.fmtNum(val)}${S(10)}.${hint}`);
    },
  };
}

// ------------------------------------------------------------------ binary math
function mathProblem() {
  const op = pick(['+', '+', '−', '−', '×']);
  let a, b;
  if (op === '+') { a = rnd(5, 40); b = rnd(3, 40); } else if (op === '−') { b = rnd(3, 30); a = b + rnd(2, 30); } else { a = rnd(3, 15); b = rnd(2, 7); }
  const A = C.fromDec(a, 2), B = C.fromDec(b, 2);
  const res = op === '+' ? a + b : op === '−' ? a - b : a * b;
  const R = C.fromDec(res, 2);
  return {
    prompt: `${A}₂ ${op} ${B}₂ = ?`,
    fields: [{ label: 'answer in binary', ph: 'e.g. 10110' }],
    answer: `${R}₂`,
    solution: { type: 'arith', a: A, b: B, op: op === '−' ? '-' : op },
    check([raw]) {
      const x = normNum(raw);
      if (!x) return wrong('Type your answer first.');
      if (!digitsOk(x, 2)) return wrong(`Binary answers only use 0 and 1. ${/2/.test(x) ? 'Remember: 1 + 1 = 10₂ (write 0, carry 1) — there is no "2".' : ''}`);
      if (x === R) return right();
      const v = parseInt(x, 2);
      if (op === '+' && v === (a ^ b)) return wrong('You forgot the CARRIES. When a column is 1 + 1, write 0 and carry 1 into the next column on the left.');
      if (op === '−' && v === (a ^ b)) return wrong('You forgot to BORROW. When the top digit is 0 and you take away 1, borrow from the left: 10 − 1 = 1, and the left neighbour gets 1 smaller.');
      if (op === '×' && v === a + b) return wrong('You ADDED the numbers. For × copy the top number for every 1 in the bottom number (shifted left), then add those rows.');
      if (rev(x).replace(/^0+/, '') === R) return wrong('Your digits are backwards — write the result from the right, column by column.');
      return wrong(`Not quite. In decimal this is ${a} ${op} ${b} = ${res}, but your answer ${x}₂ is ${v}. Go column by column from the right.`);
    },
  };
}

// ------------------------------------------------------------------ complements
function compProblem() {
  const b = pick([2, 2, 8, 10, 10, 16]);
  const n = b === 2 ? pick([5, 6, 8]) : rnd(2, 4);
  let num;
  do { num = C.fromDec(rnd(1, b ** n - 1), b).padStart(n, '0'); } while (/^0+$/.test(num));
  const c = C.complements(num, b);
  const askRadix = Math.random() < 0.5;
  const right_ = askRadix ? c.rad : c.dim;
  const name = askRadix ? `${b}'s` : `${b - 1}'s`;
  const fromR = [...num].map((d) => C.DIG[(b - C.DIG.indexOf(d)) % b]).join('');
  return {
    prompt: `Find the ${name} complement of ${num}${S(b)} (keep ${n} digits).`,
    fields: [{ label: `${name} complement`, ph: 'e.g. ' + '0'.repeat(n) }],
    answer: `${right_}${S(b)}`,
    solution: { type: 'comp', num, base: b },
    check([raw]) {
      const x = String(raw).toUpperCase().replace(/[\s₀-₉]/g, '');
      if (!x) return wrong('Type your answer first.');
      if (!digitsOk(x, b)) return wrong(`"${badDigit(x, b)}" is not a digit in base ${b} (only ${allowed(b)}).`);
      if (x === right_) return right();
      if (x.padStart(n, '0') === right_) return right(`Correct value ✓ — in exams keep all ${n} digits: ${right_}.`);
      if (x.padStart(n, '0') === (askRadix ? c.dim : c.rad)) return wrong(askRadix ? `That is the ${b - 1}'s complement. The ${b}'s complement is one more: add 1 at the end.` : `You added 1 — that gives the ${b}'s complement. The ${b - 1}'s complement is just "biggest digit minus each digit", with NO +1.`);
      if (x.padStart(n, '0') === fromR) return wrong(`Subtract every digit from the BIGGEST digit of base ${b}, which is ${C.DIG[b - 1]} — not from ${b}.`);
      if (b === 2 && askRadix && x.padStart(n, '0') === num) return wrong('You copied the number. 2\'s complement: flip every bit, then add 1.');
      return wrong(`Not quite. Write ${C.DIG[b - 1].repeat(n)} and subtract ${num} digit by digit${askRadix ? ', then add 1' : ''}.`);
    },
  };
}

// ------------------------------------------------------------------ gates
const GATES = ['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];
const RULE = { AND: 'AND is 1 only when BOTH inputs are 1.', OR: 'OR is 1 when AT LEAST ONE input is 1.', NAND: 'NAND = AND then NOT: it is 0 only when both inputs are 1.', NOR: 'NOR = OR then NOT: it is 1 only when both inputs are 0.', XOR: 'XOR is 1 when the inputs are DIFFERENT.', XNOR: 'XNOR is 1 when the inputs are the SAME.' };
const PARTNER = { NAND: 'AND', NOR: 'OR', XNOR: 'XOR', AND: 'NAND', OR: 'NOR', XOR: 'XNOR' };
function gatesProblem() {
  const g = pick(GATES);
  if (Math.random() < 0.55) {
    const a = rnd(0, 1), b = rnd(0, 1);
    const out = GATE_FN[g](a, b);
    return {
      prompt: `A = ${a}, B = ${b}. What does the ${g} gate output?`,
      visual: { type: 'circuit', preset: g, values: [a, b] },
      fields: [{ label: 'output (0 or 1)', ph: '0 or 1', w: 90 }],
      answer: String(out),
      solution: { type: 'circuit', preset: g, values: [a, b] },
      check([raw]) {
        const x = String(raw).trim();
        if (x !== '0' && x !== '1') return wrong('A gate output is always 0 or 1.');
        if (Number(x) === out) return right(RULE[g]);
        return wrong(`${Number(x) === GATE_FN[PARTNER[g]](a, b) ? `That is what ${PARTNER[g]} gives. ` : ''}${RULE[g]} With A = ${a}, B = ${b} the output is ${out}.`);
      },
    };
  }
  const col = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => GATE_FN[g](a, b)).join('');
  return {
    prompt: `Write the output column of a ${g} gate for the inputs AB = 00, 01, 10, 11 (4 digits, top to bottom).`,
    fields: [{ label: 'outputs', ph: 'e.g. 0110', w: 120 }],
    answer: col,
    solution: { type: 'circuit', preset: g },
    check([raw]) {
      const x = String(raw).replace(/[\s,]/g, '');
      if (!/^[01]{4}$/.test(x)) return wrong('Type exactly 4 digits (0 or 1), one for each row: 00, 01, 10, 11.');
      if (x === col) return right(RULE[g]);
      const other = GATES.find((o) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => GATE_FN[o](a, b)).join('') === x);
      const bad = [...x].map((d, i) => (d !== col[i] ? ['00', '01', '10', '11'][i] : null)).filter(Boolean);
      return wrong(`${other ? `That is the ${other} column. ` : ''}${RULE[g]} Check the row${bad.length > 1 ? 's' : ''} ${bad.join(', ')}.`);
    },
  };
}

// ------------------------------------------------------------------ Boolean algebra
const litCount = (e) => (C.show(C.parse(e)).match(/[A-Za-z]/g) || []).length;
function exprCheck(target, vars, { minimal = true } = {}) {
  const tTree = C.parse(target);
  const best = litCount(target);
  return (raw) => {
    const x = String(raw).trim();
    if (!x) return wrong('Type your answer first. Use + for OR, AB for AND, and \' or ~ for NOT (A\' or ~A).');
    let tree;
    try { tree = C.parse(x); } catch (e) { return wrong(`I can't read that (${e.message}). Use + for OR, AB for AND, ' or ~ for NOT, and brackets.`); }
    const extra = [...C.varsOf(tree)].filter((v) => !vars.includes(v));
    if (extra.length) return wrong(`Only use the letters ${vars.join(', ')} — "${extra[0]}" is not in the question.`);
    const tab = C.truthTable([tTree, tree], vars);
    const bad = tab.rows.find((r) => r.out[0] !== r.out[1]);
    if (bad) {
      const vals = vars.map((v) => `${v} = ${bad.env[v]}`).join(', ');
      return wrong(`Not equal. Try ${vals}: the correct answer gives ${bad.out[0]}, but yours gives ${bad.out[1]}.`);
    }
    if (minimal && litCount(x) > best) return { ok: true, msg: `It is EQUAL ✓ — but it can be shorter. The simplest form has only ${best} letter${best > 1 ? 's' : ''}.`, partial: true };
    return right(`Equal in every row of the truth table ✓ (${C.show(tree)}).`);
  };
}
function boolProblem() {
  if (Math.random() < 0.3) {
    const items = [["(AB)'", '~A + ~B'], ["(A + B)'", '~A~B'], ["(ABC)'", '~A + ~B + ~C'], ["(A + B + C)'", '~A~B~C'], ["(~A + B)'", 'A~B'], ["(A~B)'", '~A + B']];
    const [e, r] = pick(items);
    const vars = C.sortVars(C.varsOf(C.parse(e)));
    return {
      prompt: `Use De Morgan: ${C.show(C.parse(e))} = ?`,
      fields: [{ label: 'answer', ph: "e.g. A' + B'", w: 220 }],
      answer: C.show(C.parse(r)),
      solution: { type: 'truth', expr: e, prove: r, steps: false, all: true },
      check: ((chk) => ([raw]) => {
        const res = chk(raw);
        if (!res.ok && /\(.*\)'|\(.*\)′/.test(raw)) res.msg = 'Break the bar! The bar must split onto every single letter, and + ↔ · swap. ' + res.msg;
        return res;
      })(exprCheck(r, vars, { minimal: false })),
    };
  }
  const [e, r] = pick(SIMPLE);
  const perm = ['A', 'B', 'C'].sort(() => Math.random() - 0.5);
  const map = { A: perm[0], B: perm[1], C: perm[2] };
  const ren = (s) => s.replace(/[ABC]/g, (c) => map[c]);
  const E = ren(e), R = ren(r);
  const vars = C.sortVars(C.varsOf(C.parse(E)));
  if (!vars.length) vars.push('A');
  return {
    prompt: `Simplify: ${C.show(C.parse(E))}`,
    fields: [{ label: 'simplest form', ph: "e.g. A + B'", w: 220 }],
    answer: C.show(C.parse(R)),
    solution: { type: 'truth', expr: E, prove: R, steps: false, all: true },
    check: ([raw]) => exprCheck(R, C.sortVars(new Set([...vars, ...C.varsOf(C.parse(R))])))(raw),
  };
}

// ------------------------------------------------------------------ K-maps
function kmapProblem() {
  const vars = Math.random() < 0.5 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
  const N = 2 ** vars.length;
  let ones, res;
  for (let t = 0; t < 40; t++) {
    ones = []; for (let m = 0; m < N; m++) if (Math.random() < 0.42) ones.push(m);
    if (ones.length < 2 || ones.length > N - 2) continue;
    res = C.minimize(ones, vars);
    if (res.groups.length >= 1 && res.groups.length <= 3 && res.groups.every((g) => g.cells.length >= 2)) break;
  }
  const bestTerms = res.groups.length, bestLits = res.expr.replace(/[~ +]/g, '').length;
  return {
    prompt: `Simplify this K-map: f(${vars.join(', ')}) = Σm(${ones.join(', ')}).`,
    visual: { type: 'kmap', vars, ones, groups: 'none' },
    fields: [{ label: 'smallest expression', ph: "e.g. A'C + BD", w: 240 }],
    answer: C.bar(res.expr),
    solution: { type: 'kmap', vars, ones, mode: 'groups' },
    check([raw]) {
      const x = String(raw).trim();
      if (!x) return wrong('Type your answer first. Use + between groups, AB for AND, \' or ~ for NOT.');
      let tree;
      try { tree = C.parse(x); } catch (e) { return wrong(`I can't read that (${e.message}). Example: A'C + BD`); }
      const extra = [...C.varsOf(tree)].filter((v) => !vars.includes(v));
      if (extra.length) return wrong(`Only use ${vars.join(', ')}.`);
      const mine = new Set(C.minterms(tree, vars));
      const missing = ones.filter((m) => !mine.has(m));
      const extraCells = [...mine].filter((m) => !ones.includes(m)).sort((a, b) => a - b);
      if (missing.length || extraCells.length) {
        const parts = [];
        if (missing.length) parts.push(`you missed the 1${missing.length > 1 ? 's' : ''} in cell${missing.length > 1 ? 's' : ''} ${missing.join(', ')} — every 1 must be in a group`);
        if (extraCells.length) parts.push(`your groups also cover cell${extraCells.length > 1 ? 's' : ''} ${extraCells.join(', ')}, which ${extraCells.length > 1 ? 'are' : 'is a'} 0 — groups may never contain a 0 (check the bars on your letters)`);
        return wrong('Not equal: ' + parts.join('; ') + '.');
      }
      const terms = x.split('+').length, lits = (C.show(tree).match(/[A-Z]/g) || []).length;
      if (terms > bestTerms || lits > bestLits) return { ok: true, partial: true, msg: `It covers exactly the right cells ✓ — but it is not the smallest. Make the groups BIGGER and use FEWER groups: the best answer has ${bestTerms} term${bestTerms > 1 ? 's' : ''} and ${bestLits} letters.` };
      return right('Perfect — every 1 covered, no 0s, and as small as possible.');
    },
  };
}

// ------------------------------------------------------------------ adders
function addersProblem() {
  const full = Math.random() < 0.65;
  const a = rnd(0, 1), b = rnd(0, 1), c = full ? rnd(0, 1) : 0;
  const total = a + b + c;
  const s = total % 2, co = total >> 1;
  return {
    prompt: full ? `Full adder: A = ${a}, B = ${b}, Cin = ${c}. What are S and Co?` : `Half adder: A = ${a}, B = ${b}. What are S (sum) and C (carry)?`,
    fields: [{ label: 'S', ph: '0/1', w: 70 }, { label: full ? 'Co' : 'C', ph: '0/1', w: 70 }],
    answer: `S = ${s}, ${full ? 'Co' : 'C'} = ${co}`,
    solution: { type: 'circuit', preset: full ? 'fullAdder' : 'halfAdder', values: full ? [a, b, c] : [a, b] },
    check([x, y]) {
      x = String(x).trim(); y = String(y).trim();
      if (x === '2' || x === '3') return wrong(`S is only ONE bit. ${a} + ${b}${full ? ` + ${c}` : ''} = ${total} = ${C.bits(total, 2)}₂ → the right digit is S = ${s}, the left digit is the carry = ${co}.`);
      if (!/^[01]$/.test(x) || !/^[01]$/.test(y)) return wrong('Both answers are single bits: 0 or 1.');
      if (Number(x) === s && Number(y) === co) return right(`${a} + ${b}${full ? ` + ${c}` : ''} = ${C.bits(total, 2)}₂ ✓`);
      if (Number(x) === co && Number(y) === s && s !== co) return wrong(`You swapped them. ${a} + ${b}${full ? ` + ${c}` : ''} = ${C.bits(total, 2)}₂: the RIGHT digit is the sum S, the LEFT digit is the carry.`);
      if (Number(x) !== s) return wrong(`S is wrong. S = ${full ? 'A ⊕ B ⊕ Cin' : 'A ⊕ B'}: it is 1 when an ODD number of inputs is 1. Here ${total} input${total === 1 ? ' is' : 's are'} 1.`);
      return wrong(`The carry is wrong. You carry 1 only when at least TWO inputs are 1 (${full ? 'Co = AB + ACin + BCin' : 'C = A·B'}). Here ${total} input${total === 1 ? ' is' : 's are'} 1.`);
    },
  };
}

export const PRACTICE = { convert: convertProblem, math: mathProblem, comp: compProblem, gates: gatesProblem, bool: boolProblem, kmap: kmapProblem, adders: addersProblem };
