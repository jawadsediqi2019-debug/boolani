// The scripts of Piraki's videos. Each scene: what Piraki SAYS + an animated picture.
// Parts of a picture appear at their --d delay (seconds after the scene starts).
import * as C from './core.js';
import { gateSvg, GATE_FN } from './w-logic.js';

const A = (html, d = 0, cls = '') => `<div class="a ${cls}" style="--d:${d}s">${html}</div>`;
const S = (html, d = 0, cls = '') => `<span class="a ${cls}" style="--d:${d}s">${html}</span>`;
const title = (icon, t, sub) => `<div class="vs-title">${A(`<div class="v-icon">${icon}</div>`, 0, 'pop')}${A(`<h2>${t}</h2>`, 0.3)}${sub ? A(`<p>${sub}</p>`, 0.8) : ''}</div>`;
const head = (t, d = 0) => A(`<div class="v-head">${t}</div>`, d);
const row = (inner, cls = '') => `<div class="v-row ${cls}">${inner}</div>`;
const sub = (x) => C.SUB(x);
const OUT = { AND: 52, NAND: 61, OR: 56, NOR: 65, XOR: 62, XNOR: 71, NOT: 49, BUF: 40 };
const gateFig = (t, d = 0, cls = '') => A(`<svg class="v-gate" viewBox="-16 -4 ${OUT[t] + 34} 52"><path class="wire" d="${t === 'NOT' || t === 'BUF' ? 'M-14 22 H6' : 'M-14 12 H6 M-14 32 H6'}"/><path class="wire" d="M${OUT[t]} 22 H${OUT[t] + 16}"/>${gateSvg(t, 0, 22)}</svg>`, d, cls);
const tt = (fn, d = 0, gap = 0.7, one = false) => {
  const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  return `<table class="v-tt"><tr>${one ? '<th>A</th>' : '<th>A</th><th>B</th>'}<th class="o">out</th></tr>${rows.map((r, i) => `<tr>${r.map((x) => `<td>${S(x, d + i * gap)}</td>`).join('')}<td class="o">${S(fn(...r), d + i * gap + 0.35, `pop ${fn(...r) ? 'one' : ''}`)}</td></tr>`).join('')}</table>`;
};
/** division ladder with remainders flying into the answer from the right */
const divLadder = (n, b, d0 = 0.6, gap = 1.6) => {
  const { steps, digits } = C.divSteps(n, b);
  const L = steps.length;
  return `<div class="v-ld">
    <div class="v-slots">${steps.map((_, k) => { const i = L - 1 - k; const st = steps[i]; return `<span class="v-slot">${S(C.DIG[st.r], d0 + i * gap + 0.9, 'drop')}</span>`; }).join('')}<span class="v-subs">${sub(b)}</span></div>
    <div class="v-rows">${steps.map((s, i) => A(`<b>${s.n}</b> ÷ ${b} = <b class="c">${s.q}</b> <span class="r">r <b>${s.r > 9 ? `${s.r} = ${C.DIG[s.r]}` : C.DIG[s.r]}</b></span>`, d0 + i * gap, 'v-lrow')).join('')}</div>
    ${A(`<div class="v-arrow-up">read<br>UP ⬆</div>`, d0 + L * gap - 0.4)}
  </div>${A(`<div class="v-res">${n}${sub(10)} = <b>${digits}${sub(b)}</b></div>`, d0 + L * gap)}`;
};
const kgrid = (rowsL, colsL, cells, groups = [], cv = '', rv = '') => `
  <div class="v-km" style="--c:${colsL.length};--r:${rowsL.length}">
    <div class="v-kc"><i>${cv}</i><u>${rv}</u></div>${colsL.map((c) => `<div class="v-kh">${c}</div>`).join('')}
    ${rowsL.map((r, ri) => `<div class="v-kh">${r}</div>${colsL.map((_, ci) => { const c = cells[ri][ci]; return `<div class="v-kcell">${c.v ? S('1', c.d, 'pop one') : '<span class="z">0</span>'}</div>`; }).join('')}`).join('')}
    ${groups.map((g) => `<div class="v-kg a ${g.cls || ''}" style="--d:${g.d}s;--gc:${g.c};grid-row:${g.r + 2} / span ${g.rs};grid-column:${g.c0 + 2} / span ${g.cs}"></div>`).join('')}
  </div>`;

// =====================================================================
export const VIDEOS = {
  convert: {
    title: 'Any base → any base: go through base 10',
    scenes: [
      { say: 'Hi, I\'m Piraki! Here is the one technique that converts a number from ANY base to ANY other base. Learn it once, and it works every time.',
        html: title('🔁', 'Any base → any base', 'one technique that always works') },
      { say: 'The technique has two steps. Step one: convert the number to base ten. Step two: convert from base ten to the base you want. Base ten is the bridge in the middle. For example, to go from base 8 to base 16, we go from base 8 to base 10, and then from base 10 to base 16.',
        html: head('The technique: base 10 is the bridge 🌉') + `<div class="v-bridge">${A('<div class="vb-box">base <b>8</b></div>', 0.6)}${A('<div class="vb-arr"><i>Step 1</i>→<small>multiply &amp; add</small></div>', 2.2)}${A('<div class="vb-box mid">base <b>10</b></div>', 3)}${A('<div class="vb-arr"><i>Step 2</i>→<small>divide &amp; read up</small></div>', 5)}${A('<div class="vb-box">base <b>16</b></div>', 5.8)}</div>` + A('<div class="v-sub">any base → <b class="okc">base 10</b> → any other base</div>', 8) },
      { say: 'Let\'s do one together. We will convert 3 5 7 in base 8 into base 16.',
        html: head('Example') + A('<div class="v-big-q">357<span class="sb">8</span> → ?<span class="sb">16</span></div>', 0.5, 'pop') + A('<div class="v-sub">357₈ → <b class="okc">?₁₀</b> → ?₁₆</div>', 2) },
      { say: 'Step one: to base ten. Every place has a weight, and the weights are powers of the base. In base 8 they are 1, 8 and 64, starting from the right. Multiply each digit by its weight: 3 times 64 is 192, 5 times 8 is 40, and 7 times 1 is 7. Add them up: 239.',
        html: head('Step 1 · base 8 → base 10: multiply &amp; add') + `<div class="v-pv">${[['3', 64, 192], ['5', 8, 40], ['7', 1, 7]].map(([d, w, v], i) => `<div class="v-pcol">${S(`8${C.SUP(2 - i)} = ${w}`, 2 + i * 0.7, 'w')}<b>${d}</b>${S(`${d} × ${w}`, 7 + i * 1.6, 'h')}${S(v, 7.5 + i * 1.6, 'pop one')}</div>`).join('')}</div>` + A('<div class="v-res">357₈ = 192 + 40 + 7 = <b>239₁₀</b></div>', 13) },
      { say: 'Step two: from base ten to base 16. Divide by 16 and keep the remainder. 239 divided by 16 is 14, remainder 15. In hex, 15 is written F. Then 14 divided by 16 is 0, remainder 14, which is E. We reached zero, so we stop, and we read the remainders from the bottom up: E F.',
        html: head('Step 2 · base 10 → base 16: divide &amp; read UP') + divLadder(239, 16, 1.5, 5) },
      { say: 'So 3 5 7 in base 8 is E F in base 16. Always check your answer: E is 14 and F is 15. 14 times 16, plus 15, is 239. It matches!',
        html: head('Answer &amp; check ✅') + A('<div class="v-chain"><span>357₈</span><i>→</i><span>239₁₀</span><i>→</i><b>EF₁₆</b></div>', 0.5, 'pop') + A('<div class="v-res">check: E·16 + F = 14 × 16 + 15 = <b>239</b> ✓</div>', 4.5) },
      { say: 'The same two steps work for every base. Let\'s convert 1 0 1 1 from base 2 to base 5. Step one: the weights 8, 4, 2 and 1 give 8 plus 2 plus 1, which is 11. Step two: divide 11 by 5. That is 2, remainder 1. Then 2 divided by 5 is 0, remainder 2. Read up: 2 1 in base 5.',
        html: head('Works for ANY two bases: base 2 → base 5') + `<div class="v-two">${A(`<div class="v-panel"><small>Step 1 · to base 10</small><div class="v-pv sm">${[['1', 8], ['0', 4], ['1', 2], ['1', 1]].map(([d, w], i) => `<div class="v-pcol">${S(`×${w}`, 2 + i * 0.4, 'w')}<b>${d}</b>${S(d === '1' ? w : 0, 3.5 + i * 0.5, `pop ${d === '1' ? 'one' : 'zero'}`)}</div>`).join('')}</div>${S('<div class="v-mini">= 11₁₀</div>', 6.5)}</div>`, 0.4)}${A(`<div class="v-panel"><small>Step 2 · to base 5</small><div class="v-rows">${A('<b>11</b> ÷ 5 = <b class="c">2</b> <span class="r">r <b>1</b></span>', 9, 'v-lrow')}${A('<b>2</b> ÷ 5 = <b class="c">0</b> <span class="r">r <b>2</b></span>', 12, 'v-lrow')}</div>${S('<div class="v-mini">read up → <b class="okc">21₅</b></div>', 15)}</div>`, 8)}</div>` },
      { say: 'After the point, we multiply instead of divide. 0.625 times 2 is 1.25: write the 1, keep point 25. Times 2 is 0.5: write 0. Times 2 is 1: write 1. Read these from the top down: point 1 0 1.',
        html: head('Fractions · multiply, take the whole part, read DOWN') + `<div class="v-rows">${[['0.625', '1.25', 1], ['0.25', '0.5', 0], ['0.5', '1.0', 1]].map(([a, b, d], i) => A(`<b>${a}</b> × 2 = <b class="c">${b}</b> → <span class="r"><b>${d}</b></span>`, 1 + i * 1.8, 'v-lrow')).join('')}</div>` + A('<div class="v-arrow-up down">read DOWN ⬇</div>', 5.8) + A('<div class="v-res">0.625₁₀ = <b>0.101₂</b></div>', 6.6) },
      { say: 'A bonus shortcut for bases 2, 8 and 16 only. 8 is 2 to the power 3, and 16 is 2 to the power 4. So you can also cut the bits into groups of four for hex, or groups of three for octal, starting from the right. But remember: going through base ten always works.',
        html: head('Bonus shortcut · only for 2, 8, 16') + `<div class="v-grp">${A('<span class="g g1">1101</span>', 0.8)}${A('<span class="g g2">0110</span>', 1.2)}</div><div class="v-grp">${A('<span class="gd">D</span>', 2.6, 'pop')}${A('<span class="gd">6</span>', 3.2, 'pop')}</div>` + A('<div class="v-res">11010110₂ = <b>D6₁₆</b></div>', 5) },
      { say: 'Remember the technique: first convert to base ten by multiplying each digit by its place weight and adding. Then convert from base ten by dividing again and again, and reading the remainders from the bottom up. Always check your answer. Now try the practice questions on this page!',
        html: head('Remember') + `<div class="v-cards">${A('<b>Step 1 → base 10</b><span>digit × place weight, then add</span>', 0.4, 'v-card')}${A('<b>Step 2 base 10 →</b><span>divide, keep remainders, read UP</span>', 1.4, 'v-card')}${A('<b>✅ Check</b><span>convert your answer back</span>', 2.4, 'v-card')}</div>` },
    ],
  },

  math: {
    title: 'Binary + − × in 2 minutes',
    scenes: [
      { say: 'Binary math looks scary, but it uses only four tiny rules. Let me show you.', html: title('➕', 'Binary + − ×', 'four rules, and you can add anything') },
      { say: '0 plus 0 is 0. 0 plus 1 is 1. 1 plus 1 is 2, but 2 in binary is written 1 0, so you write 0 and carry 1. And 1 plus 1 plus 1 is 3, which is 1 1: write 1, carry 1.',
        html: head('The 4 rules of addition') + `<div class="v-cards four">${[['0 + 0', '0'], ['0 + 1', '1'], ['1 + 1', '10 → write 0, carry 1'], ['1 + 1 + 1', '11 → write 1, carry 1']].map(([a, b], i) => A(`<b>${a}</b><span>= ${b}</span>`, 0.5 + i * 1.6, 'v-card')).join('')}</div>` },
      { say: 'Now 1011 plus 0110. Start on the right: 1 plus 0 is 1. Then 1 plus 1 is 10: write 0, carry 1. Then 0 plus 1 plus the carry is 10 again: write 0, carry 1. Then 1 plus 0 plus the carry: write 0, carry 1. The last carry goes to the front. 10001!',
        html: head('Column by column, from the RIGHT') + `<div class="v-col">
          <div class="cr">${S('1', 8.5, 'pop carry')}${S('1', 6, 'pop carry')}${S('1', 3.5, 'pop carry')}<span></span><span></span></div>
          <div><span></span><span>1</span><span>0</span><span>1</span><span>1</span></div>
          <div><span class="op">+</span><span>0</span><span>1</span><span>1</span><span>0</span></div>
          <div class="ln"></div>
          <div>${S('1', 11.5, 'pop one')}${S('0', 9, 'pop one')}${S('0', 6.5, 'pop one')}${S('0', 4, 'pop one')}${S('1', 1.5, 'pop one')}</div></div>` + A('<div class="v-res">11 + 6 = 17 = <b>10001₂</b> ✓</div>', 13) },
      { say: 'Subtraction: 1 minus 0 is 1, 1 minus 1 is 0. But 0 minus 1? You cannot, so you borrow from the left. The borrowed 1 is worth 2 here, so 10 minus 1 is 1, and the neighbour on the left becomes one smaller.',
        html: head('Subtraction: borrow when the top is too small') + `<div class="v-cards">${A('<b>1 − 0 = 1</b><span>1 − 1 = 0</span>', 0.5, 'v-card')}${A('<b>0 − 1 = ?</b><span>borrow from the left!</span>', 2.5, 'v-card warn')}${A('<b>10 − 1 = 1</b><span>the left digit gets 1 smaller</span>', 5, 'v-card ok')}</div>` + A('<div class="v-res">1011₂ − 0110₂ = <b>0101₂</b> (11 − 6 = 5 ✓)</div>', 8) },
      { say: 'Multiplication is the easiest. Every 1 in the bottom number copies the top number, shifted one place left. Every 0 gives zeros. Then add the rows. 101 times 11 is 1111, that is 5 times 3, 15.',
        html: head('Multiplication: shift and add') + `<div class="v-col mul"><div><span></span><span></span><span>1</span><span>0</span><span>1</span></div><div><span class="op">×</span><span></span><span></span><span>1</span><span>1</span></div><div class="ln"></div>
          <div>${S('', 0)}<span></span>${S('1', 2, 'pop')}${S('0', 2, 'pop')}${S('1', 2, 'pop')}</div><div><span></span>${S('1', 4, 'pop')}${S('0', 4, 'pop')}${S('1', 4, 'pop')}${S('0', 4, 'pop shift')}</div><div class="ln"></div>
          <div><span></span>${S('1', 6.5, 'pop one')}${S('1', 6.5, 'pop one')}${S('1', 6.5, 'pop one')}${S('1', 6.5, 'pop one')}</div></div>` + A('<div class="v-res">5 × 3 = 15 = <b>1111₂</b> ✓</div>', 7.5) },
      { say: 'Remember: start on the right, 1 plus 1 is 1 0, borrow when the top is too small, multiply by shifting and adding. And always check your answer in decimal!',
        html: head('Remember') + `<div class="v-cards">${A('<b>1 + 1 = 10</b><span>write 0, carry 1</span>', 0.3, 'v-card')}${A('<b>0 − 1</b><span>borrow: 10 − 1 = 1</span>', 1, 'v-card')}${A('<b>× = shift + add</b><span>check in decimal ✓</span>', 1.7, 'v-card')}</div>` },
    ],
  },

  comp: {
    title: 'Complements made easy',
    scenes: [
      { say: 'Complements sound difficult, but the idea is simple: how much is missing to reach a round number?', html: title('🔄', 'Complements', 'r\'s and (r−1)\'s in every base') },
      { say: 'The complement of 7 is 3, because 7 plus 3 makes 10. The complement of 30 is 70, because together they make 100.',
        html: head('How much is missing?') + `<div class="v-cards">${A('<b>7 + <i class="c">3</i> = 10</b>', 0.6, 'v-card')}${A('<b>4 + <i class="c">6</i> = 10</b>', 1.6, 'v-card')}${A('<b>30 + <i class="c">70</i> = 100</b>', 2.8, 'v-card')}</div>` },
      { say: 'Every base has two complements. The r minus 1 complement is the easy one: subtract every digit from the biggest digit. In decimal the biggest digit is 9. So the 9\'s complement of 4527 is 9999 minus 4527: 5472.',
        html: head('(r−1)\'s complement · every digit from the biggest digit') + `<div class="v-col wide"><div><span class="lbl">biggest</span>${[...'9999'].map((d) => `<span class="mx">${d}</span>`).join('')}</div><div><span class="lbl">− N</span>${[...'4527'].map((d) => `<span>${d}</span>`).join('')}</div><div class="ln"></div><div><span class="lbl">9's</span>${[...'5472'].map((d, i) => S(d, 3 + i * 0.8, 'pop c')).join('')}</div></div>` },
      { say: 'The r\'s complement is just one more. Add 1 to the 9\'s complement, and you get the 10\'s complement: 5473.',
        html: head('r\'s complement = (r−1)\'s + 1') + `<div class="v-col wide"><div><span class="lbl">9's</span>${[...'5472'].map((d) => `<span class="c">${d}</span>`).join('')}</div><div><span class="lbl">+ 1</span><span></span><span></span><span></span>${S('1', 1, 'pop')}</div><div class="ln"></div><div><span class="lbl">10's</span>${[...'5473'].map((d, i) => S(d, 2.5 + i * 0.3, 'pop one')).join('')}</div></div>` },
      { say: 'In binary the biggest digit is 1, so the 1\'s complement simply flips every bit. Add 1 to get the 2\'s complement. Shortcut: from the right, copy up to and including the first 1, then flip the rest.',
        html: head('Binary · 1\'s = flip · 2\'s = flip + 1') + `<div class="v-col wide"><div><span class="lbl">N</span>${[...'10110'].map((d) => `<span>${d}</span>`).join('')}</div><div><span class="lbl">1's</span>${[...'01001'].map((d, i) => S(d, 1.5 + i * 0.4, 'pop c')).join('')}</div><div><span class="lbl">2's</span>${[...'01010'].map((d, i) => S(d, 5 + i * 0.2, `pop ${i >= 3 ? 'one' : 'warnc'}`)).join('')}</div></div>` + A('<div class="v-sub">⚡ copy <b class="okc">10</b> from the right, flip the rest <b class="warnc">101 → 010</b></div>', 8) },
      { say: 'Here are the pairs for each base. Decimal: 9\'s and 10\'s. Octal: 7\'s and 8\'s. Binary: 1\'s and 2\'s. Hex: 15\'s and 16\'s. The first one is always the biggest digit.',
        html: head('Which complements?') + `<table class="v-tbl">${A('', 0)}${[['Decimal', "9's", "10's"], ['Octal', "7's", "8's"], ['Binary', "1's", "2's"], ['Hex', "15's", "16's"]].map((r, i) => `<tr class="a" style="--d:${0.6 + i * 0.9}s"><td>${r[0]}</td><td class="c">${r[1]}</td><td class="okc">${r[2]}</td></tr>`).join('')}</table>` },
      { say: 'Why do computers love complements? To subtract, they add the complement and throw away the extra carry. 72532 minus 3250 becomes 72532 plus 96750, which is 169282. Drop the front 1: 69282.',
        html: head('A − B = A + complement of B') + `<div class="v-col wide"><div><span class="lbl">A</span>${[...' 72532'].map((d) => `<span>${d.trim()}</span>`).join('')}</div><div><span class="lbl">+ 10's of B</span>${[...' 96750'].map((d, i) => S(d.trim(), 1.5 + i * 0.1, 'c')).join('')}</div><div class="ln"></div><div><span class="lbl">sum</span>${[...'169282'].map((d, i) => S(d, 4 + i * 0.15, `pop ${i === 0 ? 'strike' : 'one'}`)).join('')}</div></div>` + A('<div class="v-res">drop the extra 1 → <b>69282</b> ✓</div>', 7) },
      { say: 'Remember: r minus 1 means every digit from the biggest digit. r means that plus 1. In binary, flip, then add 1.',
        html: head('Remember') + `<div class="v-cards">${A('<b>(r−1)\'s</b><span>biggest digit − each digit</span>', 0.3, 'v-card')}${A('<b>r\'s</b><span>(r−1)\'s + 1</span>', 1, 'v-card')}${A('<b>binary</b><span>flip · flip + 1</span>', 1.7, 'v-card')}</div>` },
    ],
  },

  gates: {
    title: 'Every logic gate in 2 minutes',
    scenes: [
      { say: 'Every chip in your phone is made of tiny decision makers called logic gates. Let\'s meet all of them.', html: title('🔌', 'Logic gates', 'AND · OR · NOT · NAND · NOR · XOR · XNOR') },
      { say: 'AND is like a bank vault with two keys. It gives 1 only when A AND B are both 1. Look at the table: just one row lights up.',
        html: head('AND · both must be 1 🔑🔑') + row(gateFig('AND', 0.3) + tt(GATE_FN.AND, 1.2)) },
      { say: 'OR is like a house with two doorbells. If the front OR the back bell is pressed, it rings. Only 0 and 0 gives 0.',
        html: head('OR · at least one is 1 🔔') + row(gateFig('OR', 0.3) + tt(GATE_FN.OR, 1.2)) },
      { say: 'NOT is the rebel. It always says the opposite. The little circle at the end is called the bubble, and the bubble always means NOT.',
        html: head('NOT · the opposite 😤 · the bubble = NOT') + row(gateFig('NOT', 0.3) + tt(GATE_FN.NOT, 1.2, 0.9, true)) },
      { say: 'Put a bubble on AND and you get NAND: every answer flips. Put a bubble on OR and you get NOR. NAND is 0 only when both are 1. NOR is 1 only when both are 0.',
        html: head('NAND = AND + bubble · NOR = OR + bubble') + row(gateFig('NAND', 0.3) + tt(GATE_FN.NAND, 1, 0.5) + gateFig('NOR', 3.2) + tt(GATE_FN.NOR, 4, 0.5)) },
      { say: 'XOR is the difference detector, like a staircase light with two switches. It gives 1 when the inputs are different. XNOR is the opposite: 1 when they are the same.',
        html: head('XOR · different = 1 💡 · XNOR · same = 1') + row(gateFig('XOR', 0.3) + tt(GATE_FN.XOR, 1, 0.5) + gateFig('XNOR', 3.4) + tt(GATE_FN.XNOR, 4.2, 0.5)) },
      { say: 'NAND and NOR are universal: you can build any gate from them, like LEGO bricks. With only NANDs: NOT takes 1, AND takes 2, OR takes 3, and NOR takes 4. One, two, three, four!',
        html: head('Universal gates · NAND only 🧱') + `<div class="v-cards four">${[['NOT', 1], ['AND', 2], ['OR', 3], ['NOR', 4]].map(([g, n], i) => A(`<b>${g}</b><span>${'🧱'.repeat(n)} ${n} NAND${n > 1 ? 's' : ''}</span>`, 0.8 + i * 1.3, 'v-card')).join('')}</div>` },
      { say: 'Two exam tricks. XOR with 1 flips the input, XOR with 0 keeps it. So if X goes through 20 XOR gates with 1, it flips 20 times, an even number, and comes back as X.',
        html: head('XOR tricks') + `<div class="v-cards">${A('<b>A ⊕ 0 = A</b><span>keeps</span>', 0.5, 'v-card')}${A('<b>A ⊕ 1 = Ā</b><span>flips</span>', 1.5, 'v-card')}${A('<b>20 × ⊕1</b><span>20 flips = even → <b class="okc">X</b></span>', 4, 'v-card ok')}</div>` },
      { say: 'Remember: AND needs all, OR needs one, NOT flips, the bubble means NOT, XOR means different, XNOR means same.',
        html: head('Remember') + `<div class="v-cards">${A('<b>AND = all</b><span>OR = at least one</span>', 0.3, 'v-card')}${A('<b>bubble = NOT</b><span>NAND, NOR, XNOR</span>', 1, 'v-card')}${A('<b>XOR = different</b><span>XNOR = same</span>', 1.7, 'v-card')}</div>` },
    ],
  },

  bool: {
    title: 'Boolean algebra cheat codes',
    scenes: [
      { say: 'Boolean algebra is math with only two numbers, 0 and 1. A few laws let you make long expressions short. Let\'s go!', html: title('🧮', 'Boolean algebra', 'the laws that make circuits smaller') },
      { say: 'Three symbols. Plus means OR. Two letters next to each other mean AND. A bar means NOT. The order is like normal math: brackets, then NOT, then AND, then OR.',
        html: head('Symbols &amp; order') + `<div class="v-cards">${A('<b>A + B</b><span>OR</span>', 0.5, 'v-card')}${A('<b>AB</b><span>AND</span>', 1.2, 'v-card')}${A(`<b>${C.bar('~A')}</b><span>NOT</span>`, 1.9, 'v-card')}</div>` + A('<div class="v-sub">( ) → NOT → AND → OR</div>', 4) },
      { say: 'Laws with 0 and 1. A plus 0 is A. A plus 1 is 1, because one 1 is enough for OR. A times 1 is A. A times 0 is 0, because one 0 kills AND.',
        html: head('0 and 1') + `<div class="v-cards four">${[['A + 0', 'A'], ['A + 1', '1'], ['A · 1', 'A'], ['A · 0', '0']].map(([l, r], i) => A(`<b>${l}</b><span>= <b class="okc">${r}</b></span>`, 0.6 + i * 1.6, 'v-card')).join('')}</div>` },
      { say: 'A plus A is just A. There is no 2 in Boolean algebra! A plus not A is always 1, and A times not A is always 0.',
        html: head('A with itself') + `<div class="v-cards four">${[['A + A', 'A'], ['A · A', 'A'], [C.bar('A + ~A'), '1'], [C.bar('A · ~A'), '0']].map(([l, r], i) => A(`<b>${l}</b><span>= <b class="okc">${r}</b></span>`, 0.6 + i * 1.4, 'v-card')).join('')}</div>` },
      { say: 'The most important law: De Morgan. Break the bar, change the sign. The bar over A plus B breaks into a bar on each letter, and the plus becomes a dot.',
        html: head('De Morgan · break the bar, change the sign ✂️') + `<div class="v-dm">${A('<span class="big">(A + B)′</span>', 0.4)}${A('<span class="sc">✂️</span>', 2)}${A(`<span class="big okc">${C.bar('~A · ~B')}</span>`, 3)}</div><div class="v-dm">${A('<span class="big">(A · B)′</span>', 5)}${A('<span class="sc">✂️</span>', 5.6)}${A(`<span class="big okc">${C.bar('~A + ~B')}</span>`, 6.2)}</div>` },
      { say: 'Absorption is the time saver: A plus A B is just A. So in A B plus B C plus A B C, the A B C part disappears. The answer is A B plus B C.',
        html: head('Absorption · A + AB = A') + `<div class="v-steps">${A('AB + BC + <s>ABC</s>', 0.6)}${A('= AB(1 + C) + BC', 3)}${A('= <b class="okc">AB + BC</b>', 5)}</div>` },
      { say: 'Remember: one 1 is enough for OR, one 0 kills AND, A plus not A is 1, and De Morgan: break the bar, change the sign.',
        html: head('Remember') + `<div class="v-cards">${A('<b>A + 1 = 1</b><span>A · 0 = 0</span>', 0.3, 'v-card')}${A(`<b>${C.bar('A + ~A = 1')}</b><span>A + AB = A</span>`, 1, 'v-card')}${A('<b>✂️ De Morgan</b><span>break the bar, change the sign</span>', 1.7, 'v-card')}</div>` },
    ],
  },

  kmap: {
    title: 'K-maps: circle the 1s',
    scenes: [
      { say: 'A K-map lets you simplify with your eyes instead of algebra. You put the 1s in a grid and draw groups around them.', html: title('🗺️', 'K-maps', 'circle the 1s, read the answer') },
      { say: 'The secret is the label order: 0 0, 0 1, 1 1, 1 0. Not 1 0 before 1 1! This is Gray code: neighbours differ in exactly one bit.',
        html: head('Labels: Gray code — one bit changes') + `<div class="v-gray">${['00', '01', '11', '10'].map((l, i) => A(`<b>${l}</b>`, 0.6 + i * 0.8, 'pop')).join(A('<i>→</i>', 0))}</div>` + A('<div class="v-sub">00 → 01 → <b class="okc">11</b> → 10 &nbsp;(never 01 → 10: that changes two bits)</div>', 4) },
      { say: 'Put a 1 in every cell from the function. Here f equals sigma of 2, 3, 4 and 5.',
        html: head('Σm(2, 3, 4, 5)') + kgrid(['0', '1'], ['00', '01', '11', '10'], [[{ v: 0 }, { v: 0 }, { v: 1, d: 1.6 }, { v: 1, d: 1 }], [{ v: 1, d: 2.2 }, { v: 1, d: 2.8 }, { v: 0 }, { v: 0 }]], [], 'yz', 'x') },
      { say: 'Now circle the 1s in groups of 1, 2, 4 or 8. Make them as big as possible. In each group, keep the letters that stay the same, and drop the letters that change. The top group gives not x y, the bottom group gives x not y.',
        html: head('Group → keep what stays the same') + kgrid(['0', '1'], ['00', '01', '11', '10'], [[{ v: 0 }, { v: 0 }, { v: 1, d: 0 }, { v: 1, d: 0 }], [{ v: 1, d: 0 }, { v: 1, d: 0 }, { v: 0 }, { v: 0 }]], [{ r: 0, rs: 1, c0: 2, cs: 2, d: 1, c: '#ff6b8a' }, { r: 1, rs: 1, c0: 0, cs: 2, d: 3, c: '#4dd2ff' }], 'yz', 'x') + A(`<div class="v-res">F = <b style="color:#ff6b8a">${C.bar('~xy')}</b> + <b style="color:#4dd2ff">${C.bar('x~y')}</b></div>`, 5) },
      { say: 'The map wraps around, like a video game world. The left edge touches the right edge, and the top touches the bottom. So the four corners are neighbours, and make one group: not B not D.',
        html: head('Wrap-around · the 4 corners are one group') + kgrid(['00', '01', '11', '10'], ['00', '01', '11', '10'], [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => ({ v: (r === 0 || r === 3) && (c === 0 || c === 3) ? 1 : 0, d: 0.5 }))), [{ r: 0, rs: 1, c0: 0, cs: 1, d: 2, c: '#ffc24d', cls: 'cor' }, { r: 0, rs: 1, c0: 3, cs: 1, d: 2, c: '#ffc24d', cls: 'cor' }, { r: 3, rs: 1, c0: 0, cs: 1, d: 2, c: '#ffc24d', cls: 'cor' }, { r: 3, rs: 1, c0: 3, cs: 1, d: 2, c: '#ffc24d', cls: 'cor' }], 'CD', 'AB') + A(`<div class="v-res">F = <b>${C.bar('~B~D')}</b></div>`, 4) },
      { say: 'The rules: no zeros in a group, sizes 1, 2, 4, 8 or 16 only, every 1 in a group, groups may overlap, as big as possible, and as few as possible.',
        html: head('The rules') + `<div class="v-cards">${['🚫 no 0s', '1 · 2 · 4 · 8 · 16', 'every 1 covered', 'overlap OK', 'BIG groups', 'FEW groups'].map((r, i) => A(`<b>${r}</b>`, 0.5 + i * 0.9, 'v-card')).join('')}</div>` },
      { say: 'Remember: Gray order labels, circle big groups, keep what stays the same. Then use the K-map solver on this page to check your own answers!',
        html: head('Remember') + `<div class="v-cards">${A('<b>00 01 11 10</b><span>Gray order</span>', 0.3, 'v-card')}${A('<b>BIG &amp; FEW</b><span>groups of 2ⁿ</span>', 1, 'v-card')}${A('<b>same → keep</b><span>changes → drop</span>', 1.7, 'v-card')}</div>` },
    ],
  },

  adders: {
    title: 'Build a calculator from gates',
    scenes: [
      { say: 'How does a computer add? With two tiny circuits: the half adder and the full adder. Let\'s build them.', html: title('🧩', 'Adders', 'half adder · full adder · a real calculator') },
      { say: 'Adding two bits: 0 plus 0 is 0, 0 plus 1 is 1, and 1 plus 1 is 1 0 in binary. So we need two outputs: the sum bit S, and the carry bit C.',
        html: head('Adding two bits') + `<table class="v-tbl"><tr><th>A</th><th>B</th><th class="c">C</th><th class="okc">S</th></tr>${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], i) => `<tr class="a" style="--d:${0.8 + i * 1.1}s"><td>${a}</td><td>${b}</td><td class="c">${a & b}</td><td class="okc">${a ^ b}</td></tr>`).join('')}</table>` },
      { say: 'Look at the columns. S is 1 when the inputs are different: that is XOR. C is 1 only when both are 1: that is AND. So the half adder is just one XOR and one AND.',
        html: head('S = A ⊕ B · C = A·B') + row(gateFig('XOR', 0.5) + A('<b class="okc big2">S</b>', 1.2) + gateFig('AND', 2.5) + A('<b class="c big2">C</b>', 3.2)) },
      { say: 'A full adder also adds the carry coming in from the column on the right. Three inputs: A, B and carry in. 1 plus 1 plus 1 is 3, which is 1 1 in binary: sum 1, carry out 1.',
        html: head('Full adder · 3 inputs') + `<div class="v-cards">${A('<b>A</b>', 0.4, 'v-card')}${A('<b>B</b>', 0.7, 'v-card')}${A('<b>Cin</b>', 1, 'v-card warn')}</div>` + A('<div class="v-res">1 + 1 + 1 = 3 = <b>11₂</b> → S = 1, Co = 1</div>', 3) },
      { say: 'The sum is 1 when an odd number of inputs is 1, so S equals A XOR B XOR carry in. The carry out is 1 when at least two inputs are 1: A B plus carry in times A XOR B.',
        html: head('Full adder formulas') + `<div class="v-steps">${A('S = A ⊕ B ⊕ Cin', 0.6, 'okc')}${A('Co = AB + ACin + BCin', 3)}${A('= <b class="okc">AB + Cin(A ⊕ B)</b>', 5)}</div>` },
      { say: 'Chain four full adders, each carry feeding the next, and you have a 4 bit calculator. 0101 plus 0110 is 1011: 5 plus 6 is 11. You just built a piece of a CPU!',
        html: head('4 full adders = a calculator 🏆') + `<div class="v-fa">${[3, 2, 1, 0].map((k, i) => A(`<div class="fa"><b>FA</b><small>bit ${k}</small></div><div class="s">${'1011'[i]}</div>`, 0.6 + (3 - i) * 0.9, 'v-facol')).join('<span class="v-carry">←</span>')}</div>` + A('<div class="v-res">0101 + 0110 = <b>1011₂</b> → 5 + 6 = 11 ✓</div>', 5) },
      { say: 'Remember: half adder, S is A XOR B and C is A and B. Full adder, S is A XOR B XOR carry in, and carry out is A B plus carry in times A XOR B.',
        html: head('Remember') + `<div class="v-cards">${A('<b>Half adder</b><span>S = A ⊕ B · C = AB</span>', 0.3, 'v-card')}${A('<b>Full adder</b><span>S = A ⊕ B ⊕ Cin<br>Co = AB + Cin(A ⊕ B)</span>', 1, 'v-card')}</div>` },
    ],
  },
};
