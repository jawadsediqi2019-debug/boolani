// Boolani Learn — the flowchart engine.
// A program is written as a list of steps (start, input, set, print, if, while, for, repeat, end).
// From that list we: 1) lay out a real flowchart, 2) draw it as SVG with animations,
// 3) run it step by step (a glowing dot travels the arrows), 4) write it as pseudocode.
// The writing style follows the class slides: "Input n", "sum ← sum + i", "Is i <= n?",
// and pseudocode with BEGIN, INPUT, PRINT, IF … THEN, ELSE IF, END IF, WHILE … DO, FOR … TO, MOD, AND.

// Text can be a plain string (or an old {en: …} object).
export const T = (en) => en;
export const L = (x) => (x == null ? '' : typeof x === 'object' ? x.en : String(x));

export const KW = { yes: 'Yes', no: 'No' };

// How expressions are written. In flowcharts: = for "is equal", ≠, MOD, AND.
// In pseudocode: ==, !=, MOD, AND, OR, NOT (like the slides).
export function pretty(e, mode = 'flow') {
  let s = String(e)
    .replace(/%/g, 'MOD').replace(/&&/g, 'AND').replace(/\|\|/g, 'OR').replace(/!(?!=)/g, 'NOT ');
  if (mode === 'flow') s = s.replace(/==/g, '=').replace(/!=/g, '≠');
  return s;
}

// ---------------------------------------------------------------- program helpers
let autoId = 0;
export function ids(ops, prefix = 'n') {
  for (const op of ops) {
    if (!op.id) op.id = prefix + ++autoId;
    if (op.k === 'for' && !op._loop) {
      // FOR i = a TO b  is drawn as:  i ← a,  Is i <= b?,  …body…,  i ← i + step
      const step = op.step || '1';
      op._init = { k: 'set', id: op.id + '_i', v: op.v, e: op.from };
      op._inc = { k: 'set', id: op.id + '_n', v: op.v, e: step.startsWith('-') ? `${op.v} - ${step.slice(1)}` : `${op.v} + ${step}` };
      op._loop = { k: 'while', id: op.id, c: `${op.v} ${step.startsWith('-') ? '>=' : '<='} ${op.to}`, body: [...op.body, op._inc], text: op.text };
    }
    if (op.yes) ids(op.yes, prefix);
    if (op.no) ids(op.no, prefix);
    if (op.body) ids(op.body, prefix);
    if (op._loop) op._loop.body = [...op.body, op._inc];
  }
  return ops;
}
export function walk(ops, fn) {
  for (const op of ops) { fn(op); for (const k of ['yes', 'no', 'body']) if (op[k]) walk(op[k], fn); }
}
const setsOf = (op) => op.many || [[op.v, op.e]];

// The words written inside a shape (lines split with \n).
export function label(op) {
  if (op.text) return L(op.text);
  switch (op.k) {
    case 'start': return 'Start';
    case 'end': return 'End';
    case 'input': return `Input ${op.vars.join(', ')}`;
    case 'output': return `Print ${op.items.map((it) => (typeof it === 'object' ? `"${L(it)}"` : pretty(it))).join(', ')}`;
    case 'set': return setsOf(op).map(([v, e]) => `${v} ← ${pretty(e)}`).join('\n');
    case 'if': case 'while': return `Is ${pretty(op.c)}?`;
    case 'repeat': return `Is ${pretty(op.until)}?`;
    case 'for': return `Is ${pretty(op._loop.c)}?`;
    default: return L(op.text);
  }
}
export const SHAPE_OF = { start: 'terminal', end: 'terminal', input: 'io', output: 'io', set: 'process', proc: 'process', if: 'decision', while: 'decision', repeat: 'decision', for: 'decision', connector: 'connector', call: 'predefined', decision: 'decision', io: 'io', process: 'process', terminal: 'terminal' };

// ---------------------------------------------------------------- layout
const GAP = 36;          // arrow length between shapes
const SIDE = 34;         // space beside a branch
const LINE_H = 19;

function textWidth(s) {
  let w = 0;
  for (const ch of s) w += /[A-Z=←≤≥≠%]/.test(ch) ? 9.4 : /[ilj.,:'"!|]/.test(ch) ? 4.6 : ch === ' ' ? 4.4 : 8.2;
  return w;
}
function sizeOf(shape, text) {
  const lines = text.split('\n');
  const tw = Math.max(...lines.map(textWidth));
  const extra = (lines.length - 1) * LINE_H;
  if (shape === 'decision') return { w: Math.max(132, tw * 1.3 + 62), h: Math.max(70, 58 + tw * 0.07) + extra };
  if (shape === 'connector') return { w: 40, h: 40 };
  if (shape === 'io') return { w: Math.max(126, tw + 60), h: 46 + extra };
  return { w: Math.max(shape === 'terminal' ? 108 : 120, tw + 40), h: 46 + extra };
}

function layoutSeq(ops, y, outs = []) {
  const f = { nodes: [], edges: [], outs, left: 0, right: 0, bottom: y, first: null };
  let cy = y;
  for (const op0 of ops) {
    const parts = op0.k === 'for' ? [op0._init, op0._loop] : [op0];
    for (const op of parts) {
      const sub = layoutOp(op, cy);
      for (const o of f.outs) f.edges.push(connect(o, sub.first));
      if (!f.first) f.first = sub.first;
      f.nodes.push(...sub.nodes); f.edges.push(...sub.edges);
      f.outs = sub.outs;
      f.left = Math.min(f.left, sub.left); f.right = Math.max(f.right, sub.right);
      cy = sub.bottom + GAP;
      f.bottom = sub.bottom;
    }
  }
  return f;
}

// long one-line labels are broken into two lines so charts stay narrow
function wrap(text, shape) {
  if (text.includes('\n') || text.length <= 26 || shape === 'decision' || shape === 'terminal') return text;
  const mid = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) if (text[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best > 0 ? text.slice(0, best) + '\n' + text.slice(best + 1) : text;
}
function node(op, y, x = 0) {
  const shape0 = op.shape || SHAPE_OF[op.k] || 'process';
  const text = wrap(label(op), shape0);
  const shape = op.shape || SHAPE_OF[op.k] || 'process';
  const { w, h } = sizeOf(shape, text);
  return { id: op.id, k: op.k, shape, text, x, y, w, h, op };
}
const bottomOf = (n) => [n.x, n.y + n.h];
const rightOf = (n) => [n.x + n.w / 2, n.y + n.h / 2];
const leftOf = (n) => [n.x - n.w / 2, n.y + n.h / 2];

function layoutOp(op, y) {
  if (op.k === 'if') return layoutIf(op, y);
  if (op.k === 'while') return layoutWhile(op, y);
  if (op.k === 'repeat') return layoutRepeat(op, y);
  const n = node(op, y);
  const outs = op.k === 'end' ? [] : [{ from: n.id, pts: [bottomOf(n)] }];
  return { nodes: [n], edges: [], outs, left: -n.w / 2, right: n.w / 2, bottom: y + n.h, first: n };
}

function shift(f, dx) {
  for (const n of f.nodes) n.x += dx;
  for (const e of f.edges) e.pts = e.pts.map(([x, y]) => [x + dx, y]);
  for (const o of f.outs) o.pts = o.pts.map(([x, y]) => [x + dx, y]);
  f.left += dx; f.right += dx;
  return f;
}

function layoutIf(op, y) {
  const d = node(op, y);
  const by = y + d.h + 22;
  const yes = op.yes && op.yes.length ? layoutSeq(op.yes, by) : null;
  const no = op.no && op.no.length ? layoutSeq(op.no, by) : null;
  const f = { nodes: [d], edges: [], outs: [], left: -d.w / 2, right: d.w / 2, bottom: y + d.h, first: d };
  const addBranch = (br, side, lbl) => {
    if (!br) { f.outs.push({ from: d.id, pts: [bottomOf(d)], label: lbl, side: 0 }); return; }
    const dx = side > 0 ? d.w / 2 + SIDE - br.left : -(d.w / 2 + SIDE) - br.right;
    shift(br, dx);
    const port = side > 0 ? rightOf(d) : leftOf(d);
    f.edges.push({ from: d.id, to: br.first.id, pts: [port, [br.first.x, port[1]], [br.first.x, br.first.y]], label: lbl, side });
    f.nodes.push(...br.nodes); f.edges.push(...br.edges);
    f.outs.push(...br.outs);
    f.left = Math.min(f.left, br.left); f.right = Math.max(f.right, br.right);
    f.bottom = Math.max(f.bottom, br.bottom);
  };
  const chain = yes && no && op.no.length === 1 && op.no[0].k === 'if';
  if (chain) {
    // "ELSE IF" chain: the next question goes straight down, answers step out to the right
    const down = layoutSeq(op.no, y + d.h + GAP);
    f.edges.push({ from: d.id, to: down.first.id, pts: [bottomOf(d), [0, down.first.y]], label: KW.no, side: 0 });
    f.nodes.push(...down.nodes); f.edges.push(...down.edges); f.outs.push(...down.outs);
    f.left = Math.min(f.left, down.left); f.right = Math.max(f.right, down.right);
    f.bottom = Math.max(f.bottom, down.bottom);
    const dx = Math.max(d.w / 2, down.right) + SIDE - yes.left;
    shift(yes, dx);
    const port = rightOf(d);
    f.edges.push({ from: d.id, to: yes.first.id, pts: [port, [yes.first.x, port[1]], [yes.first.x, yes.first.y]], label: KW.yes, side: 1 });
    f.nodes.push(...yes.nodes); f.edges.push(...yes.edges); f.outs.push(...yes.outs);
    f.right = Math.max(f.right, yes.right); f.bottom = Math.max(f.bottom, yes.bottom);
  } else if (yes && no) { addBranch(yes, 1, KW.yes); addBranch(no, -1, KW.no); }
  else if (yes) { addBranch(yes, 1, KW.yes); addBranch(null, 0, KW.no); }
  else { addBranch(no, 1, KW.no); addBranch(null, 0, KW.yes); }
  for (const o of f.outs) { const last = o.pts[o.pts.length - 1]; if (last[1] < f.bottom) o.pts.push([last[0], f.bottom]); }
  return f;
}

function layoutWhile(op, y) {
  const d = node(op, y);
  const body = layoutSeq(op.body, y + d.h + GAP);
  const f = { nodes: [d, ...body.nodes], edges: [...body.edges], outs: [], first: d };
  f.left = Math.min(-d.w / 2, body.left); f.right = Math.max(d.w / 2, body.right);
  f.edges.push({ from: d.id, to: body.first.id, pts: [bottomOf(d), [0, body.first.y]], label: KW.yes, side: 0 });
  const loopY = body.bottom + 16;
  const xl = f.left - 30;
  for (const o of body.outs) {
    const last = o.pts[o.pts.length - 1];
    f.edges.push({ from: o.from, to: d.id, pts: [...o.pts, [last[0], loopY], [xl, loopY], [xl, y + d.h / 2], leftOf(d)], back: true, label: o.label });
  }
  const xr = f.right + 30;
  const exitY = loopY + 12;
  f.outs.push({ from: d.id, pts: [rightOf(d), [xr, y + d.h / 2], [xr, exitY]], label: KW.no, side: 1 });
  f.left = xl - 6; f.right = xr + 6; f.bottom = exitY;
  return f;
}

function layoutRepeat(op, y) {
  const body = layoutSeq(op.body, y);
  const d = node(op, body.bottom + GAP);
  const f = { nodes: [...body.nodes, d], edges: [...body.edges], first: body.first };
  for (const o of body.outs) f.edges.push(connect(o, d));
  f.left = Math.min(-d.w / 2, body.left); f.right = Math.max(d.w / 2, body.right);
  const xl = f.left - 30;
  const first = body.first;
  f.edges.push({ from: d.id, to: first.id, pts: [leftOf(d), [xl, d.y + d.h / 2], [xl, first.y + first.h / 2], leftOf(first)], back: true, label: KW.no, side: -1 });
  f.outs = [{ from: d.id, pts: [bottomOf(d)], label: KW.yes, side: 0 }];
  f.left = xl - 6; f.bottom = d.y + d.h;
  return f;
}

function connect(o, n) {
  const pts = o.pts.slice();
  const [px, py] = pts[pts.length - 1];
  const tx = n.x, ty = n.y;
  if (Math.abs(px - tx) > 0.5) {
    const midY = Math.max(py + 6, ty - GAP / 2);
    pts.push([px, midY], [tx, midY]);
  }
  pts.push([tx, ty]);
  return { from: o.from, to: n.id, pts: simplify(pts), label: o.label, side: o.side };
}
function simplify(pts) {
  const out = [];
  for (const p of pts) {
    const last = out[out.length - 1];
    if (last && Math.abs(last[0] - p[0]) < 0.5 && Math.abs(last[1] - p[1]) < 0.5) continue;
    out.push(p);
  }
  return out.filter((p, i) => {
    if (i === 0 || i === out.length - 1) return true;
    const a = out[i - 1], b = out[i + 1];
    return !((Math.abs(a[0] - p[0]) < 0.5 && Math.abs(p[0] - b[0]) < 0.5) || (Math.abs(a[1] - p[1]) < 0.5 && Math.abs(p[1] - b[1]) < 0.5));
  });
}

export function layout(program) {
  ids(program);
  return layoutSeq(program, 0);
}

// A "gallery": shapes side by side, not connected.
export function layoutGallery(items) {
  const nodes = [];
  const colW = 210;
  items.forEach((it, i) => {
    const shape = it.shape;
    const text = L(it.text);
    const { w, h } = sizeOf(shape, text || 'M');
    const col = i % 3, row = Math.floor(i / 3);
    nodes.push({ id: it.id, k: shape, shape, text, x: col * colW, y: row * 150 + (70 - h) / 2, w: shape === 'connector' ? 40 : Math.min(w, 170), h, caption: L(it.caption), op: {} });
  });
  return { nodes, edges: [], left: -100, right: 2 * colW + 100, bottom: Math.ceil(items.length / 3) * 150 - 40 };
}

// ---------------------------------------------------------------- drawing
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
};
const ptsToPath = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

function shapePath(n) {
  const { x, y, w, h } = n;
  const l = x - w / 2, r = x + w / 2;
  switch (n.shape) {
    case 'terminal': return { tag: 'rect', a: { x: l, y, width: w, height: h, rx: Math.min(h / 2, 23) } };
    case 'io': { const s = 16; return { tag: 'polygon', a: { points: `${l + s},${y} ${r},${y} ${r - s},${y + h} ${l},${y + h}` } }; }
    case 'decision': return { tag: 'polygon', a: { points: `${x},${y} ${r},${y + h / 2} ${x},${y + h} ${l},${y + h / 2}` } };
    case 'connector': return { tag: 'circle', a: { cx: x, cy: y + h / 2, r: h / 2 } };
    case 'predefined': return { tag: 'rect', a: { x: l, y, width: w, height: h, rx: 3 } };
    default: return { tag: 'rect', a: { x: l, y, width: w, height: h, rx: 5 } };
  }
}

let markerSeq = 0;
export function drawChart(host, f, { compact = false } = {}) {
  host.innerHTML = '';
  const pad = 34;
  const minX = f.left - pad, maxX = f.right + pad;
  const H = f.bottom + pad * 2;
  const svg = el('svg', { class: 'fc' + (compact ? ' compact' : ''), viewBox: `${minX} ${-pad} ${maxX - minX} ${H}`, preserveAspectRatio: 'xMidYMin meet' }, host);
  svg.style.setProperty('--fc-w', `${maxX - minX}px`);
  svg.style.setProperty('--fc-h', `${H}px`);
  const mid = 'fcArrow' + ++markerSeq;
  const defs = el('defs', {}, svg);
  const m = el('marker', { id: mid, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0,0 L10,5 L0,10 z', class: 'fc-arrowhead' }, m);
  const gEdges = el('g', { class: 'fc-edges' }, svg);
  const gNodes = el('g', { class: 'fc-nodes' }, svg);
  const gToken = el('g', { class: 'fc-token-layer' }, svg);

  const nodeEls = new Map();
  const edgeEls = [];
  for (const e of f.edges) {
    const g = el('g', { class: 'fc-edge' + (e.back ? ' back' : '') }, gEdges);
    const p = el('path', { d: ptsToPath(e.pts), 'marker-end': `url(#${mid})` }, g);
    if (e.label) {
      const [x0, y0] = e.pts[0], [x1, y1] = e.pts[1] || e.pts[0];
      const horiz = Math.abs(y1 - y0) < 1;
      const lx = horiz ? x0 + (x1 > x0 ? 16 : -16) : x0 + 9;
      const ly = horiz ? y0 - 7 : y0 + 15;
      const t = el('text', { x: lx, y: ly, class: 'fc-label', 'text-anchor': horiz ? (x1 > x0 ? 'start' : 'end') : 'start' }, g);
      t.textContent = L(e.label);
    }
    edgeEls.push({ e, g, p, len: 0 });
  }
  for (const n of f.nodes) {
    const g = el('g', { class: `fc-node s-${n.shape}`, 'data-id': n.id }, gNodes);
    const sp = shapePath(n);
    el(sp.tag, { ...sp.a, class: 'fc-shape' }, g);
    if (n.shape === 'predefined') {
      el('line', { x1: n.x - n.w / 2 + 10, y1: n.y, x2: n.x - n.w / 2 + 10, y2: n.y + n.h, class: 'fc-inner' }, g);
      el('line', { x1: n.x + n.w / 2 - 10, y1: n.y, x2: n.x + n.w / 2 - 10, y2: n.y + n.h, class: 'fc-inner' }, g);
    }
    const lines = n.text.split('\n');
    const t = el('text', { x: n.x, y: n.y + n.h / 2 + 5 - ((lines.length - 1) * LINE_H) / 2, class: 'fc-text', 'text-anchor': 'middle' }, g);
    lines.forEach((ln, i) => { const ts = el('tspan', { x: n.x, dy: i ? LINE_H : 0 }, t); ts.textContent = ln; });
    if (n.caption) {
      const c = el('text', { x: n.x, y: n.y + n.h + 24, class: 'fc-caption', 'text-anchor': 'middle' }, g);
      c.textContent = n.caption;
    }
    nodeEls.set(n.id, g);
  }
  requestAnimationFrame(() => {
    for (const x of edgeEls) {
      try { x.len = x.p.getTotalLength(); } catch { x.len = 300; }
      x.p.style.strokeDasharray = `${x.len}`;
      x.p.style.strokeDashoffset = x.g.classList.contains('on') ? '0' : `${x.len}`;
    }
  });

  const shown = new Set();
  const api = {
    svg, f,
    show(list, animate = true) {
      const idList = list === 'all' ? f.nodes.map((n) => n.id) : expandIds(list);
      for (const id of idList) {
        const g = nodeEls.get(id);
        if (!g || shown.has(id)) continue;
        shown.add(id);
        g.classList.add('on');
        if (animate) { g.classList.remove('pop'); void g.getBBox; g.classList.add('pop'); }
      }
      for (const x of edgeEls) {
        if (x.g.classList.contains('on')) continue;
        if (shown.has(x.e.from) && shown.has(x.e.to)) {
          x.g.classList.add('on');
          x.p.style.transition = animate ? 'stroke-dashoffset .7s ease .15s' : 'none';
          x.p.style.strokeDashoffset = '0';
        }
      }
    },
    hideAll() {
      shown.clear();
      for (const g of nodeEls.values()) g.classList.remove('on', 'pop', 'focus', 'bad', 'good', 'active', 'visited');
      for (const x of edgeEls) { x.g.classList.remove('on', 'active'); x.p.style.transition = 'none'; x.p.style.strokeDashoffset = `${x.len || 300}`; }
    },
    focus(list) {
      const set = new Set(expandIds(list || []));
      for (const [id, g] of nodeEls) g.classList.toggle('focus', set.has(id));
      svg.classList.toggle('has-focus', set.size > 0);
    },
    mark(id, kind) { for (const k of expandIds([id])) { const g = nodeEls.get(k); if (g) { g.classList.remove('bad', 'good'); if (kind) g.classList.add(kind); } } },
    clearMarks() { for (const g of nodeEls.values()) g.classList.remove('bad', 'good'); },
    nodeEl: (id) => nodeEls.get(id) || nodeEls.get(id + '_i'),
    edgeBetween(from, to) { return edgeEls.find((x) => x.e.from === from && x.e.to === to); },
    setActive(id) {
      for (const [k, g] of nodeEls) g.classList.toggle('active', k === id);
      if (id) nodeEls.get(id)?.classList.add('visited');
    },
    clearRun() {
      for (const g of nodeEls.values()) g.classList.remove('active', 'visited');
      for (const x of edgeEls) x.g.classList.remove('active');
      gToken.innerHTML = '';
    },
    async travel(from, to, ms) {
      const x = api.edgeBetween(from, to);
      if (!x) return;
      x.g.classList.add('active');
      const dot = el('circle', { r: 7, class: 'fc-token' }, gToken);
      const len = x.len || x.p.getTotalLength();
      const t0 = performance.now();
      await new Promise((res) => {
        const step = (now) => {
          const k = Math.min(1, (now - t0) / ms);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          const pt = x.p.getPointAtLength(len * e);
          dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
          if (k < 1) requestAnimationFrame(step); else res();
        };
        requestAnimationFrame(step);
      });
      dot.remove();
      setTimeout(() => x.g.classList.remove('active'), 250);
    },
  };
  // a FOR loop id also means its two helper boxes (start value and step)
  function expandIds(list) {
    const out = [];
    for (const id of list) { out.push(id); if (nodeEls.has(id + '_i')) out.push(id + '_i', id + '_n'); }
    return out;
  }
  return api;
}

// ---------------------------------------------------------------- running
function evaluate(expr, env) {
  const names = Object.keys(env);
  // eslint-disable-next-line no-new-func
  const fn = new Function(...names, `return (${expr});`);
  return fn(...names.map((n) => env[n]));
}
export function fmt(v) {
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  return String(v);
}
export function outputText(op, env) {
  return op.items.map((it) => (typeof it === 'object' ? L(it) : fmt(evaluate(it, env)))).join(' ');
}

export function* execute(ops, env, inputs, budget = { n: 800 }) {
  for (const op of ops) {
    if (--budget.n < 0) throw new Error('too-long');
    switch (op.k) {
      case 'start': case 'end': case 'proc': case 'call': yield { id: op.id }; break;
      case 'input': {
        const got = {};
        for (const v of op.vars) {
          let raw = inputs.length ? inputs.shift() : yield { id: op.id, ask: v };
          if (raw == null) raw = '0';
          raw = String(raw).trim();
          const n = Number(raw);
          got[v] = raw !== '' && !Number.isNaN(n) ? n : raw;
          env[v] = got[v];
        }
        yield { id: op.id, set: got, read: true };
        break;
      }
      case 'set': {
        const got = {};
        for (const [v, e] of setsOf(op)) { const val = evaluate(e, env); env[v] = val; got[v] = val; }
        yield { id: op.id, set: got };
        break;
      }
      case 'output': yield { id: op.id, out: outputText(op, env) }; break;
      case 'if': {
        const c = !!evaluate(op.c, env);
        yield { id: op.id, test: c };
        const br = c ? op.yes : op.no;
        if (br && br.length) yield* execute(br, env, inputs, budget);
        break;
      }
      case 'for': yield* execute([op._init, op._loop], env, inputs, budget); break;
      case 'while': {
        for (;;) {
          if (--budget.n < 0) throw new Error('too-long');
          const c = !!evaluate(op.c, env);
          yield { id: op.id, test: c };
          if (!c) break;
          yield* execute(op.body, env, inputs, budget);
        }
        break;
      }
      case 'repeat': {
        for (;;) {
          if (--budget.n < 0) throw new Error('too-long');
          yield* execute(op.body, env, inputs, budget);
          const c = !!evaluate(op.until, env);
          yield { id: op.id, test: c };
          if (c) break;
        }
        break;
      }
      default: yield { id: op.id };
    }
  }
}

export function runAll(program, inputs = []) {
  ids(program);
  const env = {};
  const out = [];
  const visits = {};
  const gen = execute(program, env, inputs.map(String));
  let r = gen.next();
  while (!r.done) {
    const ev = r.value;
    if (ev.ask) { r = gen.next('0'); continue; }
    visits[ev.id] = (visits[ev.id] || 0) + 1;
    if (ev.out !== undefined) out.push(ev.out);
    r = gen.next();
  }
  return { out, env, visits };
}

// ---------------------------------------------------------------- pseudocode (class style)
// Returns [{ id, text, indent, part, kw }]
export function pseudocode(ops, indent = 0, lines = [], top = true) {
  const P = (x) => pretty(x, 'pseudo');
  const items = (op) => op.items.map((it) => (typeof it === 'object' ? `"${L(it)}"` : P(it))).join(', ');
  for (const op of ops) {
    switch (op.k) {
      case 'start': lines.push({ id: op.id, text: 'BEGIN', indent, kw: true }); break;
      case 'end': lines.push({ id: op.id, text: 'END', indent, kw: true }); break;
      case 'input': lines.push({ id: op.id, text: `INPUT ${op.vars.join(', ')}`, indent }); break;
      case 'output': lines.push({ id: op.id, text: `PRINT ${items(op)}`, indent }); break;
      case 'set': for (const [v, e] of setsOf(op)) lines.push({ id: op.id, text: `${v} = ${P(e)}`, indent, k: 'set', v }); break;
      case 'proc': lines.push({ id: op.id, text: L(op.ptext || op.text), indent }); break;
      case 'if': {
        lines.push({ id: op.id, text: `IF ${P(op.c)} THEN`, indent });
        let cur = op;
        for (;;) {
          pseudocode(cur.yes || [], indent + 1, lines, false);
          const no = cur.no || [];
          if (no.length === 1 && no[0].k === 'if' && (cur.yes || []).length) {
            cur = no[0];
            lines.push({ id: cur.id, text: `ELSE IF ${P(cur.c)} THEN`, indent, part: 'elseif' });
            continue;
          }
          if (no.length) { lines.push({ id: cur.id, text: 'ELSE', indent, part: 'else' }); pseudocode(no, indent + 1, lines, false); }
          break;
        }
        lines.push({ id: op.id, text: 'END IF', indent, part: 'end' });
        break;
      }
      case 'while':
        lines.push({ id: op.id, text: `WHILE ${P(op.c)} DO`, indent });
        pseudocode(op.body, indent + 1, lines, false);
        lines.push({ id: op.id, text: 'END WHILE', indent, part: 'end' });
        break;
      case 'for': {
        const step = op.step && op.step !== '1' ? ` STEP ${op.step}` : '';
        lines.push({ id: op.id, text: `FOR ${op.v} = ${P(op.from)} TO ${P(op.to)}${step}`, indent });
        pseudocode(op.body, indent + 1, lines, false);
        lines.push({ id: op.id, text: 'END FOR', indent, part: 'end' });
        break;
      }
      case 'repeat':
        lines.push({ id: op.id, text: 'REPEAT', indent, part: 'head' });
        pseudocode(op.body, indent + 1, lines, false);
        lines.push({ id: op.id, text: `UNTIL ${P(op.until)}`, indent });
        break;
      default: break;
    }
  }
  // BEGIN/END wrap: everything between them is indented one level (like the slides)
  if (top && lines.length && lines[0].text === 'BEGIN' && lines[lines.length - 1].text === 'END') {
    for (let i = 1; i < lines.length - 1; i++) lines[i].indent++;
  }
  return lines;
}

export const clone = (p) => JSON.parse(JSON.stringify(p, (k, v) => (k.startsWith('_') ? undefined : v)));
