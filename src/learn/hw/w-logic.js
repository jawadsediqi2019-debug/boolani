// Widgets for logic: live circuits (gates, adders, NAND builds), XOR chains, ripple adder,
// truth tables, step-by-step simplification and K-maps.
import { esc, div, chips, tryRow, stagger } from './ui.js';
import * as C from './core.js';

// ------------------------------------------------------------ gate shapes
const BODY = {
  AND: { d: 'M0 0 H30 A22 22 0 0 1 30 44 H0 Z', end: 52 },
  OR: { d: 'M0 0 Q14 22 0 44 Q36 44 56 22 Q36 0 0 0 Z', end: 56 },
  XOR: { d: 'M6 0 Q20 22 6 44 Q42 44 62 22 Q42 0 6 0 Z', extra: 'M-1 0 Q13 22 -1 44', end: 62 },
  NOT: { d: 'M0 0 L40 22 L0 44 Z', end: 40, one: true },
  BUF: { d: 'M0 0 L40 22 L0 44 Z', end: 40, one: true },
};
const BASE_OF = { AND: 'AND', NAND: 'AND', OR: 'OR', NOR: 'OR', XOR: 'XOR', XNOR: 'XOR', NOT: 'NOT', BUF: 'BUF' };
const BUBBLE = { NAND: 1, NOR: 1, XNOR: 1, NOT: 1 };
export const GATE_FN = {
  AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NOT: (a) => 1 - a, BUF: (a) => a,
  NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XNOR: (a, b) => 1 - (a ^ b),
};
export const GATE_EXPR = { AND: 'A·B', OR: 'A + B', NOT: 'Ā', BUF: 'A', NAND: '(A·B)′', NOR: '(A + B)′', XOR: 'A ⊕ B', XNOR: '(A ⊕ B)′' };
function gateInfo(type) {
  const b = BODY[BASE_OF[type]];
  const out = b.end + (BUBBLE[type] ? 9 : 0);
  return { ...b, out, bubble: !!BUBBLE[type], pins: b.one ? [22] : [12, 32] };
}
export function gateSvg(type, x, y, cls = '') {
  // (x, y) = left edge, vertical centre
  const g = gateInfo(type);
  const t = `translate(${x},${y - 22})`;
  return `<g class="gate ${cls}" transform="${t}"><path d="${g.d}" class="gate-body"/>${g.extra ? `<path d="${g.extra}" class="gate-extra"/>` : ''}${g.bubble ? `<circle cx="${g.end + 4.5}" cy="22" r="4.5" class="gate-bubble"/>` : ''}<text x="${g.one ? 14 : 22}" y="26" class="gate-name">${type === 'BUF' ? '' : type}</text></g>`;
}

// ------------------------------------------------------------ circuits
export const PRESETS = {
  halfAdder: { inputs: ['A', 'B'], gates: [{ id: 'x', type: 'XOR', in: ['A', 'B'], x: 200, y: 70 }, { id: 'a', type: 'AND', in: ['A', 'B'], x: 200, y: 170 }], outputs: [{ from: 'x', name: 'S', expr: 'A ⊕ B' }, { from: 'a', name: 'C', expr: 'A·B' }], h: 220 },
  fullAdder: {
    inputs: ['A', 'B', 'Cin'],
    gates: [
      { id: 'x1', type: 'XOR', in: ['A', 'B'], x: 190, y: 60 },
      { id: 'x2', type: 'XOR', in: ['x1', 'Cin'], x: 330, y: 80 },
      { id: 'a1', type: 'AND', in: ['x1', 'Cin'], x: 330, y: 170 },
      { id: 'a2', type: 'AND', in: ['A', 'B'], x: 190, y: 250 },
      { id: 'o', type: 'OR', in: ['a1', 'a2'], x: 450, y: 210 },
    ],
    outputs: [{ from: 'x2', name: 'S', expr: 'A ⊕ B ⊕ Cin' }, { from: 'o', name: 'Co', expr: 'AB + Cin(A ⊕ B)' }], h: 300,
  },
  nandNot: { inputs: ['A'], gates: [{ id: 'n', type: 'NAND', in: ['A', 'A'], x: 180, y: 60 }], outputs: [{ from: 'n', name: 'Q', expr: 'Ā' }], h: 120 },
  nandAnd: { inputs: ['A', 'B'], gates: [{ id: 'n1', type: 'NAND', in: ['A', 'B'], x: 170, y: 70 }, { id: 'n2', type: 'NAND', in: ['n1', 'n1'], x: 310, y: 70 }], outputs: [{ from: 'n2', name: 'Q', expr: 'A·B' }], h: 140 },
  nandOr: { inputs: ['A', 'B'], gates: [{ id: 'n1', type: 'NAND', in: ['A', 'A'], x: 170, y: 50 }, { id: 'n2', type: 'NAND', in: ['B', 'B'], x: 170, y: 150 }, { id: 'n3', type: 'NAND', in: ['n1', 'n2'], x: 310, y: 100 }], outputs: [{ from: 'n3', name: 'Q', expr: 'A + B' }], h: 200 },
  nandNor: { inputs: ['A', 'B'], gates: [{ id: 'n1', type: 'NAND', in: ['A', 'A'], x: 170, y: 50 }, { id: 'n2', type: 'NAND', in: ['B', 'B'], x: 170, y: 150 }, { id: 'n3', type: 'NAND', in: ['n1', 'n2'], x: 300, y: 100 }, { id: 'n4', type: 'NAND', in: ['n3', 'n3'], x: 420, y: 100 }], outputs: [{ from: 'n4', name: 'Q', expr: '(A + B)′' }], h: 200 },
  norNot: { inputs: ['A'], gates: [{ id: 'n', type: 'NOR', in: ['A', 'A'], x: 180, y: 60 }], outputs: [{ from: 'n', name: 'Q', expr: 'Ā' }], h: 120 },
  xorBasic: {
    inputs: ['A', 'B'],
    gates: [
      { id: 'na', type: 'NOT', in: ['A'], x: 160, y: 50 }, { id: 'nb', type: 'NOT', in: ['B'], x: 160, y: 200 },
      { id: 'a1', type: 'AND', in: ['na', 'B'], x: 280, y: 70 }, { id: 'a2', type: 'AND', in: ['A', 'nb'], x: 280, y: 180 },
      { id: 'o', type: 'OR', in: ['a1', 'a2'], x: 400, y: 125 },
    ],
    outputs: [{ from: 'o', name: 'Q', expr: 'ĀB + AB̄' }], h: 250,
  },
  demorgan: {
    inputs: ['A', 'B'],
    gates: [{ id: 'n', type: 'NOR', in: ['A', 'B'], x: 180, y: 60 }, { id: 'na', type: 'NOT', in: ['A'], x: 160, y: 160 }, { id: 'nb', type: 'NOT', in: ['B'], x: 160, y: 230 }, { id: 'a', type: 'AND', in: ['na', 'nb'], x: 290, y: 195 }],
    outputs: [{ from: 'n', name: 'P', expr: '(A + B)′' }, { from: 'a', name: 'Q', expr: 'Ā·B̄' }], h: 270,
  },
};
export function gatePreset(type, names) {
  const one = gateInfo(type).pins.length === 1;
  const ins = names || (one ? ['A'] : ['A', 'B']);
  return { inputs: ins, gates: [{ id: 'g', type, in: one ? [ins[0]] : ins, x: 170, y: one ? 60 : 80 }], outputs: [{ from: 'g', name: 'Q' }], h: one ? 120 : 160, big: true };
}
/** Auto-position gates that have no x/y (columns by depth). */
function autoLayout(spec) {
  const depth = {};
  spec.inputs.forEach((i) => { depth[i] = 0; });
  let changed = true;
  while (changed) {
    changed = false;
    for (const g of spec.gates) {
      const d = 1 + Math.max(...g.in.map((s) => depth[s] ?? 0));
      if (depth[g.id] !== d) { depth[g.id] = d; changed = true; }
    }
  }
  const cols = {};
  spec.gates.forEach((g) => { (cols[depth[g.id]] = cols[depth[g.id]] || []).push(g); });
  const yOf = {};
  spec.inputs.forEach((n, k) => { yOf[n] = 40 + k * 60; });
  let maxY = 40 + (spec.inputs.length - 1) * 60;
  Object.keys(cols).sort((a, b) => a - b).forEach((d) => {
    const list = cols[d].sort((p, q) => avg(p) - avg(q));
    const n = list.length;
    const mid = 40 + (Math.max(spec.inputs.length, 2) - 1) * 30;
    list.forEach((g, k) => {
      if (g.x === undefined) g.x = 120 + d * 130;
      if (g.y === undefined) g.y = Math.max(30, mid + (k - (n - 1) / 2) * 90);
      yOf[g.id] = g.y; maxY = Math.max(maxY, g.y + 30);
    });
  });
  function avg(g) { return g.in.reduce((a, s) => a + (yOf[s] ?? 0), 0) / g.in.length; }
  spec.h = spec.h || maxY + 30;
  return spec;
}
function evaluate(spec, vals) {
  const v = { ...vals };
  for (let k = 0; k < spec.gates.length + 1; k++) {
    for (const g of spec.gates) v[g.id] = GATE_FN[g.type](...g.in.map((s) => v[s] ?? 0));
  }
  return v;
}
function depths(spec) {
  const d = {};
  spec.inputs.forEach((i) => { d[i] = 0; });
  for (let k = 0; k < spec.gates.length; k++) for (const g of spec.gates) d[g.id] = 1 + Math.max(...g.in.map((s) => d[s] ?? 0));
  return d;
}

export function circuit(el, sp, ctx = {}) {
  const base = sp.preset ? (PRESETS[sp.preset] ? JSON.parse(JSON.stringify(PRESETS[sp.preset])) : gatePreset(sp.preset, sp.names)) : JSON.parse(JSON.stringify(sp.spec));
  const spec = autoLayout(base);
  const fixed = ctx.static || sp.static;
  const ins = spec.inputs;
  const vals = {};
  ins.forEach((n, k) => { vals[n] = sp.values ? sp.values[k] : 0; });
  // geometry
  const inY = {};
  const top = Math.min(...spec.gates.map((g) => g.y)) - 10;
  ins.forEach((n, k) => { inY[n] = ins.length === 1 ? spec.gates[0].y - 0 : Math.max(16, top + k * Math.max(26, Math.min(60, (spec.h - 40) / Math.max(1, ins.length - 1)))); });
  if (ins.length === 1) inY[ins[0]] = spec.gates[0].y;
  const busX = (k) => 70 + k * 18;
  const pinPos = (g, i) => { const info = gateInfo(g.type); return [g.x + 4, g.y - 22 + info.pins[Math.min(i, info.pins.length - 1)]]; };
  const outPos = (g) => [g.x + gateInfo(g.type).out, g.y];
  const right = Math.max(...spec.gates.map((g) => outPos(g)[0])) + 50;
  const W = right + 90;
  // wires
  const wires = [];
  const taps = [];
  spec.gates.forEach((g) => g.in.forEach((src, i) => {
    const [tx, ty] = pinPos(g, i);
    if (ins.includes(src)) {
      const k = ins.indexOf(src);
      const bx = busX(k);
      wires.push({ src, d: `M${bx} ${ty} H${tx}` });
      taps.push({ src, x: bx, y: ty });
    } else {
      const s = spec.gates.find((x) => x.id === src);
      const [sx, sy] = outPos(s);
      const same = g.in[0] === g.in[1];
      const mx = Math.round(sx + (tx - sx) * (0.45 + (i ? 0.12 : 0)));
      wires.push({ src, d: Math.abs(sy - ty) < 1 ? `M${sx} ${sy} H${tx}` : `M${sx} ${sy} H${mx} V${ty} H${tx}` });
      if (same && i === 1) taps.push({ src, x: mx, y: sy });
    }
  }));
  const buses = ins.map((n, k) => {
    const ys = [inY[n], ...taps.filter((t) => t.src === n).map((t) => t.y)];
    return { n, k, d: `M40 ${inY[n]} H${busX(k)} M${busX(k)} ${Math.min(...ys)} V${Math.max(...ys)}` };
  });
  const outs = spec.outputs.map((o) => { const g = spec.gates.find((x) => x.id === o.from); const [sx, sy] = outPos(g); return { ...o, sx, sy }; });
  const H = Math.max(spec.h, ...Object.values(inY).map((y) => y + 30), ...outs.map((o) => o.sy + 30));
  el.innerHTML = `
    ${sp.title ? `<div class="hw-title">${esc(sp.title)}</div>` : ''}
    <div class="circ-wrap ${spec.big ? 'big' : ''}">
      <svg class="circ" viewBox="0 0 ${W} ${H}" style="max-height:${spec.big ? 230 : 330}px">
        ${buses.map((b) => `<path class="wire" data-src="${b.n}" d="${b.d}"/>`).join('')}
        ${wires.map((w) => `<path class="wire" data-src="${w.src}" d="${w.d}"/>`).join('')}
        ${outs.map((o) => `<path class="wire" data-src="${o.from}" d="M${o.sx} ${o.sy} H${right}"/>`).join('')}
        ${taps.map((t) => `<circle class="tap" data-src="${t.src}" cx="${t.x}" cy="${t.y}" r="3.2"/>`).join('')}
        ${spec.gates.map((g) => gateSvg(g.type, g.x, g.y)).join('')}
        ${ins.map((n) => `<g class="in-sw ${fixed ? 'fixed' : ''}" data-n="${n}" tabindex="${fixed ? -1 : 0}" role="button" aria-label="input ${n}"><rect x="2" y="${inY[n] - 14}" width="38" height="28" rx="14"/><text x="21" y="${inY[n] + 5}" class="v">0</text><text x="21" y="${inY[n] - 19}" class="lbl">${esc(n)}</text></g>`).join('')}
        ${outs.map((o) => `<g class="lamp" data-from="${o.from}"><circle cx="${right + 14}" cy="${o.sy}" r="13"/><text x="${right + 14}" y="${o.sy + 5}" class="v">0</text><text x="${right + 32}" y="${o.sy + 5}" class="lbl">${esc(o.name)}</text></g>`).join('')}
      </svg>
      ${sp.table !== false && !fixed ? '<div class="circ-tt"></div>' : ''}
    </div>
    ${outs.some((o) => o.expr) ? `<div class="circ-exprs">${outs.filter((o) => o.expr).map((o) => `<span><b>${esc(o.name)}</b> = ${esc(o.expr)}</span>`).join('')}</div>` : ''}
    ${sp.delay ? '<div class="circ-delay">⏱ Change an input and watch: the output does not change instantly.</div>' : ''}
    ${sp.story ? `<div class="hw-note">${esc(sp.story)}</div>` : ''}`;
  const svg = el.querySelector('svg');
  const dep = depths(spec);
  const shown = evaluate(spec, vals);
  let timers = [];
  const paint = (v) => {
    if (fixed) {
      // quiz picture: light the inputs only — the outputs are the question!
      svg.querySelectorAll('.wire, .tap').forEach((w) => w.classList.toggle('on', ins.includes(w.dataset.src) && !!v[w.dataset.src]));
      svg.querySelectorAll('.in-sw').forEach((s) => { const on = !!v[s.dataset.n]; s.classList.toggle('on', on); s.querySelector('.v').textContent = sp.values ? (on ? 1 : 0) : s.dataset.n; });
      svg.querySelectorAll('.lamp').forEach((l) => { l.classList.add('unknown'); l.querySelector('.v').textContent = '?'; });
      return;
    }
    svg.querySelectorAll('.wire, .tap').forEach((w) => w.classList.toggle('on', !!v[w.dataset.src]));
    svg.querySelectorAll('.in-sw').forEach((s) => { const on = !!v[s.dataset.n]; s.classList.toggle('on', on); s.querySelector('.v').textContent = on ? 1 : 0; });
    svg.querySelectorAll('.lamp').forEach((l) => { const on = !!v[l.dataset.from]; l.classList.toggle('on', on); l.querySelector('.v').textContent = on ? 1 : 0; });
    const tt = el.querySelector('.circ-tt tbody');
    if (tt) {
      const m = ins.reduce((a, n) => a * 2 + (v[n] ? 1 : 0), 0);
      tt.querySelectorAll('tr').forEach((r, i) => r.classList.toggle('cur', i === m));
    }
  };
  const tt = el.querySelector('.circ-tt');
  if (tt) {
    const rows = [];
    for (let m = 0; m < 2 ** ins.length; m++) {
      const env = {}; ins.forEach((n, k) => { env[n] = (m >> (ins.length - 1 - k)) & 1; });
      const r = evaluate(spec, env);
      rows.push(`<tr>${ins.map((n) => `<td>${env[n]}</td>`).join('')}${outs.map((o) => `<td class="o">${r[o.from]}</td>`).join('')}</tr>`);
    }
    tt.innerHTML = `<table class="hw-table tt"><thead><tr>${ins.map((n) => `<th>${esc(n)}</th>`).join('')}${outs.map((o) => `<th class="o">${esc(o.name)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
  }
  const step = sp.delay || 110;
  const toggle = (n) => {
    vals[n] ^= 1;
    const target = evaluate(spec, vals);
    timers.forEach(clearTimeout); timers = [];
    // inputs change now; every gate level changes `step` ms later (signals take time to travel)
    shown[n] = vals[n];
    ins.forEach((x) => { shown[x] = vals[x]; });
    paint(shown);
    const maxD = Math.max(...Object.values(dep));
    if (sp.delay) el.querySelector('.circ-delay').textContent = '⏱ signal travelling through the gate…';
    for (let d = 1; d <= maxD; d++) {
      timers.push(setTimeout(() => {
        spec.gates.filter((g) => dep[g.id] === d).forEach((g) => { shown[g.id] = target[g.id]; });
        paint(shown);
        if (sp.delay && d === maxD) el.querySelector('.circ-delay').textContent = `✓ the output caught up after ${sp.delay} ms — in a real chip this "propagation delay" is a few nanoseconds.`;
      }, d * step));
    }
  };
  if (!fixed) {
    svg.querySelectorAll('.in-sw').forEach((s) => {
      s.onclick = () => toggle(s.dataset.n);
      s.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(s.dataset.n); } };
    });
  }
  paint(shown);
  return { destroy: () => timers.forEach(clearTimeout) };
}

// ------------------------------------------------------------ gate family overview
export function gates(el, sp) {
  const list = sp.list || ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];
  el.innerHTML = `<div class="gate-grid">${list.map((t) => {
    const one = gateInfo(t).pins.length === 1;
    const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    return `<div class="gate-card"><svg viewBox="-14 -4 ${gateInfo(t).out + 30} 52">${(one ? [22] : [12, 32]).map((y) => `<path class="wire" d="M-12 ${y} H6"/>`).join('')}<path class="wire" d="M${gateInfo(t).out} 22 H${gateInfo(t).out + 14}"/>${gateSvg(t, 0, 22)}</svg>
      <b>${t}</b><code>${GATE_EXPR[t]}</code>
      <table class="mini-tt">${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}<td class="o">${GATE_FN[t](...r)}</td></tr>`).join('')}</table></div>`;
  }).join('')}</div>`;
  stagger(el.querySelectorAll('.gate-card'), 120);
}

// ------------------------------------------------------------ XOR chain (the "20 XOR gates" question)
export function xorchain(el, sp) {
  let n = sp.n || 20, k = sp.k ?? 1, x = 0;
  el.innerHTML = `
    <div class="hw-title">X goes through a chain of XOR gates. The other input of every gate is fixed.</div>
    <div class="xc-ctrl"><label>Number of gates: <b class="xc-n">${n}</b> <input type="range" min="1" max="20" value="${n}"></label><span class="xc-k"></span>
      <button type="button" class="tool-btn xc-x">X = 0</button></div>
    <div class="xc-chain"></div><div class="pv-sum xc-res in"></div>`;
  el.querySelector('.xc-k').appendChild(chips([1, 0], k, (v) => { k = v; draw(); }, (v) => `other input = ${v}`));
  const draw = () => {
    el.querySelector('.xc-n').textContent = n;
    el.querySelector('.xc-x').textContent = `X = ${x}`;
    const vals = [x];
    for (let i = 0; i < n; i++) vals.push(vals[i] ^ k);
    const show = n <= 8 ? [...Array(n).keys()] : [0, 1, 2, 3, -1, n - 2, n - 1];
    el.querySelector('.xc-chain').innerHTML = `<span class="xc-v ${vals[0] ? 'on' : ''}">X=${vals[0]}</span>` + show.map((i) => (i < 0 ? '<span class="xc-dots">· · ·</span>' : `<span class="xc-g">⊕${k}<small>#${i + 1}</small></span><span class="xc-v ${vals[i + 1] ? 'on' : ''}">${vals[i + 1]}</span>`)).join('');
    const flips = k === 1 ? n : 0;
    el.querySelector('.xc-res').innerHTML = k === 0
      ? 'X ⊕ 0 = X — XOR with 0 changes nothing, so the output is <b>X</b> no matter how many gates.'
      : `X ⊕ 1 = X̄ — every gate flips the signal. ${n} flips → ${n % 2 === 0 ? 'EVEN → back to the start: output = <b>X</b>' : 'ODD → output = <b>X̄</b> (NOT X)'} ${flips ? '' : ''}`;
  };
  el.querySelector('input').oninput = (e) => { n = Number(e.target.value); draw(); };
  el.querySelector('.xc-x').onclick = () => { x ^= 1; draw(); };
  draw();
}

// ------------------------------------------------------------ 4-bit ripple-carry adder
export function ripple(el, sp) {
  let a = parseInt(sp.a || '0101', 2), b = parseInt(sp.b || '0110', 2);
  el.innerHTML = `<div class="hw-title">Four full adders in a row = a 4-bit calculator. Tap the bits!</div><div class="rp"></div>`;
  const box = el.querySelector('.rp');
  const draw = () => {
    const cols = [];
    let c = 0;
    for (let i = 0; i < 4; i++) {
      const x = (a >> i) & 1, y = (b >> i) & 1;
      const s = x ^ y ^ c, co = (x & y) | (c & (x ^ y));
      cols.push({ i, x, y, cin: c, s, co });
      c = co;
    }
    const bitBtn = (w, i, v) => `<button type="button" class="rip-bit ${v ? 'on' : ''}" data-w="${w}" data-i="${i}" title="${w.toUpperCase()} bit ${i}"><small>${w.toUpperCase()}</small>${v}</button>`;
    box.innerHTML = `
      <div class="rip-row">${cols.slice().reverse().map((k) => `
        <div class="rip-col">
          <div class="rip-in">${bitBtn('a', k.i, k.x)}${bitBtn('b', k.i, k.y)}</div>
          <div class="rip-fa"><b>FA</b><small>bit ${k.i}</small><i class="rip-cin ${k.cin ? 'on' : ''}">Cin ${k.cin}</i></div>
          <div class="rip-s ${k.s ? 'on' : ''}">${k.s}</div>
        </div>`).join('<div class="rip-carry">←</div>')}</div>
      <div class="rip-final ${c ? 'on' : ''}">final carry: ${c}</div>
      <div class="pv-sum in">${C.bits(a, 4)} + ${C.bits(b, 4)} = <b>${c}${cols.slice().reverse().map((k) => k.s).join('')}${C.SUB(2)}</b> → ${a} + ${b} = ${a + b} ✓</div>`;
  };
  box.onclick = (e) => {
    const t = e.target.closest('.rip-bit'); if (!t) return;
    if (t.dataset.w === 'a') a ^= 1 << t.dataset.i; else b ^= 1 << t.dataset.i;
    draw();
  };
  draw();
}

// ------------------------------------------------------------ truth tables (+ proofs)
export function truth(el, sp, ctx = {}) {
  let expr = sp.expr, other = sp.prove || null;
  el.innerHTML = `${sp.title ? `<div class="hw-title">${esc(sp.title)}</div>` : ''}<div class="tt-box"></div>`;
  const box = el.querySelector('.tt-box');
  let shown = 0, rowsN = 0;
  const draw = (all) => {
    let t1, t2;
    try { t1 = C.parse(expr); t2 = other ? C.parse(other) : null; } catch (e) { box.innerHTML = `<div class="hw-note">${esc(e.message)}</div>`; return; }
    const vars = C.sortVars(t2 ? C.varsOf(t2, C.varsOf(t1)) : C.varsOf(t1));
    const colsA = sp.steps === false ? [t1] : C.subColumns(t1).filter((c) => !(c.op === 'not' && c.a.op === 'var' && !sp.showNot));
    const colsB = t2 ? (sp.steps === false ? [t2] : C.subColumns(t2).filter((c) => !(c.op === 'not' && c.a.op === 'var' && !sp.showNot))) : [];
    const cols = [...colsA, ...colsB];
    const tab = C.truthTable(cols, vars);
    const iA = colsA.length - 1, iB = colsA.length + colsB.length - 1;
    rowsN = tab.rows.length;
    if (all) shown = rowsN;
    const same = t2 ? tab.rows.every((r) => r.out[iA] === r.out[iB]) : null;
    const cmp = t2 && sp.compare !== false;
    const head = (c, i) => (sp.names && (i === iA || i === iB) ? `${esc(sp.names[i === iA ? 0 : 1])} = ${esc(C.show(c))}` : esc(C.show(c)));
    box.innerHTML = `
      <table class="hw-table tt big">
        <thead><tr>${vars.map((v) => `<th>${esc(v)}</th>`).join('')}${cols.map((c, i) => `<th class="${i === iA || i === iB ? 'o' : 'sub'}">${head(c, i)}</th>`).join('')}${cmp ? '<th>same?</th>' : ''}</tr></thead>
        <tbody>${tab.rows.map((r, k) => `<tr class="${k < shown ? 'in' : 'hid'}">${vars.map((v) => `<td class="v">${r.env[v]}</td>`).join('')}${r.out.map((o, i) => `<td class="${i === iA || i === iB ? 'o' : 'sub'} ${o ? 'one' : ''}">${o}</td>`).join('')}${cmp ? `<td>${r.out[iA] === r.out[iB] ? '✓' : '✗'}</td>` : ''}</tr>`).join('')}</tbody>
      </table>
      <div class="tt-foot">${vars.length} variable${vars.length > 1 ? 's' : ''} → 2${C.SUP(vars.length)} = <b>${rowsN} rows</b>${cmp && shown >= rowsN ? ` · ${same ? '<span class="ok">✓ the two columns are identical — the expressions are EQUAL</span>' : '<span class="no">✗ some rows differ — NOT equal</span>'}` : ''}</div>`;
    if (!ctx.static) {
      const btns = div('tt-btns', `<button type="button" class="tool-btn tt-next" ${shown >= rowsN ? 'disabled' : ''}>Next row ›</button><button type="button" class="tool-btn tt-all" ${shown >= rowsN ? 'disabled' : ''}>Fill all</button>`);
      box.appendChild(btns);
      btns.querySelector('.tt-next').onclick = () => { shown++; draw(); };
      btns.querySelector('.tt-all').onclick = () => draw(true);
    }
  };
  shown = ctx.static || sp.all ? Infinity : 0;
  if (sp.tryit && !ctx.static) {
    const t = tryRow(other ? 'left = right, e.g. A(B+C) = AB+AC' : "e.g. A'B + AC", other ? `${expr} = ${other}` : expr, (v) => {
      try {
        if (other || v.includes('=')) { const [l, r] = v.split('='); if (!r) return 'Use = between the two sides.'; C.parse(l); C.parse(r); expr = l; other = r; }
        else { C.parse(v); expr = v; }
      } catch (e) { return `Can't read that: ${e.message}. Use + for OR, AB for AND, ' or ~ for NOT.`; }
      if (C.varsOf(C.parse(expr)).size > 4) return 'Up to 4 variables please.';
      shown = 0; draw(); return '';
    });
    el.appendChild(t.el);
  }
  draw(shown === Infinity);
}

// ------------------------------------------------------------ step-by-step simplification
export function steps(el, sp) {
  el.innerHTML = `${sp.title ? `<div class="hw-title">${esc(C.bar(sp.title))}</div>` : ''}<div class="st-lines">${sp.lines.map((l, i) => `<div class="st-line ${i ? '' : 'in'}"><code>${i ? '= ' : ''}${esc(C.show(C.parse(l.e)))}</code><span class="st-why">${esc(C.bar(l.why || ''))}</span></div>`).join('')}</div>
    <div class="tt-btns"><button type="button" class="tool-btn st-next">Next step ›</button><button type="button" class="tool-btn st-all">Show all</button></div>`;
  const lines = [...el.querySelectorAll('.st-line')];
  let k = 1;
  const upd = () => { lines.forEach((l, i) => l.classList.toggle('in', i < k)); el.querySelector('.st-next').disabled = k >= lines.length; el.querySelector('.st-all').disabled = k >= lines.length; if (k >= lines.length) lines[lines.length - 1].classList.add('final'); };
  el.querySelector('.st-next').onclick = () => { k++; upd(); };
  el.querySelector('.st-all').onclick = () => { k = lines.length; upd(); };
  upd();
}

// ------------------------------------------------------------ K-maps
const GROUP_COLORS = ['#ff6b8a', '#4dd2ff', '#ffc24d', '#3dffa8', '#b18cff', '#ff9a4d', '#7cf3ff'];
export function kmap(el, sp, ctx = {}) {
  const vars = sp.vars || ['A', 'B', 'C'];
  const sh = C.kmapShape(vars);
  let ones = new Set(sp.ones || (sp.expr ? C.minterms(sp.expr, vars) : []));
  let groups = [];
  const mode = ctx.static ? 'show' : sp.mode || 'show';
  el.innerHTML = `${sp.title ? `<div class="hw-title">${esc(C.bar(sp.title))}</div>` : ''}
    <div class="km-wrap"><div class="km"></div><div class="km-side"></div></div>
    ${mode === 'play' ? '<div class="tt-btns"><button type="button" class="tool-btn km-solve">✨ Solve it</button><button type="button" class="tool-btn km-rand">🎲 Random</button><button type="button" class="tool-btn km-clear">Clear</button></div>' : ''}
    ${mode === 'fill' ? '<div class="tt-btns"><button type="button" class="tool-btn km-fill">Next term ›</button></div>' : ''}
    ${mode === 'groups' ? '<div class="tt-btns"><button type="button" class="tool-btn km-next">Next group ›</button></div>' : ''}`;
  const km = el.querySelector('.km'), side = el.querySelector('.km-side');
  const R = sh.rows.length, Cc = sh.cols.length;
  let visibleGroups = sp.groups === 'none' ? 0 : Infinity;
  const solve = () => {
    const res = C.minimize([...ones].sort((a, b) => a - b), vars);
    groups = Array.isArray(sp.groups) ? sp.groups.map((t) => ({ term: t, cells: C.termCells(t, vars) })) : res.groups;
    return res;
  };
  const cellRC = (m) => { for (let r = 0; r < R; r++) for (let c = 0; c < Cc; c++) if (sh.cell(r, c) === m) return [r, c]; return null; };
  const runs = (idx, n) => {
    // split a set of indices (0..n-1) into contiguous runs; a set using both ends wraps
    const s = [...new Set(idx)].sort((a, b) => a - b);
    const out = [];
    let cur = [s[0]];
    for (let i = 1; i < s.length; i++) { if (s[i] === s[i - 1] + 1) cur.push(s[i]); else { out.push(cur); cur = [s[i]]; } }
    out.push(cur);
    return out;
  };
  const draw = () => {
    const vis = groups.slice(0, visibleGroups);
    km.style.setProperty('--r', R); km.style.setProperty('--c', Cc);
    const colLab = sh.cols.map((v) => C.bits(v, sh.cv));
    const rowLab = sh.rows.map((v) => C.bits(v, sh.rv));
    km.innerHTML = `
      <div class="km-corner"><span class="cv">${esc(sh.colVars.join(''))}</span><span class="rv">${esc(sh.rowVars.join(''))}</span></div>
      ${colLab.map((l) => `<div class="km-cl">${l}</div>`).join('')}
      ${rowLab.map((l, r) => `<div class="km-rl">${l}</div>${sh.cols.map((_, c) => { const m = sh.cell(r, c); return `<div class="km-cell ${ones.has(m) ? 'one' : ''} ${mode === 'play' ? 'click' : ''}" data-m="${m}" style="grid-row:${r + 2};grid-column:${c + 2}">${ones.has(m) ? 1 : 0}${sp.idx !== false ? `<small>${m}</small>` : ''}</div>`; }).join('')}`).join('')}
      <div class="km-overlay" style="grid-row:2 / span ${R};grid-column:2 / span ${Cc}">${vis.map((g, gi) => {
        const rc = g.cells.map(cellRC);
        const rr = runs(rc.map((x) => x[0]), R), cr = runs(rc.map((x) => x[1]), Cc);
        const inset = 3 + (gi % 3) * 4;
        return rr.flatMap((ra) => cr.map((ca) => {
          const wrapL = ca[0] === 0 && cr.length > 1, wrapR = ca[ca.length - 1] === Cc - 1 && cr.length > 1;
          const wrapT = ra[0] === 0 && rr.length > 1, wrapB = ra[ra.length - 1] === R - 1 && rr.length > 1;
          return `<span class="km-g ${wrapL ? 'wl' : ''} ${wrapR ? 'wr' : ''} ${wrapT ? 'wt' : ''} ${wrapB ? 'wb' : ''}" style="--gc:${GROUP_COLORS[gi % GROUP_COLORS.length]};--in:${inset}px;left:calc(${ca[0]} * 100% / ${Cc});top:calc(${ra[0]} * 100% / ${R});width:calc(${ca.length} * 100% / ${Cc});height:calc(${ra.length} * 100% / ${R})"></span>`;
        })).join('');
      }).join('')}</div>`;
    side.innerHTML = vis.length ? `<div class="km-terms">${vis.map((g, gi) => `<div class="km-term" style="--gc:${GROUP_COLORS[gi % GROUP_COLORS.length]}"><i></i><code>${esc(C.bar(g.term))}</code><small>${g.cells.length} cell${g.cells.length > 1 ? 's' : ''}</small></div>`).join('')}</div>
      ${vis.length === groups.length ? `<div class="km-ans">F = <b>${esc(C.bar(groups.map((g) => g.term).join(' + ')))}</b></div>` : ''}`
      : (ones.size ? `<div class="km-hint">Σm(${[...ones].sort((a, b) => a - b).join(', ')})</div>` : '<div class="km-hint">Tap cells to put 1s in the map.</div>');
  };
  solve();
  if (mode === 'play') {
    const reset = () => { groups = []; visibleGroups = 0; };
    if (sp.choose) {
      const top = div('km-tools');
      top.appendChild(chips([2, 3, 4], vars.length, (n) => kmap(el, { ...sp, vars: ['A', 'B', 'C', 'D'].slice(0, n), ones: [] }, ctx), (n) => `${n} variables`));
      el.insertBefore(top, el.firstChild);
      const max = 2 ** vars.length - 1;
      const t = tryRow(`minterms, e.g. 0, 2, 5, 7 (0–${max})`, [...ones].sort((a, b) => a - b).join(', '), (v) => {
        const nums = v.replace(/[Σm()]/g, ' ').split(/[\s,]+/).filter(Boolean);
        if (!nums.length) return 'Type some minterm numbers.';
        if (!nums.every((x) => /^\d+$/.test(x) && Number(x) <= max)) return `Use whole numbers from 0 to ${max}.`;
        ones = new Set(nums.map(Number)); solve(); visibleGroups = Infinity; draw(); return '';
      });
      el.appendChild(t.el);
    }
    km.addEventListener('click', (e) => {
      const c = e.target.closest('.km-cell'); if (!c) return;
      const m = Number(c.dataset.m);
      if (ones.has(m)) ones.delete(m); else ones.add(m);
      reset(); draw();
    });
    el.querySelector('.km-solve').onclick = () => { solve(); visibleGroups = Infinity; draw(); };
    el.querySelector('.km-clear').onclick = () => { ones = new Set(); reset(); draw(); };
    el.querySelector('.km-rand').onclick = () => {
      ones = new Set(); const N = 2 ** vars.length;
      for (let m = 0; m < N; m++) if (Math.random() < 0.42) ones.add(m);
      if (!ones.size) ones.add(Math.floor(Math.random() * N));
      reset(); draw();
    };
    reset();
  }
  if (mode === 'fill') {
    // fill the map one product term at a time
    const terms = sp.expr.split('+').map((s) => s.trim());
    const all = [...ones];
    ones = new Set(); let k = 0; visibleGroups = 0;
    const btn = el.querySelector('.km-fill');
    const next = () => {
      if (k >= terms.length) return;
      C.termCells(terms[k], vars).forEach((m) => ones.add(m));
      side.dataset.t = terms[k];
      k++;
      draw();
      side.innerHTML = `<div class="km-hint">Added <b>${esc(C.bar(terms[k - 1]))}</b> → ${C.termCells(terms[k - 1], vars).map((m) => C.bits(m, vars.length)).join(', ')}</div>`;
      btn.disabled = k >= terms.length;
      if (k >= terms.length) side.innerHTML += `<div class="km-hint">Map ready: Σm(${all.sort((a, b) => a - b).join(', ')})</div>`;
    };
    btn.onclick = next;
  }
  if (mode === 'groups') {
    visibleGroups = 0;
    const btn = el.querySelector('.km-next');
    btn.onclick = () => { visibleGroups++; draw(); btn.disabled = visibleGroups >= groups.length; };
  }
  if (sp.highlight) { groups = [{ term: sp.highlight, cells: C.termCells(sp.highlight, vars) }]; visibleGroups = sp.showTerm ? 1 : 1; }
  draw();
  if (sp.highlight && !sp.showTerm) side.innerHTML = '';
}
