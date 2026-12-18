// One entry point for every Hardware & Software widget.
import './hw.css';
import * as B from './w-basic.js';
import * as N from './w-num.js';
import * as L from './w-logic.js';
import { PRACTICE } from './practice.js';
import { esc, div } from './ui.js';
import { bar } from './core.js';

const W = {
  cards: B.cards, sort: B.sort, diagram: B.diagram, board: B.board,
  switches: N.switches, odometer: N.odometer, systems: N.systems, units: N.units, place: N.place,
  divide: N.divide, frac: N.frac, group: N.group, ungroup: N.ungroup, arith: N.arith, comp: N.comp,
  compsub: N.compsub, gray: N.gray, convert: N.convert, powers: N.powers,
  practice,
  circuit: L.circuit, gates: L.gates, xorchain: L.xorchain, ripple: L.ripple, truth: L.truth, steps: L.steps, kmap: L.kmap,
};
/** Render widget `spec` into `host`. Returns {destroy()} */
export function renderWidget(host, spec, ctx = {}) {
  host.innerHTML = '';
  const el = document.createElement('div');
  el.className = `hw-w hw-${spec.type}${ctx.static ? ' static' : ''}`;
  host.appendChild(el);
  const fn = W[spec.type];
  if (!fn) { el.textContent = `Unknown widget ${spec.type}`; return { destroy() {} }; }
  const r = fn(el, spec, ctx) || {};
  return { destroy: r.destroy || (() => {}) };
}

// ------------------------------------------------------------ type-the-answer practice with mistake explanations
function practice(el, sp) {
  const make = PRACTICE[sp.set];
  const score = { ok: 0, bad: 0, streak: 0 };
  let p, tries, sol = null, vis = null;
  el.innerHTML = `
    <div class="pr-top"><span class="pr-badge">✍️ Your turn — type the answer</span><span class="pr-score"></span></div>
    <div class="pr-card">
      <div class="pr-q"></div>
      <div class="pr-vis"></div>
      <div class="pr-fields"></div>
      <div class="pr-btns"><button type="button" class="hw-go pr-check">Check ✓</button><button type="button" class="tool-btn pr-how">💡 Show me how</button><button type="button" class="tool-btn pr-new">New question ›</button></div>
      <div class="pr-fb" hidden></div>
      <div class="pr-sol" hidden></div>
    </div>`;
  const $ = (s) => el.querySelector(s);
  const upd = () => { $('.pr-score').innerHTML = `<b class="g">✓ ${score.ok}</b> <b class="r">✗ ${score.bad}</b>${score.streak >= 3 ? ` <span class="pr-streak">🔥 ${score.streak} in a row</span>` : ''}`; };
  const next = () => {
    sol && sol.destroy(); vis && vis.destroy(); sol = vis = null;
    p = make(); tries = 0;
    $('.pr-q').textContent = bar(p.prompt);
    const pv = $('.pr-vis');
    if (p.visual) { vis = renderWidget(pv, p.visual, { static: true }); pv.hidden = false; } else { pv.innerHTML = ''; pv.hidden = true; }
    $('.pr-fields').innerHTML = p.fields.map((f, i) => `<label class="pr-f"><span>${esc(f.label)}</span><input type="text" spellcheck="false" autocomplete="off" data-i="${i}" placeholder="${esc(f.ph || '')}" style="width:${f.w || 200}px"></label>`).join('');
    $('.pr-fb').hidden = true; $('.pr-sol').hidden = true; $('.pr-sol').innerHTML = '';
    $('.pr-how').textContent = '💡 Show me how';
    const inputs = [...el.querySelectorAll('.pr-f input')];
    inputs.forEach((inp, i) => { inp.onkeydown = (e) => { if (e.key === 'Enter') { if (i < inputs.length - 1 && !inputs[i + 1].value) inputs[i + 1].focus(); else check(); } }; });
    if (sp.focus !== false && tries === 0 && el.dataset.started) inputs[0].focus({ preventScroll: true });
    el.dataset.started = '1';
  };
  const check = () => {
    const vals = [...el.querySelectorAll('.pr-f input')].map((x) => x.value);
    const r = p.check(vals);
    const fb = $('.pr-fb');
    fb.hidden = false;
    if (r.ok && !r.partial) {
      if (tries === 0) { score.ok++; score.streak++; } else score.streak = 0;
      fb.className = 'pr-fb ok';
      fb.innerHTML = `<b>${tries === 0 ? 'Correct! 🎉' : 'Now it\'s right! 👍'}</b> ${esc(bar(r.msg || ''))} <button type="button" class="run-btn pr-go-next">Next question ›</button>`;
      fb.querySelector('.pr-go-next').onclick = next;
      fb.querySelector('.pr-go-next').focus({ preventScroll: true });
    } else if (r.partial) {
      fb.className = 'pr-fb mid';
      fb.innerHTML = `<b>Almost! 🤏</b> ${esc(bar(r.msg))}`;
    } else {
      if (tries === 0 && r.msg !== 'Type your answer first.' && !/^Type your answer/.test(r.msg)) { score.bad++; score.streak = 0; }
      if (!/^Type your answer/.test(r.msg)) tries++;
      fb.className = 'pr-fb no';
      fb.innerHTML = `<b>Not yet ✗</b> ${esc(bar(r.msg))}${tries >= 2 ? `<div class="pr-ans">The answer is <b>${esc(bar(p.answer))}</b> — press "Show me how" to see every step.</div>` : '<div class="pr-ans">Fix it and press Check again.</div>'}`;
      fb.classList.remove('shake'); void fb.offsetWidth; fb.classList.add('shake');
    }
    upd();
  };
  $('.pr-check').onclick = check;
  $('.pr-new').onclick = next;
  $('.pr-how').onclick = () => {
    const box = $('.pr-sol');
    if (!box.hidden) { box.hidden = true; $('.pr-how').textContent = '💡 Show me how'; return; }
    box.hidden = false; $('.pr-how').textContent = '🙈 Hide the solution';
    if (!box.innerHTML) { box.appendChild(div('pr-sol-h', '<b>Step by step:</b>')); const h = div('pr-sol-w'); box.appendChild(h); sol = renderWidget(h, p.solution); }
  };
  upd(); next();
  return { destroy: () => { sol && sol.destroy(); vis && vis.destroy(); } };
}
