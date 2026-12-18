// Widgets for number systems: bits, counting, units, conversions, arithmetic, complements.
import { esc, div, chips, tryRow, stagger, reduced } from './ui.js';
import * as C from './core.js';

const S = C.SUB;
const baseChips = (bases, cur, on) => chips(bases, cur, on, (b) => `base ${b}`);
const badDigitMsg = (s, b) => {
  const t = s.toUpperCase();
  if (!t) return 'Type a number first.';
  if (!/^[0-9A-F]*\.?[0-9A-F]*$/.test(t)) return 'Use digits 0–9 and A–F only (and at most one point).';
  const bad = [...t.replace('.', '')].find((c) => C.DIG.indexOf(c) >= b);
  if (bad) return `"${bad}" is not allowed in base ${b} — digits only go from 0 to ${C.DIG[b - 1]}.`;
  return '';
};

// ------------------------------------------------------------ light-bulb bits
export function switches(el, sp) {
  const n = sp.n || 8;
  let v = sp.value ?? 0;
  el.innerHTML = `
    ${sp.title ? `<div class="hw-title">${esc(sp.title)}</div>` : ''}
    <div class="sw-row" style="--n:${n}">${Array.from({ length: n }, (_, i) => {
      const pos = n - 1 - i;
      return `<button type="button" class="sw" data-pos="${pos}"><span class="bulb"></span><span class="bit">0</span><small>${2 ** pos}</small></button>`;
    }).join('')}</div>
    ${sp.groups ? `<div class="sw-brackets" style="--n:${n}">${sp.groups.map((g) => `<span style="grid-column: span ${g.n}">${esc(g.name)}</span>`).join('')}</div>` : ''}
    <div class="sw-ends"><span>◀ MSB (most significant bit)</span><span>LSB (least significant bit) ▶</span></div>
    <div class="sw-read"></div>`;
  const read = el.querySelector('.sw-read');
  const draw = () => {
    el.querySelectorAll('.sw').forEach((b) => {
      const on = (v >> Number(b.dataset.pos)) & 1;
      b.classList.toggle('on', !!on);
      b.querySelector('.bit').textContent = on;
    });
    const parts = [];
    for (let p = n - 1; p >= 0; p--) if ((v >> p) & 1) parts.push(2 ** p);
    read.innerHTML = `<code class="big">${C.bits(v, n)}${S(2)}</code> <span>=</span> <span class="sum">${parts.length ? parts.join(' + ') : '0'}</span> <span>=</span> <b class="big">${v}${S(10)}</b>`;
  };
  el.querySelector('.sw-row').onclick = (e) => {
    const b = e.target.closest('.sw'); if (!b) return;
    v ^= 1 << Number(b.dataset.pos); draw();
  };
  draw();
}

// ------------------------------------------------------------ odometer counting in any base
export function odometer(el, sp) {
  let base = sp.base || 10, value = sp.start || 0, timer = null;
  const digits = sp.digits || 4;
  el.innerHTML = `
    <div class="hw-title">${esc(sp.title || 'Count like a car odometer — watch what happens at the biggest digit')}</div>
    <div class="odo-bases"></div>
    <div class="odo"></div>
    <div class="odo-btns"><button type="button" class="tool-btn plus">+1</button><button type="button" class="tool-btn auto">▶ Auto</button><button type="button" class="tool-btn reset">↺ Reset</button></div>
    <div class="odo-read"></div>`;
  const odo = el.querySelector('.odo'), read = el.querySelector('.odo-read');
  let prev = '';
  const draw = () => {
    const s = C.fromDec(value, base).padStart(digits, '0').slice(-digits);
    odo.innerHTML = [...s].map((d, i) => `<span class="wheel ${prev && prev[i] !== d ? 'roll' : ''} ${d === C.DIG[base - 1] ? 'max' : ''}">${d}</span>`).join('');
    prev = s;
    read.innerHTML = `Digits allowed in base ${base}: <b>${[...C.DIG.slice(0, base)].join(' ')}</b> · biggest digit = <b>${C.DIG[base - 1]}</b> · value = <b>${value}${S(10)}</b>`;
  };
  el.querySelector('.odo-bases').appendChild(chips(sp.bases || [2, 8, 10, 16], base, (b) => { base = b; value = 0; prev = ''; draw(); }, (b) => `${C.BASE_NAME[b]} (${b})`));
  const step = () => { value = (value + 1) % base ** digits; draw(); };
  el.querySelector('.plus').onclick = step;
  el.querySelector('.reset').onclick = () => { value = 0; prev = ''; draw(); };
  const auto = el.querySelector('.auto');
  auto.onclick = () => {
    if (timer) { clearInterval(timer); timer = null; auto.textContent = '▶ Auto'; return; }
    timer = setInterval(step, base === 2 ? 650 : 380); auto.textContent = '⏸ Pause';
  };
  draw();
  return { destroy: () => clearInterval(timer) };
}

// ------------------------------------------------------------ number systems table
export function systems(el) {
  const rows = [[2, '0, 1'], [8, '0 – 7'], [10, '0 – 9'], [12, '0 – 9, A, B'], [16, '0 – 9, A – F']];
  el.innerHTML = `<div class="hw-title">The number systems you need</div>
    <table class="hw-table"><thead><tr><th>System</th><th>Base (radix)</th><th>Digits</th><th>How many digits</th><th>Example</th></tr></thead>
    <tbody>${rows.map(([b, d]) => `<tr><td><b>${C.BASE_NAME[b][0].toUpperCase() + C.BASE_NAME[b].slice(1)}</b></td><td>${b}</td><td><code>${d}</code></td><td>${b}</td><td><code>${C.fromDec(2026, b)}${S(b)}</code></td></tr>`).join('')}</tbody></table>
    <div class="hex-strip">${[10, 11, 12, 13, 14, 15].map((v) => `<span><b>${C.DIG[v]}</b>= ${v}</span>`).join('')}</div>
    <div class="hw-note">The last column is the same number, 2026, written in every base. Hex letters are just digits bigger than 9.</div>`;
  stagger(el.querySelectorAll('tbody tr, .hex-strip span'), 110);
}

// ------------------------------------------------------------ memory units
const UNITS = [
  { u: 'bit', bits: 1, note: 'one 0 or 1' },
  { u: 'nibble', bits: 4, note: '4 bits' },
  { u: 'byte', bits: 8, note: '8 bits — one letter' },
  { u: 'word', bits: 16, note: '16 bits (2 bytes)' },
  { u: 'KB', bits: 8 * 1024, note: '1024 bytes' },
  { u: 'MB', bits: 8 * 1024 ** 2, note: '1024 KB' },
  { u: 'GB', bits: 8 * 1024 ** 3, note: '1024 MB' },
  { u: 'TB', bits: 8 * 1024 ** 4, note: '1024 GB' },
];
export function units(el) {
  el.innerHTML = `
    <div class="unit-ladder">${UNITS.filter((x) => x.u !== 'word').map((x, i, arr) => `<div class="unit"><b>${x.u}</b><small>${x.note}</small></div>${i < arr.length - 1 ? `<i class="unit-x">${['×4', '×2', '×1024', '×1024', '×1024', '×1024'][i]}</i>` : ''}`).join('')}</div>
    <div class="unit-side"><b>word</b> = 16 bits = 2 bytes</div>
    <div class="hw-note">Why 1024 and not 1000? Computers count in powers of 2: 2¹⁰ = 1024 ≈ 1000. That is why it is called "kilo".</div>
    <div class="unit-calc">
      <input type="number" min="0" step="any" value="3" class="uv">
      <select class="uf">${UNITS.map((x) => `<option ${x.u === 'KB' ? 'selected' : ''}>${x.u}</option>`).join('')}</select>
      <span>=</span><b class="ur"></b>
      <select class="ut">${UNITS.map((x) => `<option ${x.u === 'byte' ? 'selected' : ''}>${x.u}</option>`).join('')}</select>
    </div>
    <div class="unit-how"></div>`;
  const [uv, uf, ut] = ['.uv', '.uf', '.ut'].map((s) => el.querySelector(s));
  const calc = () => {
    const a = UNITS.find((x) => x.u === uf.value), b = UNITS.find((x) => x.u === ut.value);
    const v = Number(uv.value) || 0;
    const r = (v * a.bits) / b.bits;
    el.querySelector('.ur').textContent = Number.isInteger(r) ? r.toLocaleString('en-US') : +r.toPrecision(6);
    const ia = UNITS.indexOf(a), ib = UNITS.indexOf(b);
    let how;
    if (ia === ib) how = 'Same unit — nothing to do.';
    else if (ia > ib) how = `Going to a SMALLER unit → multiply. ${v} × ${(a.bits / b.bits).toLocaleString('en-US')} = ${el.querySelector('.ur').textContent}`;
    else how = `Going to a BIGGER unit → divide. ${v} ÷ ${(b.bits / a.bits).toLocaleString('en-US')} = ${el.querySelector('.ur').textContent}`;
    el.querySelector('.unit-how').textContent = how;
  };
  [uv, uf, ut].forEach((x) => { x.oninput = calc; x.onchange = calc; });
  calc();
  stagger(el.querySelectorAll('.unit, .unit-x'), 90);
}

// ------------------------------------------------------------ any base → decimal (place values)
export function place(el, sp) {
  let num = sp.num || '1011', base = sp.base || 2;
  el.innerHTML = `<div class="hw-title">${esc(sp.title || 'Every position has a weight. Multiply, then add.')}</div><div class="pv"></div>`;
  const box = el.querySelector('.pv');
  let cancel = () => {};
  const draw = () => {
    cancel();
    const ps = C.places(num, base);
    const total = C.toDec(num, base);
    box.innerHTML = `
      <div class="pv-grid" style="--n:${ps.length}">
        ${ps.map((p) => `<div class="pv-col ${p.frac ? 'frac' : ''}">
          <span class="pv-pos">${base}${C.SUP(p.pos)}</span>
          <span class="pv-w">${C.fmtNum(p.weight)}</span>
          <span class="pv-d">${p.d}</span>
          <span class="pv-v">${p.d === '0' ? '0' : `${C.DIG.indexOf(p.d)}×${C.fmtNum(p.weight)}`}<br><b>${C.fmtNum(p.value)}</b></span>
        </div>`).join('')}
      </div>
      <div class="pv-sum">${num.toUpperCase()}${S(base)} = ${ps.filter((p) => p.value).map((p) => C.fmtNum(p.value)).join(' + ') || '0'} = <b>${C.fmtNum(total)}${S(10)}</b></div>`;
    if (num.includes('.')) box.querySelector('.pv-grid').insertAdjacentHTML('afterbegin', '');
    cancel = stagger(box.querySelectorAll('.pv-col, .pv-sum'), 300);
  };
  if (sp.tryit !== false) {
    const bc = baseChips([2, 8, 16, 12], base, (b) => { base = b; });
    const t = tryRow('e.g. 1011.01', num, (v) => {
      const msg = badDigitMsg(v, base); if (msg) return msg;
      if (v.replace('.', '').length > 10) return 'Keep it to 10 digits or fewer.';
      num = v.toUpperCase(); draw(); return '';
    }, bc);
    el.appendChild(t.el);
  }
  draw();
  return { destroy: () => cancel() };
}

// ------------------------------------------------------------ step-by-step ladders (division / multiplication / powers)
/** A ladder that reveals one explained row at a time while the answer fills its slots. */
function ladder(el, { title, rows, slots, prefix = '', suffix = '', final, autoplay = true }) {
  el.innerHTML = `${title ? `<div class="hw-title">${esc(title)}</div>` : ''}
    <div class="ld">
      <div class="ld-ans"><span class="ld-pre">${prefix}</span>${slots.map((_, i) => `<span class="ld-slot" data-s="${i}"></span>`).join('')}<span class="ld-suf">${suffix}</span></div>
      <div class="ld-rows">${rows.map((r, k) => `<div class="ld-row" data-k="${k}"><span class="ld-n">${k + 1}</span><div class="ld-main">${r.main}</div><div class="ld-why">${r.why}</div></div>`).join('')}</div>
      <div class="ld-btns"><button type="button" class="tool-btn ld-play">⏸ Pause</button><button type="button" class="tool-btn ld-next">Next step ›</button><button type="button" class="tool-btn ld-all">Show all</button><button type="button" class="tool-btn ld-re">↺ Again</button></div>
      <div class="pv-sum ld-final">${final}</div>
    </div>`;
  const rowEls = [...el.querySelectorAll('.ld-row')];
  const slotEls = [...el.querySelectorAll('.ld-slot')];
  let k = 0, timer = null;
  const show = () => {
    rowEls.forEach((r, i) => { r.classList.toggle('in', i < k); r.classList.toggle('cur', i === k - 1); });
    slotEls.forEach((s) => { s.textContent = ''; s.classList.remove('on', 'new'); });
    for (let i = 0; i < k; i++) { const f = rows[i].fill; if (f) { const s = slotEls[f.slot]; s.textContent = f.d; s.classList.add('on'); if (i === k - 1) s.classList.add('new'); } }
    el.querySelector('.ld-final').classList.toggle('in', k >= rows.length);
    el.querySelector('.ld-next').disabled = k >= rows.length;
    el.querySelector('.ld-all').disabled = k >= rows.length;
    if (k >= rows.length) stop();
  };
  const stop = () => { clearInterval(timer); timer = null; el.querySelector('.ld-play').textContent = '▶ Play'; };
  const play = () => {
    if (k >= rows.length) k = 0;
    stop(); el.querySelector('.ld-play').textContent = '⏸ Pause';
    timer = setInterval(() => { k++; show(); }, 1300);
  };
  el.querySelector('.ld-play').onclick = () => (timer ? stop() : play());
  el.querySelector('.ld-next').onclick = () => { stop(); k++; show(); };
  el.querySelector('.ld-all').onclick = () => { stop(); k = rows.length; show(); };
  el.querySelector('.ld-re').onclick = () => { k = 0; show(); play(); };
  show();
  if (autoplay && !reduced()) setTimeout(() => { if (el.isConnected && k === 0) { k = 1; show(); play(); } }, 500);
  else if (!autoplay || reduced()) { stop(); }
  return { destroy: () => clearInterval(timer) };
}
const dg = (v) => (v > 9 ? `${v} <em>(= ${C.DIG[v]})</em>` : String(v));

// ------------------------------------------------------------ decimal → base (division ladder)
export function divide(el, sp) {
  let n = sp.n ?? 25, base = sp.base || 2, cur = null;
  const box = div('ldw');
  const draw = () => {
    cur && cur.destroy();
    const { steps, digits } = C.divSteps(n, base);
    const L = steps.length;
    const rows = steps.map((s, i) => ({
      main: `<b>${s.n}</b> ÷ ${base} = <b class="ld-q">${s.q}</b> &nbsp;remainder <b class="ld-r">${dg(s.r)}</b>`,
      why: base === 2
        ? (s.n % 2 ? `${s.n} is ODD → 1 is left over. Half of ${s.n - 1} is ${s.q}.` : `${s.n} is EVEN → nothing left over (0). Half of ${s.n} is ${s.q}.`)
        : `${s.q} × ${base} = ${s.q * base}, and ${s.n} − ${s.q * base} = ${s.r} left over${s.r > 9 ? ` → write ${C.DIG[s.r]}` : ''}.`,
      fill: { slot: L - 1 - i, d: C.DIG[s.r] },
    }));
    if (L) rows[L - 1].why += ' The answer is 0 → STOP.';
    cur = ladder(box, {
      title: sp.title === '' ? '' : sp.title || 'Divide by the base again and again. Each remainder is a digit — it goes into the answer from the RIGHT.',
      rows, slots: Array(L).fill(0), suffix: S(base),
      final: `${n}${S(10)} = <b>${digits}${S(base)}</b> <small>The first remainder is the last digit — that is why we "read the remainders from the bottom up".</small>`,
      autoplay: sp.autoplay !== false,
    });
  };
  el.innerHTML = '';
  el.appendChild(box);
  if (sp.tryit !== false) {
    const bc = baseChips([2, 8, 16], base, (b) => { base = b; });
    const t = tryRow('a whole number, e.g. 156', String(n), (v) => {
      if (!/^\d+$/.test(v)) return 'Type a whole number (no point) — fractions have their own trick.';
      if (Number(v) > 1e6) return 'Up to 1,000,000 please.';
      n = Number(v); draw(); return '';
    }, bc);
    el.appendChild(t.el);
  }
  draw();
  return { destroy: () => cur && cur.destroy() };
}

// ------------------------------------------------------------ fraction → base (multiplication)
export function frac(el, sp) {
  let f = sp.f ?? 0.625, base = sp.base || 2, cur = null;
  const box = div('ldw');
  const draw = () => {
    cur && cur.destroy();
    const r = C.fracSteps(f, base, sp.max || 6);
    const rows = r.steps.map((s, i) => {
      const keep = C.fmtNum(s.p - s.d);
      return {
        main: `<b>${C.fmtNum(s.f)}</b> × ${base} = <b class="ld-q">${C.fmtNum(s.p)}</b>`,
        why: `The part BEFORE the point is <b class="ld-r">${dg(s.d)}</b> → write it. Keep only ${keep === '0' ? '0 → it is 0, so STOP.' : `0${keep.replace(/^0/, '')} for the next line.`}`,
        fill: { slot: i, d: C.DIG[s.d] },
      };
    });
    cur = ladder(box, {
      title: sp.title === '' ? '' : sp.title || 'For the part after the point: MULTIPLY by the base. The digit before the point goes into the answer, from LEFT to right.',
      rows, slots: Array(rows.length).fill(0), prefix: '0.', suffix: S(base),
      final: `${C.fmtNum(f)}${S(10)} = <b>0.${r.digits}${S(base)}</b> ${r.exact ? '<small>✓ ends exactly — the fraction became 0.</small>' : '<small>It never becomes 0, so we stop after a few digits.</small>'}`,
      autoplay: sp.autoplay !== false,
    });
  };
  el.innerHTML = '';
  el.appendChild(box);
  if (sp.tryit !== false) {
    const bc = baseChips([2, 8, 16], base, (b) => { base = b; });
    const t = tryRow('e.g. 0.375', String(f), (v) => {
      const x = Number(v.startsWith('.') ? '0' + v : v);
      if (!/^0?\.\d+$/.test(v) || !(x > 0 && x < 1)) return 'Type a fraction between 0 and 1, like 0.75';
      f = x; draw(); return '';
    }, bc);
    el.appendChild(t.el);
  }
  draw();
  return { destroy: () => cur && cur.destroy() };
}

// ------------------------------------------------------------ decimal → binary with the "powers of 2" trick
export function powers(el, sp) {
  let n = sp.n ?? 25, cur = null;
  const box = div('ldw');
  const draw = () => {
    cur && cur.destroy();
    if (n === 0) { box.innerHTML = '<div class="pv-sum in">0 = <b>0₂</b></div>'; return; }
    const ps = [];
    for (let p = 1; p <= n; p *= 2) ps.unshift(p);
    let left = n;
    const rows = ps.map((p, i) => {
      const fits = p <= left;
      const before = left;
      if (fits) left -= p;
      return {
        main: `Does <b>${p}</b> fit in ${before}?  ${fits ? '<b class="ld-r">YES → 1</b>' : '<b class="ld-no">NO → 0</b>'}`,
        why: fits ? `${before} − ${p} = ${left} left.` : `${p} is bigger than ${before}. Nothing changes.`,
        fill: { slot: i, d: fits ? '1' : '0' },
      };
    });
    const used = ps.filter((p, i) => rows[i].fill.d === '1');
    cur = ladder(box, {
      title: sp.title === '' ? '' : sp.title || 'Easier for binary: write the powers of 2 (1, 2, 4, 8, 16…) and take the biggest ones that fit.',
      rows, slots: ps, suffix: S(2),
      final: `${n} = ${used.join(' + ')} → <b>${C.fromDec(n, 2)}${S(2)}</b> <small>Every power you used is a 1, every power you skipped is a 0.</small>`,
      autoplay: sp.autoplay !== false,
    });
    box.querySelectorAll('.ld-slot').forEach((s, i) => s.setAttribute('data-w', ps[i]));
  };
  el.innerHTML = '';
  el.appendChild(box);
  if (sp.tryit !== false) {
    const t = tryRow('a whole number, e.g. 45', String(n), (v) => {
      if (!/^\d+$/.test(v)) return 'Type a whole number.';
      if (Number(v) > 4096) return 'Up to 4096 for this trick.';
      n = Number(v); draw(); return '';
    });
    el.appendChild(t.el);
  }
  draw();
  return { destroy: () => cur && cur.destroy() };
}

// ------------------------------------------------------------ binary ↔ octal / hex by grouping
export function group(el, sp) {
  let bin = sp.bin || '11010110', size = sp.size || 4;
  el.innerHTML = `<div class="hw-title">${esc(sp.title || 'Cut the bits into groups, starting from the point.')}</div><div class="grp-size"></div><div class="grp"></div>`;
  const box = el.querySelector('.grp');
  el.querySelector('.grp-size').appendChild(chips([3, 4], size, (s) => { size = s; draw(); }, (s) => (s === 3 ? 'groups of 3 → octal' : 'groups of 4 → hex')));
  let cancel = () => {};
  const draw = () => {
    cancel();
    const g = C.groupBits(bin, size);
    const w = size === 3 ? [4, 2, 1] : [8, 4, 2, 1];
    const base = size === 3 ? 8 : 16;
    const col = (x, k) => `<div class="grp-g c${k % 4}"><div class="grp-bits">${[...x.g].map((b, i) => `<span><b>${b}</b><small>${w[i]}</small></span>`).join('')}</div><div class="grp-d">${x.d}</div></div>`;
    const padL = (C.groupBits(bin, size).whole.length * size) - bin.split('.')[0].replace(/^0+(?=.)/, '').length;
    box.innerHTML = `
      <div class="grp-row">${g.whole.map(col).join('')}${g.frac.length ? '<div class="grp-pt">.</div>' + g.frac.map((x, k) => col(x, k + 2)).join('') : ''}</div>
      ${padL ? `<div class="hw-note">We added ${padL} zero${padL > 1 ? 's' : ''} on the LEFT to make full groups — zeros in front change nothing.</div>` : ''}
      <div class="pv-sum">${bin}${S(2)} = <b>${g.whole.map((x) => x.d).join('')}${g.frac.length ? '.' + g.frac.map((x) => x.d).join('') : ''}${S(base)}</b></div>`;
    cancel = stagger(box.querySelectorAll('.grp-g, .pv-sum'), 260);
  };
  if (sp.tryit !== false) {
    const t = tryRow('binary, e.g. 101101.11', bin, (v) => {
      const msg = badDigitMsg(v, 2); if (msg) return msg;
      if (v.replace('.', '').length > 20) return 'Up to 20 bits please.';
      bin = v; draw(); return '';
    });
    el.appendChild(t.el);
  }
  draw();
  return { destroy: () => cancel() };
}
/** hex/octal → binary: each digit becomes 4 (or 3) bits */
export function ungroup(el, sp) {
  let num = sp.num || '3F', base = sp.base || 16;
  el.innerHTML = `<div class="hw-title">${esc(sp.title || 'Going back: every digit becomes its own little group of bits.')}</div><div class="grp-size"></div><div class="grp"></div>`;
  const box = el.querySelector('.grp');
  el.querySelector('.grp-size').appendChild(chips([8, 16], base, (b) => { base = b; draw(); }, (b) => (b === 8 ? 'from octal (3 bits each)' : 'from hex (4 bits each)')));
  const draw = () => {
    if (!C.validIn(num, base)) { box.innerHTML = `<div class="hw-note">${esc(badDigitMsg(num, base))}</div>`; return; }
    const size = base === 8 ? 3 : 4;
    const [wp, fp = ''] = num.toUpperCase().split('.');
    const g = (d, k) => `<div class="grp-g c${k % 4}"><div class="grp-d top">${d}</div><div class="grp-bits">${[...C.bits(C.DIG.indexOf(d), size)].map((b) => `<span><b>${b}</b></span>`).join('')}</div></div>`;
    const res = [...wp].map((d) => C.bits(C.DIG.indexOf(d), size)).join('').replace(/^0+(?=.)/, '') + (fp ? '.' + [...fp].map((d) => C.bits(C.DIG.indexOf(d), size)).join('') : '');
    box.innerHTML = `<div class="grp-row">${[...wp].map(g).join('')}${fp ? '<div class="grp-pt">.</div>' + [...fp].map((d, k) => g(d, k + 2)).join('') : ''}</div>
      <div class="pv-sum">${num.toUpperCase()}${S(base)} = <b>${res}${S(2)}</b></div>`;
    stagger(box.querySelectorAll('.grp-g, .pv-sum'), 260);
  };
  if (sp.tryit !== false) {
    const t = tryRow('e.g. 2B.C', num, (v) => { const m = badDigitMsg(v, base); if (m) return m; num = v.toUpperCase(); draw(); return ''; });
    el.appendChild(t.el);
  }
  draw();
}

// ------------------------------------------------------------ binary arithmetic, column by column
export function arith(el, sp) {
  let a = sp.a || '1011', b = sp.b || '0110', op = sp.op || '+';
  const base = 2;
  el.innerHTML = `<div class="hw-title">${esc(sp.title || '')}</div><div class="ar"></div><div class="ar-btns"><button type="button" class="tool-btn ar-step">Next column ›</button><button type="button" class="tool-btn ar-all">Show all</button></div><div class="ar-msg"></div>`;
  const box = el.querySelector('.ar'), msg = el.querySelector('.ar-msg');
  let k = 0, data;
  const RULE = (c) => (op === '+'
    ? `${c.x} + ${c.y}${c.cin ? ' + 1 (carry)' : ''} = ${c.sum} → ${c.sum === 0 ? 'write 0' : c.sum === 1 ? 'write 1' : c.sum === 2 ? 'that is 10₂: write 0, carry 1' : 'that is 11₂: write 1, carry 1'}`
    : `${c.top}${c.bin ? ' − 1 (borrowed)' : ''} − ${c.y}: ${c.bout ? `too small → borrow 1 from the left (the column becomes ${c.x}), ${c.x} − ${c.y} = ${c.d}` : `= ${c.d}`}`);
  const draw = () => {
    if (op === '×') {
      const m = C.mulRows(a, b);
      const w = Math.max(...m.rows.map((r) => r.length), m.res.length, a.length) + 1;
      const pad = (s) => s.padStart(w, ' ');
      box.innerHTML = `<pre class="ar-pre">${esc(pad(a))}\n${esc(pad('× ' + b))}\n${'─'.repeat(w)}\n${m.rows.map((r) => esc(pad(r))).join('\n')}\n${'─'.repeat(w)}\n<b>${esc(pad(m.res))}</b></pre>`;
      msg.textContent = `Each 1 in the bottom number copies the top number, shifted left. Each 0 gives zeros. Then add. ${parseInt(a, 2)} × ${parseInt(b, 2)} = ${parseInt(m.res, 2)} ✓`;
      el.querySelector('.ar-btns').hidden = true;
      return;
    }
    el.querySelector('.ar-btns').hidden = false;
    data = op === '+' ? C.addCols(a, b, base) : C.subCols(a, b, base);
    const n = data.A.length;
    const shown = new Set(data.cols.slice(0, k).map((c) => c.i));
    const carryRow = op === '+'
      ? `<span></span>${Array.from({ length: n }, (_, i) => { const c = data.cols.find((x) => x.i === i + 1); return `<span class="ar-c">${c && shown.has(c.i) && c.cout ? '1' : ''}</span>`; }).join('')}`
      : `<span></span>${Array.from({ length: n }, (_, i) => { const c = data.cols.find((x) => x.i === i); return `<span class="ar-c">${c && shown.has(c.i) && c.bin ? '−1' : ''}</span>`; }).join('')}`;
    const lastCarry = op === '+' && k === data.cols.length && data.carry;
    box.innerHTML = `
      <div class="ar-grid" style="--n:${n + 1}">
        ${op === '+' ? `<span class="ar-c">${lastCarry ? '1' : ''}</span>${carryRow.slice(13)}` : carryRow}
        <span></span>${[...data.A].map((d, i) => `<span class="${shown.has(i) ? 'done' : ''} ${data.cols[k] && data.cols[k].i === i ? 'cur' : ''}">${d}</span>`).join('')}
        <span class="ar-op">${op === '+' ? '+' : '−'}</span>${[...data.B].map((d, i) => `<span class="${shown.has(i) ? 'done' : ''} ${data.cols[k] && data.cols[k].i === i ? 'cur' : ''}">${d}</span>`).join('')}
        <span class="ar-line"></span>
        <span class="ar-res">${lastCarry ? '1' : ''}</span>${Array.from({ length: n }, (_, i) => { const c = data.cols.find((x) => x.i === i); return `<span class="ar-res">${shown.has(i) ? C.DIG[c.d] : ''}</span>`; }).join('')}
      </div>`;
    const done = k >= data.cols.length;
    if (!k) msg.textContent = op === '+' ? 'Start on the RIGHT, like normal addition. Press "Next column".' : 'Start on the RIGHT. If the top digit is too small, borrow from the left.';
    else if (done) msg.innerHTML = `✓ ${data.A}${S(2)} ${op === '+' ? '+' : '−'} ${data.B}${S(2)} = <b>${op === '+' ? data.res : data.res}${S(2)}</b>  →  check: ${parseInt(data.A, 2)} ${op === '+' ? '+' : '−'} ${parseInt(data.B, 2)} = ${op === '+' ? parseInt(data.res, 2) : parseInt(data.A, 2) - parseInt(data.B, 2)} ✓`;
    else msg.textContent = RULE(data.cols[k - 1]);
    el.querySelector('.ar-step').disabled = done;
  };
  el.querySelector('.ar-step').onclick = () => { k++; draw(); };
  el.querySelector('.ar-all').onclick = () => { k = data.cols.length; draw(); };
  if (sp.tryit !== false) {
    const opc = chips(['+', '−', '×'], op === '-' ? '−' : op, (o) => { op = o === '−' ? '-' : o; });
    const t = tryRow('e.g. 1101 0111', `${a} ${b}`, (v) => {
      const m = v.split(/[\s,+\-×*]+/).filter(Boolean);
      if (m.length !== 2 || !m.every((x) => /^[01]+$/.test(x))) return 'Type two binary numbers with a space between them.';
      if (m.some((x) => x.length > 10)) return 'Up to 10 bits each please.';
      if (op === '-' && parseInt(m[0], 2) < parseInt(m[1], 2)) return 'For subtraction the first number must be the bigger one.';
      [a, b] = m; k = 0; draw(); return '';
    }, opc);
    el.appendChild(t.el);
  }
  draw();
}

// ------------------------------------------------------------ complements
export function comp(el, sp) {
  let num = sp.num || '10110', base = sp.base || 2;
  el.innerHTML = `<div class="hw-title">${esc(sp.title || '')}</div><div class="cp"></div>`;
  const box = el.querySelector('.cp');
  let cancel = () => {};
  const draw = () => {
    cancel();
    const c = C.complements(num, base);
    const n = c.n, N = C.toDec(num, base);
    const cell = (s, cls = '') => [...s].map((d) => `<span class="${cls}">${d}</span>`).join('');
    const short = base === 2 ? C.twosShortcut(num) : null;
    box.innerHTML = `
      <div class="cp-grid" style="--n:${n}">
        <span class="cp-l">biggest digit (${C.DIG[base - 1]}) everywhere</span>${cell(c.max, 'mx')}
        <span class="cp-l">− the number</span>${cell(num.toUpperCase())}
        <span class="cp-line"></span>
        <span class="cp-l"><b>${base - 1}'s complement</b> <small>(r − 1)'s</small></span>${cell(c.dim, 'dim')}
        <span class="cp-l">+ 1</span>${'<span></span>'.repeat(n - 1)}<span>1</span>
        <span class="cp-line"></span>
        <span class="cp-l"><b>${base}'s complement</b> <small>r's</small></span>${cell(c.rad, 'rad')}
      </div>
      <div class="hw-note">Check with the formulas (n = ${n} digits): (r−1)'s = (${base}${C.SUP(n)} − 1) − N = ${base ** n - 1} − ${N} = ${base ** n - 1 - N} = ${c.dim}${S(base)} ✓ · r's = ${base}${C.SUP(n)} − N = ${base ** n} − ${N} = ${(base ** n - N) % base ** n} = ${c.rad}${S(base)} ✓</div>
      ${short ? `<div class="cp-short"><b>⚡ 2's complement shortcut:</b> from the right, copy every bit up to and including the first 1, then flip the rest.
        <div class="cp-sh">${[...num].map((d, i) => `<span class="${i >= num.length - short.keep ? 'keep' : 'flip'}">${d}</span>`).join('')} <i>→</i> ${[...short.res].map((d, i) => `<span class="${i >= num.length - short.keep ? 'keep' : 'flip'}">${d}</span>`).join('')}</div></div>` : ''}`;
    cancel = stagger(box.querySelectorAll('.cp-grid > *, .hw-note, .cp-short'), 70);
  };
  if (sp.tryit !== false) {
    const bc = baseChips([2, 8, 10, 16], base, (b) => { base = b; });
    const t = tryRow('e.g. 4527', num, (v) => {
      const m = badDigitMsg(v, base); if (m) return m;
      if (v.includes('.')) return 'Whole numbers only here.';
      if (v.length > 10) return 'Up to 10 digits please.';
      num = v.toUpperCase(); draw(); return '';
    }, bc);
    el.appendChild(t.el);
  }
  draw();
  return { destroy: () => cancel() };
}

// ------------------------------------------------------------ subtraction with complements
export function compsub(el, sp) {
  let a = sp.a || '72532', b = sp.b || '3250', base = sp.base || 10;
  el.innerHTML = `<div class="hw-title">${esc(sp.title || 'Subtract by ADDING the complement')}</div><div class="cs"></div>`;
  const box = el.querySelector('.cs');
  const draw = () => {
    const n = Math.max(a.length, b.length);
    const A = a.toUpperCase().padStart(n, '0'), B = b.toUpperCase().padStart(n, '0');
    const comp = C.complements(B, base).rad;
    const sum = C.addCols(A, comp, base);
    const carry = sum.carry;
    const body = sum.res.slice(carry ? 1 : 0).padStart(n, '0');
    let result;
    const lines = [
      `1. Make both numbers ${n} digits: A = ${A}, B = ${B}`,
      `2. ${base}'s complement of B: ${B} → ${comp}`,
      `3. Add: ${A} + ${comp} = ${sum.res}`,
    ];
    if (carry) { result = body.replace(/^0+(?=.)/, ''); lines.push(`4. There is an extra carry (1) at the front → throw it away. Answer: ${result} (positive)`); }
    else { result = '−' + C.complements(body, base).rad.replace(/^0+(?=.)/, ''); lines.push(`4. No extra carry → the answer is negative. Take the ${base}'s complement of ${body}: ${result}`); }
    const check = C.toDec(A, base) - C.toDec(B, base);
    box.innerHTML = lines.map((l) => `<div class="cs-line">${esc(l)}</div>`).join('') + `<div class="pv-sum">${A}${S(base)} − ${B}${S(base)} = <b>${result}${S(base)}</b> <small>check in decimal: ${C.toDec(A, base)} − ${C.toDec(B, base)} = ${check} ✓</small></div>`;
    stagger(box.querySelectorAll('.cs-line, .pv-sum'), 450);
  };
  if (sp.tryit !== false) {
    const bc = baseChips([2, 10], base, (x) => { base = x; });
    const t = tryRow('A B, e.g. 1010100 1000011', `${a} ${b}`, (v) => {
      const m = v.split(/[\s,−-]+/).filter(Boolean);
      if (m.length !== 2) return 'Type two numbers with a space between them.';
      const bad = m.map((x) => badDigitMsg(x, base)).find(Boolean); if (bad) return bad;
      if (m.some((x) => x.includes('.') || x.length > 10)) return 'Whole numbers, up to 10 digits.';
      [a, b] = m; draw(); return '';
    }, bc);
    el.appendChild(t.el);
  }
  draw();
}

// ------------------------------------------------------------ Gray code
export function gray(el, sp) {
  const n = sp.n || 3;
  const rows = Array.from({ length: 2 ** n }, (_, i) => ({ i, b: C.bits(i, n), g: C.bits(i ^ (i >> 1), n) }));
  el.innerHTML = `<div class="hw-title">${esc(sp.title || 'Normal counting vs Gray code')}</div>
    <table class="hw-table gray-t"><thead><tr><th>#</th><th>Normal binary</th><th>bits changed</th><th>Gray code</th><th>bits changed</th></tr></thead><tbody>
    ${rows.map((r, k) => {
      const p = rows[k - 1];
      const ch = (s, q) => (q ? [...s].map((c, j) => `<span class="${c !== q[j] ? 'chg' : ''}">${c}</span>`).join('') : s);
      const cnt = (s, q) => (q ? [...s].filter((c, j) => c !== q[j]).length : '');
      return `<tr><td>${r.i}</td><td><code>${ch(r.b, p && p.b)}</code></td><td class="${p && cnt(r.b, p.b) > 1 ? 'many' : ''}">${cnt(r.b, p && p.b)}</td><td><code>${ch(r.g, p && p.g)}</code></td><td>${cnt(r.g, p && p.g)}</td></tr>`;
    }).join('')}</tbody></table>
    <div class="hw-note">Gray code changes exactly ONE bit each step. That is why K-map labels go 00 → 01 → 11 → 10.</div>`;
  stagger(el.querySelectorAll('tbody tr'), 120);
}
export { reduced };

// ------------------------------------------------------------ ANY base → ANY base, every way, step by step
const BASE_LABEL = (b) => `${b}${C.BASE_NAME[b] ? ' · ' + C.BASE_NAME[b] : ''}`;
export function convert(el, sp) {
  let num = sp.num || '25.625', from = sp.from || 10, to = sp.to || 2;
  const opts = (cur) => Array.from({ length: 15 }, (_, i) => i + 2).map((b) => `<option value="${b}" ${b === cur ? 'selected' : ''}>${BASE_LABEL(b)}</option>`).join('');
  el.innerHTML = `
    <div class="cv-bar">
      <input class="cv-num" type="text" spellcheck="false" autocomplete="off" value="${esc(num)}" placeholder="your number">
      <label>from base <select class="cv-from">${opts(from)}</select></label>
      <button type="button" class="tool-btn cv-swap" title="Swap the bases">⇄</button>
      <label>to base <select class="cv-to">${opts(to)}</select></label>
      <button type="button" class="hw-go cv-go">Convert ▶</button>
    </div>
    <div class="cv-quick-bases"></div>
    <div class="hw-err cv-err"></div>
    <div class="cv-answer"></div>
    <div class="cv-ways"></div>`;
  const $ = (s) => el.querySelector(s);
  const quick = [[10, 2], [2, 10], [10, 16], [16, 10], [10, 8], [2, 16], [16, 2], [2, 8], [8, 16]];
  $('.cv-quick-bases').appendChild(chips(quick.map(([a, b]) => `${a}→${b}`), '', (v) => { [from, to] = v.split('→').map(Number); $('.cv-from').value = from; $('.cv-to').value = to; go(); }));
  const section = (cls, title, sub) => {
    const s = div(`cv-way ${cls}`, `<div class="cv-way-h"><b data-t="${esc(title)}">${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>`);
    $('.cv-ways').appendChild(s);
    return s;
  };
  const step = (parent, label, fn, spec) => {
    const w = div('cv-step', `<div class="cv-step-l">${label}</div>`);
    const host = div(`hw-w hw-${spec.type}`);
    w.appendChild(host);
    parent.appendChild(w);
    fn(host, { ...spec, tryit: false });
  };
  const go = () => {
    num = $('.cv-num').value.trim().toUpperCase().replace(/^\./, '0.');
    from = Number($('.cv-from').value); to = Number($('.cv-to').value);
    const err = badDigitMsg(num, from) || (num.replace('.', '').length > 12 ? 'Up to 12 digits please.' : '');
    $('.cv-err').textContent = err;
    $('.cv-ways').innerHTML = ''; $('.cv-answer').innerHTML = '';
    if (err) return;
    const dec = C.toDec(num, from);
    const whole = Math.floor(dec), fr = dec - whole;
    const res = from === to ? num : C.fromDec(dec, to, 6);
    const exact = fr < 1e-12 || C.fracSteps(fr, to, 6).exact;
    $('.cv-answer').innerHTML = `<div class="cv-ans">${esc(num)}${S(from)} = <b>${esc(res)}${S(to)}</b>${exact ? '' : ' <small>(this fraction never ends in base ${to} — we stop after a few digits)</small>'}</div>`;
    if (from === to) { $('.cv-ways').innerHTML = '<div class="hw-note">Same base — nothing to convert! 😄</div>'; return; }
    const pow2 = { 2: 1, 8: 3, 16: 4 };
    // WAY 1: through decimal
    const w1 = section('w1', from === 10 || to === 10 ? 'the standard way' : 'through decimal', 'works for ANY two bases');
    let n = 1;
    if (from !== 10) step(w1, `Step ${n++} · base ${from} → decimal: multiply every digit by its place weight, then add`, place, { type: 'place', num, base: from, title: '' });
    if (to !== 10) {
      const d = C.fmtNum(dec);
      step(w1, `Step ${n++} · ${fr > 1e-12 ? `whole part ${whole}` : d} → base ${to}: divide by ${to}, keep the remainders, read UP`, divide, { type: 'divide', n: whole, base: to, title: '' });
      if (fr > 1e-12) step(w1, `Step ${n++} · fraction ${C.fmtNum(fr)} → base ${to}: multiply by ${to}, keep the whole parts, read DOWN`, frac, { type: 'frac', f: fr, base: to, title: '' });
      if (fr > 1e-12) w1.appendChild(div('cv-glue', `Glue them together at the point: <b>${C.divSteps(whole, to).digits}</b> . <b>${C.fracSteps(fr, to, 6).digits}</b> → <b>${esc(res)}${S(to)}</b>`));
    }
    // the powers-of-2 trick for → binary
    if (to === 2 && whole > 0 && whole <= 4096) {
      const wp = section('w3', 'the powers-of-2 trick (easiest for binary)', 'take the biggest powers of 2 that fit');
      if (from !== 10) wp.appendChild(div('cv-glue', `First get the decimal value (Step 1 above): <b>${C.fmtNum(dec)}</b>`));
      step(wp, `Whole part ${whole}: try 1, 2, 4, 8, 16 … from the biggest`, powers, { type: 'powers', n: whole, title: '' });
      if (fr > 1e-12) wp.appendChild(div('cv-glue', `The fraction part still uses the multiplication ladder above.`));
    }
    // WAY 2: shortcut between 2, 8 and 16
    if (pow2[from] && pow2[to]) {
      const w2 = section('w2', 'the shortcut ⚡', 'no decimal needed, because 8 = 2³ and 16 = 2⁴');
      const bin = from === 2 ? num : C.convert(num, from, 2);
      if (from !== 2) step(w2, `Step 1 · write every base-${from} digit as ${pow2[from]} bits`, ungroup, { type: 'ungroup', num, base: from, title: '' });
      if (to !== 2) step(w2, `Step ${from !== 2 ? 2 : 1} · cut the bits into groups of ${pow2[to]} (from the point outwards) and read each group`, group, { type: 'group', bin, size: pow2[to], title: '' });
      w2.querySelectorAll('.grp-size').forEach((x) => x.remove());
    }
    // shortcut first (it is the faster one in exams) when both bases are 2, 8, 16
    const w2el = $('.cv-ways .cv-way.w2');
    if (w2el) { const first = $('.cv-ways .cv-way'); if (first !== w2el) $('.cv-ways').insertBefore(w2el, first.nextSibling); }
    const heads = [...el.querySelectorAll('.cv-way-h b')];
    heads.forEach((h, i) => { const t = h.dataset.t; h.textContent = heads.length === 1 ? t[0].toUpperCase() + t.slice(1) : `Way ${i + 1} — ${t}`; });
    // check
    const back = C.toDec(res, to);
    $('.cv-ways').appendChild(div('cv-check', `✅ Check: ${esc(res)}${S(to)} = ${C.fmtNum(back)}${S(10)}${Math.abs(back - dec) < 1e-9 ? ` and ${esc(num)}${S(from)} = ${C.fmtNum(dec)}${S(10)} — they match!` : ` ≈ ${C.fmtNum(dec)}${S(10)} (rounded fraction)`}`));
  };
  $('.cv-go').onclick = go;
  $('.cv-num').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  $('.cv-from').onchange = go; $('.cv-to').onchange = go;
  $('.cv-swap').onclick = () => { $('.cv-num').value = from === to ? num : C.fromDec(C.toDec(num, from), to, 6); [from, to] = [to, from]; $('.cv-from').value = from; $('.cv-to').value = to; go(); };
  go();
}
