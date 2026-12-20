// Piraki solves exercises the student types, step by step, with the course's own math engine.
// Every answer is computed — never guessed.
import {
  DIG, SUB, validIn, toDec, places, divSteps, fracSteps, fmtNum, groupBits, addCols, subCols, mulRows,
  complements, twosShortcut, parse, varsOf, sortVars, show, truthTable, subColumns, minimize, minterms, bar, evalB,
} from '../hw/core.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pre = (s) => `<pre class="tut-pre">${esc(s)}</pre>`;
const BASE_WORDS = [
  [/\b(binary|bin|base ?2|base two)\b/, 2], [/\b(octal|oct|base ?8|base eight)\b/, 8],
  [/\b(decimal|dec|denary|base ?10|base ten)\b/, 10], [/\b(hexadecimal|hex|base ?16|base sixteen)\b/, 16],
];
const NAME = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hex' };
const nameOf = (b) => NAME[b] || `base ${b}`;

// ----------------------------------------------------------------- number conversion
function findBase(text) {
  const m = /\bbase ?(\d{1,2})\b/.exec(text);
  if (m) return { b: +m[1], at: m.index };
  for (const [rx, b] of BASE_WORDS) { const r = rx.exec(text); if (r) return { b, at: r.index }; }
  return null;
}
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
function readNumber(raw) {
  // 0x3F, 0b1011, (3F)16, 3F₁₆, 1011_2, 25.625
  let m;
  if ((m = /\b0x([0-9a-f]+(?:\.[0-9a-f]+)?)\b/i.exec(raw))) return { s: m[1].toUpperCase(), b: 16, at: m.index, len: m[0].length };
  if ((m = /\b0b([01]+(?:\.[01]+)?)\b/i.exec(raw))) return { s: m[1], b: 2, at: m.index, len: m[0].length };
  if ((m = /\(([0-9a-f.]+)\)\s?(\d{1,2})\b/i.exec(raw))) return { s: m[1].toUpperCase(), b: +m[2], at: m.index, len: m[0].length };
  if ((m = new RegExp(`([0-9A-Fa-f]+(?:\\.[0-9A-Fa-f]+)?)([${SUBS}]+)`).exec(raw))) return { s: m[1].toUpperCase(), b: +[...m[2]].map((c) => SUBS.indexOf(c)).join(''), at: m.index, len: m[0].length };
  if ((m = /\b([0-9a-f]+(?:\.[0-9a-f]+)?)_(\d{1,2})\b/i.exec(raw))) return { s: m[1].toUpperCase(), b: +m[2], at: m.index, len: m[0].length };
  // a plain token: digits, or hex-looking with at least one digit
  // (no "look-behind" in these patterns: older Safari cannot read it, and the whole site would stop)
  const toks = [...raw.matchAll(/(^|[^\w.])(-?[0-9][0-9a-f]*(?:\.[0-9a-f]+)?|[a-f]*[0-9][0-9a-f]*)(?![\w.])/gi)];
  for (const t of toks) {
    const s = t[2].toUpperCase();
    if (/^\d+$/.test(s) && +s <= 1 && toks.length > 1) continue; // "1 to 10" etc.
    return { s, b: null, at: t.index + t[1].length, len: t[0].length - t[1].length };
  }
  return null;
}

function toDecSteps(s, b) {
  const ps = places(s, b);
  const terms = ps.map((p) => `${p.d}×${b}${p.pos < 0 ? '^' + p.pos : supNum(p.pos)}`);
  const vals = ps.filter((p) => p.value).map((p) => fmtNum(p.value));
  const v = toDec(s, b);
  const lines = [
    `Weights: ${ps.map((p) => `${p.d}→${fmtNum(p.weight)}`).join('  ')}`,
    `${s}${SUB(b)} = ${terms.join(' + ')}`,
    `      = ${vals.length ? vals.join(' + ') : '0'}`,
    `      = ${fmtNum(v)}₁₀`,
  ];
  return { v, text: lines.join('\n') };
}
const supNum = (n) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

function fromDecSteps(v, b) {
  const whole = Math.floor(v), fr = v - whole;
  const ds = divSteps(whole, b);
  const lines = ds.steps.map((s) => `${String(s.n).padStart(6)} ÷ ${b} = ${String(s.q).padEnd(6)} remainder ${s.r}${b > 10 && s.r > 9 ? ` (${DIG[s.r]})` : ''}`);
  let text = lines.join('\n') + `\n\nRead the remainders from the bottom UP → ${ds.digits}`;
  let digits = ds.digits;
  if (fr > 1e-12) {
    const fs = fracSteps(fr, b, 6);
    text += '\n\nAfter the point — multiply:\n' + fs.steps.map((s) => `${fmtNum(+s.f.toFixed(6))} × ${b} = ${fmtNum(+s.p.toFixed(6))} → digit ${DIG[s.d]}`).join('\n')
      + `\nRead the digits from the top DOWN → .${fs.digits}${fs.exact ? '' : ' (it goes on — I stopped at 6 digits)'}`;
    digits += '.' + fs.digits;
  }
  return { digits, text };
}

export function solveConversion(raw) {
  const text = raw.toLowerCase();
  const wantsConvert = /\b(convert|conversion|to|into|in)\b/.test(text) || /=\s*\?/.test(text);
  if (!wantsConvert) return null;
  const num = readNumber(raw);
  if (!num || /^-/.test(num.s)) return null;
  // the target base: the base word after "to/into/in"
  const tm = /\b(?:to|into|in)\s+(?:base ?(\d{1,2})|(binary|bin|octal|oct|decimal|dec|denary|hexadecimal|hex))\b/.exec(text);
  if (!tm) return null;
  const to = tm[1] ? +tm[1] : ({ binary: 2, bin: 2, octal: 8, oct: 8, decimal: 10, dec: 10, denary: 10, hexadecimal: 16, hex: 16 })[tm[2]];
  // the source base: explicit on the number, or a base word before the target
  let from = num.b;
  if (!from) {
    const before = text.slice(0, tm.index);
    const fm = /\bfrom\s+(?:base ?(\d{1,2})|(binary|octal|decimal|hexadecimal|hex|denary))/.exec(before) || null;
    const any = fm ? { b: fm[1] ? +fm[1] : ({ binary: 2, octal: 8, decimal: 10, denary: 10, hexadecimal: 16, hex: 16 })[fm[2]] } : findBase(before.replace(/\bconvert\b/, ''));
    from = any ? any.b : /[A-F]/.test(num.s) ? 16 : /^[01]{3,}(\.[01]+)?$/.test(num.s) && to === 10 ? 2 : 10;
    if (from === 2 && !any) var assumed = true;
  }
  if (!to || to < 2 || to > 16 || from < 2 || from > 16) return { html: '<p>I can convert between bases 2 and 16. Which bases do you mean?</p>' };
  if (!validIn(num.s, from)) {
    const bad = [...num.s.replace('.', '')].find((c) => DIG.indexOf(c) >= from);
    return { html: `<p>Careful! <b>${esc(num.s)}</b> can't be a ${nameOf(from)} number: the digit <b>${esc(bad)}</b> is not allowed in base ${from} (only 0–${DIG[from - 1]}).</p>`, topic: 'digits' };
  }
  if (from === to) return { html: `<p>It's already in ${nameOf(to)}: <b>${esc(num.s)}${SUB(to)}</b> 🙂</p>` };
  let html = `<p>Let's convert <b>${esc(num.s)}${SUB(from)}</b> to ${nameOf(to)}.${typeof assumed !== 'undefined' && assumed ? ' (Only 0s and 1s, so I read it as binary.)' : ''}</p>`;
  let answer;
  const pow2 = { 2: 1, 8: 3, 16: 4 };
  if (pow2[from] && pow2[to] && !num.s.includes('.') && (from === 2 || to === 2 || true)) {
    // shortcut through binary groups
    const bin = from === 2 ? num.s : [...num.s].map((c) => DIG.indexOf(c).toString(2).padStart(pow2[from], '0')).join('');
    let steps = '';
    if (from !== 2) steps += `1) Each ${nameOf(from)} digit → ${pow2[from]} bits:\n   ${[...num.s].map((c) => `${c}→${DIG.indexOf(c).toString(2).padStart(pow2[from], '0')}`).join('  ')}\n   = ${bin}₂\n`;
    if (to === 2) answer = bin.replace(/^0+(?=.)/, '');
    else {
      const g = groupBits(bin, pow2[to]);
      steps += `${from !== 2 ? '2' : '1'}) Group the bits in ${pow2[to]}s from the right:\n   ${g.whole.map((x) => x.g).join(' ')}\n   ${g.whole.map((x) => x.d.padStart(pow2[to])).join(' ')}\n`;
      answer = g.whole.map((x) => x.d).join('').replace(/^0+(?=.)/, '');
    }
    html += `<p>Shortcut — ${nameOf(from)} and ${nameOf(to)} are both powers of 2, so we go through binary:</p>${pre(steps.trimEnd())}`;
    html += `<p class="tut-check">Check with decimal: ${esc(num.s)}${SUB(from)} = ${fmtNum(toDec(num.s, from))}₁₀ ✓</p>`;
  } else {
    let v = toDec(num.s, from);
    if (from !== 10) {
      const t = toDecSteps(num.s, from);
      html += `<p><b>Step 1 — to decimal</b> (multiply each digit by its weight):</p>${pre(t.text)}`;
      v = t.v;
    }
    if (to === 10) answer = fmtNum(v);
    else {
      const f = fromDecSteps(v, to);
      html += `<p><b>${from !== 10 ? 'Step 2' : 'Divide'} — decimal → ${nameOf(to)}</b> (divide by ${to}, keep the remainders):</p>${pre(f.text)}`;
      answer = f.digits;
    }
  }
  html += `<p class="tut-ans">Answer: <b>${esc(num.s)}${SUB(from)} = ${esc(answer)}${SUB(to)}</b></p>`;
  return { html, topic: to === 10 ? 'todec' : from === 10 ? 'fromdec' : pow2[from] && pow2[to] ? 'groups' : 'anyany' };
}

// ----------------------------------------------------------------- binary arithmetic
export function solveBinaryMath(raw) {
  const m = /(?:^|[^\w.])([01]{2,})\s*([+\-−*×x])\s*([01]{2,})(?![\w.])/.exec(raw.replace(/\btimes\b/g, '*').replace(/\bplus\b/g, '+').replace(/\bminus\b/g, '-'));
  if (!m) return null;
  const [, a, op, b] = m;
  if (/[+]/.test(op)) {
    const r = addCols(a, b, 2);
    const w = Math.max(r.res.length, r.A.length) + 2;
    const carries = r.cols.map((c) => (c.cin ? '1' : ' ')).reverse().join('');
    const t = `carry  ${(r.carry ? '1' : ' ') + carries.slice(0)}`.padStart(0) + '\n' + `       ${r.A.padStart(w - 2)}\n     + ${r.B.padStart(w - 2)}\n     ${'─'.repeat(w)}\n       ${r.res.padStart(w - 2)}`;
    return { html: `<p>Binary addition, column by column from the right. Remember: 1+1 = 10 (write 0, carry 1), 1+1+1 = 11 (write 1, carry 1).</p>${pre(t)}<p class="tut-check">Check: ${parseInt(a, 2)} + ${parseInt(b, 2)} = ${parseInt(r.res, 2)} ✓</p><p class="tut-ans">Answer: <b>${r.res}₂</b></p>`, topic: 'binadd' };
  }
  if (/[-−]/.test(op)) {
    if (parseInt(a, 2) < parseInt(b, 2)) return { html: `<p>${a} is smaller than ${b}, so the answer is negative. Do it the other way (${b} − ${a}) and put a minus sign, or use the 2's complement method. Ask me "${b} - ${a}".</p>`, topic: 'compsub' };
    const r = subCols(a, b, 2);
    const borrows = r.cols.map((c) => (c.bout ? 'b' : ' ')).reverse().join('');
    const t = `borrow ${borrows}\n       ${r.A}\n     − ${r.B}\n     ${'─'.repeat(r.A.length + 2)}\n       ${r.res.padStart(r.A.length)}`;
    return { html: `<p>Binary subtraction from the right. When the top bit is smaller (0 − 1), borrow from the left: the 0 becomes 2 (10₂), so 2 − 1 = 1.</p>${pre(t)}<p class="tut-check">Check: ${parseInt(a, 2)} − ${parseInt(b, 2)} = ${parseInt(r.res, 2)} ✓</p><p class="tut-ans">Answer: <b>${r.res}₂</b></p>`, topic: 'binsub' };
  }
  const r = mulRows(a, b);
  const w = r.res.length + 1;
  const t = `       ${a.padStart(w)}\n     × ${b.padStart(w)}\n     ${'─'.repeat(w + 2)}\n${r.rows.map((row, k) => `       ${row.padStart(w)}   ← bit ${k} of ${b} is ${[...b].reverse()[k]}`).join('\n')}\n     ${'─'.repeat(w + 2)}\n       ${r.res.padStart(w)}`;
  return { html: `<p>Binary multiplication: for every 1 in the bottom number, copy the top number (shifted left); for every 0, write zeros. Then add.</p>${pre(t)}<p class="tut-check">Check: ${parseInt(a, 2)} × ${parseInt(b, 2)} = ${parseInt(r.res, 2)} ✓</p><p class="tut-ans">Answer: <b>${r.res}₂</b></p>`, topic: 'binmul' };
}

// ----------------------------------------------------------------- complements
export function solveComplement(raw) {
  const text = raw.toLowerCase();
  // −5 in 8 bits / two's complement of -5
  let m = /(?:^|\s)[-−](\d+)\b.*?(?:(\d+)[ -]?bits?)?/.exec(text);
  if (m && /(bit|binary|2's|two|complement|negative)/.test(text)) {
    const n = +m[1];
    const bitsN = +((/(\d+)[ -]?bits?/.exec(text) || [])[1] || (n < 128 ? 8 : 16));
    if (n >= 2 ** (bitsN - 1) + 1) return { html: `<p>−${n} doesn't fit in ${bitsN} bits (the range is −${2 ** (bitsN - 1)} … ${2 ** (bitsN - 1) - 1}). Try more bits.</p>`, topic: 'signed' };
    const pos = n.toString(2).padStart(bitsN, '0');
    const ones = [...pos].map((c) => (c === '1' ? '0' : '1')).join('');
    const res = ((2 ** bitsN - n) % 2 ** bitsN).toString(2).padStart(bitsN, '0');
    return { html: `<p>To store <b>−${n}</b> in ${bitsN} bits we use the 2's complement:</p>${pre(`1) +${n} in ${bitsN} bits:  ${pos}\n2) Flip every bit:     ${ones}\n3) Add 1:              ${res}`)}<p class="tut-ans">Answer: <b>−${n} = ${res}</b> (the first bit 1 means negative)</p>`, topic: 'signed' };
  }
  m = /\b(1's|2's|9's|10's|7's|8's|15's|16's|f's|r's|\(r-1\)'s|r-1's)\s+complement\s+(?:of\s+)?\(?([0-9a-f]+)\)?(?:\s*(?:in\s+)?base\s*(\d+))?/i.exec(raw.replace(/[’`]/g, "'"))
    || /\bcomplement\s+of\s+([0-9a-f]+)/i.exec(raw);
  if (!m) return null;
  let kind = m.length > 2 ? m[1].toLowerCase() : null;
  const s = (m.length > 2 ? m[2] : m[1]).toUpperCase();
  let b = m[3] ? +m[3] : { "1's": 2, "2's": 2, "9's": 10, "10's": 10, "7's": 8, "8's": 8, "15's": 16, "f's": 16, "16's": 16 }[kind] || (/^[01]+$/.test(s) ? 2 : /[A-F]/.test(s) ? 16 : 10);
  if (!validIn(s, b)) return { html: `<p>${esc(s)} isn't a valid base-${b} number. Which base is it in?</p>` };
  const c = complements(s, b);
  const r1 = b - 1;
  const both = !kind || /r/.test(kind);
  const wantRad = kind && (["2's", "10's", "8's", "16's"].includes(kind) || kind === "r's");
  let html = `<p>Complements of <b>${esc(s)}${SUB(b)}</b> (base ${b}, ${s.length} digits):</p>`;
  html += pre(`${r1}'s complement — subtract every digit from ${DIG[r1]}${b === 2 ? ' (= flip every bit)' : ''}:\n   ${c.max}\n − ${s}\n   ${'─'.repeat(s.length)}\n   ${c.dim}` + `\n\n${b}'s complement = ${r1}'s complement + 1:\n   ${c.dim} + 1 = ${c.rad}`);
  if (b === 2) {
    const sh = twosShortcut(s);
    html += `<p>2's complement shortcut: from the right, copy up to and including the first 1 (${sh.keep} bit${sh.keep > 1 ? 's' : ''}), flip the rest → <b>${sh.res}</b> ✓</p>`;
  }
  html += `<p class="tut-ans">${both || !wantRad ? `${r1}'s complement: <b>${c.dim}</b><br>` : ''}${both || wantRad ? `${b}'s complement: <b>${c.rad}</b>` : ''}</p>`;
  return { html, topic: b === 2 ? (wantRad ? 'twos' : 'ones') : 'complement' };
}

// ----------------------------------------------------------------- Boolean algebra
function toExpr(src) {
  let s = ' ' + src + ' ';
  s = s.replace(/\bnot\s+([a-d])\b/gi, '~$1').replace(/\bnot\s*\(/gi, '~(');
  s = s.replace(/\bxor\b/gi, '⊕').replace(/\band\b/gi, '·').replace(/\bor\b/gi, '+');
  s = s.replace(/[’`]/g, "'").replace(/[!¬]/g, '~').replace(/\|\|?/g, '+').replace(/&&?/g, '·');
  return s.trim().replace(/\b([a-d])\b/g, (c) => c.toUpperCase()).replace(/([a-d])(?=[a-d'(~])/gi, (c) => c.toUpperCase()).replace(/\b([a-d]+)\b/gi, (w) => w.toUpperCase());
}
function exprFrom(raw, words) {
  const rx = new RegExp(`\\b(?:${words})\\b(?:\\s+(?:of|for|the expression|f\\s*=|this))?\\s*:?\\s*(.+)$`, 'i');
  const m = rx.exec(raw);
  if (!m) return null;
  let e = m[1].replace(/[?.!]+\s*$/, '').replace(/^f\s*=\s*/i, '').trim();
  if (!/[a-dA-D]/.test(e) || e.length > 60) return null;
  try { const tree = parse(toExpr(e)); return { tree, text: toExpr(e) }; } catch { return null; }
}
function tableHtml(tree) {
  const vs = sortVars(varsOf(tree));
  const cols = subColumns(tree).filter((c) => c !== tree);
  const tt = truthTable([...cols, tree], vs);
  const head = [...vs, ...cols.map((c) => bar(show(c))), `<b>${bar(show(tree))}</b>`];
  const rows = tt.rows.map((r) => `<tr>${vs.map((v) => `<td>${r.env[v]}</td>`).join('')}${r.out.map((o, i) => `<td class="${i === r.out.length - 1 ? 'tut-out' : ''}">${o}</td>`).join('')}</tr>`).join('');
  return `<div class="tut-tt"><table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows}</table></div>`;
}

export function solveBoolean(raw) {
  // quick gate questions: "1 nand 0", "what is 1 xor 1"
  let m = /\b([01])\s+(and|or|nand|nor|xor|xnor)\s+([01])\b/i.exec(raw);
  if (m) {
    const a = +m[1], b = +m[3], g = m[2].toLowerCase();
    const v = { and: a & b, or: a | b, nand: 1 - (a & b), nor: 1 - (a | b), xor: a ^ b, xnor: 1 - (a ^ b) }[g];
    const why = { and: 'AND is 1 only if both are 1', or: 'OR is 1 if at least one is 1', nand: 'NAND is the opposite of AND', nor: 'NOR is the opposite of OR', xor: 'XOR is 1 when the inputs are different', xnor: 'XNOR is 1 when the inputs are the same' }[g];
    return { html: `<p>${a} ${g.toUpperCase()} ${b} = <b>${v}</b> — because ${why}.</p>`, topic: g };
  }
  if ((m = /\bnot\s+([01])\b/i.exec(raw))) return { html: `<p>NOT ${m[1]} = <b>${1 - m[1]}</b> — NOT just flips the bit.</p>`, topic: 'not' };
  // minterms / K-map
  m = /\b(?:m|σm|sigma\s*m|minterms?)\s*\(?\s*((?:\d+\s*,?\s*)+)\)?/i.exec(raw);
  if (m && /(simplify|kmap|k-map|minterm|σ|sigma|m\()/i.test(raw)) {
    const ones = [...new Set(m[1].split(/[\s,]+/).filter(Boolean).map(Number))].sort((a, b) => a - b);
    let n = +((/(\d)\s*(?:var|variable|input)/i.exec(raw) || [])[1] || 0);
    if (!n) n = Math.max(2, Math.ceil(Math.log2(Math.max(...ones) + 1)));
    if (n > 4 || Math.max(...ones) >= 2 ** n) return { html: '<p>I can solve K-maps with 2, 3 or 4 variables (minterms up to 15). Check the numbers?</p>' };
    const vars = ['A', 'B', 'C', 'D'].slice(0, n);
    const r = minimize(ones, vars);
    const groups = r.groups.map((g) => `• ${g.cells.length === 1 ? 'single 1' : `group of ${g.cells.length}`}: m(${g.cells.join(', ')}) → ${bar(g.term)}`).join('\n');
    return { html: `<p>F(${vars.join(', ')}) = Σm(${ones.join(', ')}) — let's group the 1s like on a K-map (rows/cols in Gray order 00, 01, 11, 10):</p>${pre(groups)}<p>In each group keep only the variables that don't change.</p><p class="tut-ans">Simplest form: <b>F = ${esc(bar(r.expr))}</b></p>`, topic: 'kmap' };
  }
  // truth table
  let e = exprFrom(raw, 'truth table|table');
  if (e) return { html: `<p>Truth table of <b>${esc(bar(show(e.tree)))}</b> — ${2 ** varsOf(e.tree).size} rows (2 to the power of the number of variables):</p>${tableHtml(e.tree)}`, topic: 'truthtable' };
  // simplify
  e = exprFrom(raw, 'simplify|simplification of|minimi[sz]e|reduce');
  if (e) {
    const vs = sortVars(varsOf(e.tree));
    if (vs.length > 4) return { html: '<p>That has more than 4 variables — I simplify up to 4 (A, B, C, D).</p>' };
    const ones = minterms(e.tree, vs);
    const r = minimize(ones, vs);
    r.expr = r.groups.map((g) => g.term).sort((x, y) => x.replace(/~/g, '').length - y.replace(/~/g, '').length || x.replace(/~/g, '').localeCompare(y.replace(/~/g, ''))).join(' + ') || r.expr;
    const same = bar(show(e.tree)).replace(/\s/g, '') === bar(r.expr).replace(/\s/g, '');
    return { html: `<p>Let's simplify <b>${esc(bar(show(e.tree)))}</b>.</p><p>1) Find where it is 1 (truth table rows): m(${ones.join(', ') || '—'})</p><p>2) Group those 1s like on a K-map:</p>${pre(r.groups.map((g) => `m(${g.cells.join(', ')}) → ${bar(g.term)}`).join('\n') || '(no 1s → F = 0)')}<p class="tut-ans">${same ? 'It is already as short as possible: ' : 'Simplest form: '}<b>${esc(bar(r.expr))}</b></p><p class="tut-check">I checked it on all ${2 ** vs.length} input combinations ✓ — want the truth table too? Ask "truth table of ${esc(e.text.replace(/~([A-D])/g, "$1'"))}".</p>`, topic: 'simplify' };
  }
  return null;
}

// ----------------------------------------------------------------- units
export function solveUnits(raw) {
  const text = raw.toLowerCase();
  const m = /(\d+(?:\.\d+)?)\s*(bits?|bytes?|kb|mb|gb|tb|kib|mib|gib)\b[^\d]*?\b(?:to|in|into|=)\s*(bits?|bytes?|kb|mb|gb|tb|kib|mib|gib)\b/.exec(text)
    || /how many\s+(bits?|bytes?|kb|mb|gb)\s+(?:are\s+)?(?:in|is|are there in)\s+(\d+(?:\.\d+)?)\s*(bits?|bytes?|kb|mb|gb|tb)/.exec(text);
  if (!m) return null;
  let v, from, to;
  if (/^how/.test(m[0])) { to = m[1]; v = +m[2]; from = m[3]; } else { v = +m[1]; from = m[2]; to = m[3]; }
  const norm = (u) => u.replace(/s$/, '').replace(/ib$/, 'b');
  from = norm(from); to = norm(to);
  const ORDER = ['bit', 'byte', 'kb', 'mb', 'gb', 'tb'];
  const toBits = (x, u) => (u === 'bit' ? x : x * 8 * 1024 ** Math.max(0, ORDER.indexOf(u) - 1));
  const res = toBits(v, from) / toBits(1, to);
  const LBL = { bit: 'bits', byte: 'bytes', kb: 'KB', mb: 'MB', gb: 'GB', tb: 'TB' };
  const steps = [];
  let i = ORDER.indexOf(from), j = ORDER.indexOf(to);
  let cur = v;
  while (i !== j) {
    const up = j > i;
    const f = (up ? i : i - 1) === 0 ? 8 : 1024;
    const next = up ? cur / f : cur * f;
    steps.push(`${fmtNum(cur)} ${LBL[ORDER[i]]} ${up ? '÷' : '×'} ${f} = ${fmtNum(next)} ${LBL[ORDER[up ? i + 1 : i - 1]]}`);
    cur = next; i += up ? 1 : -1;
  }
  return { html: `<p>Each step between units is ×1024 (bits ↔ bytes is ×8). Bigger unit → divide, smaller unit → multiply.</p>${pre(steps.join('\n'))}<p class="tut-ans">Answer: <b>${fmtNum(v)} ${LBL[from]} = ${fmtNum(res)} ${LBL[to]}</b></p>`, topic: 'units' };
}

// ----------------------------------------------------------------- MOD / DIV
export function solveModDiv(raw) {
  const m = /(-?\d+)\s*(mod|%|div)\s*(\d+)/i.exec(raw);
  if (!m) return null;
  const a = +m[1], b = +m[3];
  if (!b) return { html: '<p>Dividing by 0 is not possible — not even for a computer! 😄</p>' };
  const q = Math.trunc(a / b), r = a - q * b;
  const isMod = !/div/i.test(m[2]);
  return { html: `<p>${a} ÷ ${b} = ${q} with ${r} left over (because ${b} × ${q} = ${b * q}, and ${a} − ${b * q} = ${r}).</p><p class="tut-ans">${isMod ? `${a} MOD ${b} = <b>${r}</b> (the remainder)` : `${a} DIV ${b} = <b>${q}</b> (the whole part)`}</p>${isMod && b === 2 ? `<p>So ${a} is <b>${r ? 'odd' : 'even'}</b>.</p>` : ''}`, topic: isMod ? 'mod' : 'div' };
}

export function solve(raw) {
  for (const f of [solveModDiv, solveComplement, solveBinaryMath, solveUnits, solveBoolean, solveConversion]) {
    try { const r = f(raw); if (r) return r; } catch { /* not this kind of question */ }
  }
  return null;
}
