// Widgets: concept cards, sorting game, diagrams, the motherboard map.
import { esc, div, stagger, shuffle } from './ui.js';
import { bar } from './core.js';

// ------------------------------------------------------------ cards (optionally flip-to-reveal)
export function cards(el, sp) {
  el.style.setProperty('--cols', sp.cols || Math.min(sp.items.length, 3));
  el.innerHTML = `${sp.title ? `<div class="hw-title">${esc(bar(sp.title))}</div>` : ''}<div class="hw-cards">${sp.items.map((c, i) => `
    <div class="hw-card ${c.back ? 'flip' : ''} ${c.tone || ''}" data-i="${i}" ${c.back ? 'tabindex="0" role="button"' : ''}>
      <div class="hw-card-f">${c.icon ? `<div class="hw-ico">${c.icon}</div>` : ''}<b>${esc(bar(c.title || ''))}</b>${c.text ? `<p>${esc(bar(c.text))}</p>` : ''}${c.back ? '<small class="tap">tap to reveal</small>' : ''}</div>
      ${c.back ? `<div class="hw-card-b"><b>${esc(bar(c.back))}</b>${c.backText ? `<p>${esc(bar(c.backText))}</p>` : ''}</div>` : ''}
    </div>`).join('')}</div>${sp.note ? `<div class="hw-note">${esc(bar(sp.note))}</div>` : ''}`;
  const cancel = stagger(el.querySelectorAll('.hw-card'), 160);
  el.querySelectorAll('.hw-card.flip').forEach((c) => {
    const flip = () => c.classList.toggle('turned');
    c.onclick = flip; c.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } };
  });
  return { destroy: cancel };
}

// ------------------------------------------------------------ sorting game
export function sort(el, sp) {
  const items = shuffle(sp.items.map((it, i) => ({ ...it, i })));
  let picked = null, placed = 0, wrong = 0;
  el.innerHTML = `
    <div class="hw-title">${esc(sp.title || 'Sort them! Tap an item, then tap its box (or drag it).')}</div>
    <div class="hw-pool">${items.map((it) => `<button type="button" class="hw-chip" draggable="true" data-i="${it.i}">${it.icon ? it.icon + ' ' : ''}${esc(it.t)}</button>`).join('')}</div>
    <div class="hw-bins" style="--n:${sp.bins.length}">${sp.bins.map((b, k) => `<div class="hw-bin" data-b="${k}"><div class="hw-bin-h">${b.icon || ''} ${esc(b.name)}</div><div class="hw-bin-body"></div></div>`).join('')}</div>
    <div class="hw-sort-msg"></div>`;
  const msg = el.querySelector('.hw-sort-msg');
  const pool = el.querySelector('.hw-pool');
  const total = items.length;
  const drop = (i, k) => {
    const it = sp.items[i];
    const chip = pool.querySelector(`[data-i="${i}"]`);
    if (!chip) return;
    const ok = Array.isArray(it.b) ? it.b.includes(k) : it.b === k;
    if (ok) {
      chip.classList.remove('sel'); chip.classList.add('ok'); chip.draggable = false;
      el.querySelector(`[data-b="${k}"] .hw-bin-body`).appendChild(chip);
      placed++;
      msg.className = 'hw-sort-msg good';
      msg.textContent = it.why ? '✓ ' + it.why : `✓ ${it.t} → ${sp.bins[k].name}`;
      if (placed === total) { msg.textContent = `🎉 All sorted! ${wrong === 0 ? 'Perfect — not a single mistake.' : `${wrong} wrong tr${wrong === 1 ? 'y' : 'ies'} — good learning!`}`; el.classList.add('solved'); }
    } else {
      wrong++;
      chip.classList.remove('sel'); chip.classList.add('shake');
      setTimeout(() => chip.classList.remove('shake'), 500);
      msg.className = 'hw-sort-msg bad';
      msg.textContent = `✗ Not ${sp.bins[k].name}. ${it.hint || 'Think about what it DOES.'}`;
    }
    picked = null;
  };
  el.addEventListener('click', (e) => {
    const chip = e.target.closest('.hw-chip');
    if (chip && chip.parentElement === pool) {
      el.querySelectorAll('.hw-chip.sel').forEach((c) => c.classList.remove('sel'));
      if (picked === chip.dataset.i) { picked = null; return; }
      picked = chip.dataset.i; chip.classList.add('sel'); return;
    }
    const bin = e.target.closest('.hw-bin');
    if (bin && picked !== null) drop(Number(picked), Number(bin.dataset.b));
  });
  el.addEventListener('dragstart', (e) => { const c = e.target.closest('.hw-chip'); if (c) e.dataTransfer.setData('text/plain', c.dataset.i); });
  el.querySelectorAll('.hw-bin').forEach((b) => {
    b.addEventListener('dragover', (e) => { e.preventDefault(); b.classList.add('over'); });
    b.addEventListener('dragleave', () => b.classList.remove('over'));
    b.addEventListener('drop', (e) => { e.preventDefault(); b.classList.remove('over'); drop(Number(e.dataTransfer.getData('text/plain')), Number(b.dataset.b)); });
  });
}

// ------------------------------------------------------------ diagrams (HTML block pictures)
const DIAGRAMS = {
  ipo: () => `
    <div class="dg-ipo">
      <div class="dg-box in"><span>⌨️🖱️🎤</span><b>INPUT</b><small>data goes in</small></div>
      <div class="dg-arrow">→</div>
      <div class="dg-box cpu"><span>🧠</span><b>PROCESS</b><small>CPU works on it</small></div>
      <div class="dg-arrow">→</div>
      <div class="dg-box out"><span>🖥️🖨️🔊</span><b>OUTPUT</b><small>results come out</small></div>
      <div class="dg-under">
        <div class="dg-box st"><span>💾</span><b>STORAGE</b><small>keeps it for later</small></div>
        <div class="dg-box cm"><span>📡</span><b>COMMUNICATION</b><small>sends it to other computers</small></div>
      </div>
    </div>`,
  osBridge: () => `
    <div class="dg-stack">
      <div class="dg-layer u">🙋 <b>You</b><small>click, type, tap</small></div>
      <div class="dg-layer a">📱 <b>Application software</b><small>Chrome, Word, games, Boolani</small></div>
      <div class="dg-layer o">🌉 <b>Operating system</b><small>Windows, macOS, Linux, Android — the bridge</small></div>
      <div class="dg-layer d">🔌 <b>Drivers</b><small>translators for each device</small></div>
      <div class="dg-layer h">🔩 <b>Hardware</b><small>CPU, RAM, disk, screen</small></div>
    </div>`,
  levels: () => `
    <div class="dg-levels">
      <div class="dg-lv l1"><b>High-level language</b><code>total = price * 2</code><small>Python, C, C#, Java — close to English, easy for humans</small></div>
      <div class="dg-tr">⬇ compiler / interpreter</div>
      <div class="dg-lv l2"><b>Assembly language</b><code>MOV AX, price<br>SHL AX, 1</code><small>short words for each CPU instruction</small></div>
      <div class="dg-tr">⬇ assembler</div>
      <div class="dg-lv l3"><b>Machine code</b><code>10110000 01100001</code><small>only 0s and 1s — the only thing the CPU really understands</small></div>
    </div>`,
  clientServer: () => `
    <div class="dg-cs">
      <div class="dg-box in"><span>💻📱</span><b>CLIENT</b><small>asks: "give me boolani.net"</small></div>
      <div class="dg-wire"><i class="req">request →</i><i class="res">← response</i></div>
      <div class="dg-box cpu"><span>🗄️</span><b>SERVER</b><small>answers with the page</small></div>
    </div>
    <div class="dg-cap">🍽️ Like a restaurant: you (client) order, the kitchen (server) cooks, the waiter (network) carries it.</div>`,
  staticDynamic: () => `
    <div class="dg-two">
      <div class="dg-box in"><span>📄</span><b>STATIC</b><small>the same page for everyone<br>(HTML, CSS — a printed menu)</small></div>
      <div class="dg-box cpu"><span>⚙️</span><b>DYNAMIC</b><small>built for YOU each time<br>(server code + database — your Instagram feed)</small></div>
    </div>
    <div class="dg-cap">Front-end = what you see in the browser. Back-end = the hidden work on the server.</div>`,
  seqcomb: () => `
    <div class="dg-two">
      <div class="dg-circ"><b>Combinational</b>
        <div class="dg-flow"><span class="io">inputs</span>→<span class="blk">logic gates</span>→<span class="io">outputs</span></div>
        <small>Output depends ONLY on the inputs right now. Like a calculator: 2 + 3 is always 5.</small></div>
      <div class="dg-circ seq"><b>Sequential</b>
        <div class="dg-flow"><span class="io">inputs</span>→<span class="blk">logic gates</span>→<span class="io">outputs</span></div>
        <div class="dg-loop"><span class="blk mem">memory element</span><i>↺ feedback</i></div>
        <small>Output depends on inputs AND what it remembers. Like an elevator: "up" means something different on floor 1 and floor 9.</small></div>
    </div>`,
  storage: () => `
    <div class="dg-stor">
      <div class="dg-st"><span>💿</span><b>HDD</b><small>spinning magnetic disk · cheap, big, slower, can break if dropped</small></div>
      <div class="dg-st"><span>⚡</span><b>SSD</b><small>flash chips, no moving parts · very fast, silent</small></div>
      <div class="dg-st"><span>🔑</span><b>Flash drive / SD card</b><small>small, portable flash memory</small></div>
      <div class="dg-st"><span>📀</span><b>Optical (CD/DVD/Blu-ray)</b><small>read by a laser</small></div>
      <div class="dg-st"><span>🗄️</span><b>NAS</b><small>a storage box on your network — files for the whole office</small></div>
      <div class="dg-st"><span>🏢</span><b>SAN</b><small>a fast, separate network of storage for big companies</small></div>
      <div class="dg-st"><span>🧩</span><b>RAID</b><small>many disks working as one — faster, or safe if one dies</small></div>
      <div class="dg-st"><span>☁️</span><b>Cloud</b><small>someone else's storage, over the internet (Drive, iCloud)</small></div>
    </div>`,
  cpu: () => `
    <div class="dg-cpu">
      <div class="dg-chip"><b>CPU</b>
        <div class="dg-cu">🎼 Control Unit<small>the conductor: fetches instructions and tells everyone what to do</small></div>
        <div class="dg-alu">🧮 ALU<small>Arithmetic Logic Unit: does the math (+ − ×) and logic (AND, OR, NOT)</small></div>
        <div class="dg-reg">📌 Registers<small>tiny, super-fast notes inside the CPU</small></div>
      </div>
    </div>`,
};
export function diagram(el, sp) {
  el.innerHTML = `${sp.title ? `<div class="hw-title">${esc(sp.title)}</div>` : ''}${DIAGRAMS[sp.name]()}`;
  stagger(el.querySelectorAll('.dg-box, .dg-layer, .dg-lv, .dg-tr, .dg-circ, .dg-st, .dg-arrow, .dg-cu, .dg-alu, .dg-reg'), 150);
}

// ------------------------------------------------------------ motherboard (clickable)
const PARTS = [
  { id: 'cpu', x: 150, y: 60, w: 90, h: 90, name: 'CPU socket', icon: '🧠', d: 'Holds the CPU — the brain. It runs every instruction. Inside it: the Control Unit and the ALU (Arithmetic Logic Unit).' },
  { id: 'ram', x: 270, y: 40, w: 60, h: 140, name: 'RAM slots', icon: '📝', d: 'RAM = the desk you work on. Very fast, but it forgets everything when the power goes off (volatile).' },
  { id: 'vrm', x: 150, y: 20, w: 90, h: 28, name: 'VRM', icon: '⚡', d: 'Voltage regulators: give the CPU clean, steady power.' },
  { id: 'pci', x: 40, y: 200, w: 200, h: 22, name: 'PCIe slots', icon: '🎮', d: 'Expansion slots: plug in a graphics card, network card or sound card.' },
  { id: 'pci2', x: 40, y: 236, w: 200, h: 14, name: 'PCIe slots', icon: '🎮', d: 'More expansion slots for extra cards.' },
  { id: 'm2', x: 60, y: 168, w: 140, h: 16, name: 'M.2 slot', icon: '⚡', d: 'Where a super-fast NVMe SSD clicks in.' },
  { id: 'chip', x: 270, y: 210, w: 60, h: 50, name: 'Chipset', icon: '🚦', d: 'The traffic police: manages data between the CPU, storage, USB and slots.' },
  { id: 'sata', x: 345, y: 210, w: 30, h: 60, name: 'SATA ports', icon: '💿', d: 'Cables to hard disks (HDD), SSDs and DVD drives.' },
  { id: 'atx', x: 345, y: 40, w: 30, h: 110, name: '24-pin power', icon: '🔌', d: 'Power from the PSU (power supply unit) comes in here.' },
  { id: 'io', x: 20, y: 30, w: 30, h: 150, name: 'Back I/O ports', icon: '🔗', d: 'USB, HDMI, audio, network (LAN) — where you plug devices in.' },
  { id: 'bios', x: 210, y: 270, w: 40, h: 22, name: 'BIOS / UEFI chip', icon: '🌅', d: 'Firmware that wakes the computer up, checks the hardware (POST) and starts the operating system.' },
  { id: 'cmos', x: 100, y: 262, w: 30, h: 30, name: 'CMOS battery', icon: '🔋', d: 'A coin battery that keeps the clock and BIOS settings alive when the PC is unplugged.' },
];
export function board(el, sp) {
  el.innerHTML = `
    <div class="hw-title">${esc(sp.title || 'Tap any part of the motherboard')}</div>
    <div class="mb-wrap">
      <svg viewBox="0 0 400 310" class="mb">
        <rect x="5" y="5" width="390" height="300" rx="10" class="mb-pcb"/>
        ${Array.from({ length: 14 }, (_, i) => `<path class="mb-trace" d="M${60 + i * 22} 150 v${20 + (i % 4) * 9} h${(i % 2 ? 1 : -1) * 18}"/>`).join('')}
        ${PARTS.map((p) => `<g class="mb-part" data-id="${p.id}" tabindex="0"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="4"/>${p.id === 'ram' ? [0, 1, 2, 3].map((k) => `<line x1="${p.x + 8 + k * 13}" y1="${p.y + 6}" x2="${p.x + 8 + k * 13}" y2="${p.y + p.h - 6}"/>`).join('') : ''}${p.id === 'cpu' ? `<rect x="${p.x + 18}" y="${p.y + 18}" width="${p.w - 36}" height="${p.h - 36}" rx="3" class="mb-die"/>` : ''}${p.id === 'cmos' ? `<circle cx="${p.x + 15}" cy="${p.y + 15}" r="12" class="mb-die"/>` : ''}<text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 4}">${p.icon}</text></g>`).join('')}
      </svg>
      <div class="mb-info"><b>👆 Pick a part</b><p>Every part has a job. Find the brain, the desk and the traffic police!</p></div>
    </div>`;
  const info = el.querySelector('.mb-info');
  const pick = (g) => {
    el.querySelectorAll('.mb-part').forEach((x) => x.classList.toggle('on', x === g));
    const p = PARTS.find((x) => x.id === g.dataset.id);
    info.innerHTML = `<b>${p.icon} ${esc(p.name)}</b><p>${esc(p.d)}</p>`;
    info.classList.remove('pop'); void info.offsetWidth; info.classList.add('pop');
  };
  el.querySelectorAll('.mb-part').forEach((g) => { g.onclick = () => pick(g); g.onkeydown = (e) => { if (e.key === 'Enter') pick(g); }; });
}
