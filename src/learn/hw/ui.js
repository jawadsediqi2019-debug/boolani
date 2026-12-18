// Small DOM helpers shared by the Hardware & Software widgets.
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function div(cls, html = '') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; }
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A row of chips; returns {el, set(v)} and calls onPick(v). */
export function chips(values, current, onPick, label = (v) => v) {
  const el = div('hw-chips', values.map((v) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(current) ? 'on' : ''}">${esc(label(v))}</button>`).join(''));
  el.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    el.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    const v = values.find((x) => String(x) === b.dataset.v);
    onPick(v);
  };
  return el;
}
/** "Try your own" row: an input + button. onGo(value) returns an error string or ''. */
export function tryRow(placeholder, value, onGo, extra) {
  const el = div('hw-try', `<span class="hw-try-l">✍️ Try your own</span><input type="text" spellcheck="false" autocomplete="off" value="${esc(value)}" placeholder="${esc(placeholder)}"><button type="button" class="hw-go">Show me</button><span class="hw-err"></span>`);
  if (extra) el.insertBefore(extra, el.querySelector('.hw-go'));
  const inp = el.querySelector('input'), err = el.querySelector('.hw-err');
  const go = () => { const msg = onGo(inp.value.trim()); err.textContent = msg || ''; el.classList.toggle('bad', !!msg); };
  el.querySelector('.hw-go').onclick = go;
  inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  inp.oninput = () => { err.textContent = ''; el.classList.remove('bad'); };
  return { el, input: inp, go };
}
/** Reveal children with a stagger. Returns a cancel function. */
export function stagger(nodes, gap = 280, first = 80) {
  const list = [...nodes];
  if (reduced()) { list.forEach((n) => n.classList.add('in')); return () => {}; }
  const timers = list.map((n, i) => setTimeout(() => n.classList.add('in'), first + i * gap));
  return () => timers.forEach(clearTimeout);
}
export const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
