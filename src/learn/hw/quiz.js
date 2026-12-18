// Hardware & Software — endless questions. Every answer is computed by core.js,
// and wrong options are the mistakes students really make (read remainders the wrong way, etc).
import * as C from './core.js';
import { GATE_FN } from './w-logic.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const S = C.SUB;
function options(right, wrongs, keepOrder = false) {
  const seen = new Set([String(right)]);
  const list = [{ t: String(right), ok: true }];
  for (const w of wrongs) {
    if (list.length >= 4) break;
    const s = String(w);
    if (seen.has(s) || s === 'NaN' || s === 'undefined' || s === '') continue;
    seen.add(s); list.push({ t: s, ok: false });
  }
  return keepOrder ? list.sort((a, b) => (a.t < b.t ? -1 : 1)) : shuffle(list);
}
const q = (prompt, right, wrongs, explain, extra = {}) => ({ prompt: C.bar(prompt), options: options(C.bar(right), wrongs.map((w) => C.bar(w)), extra.sorted), explain: C.bar(explain), ...extra });

// ------------------------------------------------------------------ data pools
const DEVICES = [
  ['Keyboard', 0], ['Mouse', 0], ['Scanner', 0], ['Microphone', 0], ['Webcam', 0], ['Barcode reader', 0], ['Joystick', 0], ['Touchpad', 0],
  ['Monitor', 1], ['Printer', 1], ['Speakers', 1], ['Projector', 1], ['Headphones', 1],
  ['Hard disk (HDD)', 2], ['SSD', 2], ['USB flash drive', 2], ['DVD', 2], ['SD card', 2],
  ['Router', 3], ['Modem', 3], ['Network card (NIC)', 3], ['Switch', 3], ['Wi-Fi access point', 3], ['Hub', 3],
];
const DEV_CAT = ['Input device', 'Output device', 'Storage device', 'Communication device'];
const HWSW = [['RAM', 'Hardware'], ['Windows 11', 'Software'], ['Graphics card', 'Hardware'], ['Google Chrome', 'Software'], ['Motherboard', 'Hardware'], ['A printer driver', 'Software'], ['Power supply', 'Hardware'], ['Microsoft Word', 'Software'], ['CPU', 'Hardware'], ['Antivirus program', 'Software'], ['Keyboard', 'Hardware'], ['Android', 'Software']];
const SWTYPE = [
  ['Windows', 'Operating system'], ['Linux', 'Operating system'], ['macOS', 'Operating system'], ['Android', 'Operating system'],
  ['Microsoft Excel', 'Application software'], ['Instagram', 'Application software'], ['A video game', 'Application software'], ['Spotify', 'Application software'],
  ['Disk cleanup tool', 'Utility software'], ['Antivirus', 'Utility software'], ['File compression (zip) tool', 'Utility software'], ['Backup tool', 'Utility software'],
  ['Printer driver', 'Device driver'], ['Graphics card driver', 'Device driver'], ['Wi-Fi driver', 'Device driver'],
];
const SW_CATS = ['Operating system', 'Application software', 'Utility software', 'Device driver'];
const FACTS = [
  ['Which part of the computer is the "brain" that runs instructions?', 'CPU', ['RAM', 'Hard disk', 'Monitor'], 'The CPU (Central Processing Unit) fetches and runs every instruction.'],
  ['Which memory forgets everything when the power goes off?', 'RAM', ['SSD', 'Hard disk', 'USB flash drive'], 'RAM is volatile — fast working memory that is wiped when the power goes off.'],
  ['What does ALU stand for?', 'Arithmetic Logic Unit', ['Automatic Link Unit', 'Arithmetic Language Unit', 'Advanced Logic Upgrade'], 'The ALU is inside the CPU and does the math (+ − ×) and logic (AND, OR, NOT).'],
  ['Which part wakes the computer up and checks the hardware before the OS starts?', 'BIOS / UEFI', ['Chipset', 'RAM', 'Device driver'], 'BIOS/UEFI is firmware on the motherboard. It runs the power-on self test, then loads the operating system.'],
  ['Where do you plug in a graphics card?', 'PCIe slot', ['RAM slot', 'SATA port', 'CPU socket'], 'PCIe expansion slots take extra cards: graphics, network, sound.'],
  ['What keeps the clock running when the PC is unplugged?', 'CMOS battery', ['Power supply', 'RAM', 'Chipset'], 'A small coin battery (CMOS battery) keeps the clock and BIOS settings alive.'],
  ['Which storage has NO moving parts and is very fast?', 'SSD', ['HDD', 'DVD', 'Floppy disk'], 'An SSD uses flash chips — nothing spins, so it is fast and silent.'],
  ['A storage box connected to the office network so everyone can share files is a…', 'NAS', ['SAN', 'RAID', 'Router'], 'NAS = Network Attached Storage: one box on the network, shared by everyone.'],
  ['Several disks working together as one (for speed or safety) is called…', 'RAID', ['NAS', 'Cloud', 'SAN'], 'RAID combines disks: faster, or safe if one disk dies.'],
  ['A separate, very fast network of storage used by big companies is a…', 'SAN', ['NAS', 'LAN', 'RAID'], 'SAN = Storage Area Network — its own high-speed network just for storage.'],
  ['Which software is the bridge between applications and the hardware?', 'The operating system', ['A web browser', 'A compiler', 'The ALU'], 'The OS manages hardware and gives applications a simple way to use it.'],
  ['"Give me the page!" — "Here it is!" In the client–server model, who answers?', 'The server', ['The client', 'The keyboard', 'The browser'], 'The client (your browser) asks; the server answers.'],
  ['A website that shows the SAME page to everyone, with no server code, is…', 'Static', ['Dynamic', 'Sequential', 'Compiled'], 'Static = fixed HTML/CSS. Dynamic pages are built for you by server code.'],
  ['What is the only language the CPU really understands?', 'Machine code (0s and 1s)', ['Python', 'Assembly language', 'English'], 'Everything else must be translated to machine code first.'],
  ['"MOV AX, 5" is written in…', 'Assembly language', ['Machine code', 'A high-level language', 'Pseudocode'], 'Assembly uses short words (MOV, ADD) for each CPU instruction.'],
  ['Which tool turns assembly language into machine code?', 'Assembler', ['Compiler', 'Interpreter', 'Driver'], 'Assembler: assembly → machine code. Compilers/interpreters handle high-level languages.'],
  ['Why do computers use binary?', 'A transistor has two states: on and off', ['Binary numbers are shorter', 'Decimal is too new', 'Because of the keyboard'], 'Every switch inside the chip is either ON (1) or OFF (0).'],
];

export const SIMPLE = [
  ['AB + A~B', 'A', ['B', 'AB', '1']],
  ['A + AB', 'A', ['AB', 'B', 'A + B']],
  ['A(A + B)', 'A', ['AB', 'A + B', 'B']],
  ['A + ~AB', 'A + B', ['A', 'AB', '~A + B']],
  ['AB + BC + ABC', 'AB + BC', ['ABC', 'B', 'AC + B']],
  ['(A + B)(A + C)', 'A + BC', ['AB + AC', 'A + B + C', 'ABC']],
  ['AB + ~AB', 'B', ['A', 'AB', '0']],
  ['A~A + B', 'B', ['A + B', '0', '1']],
  ['A~B + AB + ~AB', 'A + B', ['AB', 'A', '1']],
  ['~A~B + ~AB', '~A', ['~B', '~A~B', 'B']],
  ['AB + A~B + ~AB + ~A~B', '1', ['0', 'A + B', 'AB']],
  ['A(~A + B)', 'AB', ['A', 'B', 'A + B']],
  ['(A + B)(~A + B)', 'B', ['A', 'AB', 'A + B']],
  ['ABC + AB~C', 'AB', ['ABC', 'C', 'A + B']],
  ['~A + ~A~B', '~A', ['~A~B', '~B', '1']],
  ['A + A + ~A', '1', ['A', '0', '~A']],
];
const LAWS = [
  ['A + 0', 'A', ['0', '1', '~A'], 'Identity law: OR with 0 changes nothing.'],
  ['A · 1', 'A', ['1', '0', '~A'], 'Identity law: AND with 1 changes nothing.'],
  ['A + 1', '1', ['A', '0', '~A'], 'If one input of OR is 1, the output is 1 — whatever A is.'],
  ['A · 0', '0', ['A', '1', '~A'], 'If one input of AND is 0, the output is 0 — whatever A is.'],
  ['A + A', 'A', ['2A', '1', '0'], 'Idempotent law: A OR A is just A (there is no "2" in Boolean algebra!).'],
  ['A · A', 'A', ['A²', '1', '0'], 'Idempotent law: A AND A is just A.'],
  ['A + ~A', '1', ['0', 'A', '~A'], 'Complement law: one of them is always 1.'],
  ['A · ~A', '0', ['1', 'A', '~A'], 'Complement law: they can never both be 1.'],
  ['(A′)′', 'A', ['~A', '0', '1'], 'Double complement: NOT twice gives the original back.'],
  ['A + AB', 'A', ['AB', 'B', 'A + B'], 'Absorption: if A is 1 the result is 1; if A is 0 both parts are 0. So it is just A.'],
  ['A(B + C)', 'AB + AC', ['AB + C', 'A + BC', 'ABC'], 'Distributive law — like normal algebra.'],
  ['A + BC', '(A + B)(A + C)', ['(A + B)C', 'AB + AC', 'A + B + C'], 'The "strange" distributive law — true only in Boolean algebra!'],
];
const LAW_NAMES = [
  ['A + B = B + A', 'Commutative'], ['(A + B) + C = A + (B + C)', 'Associative'], ['A(B + C) = AB + AC', 'Distributive'],
  ['A + A = A', 'Idempotent'], ['A + 0 = A', 'Identity'], ['A + ~A = 1', 'Complement'], ['(A + B)′ = ~A·~B', 'De Morgan'], ['(A′)′ = A', 'Double complement'],
];

// ------------------------------------------------------------------ helpers
const rename = (s, map) => s.replace(/[ABC]/g, (c) => map[c] || c);
function wrongExprs(right, vars, cands) {
  return cands.filter((w) => { try { return !C.equivalent(w, right, vars); } catch { return false; } });
}
const showE = (e) => C.show(C.parse(e));
function randCircuit() {
  const types = ['AND', 'OR', 'NAND', 'NOR', 'XOR'];
  const g1 = { id: 'g1', type: pick(types), in: ['A', 'B'] };
  const g2 = { id: 'g2', type: pick(types), in: pick([['B', 'C'], ['A', 'C']]) };
  const g3 = { id: 'g3', type: pick(types), in: ['g1', 'g2'] };
  return { inputs: ['A', 'B', 'C'], gates: [g1, g2, g3], outputs: [{ from: 'g3', name: 'Q' }] };
}
const OPS = { AND: (a, b) => `${a}·${b}`, OR: (a, b) => `${a} + ${b}`, XOR: (a, b) => `${a} ⊕ ${b}`, NAND: (a, b) => `(${a}·${b})′`, NOR: (a, b) => `(${a} + ${b})′` };
function circuitExpr(spec, swap) {
  const name = {}; spec.inputs.forEach((i) => { name[i] = i; });
  for (const g of spec.gates) {
    const [a, b] = g.in.map((s) => (name[s].length > 1 && !/^\(.*\)′$/.test(name[s]) ? `(${name[s]})` : name[s]));
    name[g.id] = OPS[swap && swap.id === g.id ? swap.type : g.type](a, b);
  }
  return name[spec.outputs[0].from];
}

// ------------------------------------------------------------------ generators
export const Q = {
  // ---- basics
  devices() {
    const [d, c] = pick(DEVICES);
    return q(`What kind of device is a ${d.toLowerCase().startsWith('wi') ? d : d}?`, DEV_CAT[c], DEV_CAT.filter((x, i) => i !== c),
      `${d} → ${DEV_CAT[c]}. Ask: does it put data IN, show results OUT, KEEP data, or SEND data to other computers?`);
  },
  hwsw() {
    const [x, k] = pick(HWSW);
    return q(`Is "${x}" hardware or software?`, k, [k === 'Hardware' ? 'Software' : 'Hardware', 'Both', 'Neither'], k === 'Hardware' ? 'You can touch it — it is a physical part.' : 'You cannot touch it — it is a set of instructions (a program).');
  },
  swType() {
    const [x, k] = pick(SWTYPE);
    return q(`"${x}" is an example of…`, k, SW_CATS.filter((c) => c !== k), {
      'Operating system': 'An OS manages the whole computer and runs every other program.',
      'Application software': 'Applications do a job FOR the user (write, chat, play).',
      'Utility software': 'Utilities look after the computer: clean, protect, back up, compress.',
      'Device driver': 'A driver is the translator between the OS and one piece of hardware.',
    }[k]);
  },
  facts() {
    const [p, r, w, e] = pick(FACTS);
    return q(p, r, w, e);
  },
  // ---- numbers
  units() {
    const v = rnd(2, 8);
    const items = [
      () => q(`How many bits are in ${v} bytes?`, v * 8, [v * 4, v * 16, v * 10], `1 byte = 8 bits → ${v} × 8 = ${v * 8}.`),
      () => q(`${v} KB = ? bytes`, v * 1024, [v * 1000, v * 1024 * 8, v * 512], `1 KB = 1024 bytes → ${v} × 1024 = ${v * 1024}.`),
      () => q(`${v * 1024} MB = ? GB`, v, [v * 1024, v * 1000, v * 8], `Bigger unit → divide by 1024: ${v * 1024} ÷ 1024 = ${v}.`),
      () => q('How many bits are in a nibble?', 4, [8, 2, 16], 'A nibble is half a byte: 4 bits.'),
      () => q('How many bits are in one word (in this course)?', 16, [8, 32, 4], 'A word = 16 bits = 2 bytes.'),
      () => q(`How many different values can ${v} bits make?`, 2 ** v, [v * 2, 2 ** v - 1, v ** 2], `Each bit doubles the choices: 2${C.SUP(v)} = ${2 ** v}.`),
      () => q(`What is the biggest number you can make with ${v} bits?`, 2 ** v - 1, [2 ** v, v * 2, 2 ** (v - 1)], `All ${v} bits = 1 → 2${C.SUP(v)} − 1 = ${2 ** v - 1} (because we start counting at 0).`),
    ];
    return pick(items)();
  },
  digits() {
    const b = pick([2, 8, 16]);
    const okNums = Array.from({ length: 6 }, () => C.fromDec(rnd(5, 900), b));
    const bad = b === 2 ? pick(['1021', '1102', '2011']) : b === 8 ? pick(['178', '709', '1938']) : pick(['1G', 'AG4', 'H2']);
    return q(`Which of these is NOT a valid ${C.BASE_NAME[b]} number?`, bad, okNums,
      `${C.BASE_NAME[b][0].toUpperCase() + C.BASE_NAME[b].slice(1)} (base ${b}) only uses the digits ${b === 16 ? '0–9 and A–F' : `0–${b - 1}`}. "${bad}" breaks that rule.`);
  },
  hexDigit() {
    const v = rnd(10, 15);
    const d = C.DIG[v];
    if (Math.random() < 0.5) return q(`In hexadecimal, what is ${d} in decimal?`, v, [v + 1, v - 1, v + 6], `A=10, B=11, C=12, D=13, E=14, F=15 — so ${d} = ${v}. (Count from A = 10!)`);
    return q(`How do you write ${v}₁₀ as ONE hex digit?`, d, [C.DIG[v - 1], v < 15 ? C.DIG[v + 1] : 'G', String(v)], `A=10 … F=15, so ${v} → ${d}.`);
  },
  toDec() {
    const b = pick([2, 2, 8, 16]);
    const v = b === 2 ? rnd(9, 120) : b === 8 ? rnd(20, 400) : rnd(20, 255);
    const s = C.fromDec(v, b);
    const rev = C.toDec([...s].reverse().join(''), b);
    const digitSum = [...s].reduce((a, c) => a + C.DIG.indexOf(c), 0);
    return q(`${s}${S(b)} = ?${S(10)}`, v, [rev, v + (b === 2 ? 2 : b), digitSum, v - 1, v + 1],
      `Multiply each digit by its weight (${b}⁰, ${b}¹, ${b}², …) from the right: ${C.places(s, b).filter((p) => p.value).map((p) => p.value).join(' + ')} = ${v}.`);
  },
  fromDec() {
    const b = pick([2, 2, 8, 16]);
    const v = b === 2 ? rnd(9, 99) : b === 8 ? rnd(20, 300) : rnd(30, 255);
    const s = C.fromDec(v, b);
    const rev = [...s].reverse().join('');
    return q(`${v}${S(10)} = ?${S(b)}`, s, [rev, C.fromDec(v + 1, b), C.fromDec(v - 1, b), C.fromDec(v + 2, b)],
      `Divide by ${b} again and again and read the remainders from the BOTTOM up: ${C.divSteps(v, b).steps.map((x) => C.DIG[x.r]).join(', ')} → reversed = ${s}.${rev !== s ? ` (Reading top-down gives ${rev} — a classic mistake!)` : ''}`);
  },
  fraction() {
    const pairs = [[0.5, '0.1'], [0.25, '0.01'], [0.75, '0.11'], [0.125, '0.001'], [0.375, '0.011'], [0.625, '0.101'], [0.875, '0.111'], [0.8125, '0.1101']];
    const [f, bs] = pick(pairs);
    const w = rnd(1, 13);
    const bin = C.fromDec(w, 2) + bs.slice(1);
    const val = w + f;
    if (Math.random() < 0.5) {
      return q(`${bin}${S(2)} = ?${S(10)}`, C.fmtNum(val), [C.fmtNum(w + Number('0.' + bs.slice(2))), C.fmtNum(val + 1), C.fmtNum(w + 0.5 === val ? w + 0.25 : w + 0.5)],
        `Whole part: ${C.fromDec(w, 2)}₂ = ${w}. After the point the weights are ½, ¼, ⅛…: ${C.places(bs.slice(1), 2).filter((p) => p.value).map((p) => p.value).join(' + ')} = ${f}. Total ${C.fmtNum(val)}.`);
    }
    const revFrac = '0.' + [...bs.slice(2)].reverse().join('');
    return q(`${f}${S(10)} = ?${S(2)}`, bs, [revFrac, '0.' + C.fromDec(Number(String(f).slice(2)), 2), bs + '1'],
      `Multiply by 2 and take the whole part each time, reading DOWN: ${C.fracSteps(f, 2).steps.map((s) => `${C.fmtNum(s.f)}×2=${C.fmtNum(s.p)}→${s.d}`).join(', ')}.`);
  },
  group() {
    const v = rnd(40, 4000);
    const bin = C.fromDec(v, 2);
    const to = pick([8, 16]);
    const size = to === 8 ? 3 : 4;
    const right = C.fromDec(v, to);
    // classic mistake: grouping from the LEFT
    let padR = bin; while (padR.length % size) padR += '0';
    const wrongLeft = (padR.match(new RegExp(`.{${size}}`, 'g')) || []).map((g) => C.DIG[parseInt(g, 2)]).join('');
    return q(`${bin}${S(2)} = ?${S(to)}`, right, [wrongLeft, C.fromDec(v, to === 8 ? 16 : 8), C.fromDec(v + 1, to), C.fromDec(v + to, to)],
      `Group the bits in ${size}s starting from the RIGHT (pad the left with 0s): ${C.groupBits(bin, size).whole.map((g) => g.g).join(' ')} → ${right}.`);
  },
  ungroup() {
    const from = pick([8, 16]);
    const v = rnd(20, 2000);
    const s = C.fromDec(v, from);
    const bin = C.fromDec(v, 2);
    return q(`${s}${S(from)} = ?${S(2)}`, bin, [C.fromDec(v + 1, 2), C.fromDec(v ^ 2, 2), [...bin].reverse().join('').replace(/^0+/, '') || '0'],
      `Write each digit as ${from === 8 ? 3 : 4} bits: ${[...s].map((d) => C.bits(C.DIG.indexOf(d), from === 8 ? 3 : 4)).join(' ')} → ${bin}.`);
  },
  // ---- binary math
  addBin() {
    const a = rnd(5, 30), b = rnd(3, 30);
    const A = C.fromDec(a, 2), B = C.fromDec(b, 2);
    const noCarry = C.fromDec(a ^ b, 2);
    return q(`${A}₂ + ${B}₂ = ?`, C.fromDec(a + b, 2), [noCarry, C.fromDec(a + b + 1, 2), C.fromDec(a + b - 1, 2), C.fromDec(a + b + 2, 2)],
      `Rules: 0+0=0, 0+1=1, 1+1=10 (write 0, carry 1), 1+1+1=11. Check in decimal: ${a} + ${b} = ${a + b} = ${C.fromDec(a + b, 2)}₂.${noCarry !== C.fromDec(a + b, 2) ? ` (${noCarry} is what you get if you forget the carries.)` : ''}`);
  },
  subBin() {
    const b = rnd(3, 20), a = b + rnd(2, 25);
    const A = C.fromDec(a, 2), B = C.fromDec(b, 2);
    return q(`${A}₂ − ${B}₂ = ?`, C.fromDec(a - b, 2), [C.fromDec(a ^ b, 2), C.fromDec(a - b + 1, 2), C.fromDec(a - b - 1, 2), C.fromDec(a - b + 2, 2)],
      `0−0=0, 1−0=1, 1−1=0, 0−1 → borrow: 10−1=1. Check in decimal: ${a} − ${b} = ${a - b} = ${C.fromDec(a - b, 2)}₂.`);
  },
  mulBin() {
    const a = rnd(3, 13), b = rnd(2, 7);
    return q(`${C.fromDec(a, 2)}₂ × ${C.fromDec(b, 2)}₂ = ?`, C.fromDec(a * b, 2), [C.fromDec(a + b, 2), C.fromDec(a * b + 1, 2), C.fromDec(a * b - 2, 2)],
      `Shift-and-add: each 1 in ${C.fromDec(b, 2)} copies ${C.fromDec(a, 2)} shifted left. ${a} × ${b} = ${a * b} = ${C.fromDec(a * b, 2)}₂.`);
  },
  comp2() {
    const n = pick([5, 6, 8]);
    const s = C.bits(rnd(1, 2 ** n - 2), n);
    const c = C.complements(s, 2);
    if (Math.random() < 0.4) return q(`1's complement of ${s}?`, c.dim, [c.rad, s, [...s].reverse().join('')], `1's complement = flip every bit (0↔1): ${s} → ${c.dim}.`);
    return q(`2's complement of ${s}?`, c.rad, [c.dim, C.bits((parseInt(c.dim, 2) + 2) % 2 ** n, n), C.bits((parseInt(s, 2) + 1) % 2 ** n, n)],
      `Flip every bit (${c.dim}), then add 1 → ${c.rad}. Shortcut: copy from the right up to the first 1, flip the rest.`);
  },
  compR() {
    const b = pick([10, 10, 8, 16]);
    const n = rnd(2, 4);
    let s; do { s = C.fromDec(rnd(b ** (n - 1), b ** n - 1), b); } while (/0$/.test(s) && Math.random() < 0.5);
    const c = C.complements(s, b);
    const fromR = [...s].map((d) => C.DIG[(b - C.DIG.indexOf(d)) % b]).join('');
    if (Math.random() < 0.5) return q(`${b - 1}'s complement of ${s}${S(b)}?`, c.dim, [c.rad, fromR, s], `Subtract every digit from the biggest digit (${C.DIG[b - 1]}): ${c.max} − ${s} = ${c.dim}.`);
    return q(`${b}'s complement of ${s}${S(b)}?`, c.rad, [c.dim, fromR, C.complements(c.rad, b).dim], `(r−1)'s first: ${c.max} − ${s} = ${c.dim}. Then add 1 → ${c.rad}. (Or: ${b}${C.SUP(n)} − N.)`);
  },
  // ---- gates
  gateOut() {
    const g = pick(['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR']);
    const a = rnd(0, 1), b = rnd(0, 1);
    const out = GATE_FN[g](a, b);
    const why = { AND: 'AND is 1 only if BOTH are 1.', OR: 'OR is 1 if AT LEAST ONE is 1.', NAND: 'NAND = NOT AND: 0 only when both are 1.', NOR: 'NOR = NOT OR: 1 only when both are 0.', XOR: 'XOR is 1 when the inputs are DIFFERENT.', XNOR: 'XNOR is 1 when the inputs are the SAME.' }[g];
    return q(`A = ${a}, B = ${b}. What does a ${g} gate output?`, out, [1 - out], why, { w: { type: 'circuit', preset: g, values: [a, b] }, sorted: true });
  },
  gateName() {
    const g = pick(['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR']);
    const col = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => GATE_FN[g](a, b)).join(', ');
    const others = shuffle(['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'].filter((x) => x !== g));
    return q(`For inputs 00, 01, 10, 11 a gate outputs ${col}. Which gate is it?`, g, others, `${g}: ${{ AND: 'only 11 gives 1', OR: 'only 00 gives 0', NAND: 'only 11 gives 0', NOR: 'only 00 gives 1', XOR: 'different inputs give 1', XNOR: 'equal inputs give 1' }[g]}.`);
  },
  enable() {
    const g = pick(['AND', 'OR']), ctl = rnd(0, 1);
    const ans = g === 'AND' ? (ctl ? 'The data passes through' : 'Always 0 (disabled)') : (ctl ? 'Always 1 (disabled)' : 'The data passes through');
    return q(`One input of an ${g} gate is a control signal set to ${ctl}. What is the output?`, ans, ['The data passes through', 'Always 0 (disabled)', 'Always 1 (disabled)', 'The opposite of the data'],
      g === 'AND' ? `AND with 1 = data (enabled). AND with 0 = 0 forever (disabled).` : `OR with 0 = data (enabled). OR with 1 = 1 forever (disabled).`);
  },
  universal() {
    const fam = pick(['NAND', 'NOR']);
    const tab = fam === 'NAND' ? { NOT: 1, AND: 2, OR: 3, NOR: 4 } : { NOT: 1, OR: 2, AND: 3, NAND: 4 };
    const target = pick(Object.keys(tab));
    if (Math.random() < 0.2) return q('Why are NAND and NOR called "universal" gates?', 'Any other gate can be built from only them', ['They are the fastest gates', 'They have three inputs', 'They work in every country'], 'With only NAND (or only NOR) gates you can build NOT, AND, OR — and so any circuit.');
    return q(`How many ${fam} gates do you need to build a ${target} gate?`, tab[target], [1, 2, 3, 4, 5].filter((x) => x !== tab[target]),
      `${fam} only: NOT = 1, ${fam === 'NAND' ? 'AND = 2, OR = 3, NOR = 4' : 'OR = 2, AND = 3, NAND = 4'}.`, { sorted: true });
  },
  xorProp() {
    const items = [['A ⊕ 0', 'A'], ['A ⊕ 1', '~A'], ['A ⊕ A', '0'], ['A ⊕ ~A', '1']];
    const [e, r] = pick(items);
    return q(`${e} = ?`, r, ['A', '~A', '0', '1'].filter((x) => x !== r), 'XOR = "are they different?". A⊕0 = A, A⊕1 = Ā, A⊕A = 0 (same), A⊕Ā = 1 (different).');
  },
  xorChain() {
    const n = rnd(3, 25), k = rnd(0, 1);
    const ans = k === 0 || n % 2 === 0 ? 'X' : '~X';
    return q(`An input X passes through ${n} XOR gates in a row. The other input of every gate is ${k}. What is the final output?`, ans, ['X', '~X', '0', '1'].filter((x) => x !== ans),
      k === 0 ? 'X ⊕ 0 = X — nothing changes, however many gates.' : `Each XOR with 1 flips the signal. ${n} flips is ${n % 2 ? 'ODD → X̄' : 'EVEN → back to X'}.`);
  },
  circuitOut() {
    const spec = randCircuit();
    const vals = [rnd(0, 1), rnd(0, 1), rnd(0, 1)];
    const env = { A: vals[0], B: vals[1], C: vals[2] };
    for (const g of spec.gates) env[g.id] = GATE_FN[g.type](...g.in.map((s) => env[s]));
    const out = env.g3;
    return q(`A = ${vals[0]}, B = ${vals[1]}, C = ${vals[2]}. What is the output Q?`, out, [1 - out],
      `Work left to right: ${spec.gates[0].type}(${spec.gates[0].in.join(',')}) = ${env.g1}, ${spec.gates[1].type}(${spec.gates[1].in.join(',')}) = ${env.g2}, then ${spec.gates[2].type}(${env.g1}, ${env.g2}) = ${out}.`,
      { w: { type: 'circuit', spec, values: vals, table: false }, sorted: true });
  },
  circuitExpr() {
    const spec = randCircuit();
    const right = circuitExpr(spec);
    const swaps = shuffle(spec.gates.flatMap((g) => ['AND', 'OR', 'NAND', 'NOR', 'XOR'].filter((t) => t !== g.type).map((t) => ({ id: g.id, type: t }))));
    const wrongs = [];
    for (const s of swaps) { const w = circuitExpr(spec, s); if (!C.equivalent(w.replace(/′/g, "'"), right.replace(/′/g, "'"), ['A', 'B', 'C'])) wrongs.push(w); if (wrongs.length > 5) break; }
    return q('Which expression does this circuit make?', right, wrongs, 'Write each gate\'s output on its wire, left to right. The last gate combines them.', { w: { type: 'circuit', spec, table: false } });
  },
  // ---- Boolean algebra
  precedence() {
    const pool = ['A + B·~C', '~A·B + C', 'A·B + ~A·C', '~(A + B)·C', 'A + ~B·C', '(A + B)·~C', 'A·~B + B·C'];
    const e = pick(pool).replace(/~\((.*?)\)/, '($1)′');
    const tree = C.parse(e);
    const env = { A: rnd(0, 1), B: rnd(0, 1), C: rnd(0, 1) };
    const v = C.evalB(tree, env);
    if (Math.random() < 0.25) return q(`In ${C.show(tree)}, what is done first?`, 'NOT (the bar)', ['AND (·)', 'OR (+)', 'Left to right'], 'Order: brackets, then NOT, then AND, then OR — like × before + in normal math.');
    return q(`A = ${env.A}, B = ${env.B}, C = ${env.C}. What is ${C.show(tree)}?`, v, [1 - v], `Brackets → NOT → AND → OR. With these values the result is ${v}.`, { sorted: true });
  },
  laws() {
    if (Math.random() < 0.35) {
      const [e, name] = pick(LAW_NAMES);
      return q(`Which law is this?  ${e}`, name, shuffle(LAW_NAMES.map((x) => x[1]).filter((x) => x !== name)), `${e} is the ${name} law.`);
    }
    const [e, r, w, why] = pick(LAWS);
    return q(`${e} = ?`, r, w, why);
  },
  demorgan() {
    const items = [
      ['(A·B)′', '~A + ~B', ['~A·~B', 'A + B', '(A + B)′']],
      ['(A + B)′', '~A·~B', ['~A + ~B', 'A·B', '(A·B)′']],
      ['(A·B·C)′', '~A + ~B + ~C', ['~A·~B·~C', '~A + B + C', 'A + B + C']],
      ['(A + B + C)′', '~A·~B·~C', ['~A + ~B + ~C', '~A·B·C', 'ABC']],
      ['(~A + B)′', 'A·~B', ['~A·B', 'A + ~B', '~A·~B']],
    ];
    const [e, r, w] = pick(items);
    return q(`De Morgan: ${e} = ?`, r, w, 'Break the bar, change the sign: the bar splits onto every letter, and AND ↔ OR swap.');
  },
  simplify() {
    const [e, r, w] = pick(SIMPLE);
    const perm = shuffle(['A', 'B', 'C']);
    const map = { A: perm[0], B: perm[1], C: perm[2] };
    const E = rename(e, map), R = rename(r, map);
    const wr = wrongExprs(R, ['A', 'B', 'C'], w.map((x) => rename(x, map)));
    return q(`Simplify: ${showE(E)}`, showE(R), wr.map(showE), `${showE(E)} = ${showE(R)}. Check any row of the truth table — both sides always match.`);
  },
  rows() {
    const n = rnd(2, 6);
    return q(`A truth table has ${n} input variables. How many rows does it have?`, 2 ** n, [n * 2, n ** 2, 2 ** n - 1, 2 ** (n + 1)].filter((x) => x !== 2 ** n), `Each variable doubles the rows: 2${C.SUP(n)} = ${2 ** n}.`);
  },
  // ---- K-maps & adders
  kmapSolve() {
    const vars = Math.random() < 0.55 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
    const N = 2 ** vars.length;
    let ones, res;
    for (let t = 0; t < 30; t++) {
      ones = []; const p = vars.length === 3 ? 0.45 : 0.4;
      for (let m = 0; m < N; m++) if (Math.random() < p) ones.push(m);
      if (ones.length < 2 || ones.length > N - 2) continue;
      res = C.minimize(ones, vars);
      if (res.groups.length >= 2 && res.groups.length <= 4 && res.groups.every((g) => g.cells.length >= 2)) break;
    }
    const right = res.expr;
    const terms = res.groups.map((g) => g.term);
    const cands = [];
    terms.forEach((t, i) => {
      cands.push(terms.filter((_, j) => j !== i).join(' + '));                    // forgot a group
      const lits = t.match(/~?[A-Z]/g);
      lits.forEach((l, k) => {
        const flipped = lits.map((x, j) => (j === k ? (x.startsWith('~') ? x.slice(1) : '~' + x) : x)).join('');
        cands.push(terms.map((x, j) => (j === i ? flipped : x)).join(' + ')); // wrong bar
        if (lits.length > 1) cands.push(terms.map((x, j) => (j === i ? lits.filter((_, z) => z !== k).join('') : x)).join(' + ')); // group too big
      });
    });
    const wr = shuffle(wrongExprs(right, vars, cands.filter(Boolean)));
    return q('Simplify this K-map (find the smallest expression).', C.bar(right), wr.map((x) => C.bar(x)),
      `Groups: ${res.groups.map((g) => `${C.bar(g.term)} (${g.cells.length} cell${g.cells.length > 1 ? 's' : ''})`).join(', ')}. Make groups as big as possible and use as few as possible.`,
      { w: { type: 'kmap', vars, ones, groups: 'none' } });
  },
  kmapTerm() {
    const vars = Math.random() < 0.5 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
    const n = vars.length;
    let term;
    do {
      const keep = shuffle(vars).slice(0, rnd(1, n - 1));
      term = vars.filter((v) => keep.includes(v)).map((v) => (Math.random() < 0.5 ? '~' + v : v)).join('');
    } while (!term);
    const cells = C.termCells(term, vars);
    const lit = {}; (term.match(/~?[A-Z]/g) || []).forEach((l) => { lit[l.replace('~', '')] = l; });
    const mk = (m) => vars.filter((v) => m[v]).map((v) => m[v]).join('');
    const wr = [];
    Object.keys(lit).forEach((v) => wr.push(mk({ ...lit, [v]: lit[v].startsWith('~') ? v : '~' + v })));
    vars.filter((v) => !lit[v]).forEach((v) => { wr.push(mk({ ...lit, [v]: v })); wr.push(mk({ ...lit, [v]: '~' + v })); });
    if (Object.keys(lit).length > 1) { const k0 = Object.keys(lit)[0]; const m = { ...lit }; delete m[k0]; wr.push(mk(m)); }
    return q('Which term does the highlighted group give?', C.bar(term), shuffle(wr).map((x) => C.bar(x)),
      `Look at the group: a variable that stays the SAME everywhere in it is kept (1 → A, 0 → Ā); a variable that changes is dropped. Result: ${C.bar(term)}.`,
      { w: { type: 'kmap', vars, ones: cells, highlight: term } });
  },
  kmapRule() {
    const items = [
      ['Which group size is NOT allowed in a K-map?', String(pick([3, 5, 6])), ['1', '2', '4', '8'], 'Groups must have 1, 2, 4, 8 or 16 cells (powers of 2).'],
      ['What order do K-map column labels follow?', '00, 01, 11, 10', ['00, 01, 10, 11', '00, 10, 01, 11', '11, 10, 01, 00'], 'Gray code: neighbours differ in exactly one bit.'],
      ['Can the four corners of a 4-variable K-map form one group?', 'Yes — the map wraps around', ['No, they are not touching', 'Only in a 3-variable map', 'Only if the middle is 1'], 'Left/right edges and top/bottom edges are neighbours, so the 4 corners are one group.'],
      ['May a K-map group contain a 0?', 'No, never', ['Yes, one 0 is fine', 'Only in big groups', 'Only at the edges'], 'Groups may not contain zeros.'],
      ['Can two K-map groups overlap?', 'Yes, if it makes groups bigger', ['No, never', 'Only in 2-variable maps', 'Only diagonally'], 'Overlapping is allowed — bigger groups = simpler terms.'],
      ['Can cells that touch only diagonally be grouped?', 'No', ['Yes', 'Only in the corners', 'Only with 3 variables'], 'Groups are rectangles of neighbours — diagonal cells are not neighbours.'],
      ['A group of 4 cells in a 4-variable map gives a term with how many letters?', '2', ['4', '3', '1'], '4 = 2² cells → 2 variables are dropped → 4 − 2 = 2 letters left.'],
      ['How many cells does a 4-variable K-map have?', '16', ['8', '4', '32'], '2⁴ = 16 cells — one per truth-table row.'],
    ];
    const [p, r, w, e] = pick(items);
    return q(p, r, w, e);
  },
  minterm() {
    const n = pick([3, 4]);
    const vars = ['A', 'B', 'C', 'D'].slice(0, n);
    const m = rnd(1, 2 ** n - 2);
    const term = vars.map((v, k) => ((m >> (n - 1 - k)) & 1 ? v : '~' + v)).join('');
    const rev = parseInt(C.bits(m, n).split('').reverse().join(''), 2);
    return q(`Which minterm number is ${C.bar(term)}? (${vars[0]} is the most significant bit)`, m, [rev, m + 1, 2 ** n - 1 - m, m - 1], `Plain letter = 1, barred letter = 0: ${C.bits(m, n)}₂ = ${m}. So it is m${m}.`);
  },
  adder() {
    const items = [
      () => { const a = rnd(0, 1), b = rnd(0, 1), c = rnd(0, 1); const s = a ^ b ^ c, co = (a & b) | (c & (a ^ b)); const all = ['S = 0, Co = 0', 'S = 1, Co = 0', 'S = 0, Co = 1', 'S = 1, Co = 1']; const r = `S = ${s}, Co = ${co}`; return q(`Full adder: A = ${a}, B = ${b}, Cin = ${c}. What are S and Co?`, r, all.filter((x) => x !== r), `${a} + ${b} + ${c} = ${a + b + c} = ${C.bits(a + b + c, 2)}₂ → Co = ${co}, S = ${s}.`); },
      () => q('Which gate gives the SUM of a half adder?', 'XOR', ['AND', 'OR', 'NAND'], 'S = A ⊕ B: the sum bit is 1 when exactly one input is 1.'),
      () => q('Which gate gives the CARRY of a half adder?', 'AND', ['XOR', 'OR', 'NOR'], 'C = A·B: you only carry when 1 + 1.'),
      () => q('How many inputs does a full adder have?', '3 (A, B, Carry in)', ['2 (A, B)', '4', '1'], 'A full adder also adds the carry coming from the previous column.'),
      () => q('Why is it called a HALF adder?', 'It cannot take a carry in from a previous column', ['It adds half a bit', 'It only has one output', 'It is half as fast'], 'A half adder adds 2 bits only — no carry in, so it can only do the rightmost column.'),
      () => q('What is the sum output of a full adder?', 'A ⊕ B ⊕ Cin', ['AB + Cin', 'A + B + Cin', 'A·B·Cin'], 'The sum is 1 when an ODD number of inputs is 1 — the XOR "checkerboard".'),
      () => q('Which is a correct carry-out of a full adder?', 'AB + Cin(A ⊕ B)', ['A ⊕ B ⊕ Cin', 'A + B', 'AB·Cin'], 'Co = AB + ACin + BCin = AB + Cin(A ⊕ B) — both are correct.'),
      () => q('A circuit whose output depends on the inputs AND on what it remembers is…', 'Sequential', ['Combinational', 'Linear', 'Universal'], 'Sequential circuits have memory (feedback). Combinational circuits only look at the current inputs.'),
      () => q('A half adder is a … circuit.', 'Combinational', ['Sequential', 'Memory', 'Analog'], 'It has no memory: the outputs depend only on A and B right now.'),
    ];
    return pick(items)();
  },
};

export const HW_TOPICS = [
  { id: 'all', name: 'Everything' },
  { id: 'numbers', name: 'Number systems' },
  { id: 'math', name: 'Binary math & complements' },
  { id: 'gates', name: 'Logic gates' },
  { id: 'boolean', name: 'Boolean algebra' },
  { id: 'kmap', name: 'K-maps & adders' },
];
const MAKERS = {
  numbers: ['units', 'digits', 'hexDigit', 'toDec', 'toDec', 'fromDec', 'fromDec', 'fraction', 'group', 'ungroup'],
  math: ['addBin', 'subBin', 'mulBin', 'comp2', 'comp2', 'compR', 'compR'],
  gates: ['gateOut', 'gateName', 'enable', 'universal', 'xorProp', 'xorChain', 'circuitOut', 'circuitExpr'],
  boolean: ['precedence', 'laws', 'laws', 'demorgan', 'simplify', 'simplify', 'rows'],
  kmap: ['kmapSolve', 'kmapSolve', 'kmapTerm', 'kmapRule', 'minterm', 'adder', 'adder'],
};
let lastKey = '';
export function makeHwQuestion(topicOrGens) {
  const pool = Array.isArray(topicOrGens) ? topicOrGens : topicOrGens === 'all' || !MAKERS[topicOrGens] ? Object.values(MAKERS).flat() : MAKERS[topicOrGens];
  for (let tries = 0; tries < 10; tries++) {
    const g = pick(pool);
    const qq = Q[g]();
    const key = qq.prompt + qq.options.map((o) => o.t).join('|');
    if (key === lastKey || qq.options.length < 2) continue;
    lastKey = key;
    return qq;
  }
  return Q[pick(pool)]();
}

/** A fixed lesson question {prompt, right, wrongs, explain} → quiz question. */
export function fromCheck(ck) {
  if (typeof ck === 'string') return Q[ck]();
  return q(ck.prompt, ck.right, ck.wrongs, ck.explain, ck.right === '0' || ck.right === '1' ? { sorted: true } : {});
}
