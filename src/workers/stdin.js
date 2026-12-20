// Shared "input mailbox" between the page and a running program.
// The program (inside a worker) asks for a line, then sleeps with Atomics.wait
// until the page writes what the student typed and wakes it up.
//
// Layout of the SharedArrayBuffer:
//   bytes 0-3  : state  (0 = waiting, 1 = line ready, 2 = end of input)
//   bytes 4-7  : length of the line in bytes
//   bytes 8... : the line itself (UTF-8)

export const STDIN_BYTES = 64 * 1024;

export function makeReadLine(sab, post) {
  const ctrl = new Int32Array(sab, 0, 2);
  const data = new Uint8Array(sab, 8);
  const decoder = new TextDecoder();
  return function readLine() {
    Atomics.store(ctrl, 0, 0);
    post({ type: 'need-input' });
    Atomics.wait(ctrl, 0, 0);
    if (Atomics.load(ctrl, 0) === 2) return null;
    const len = Atomics.load(ctrl, 1);
    return decoder.decode(data.slice(0, len));
  };
}

// Page side: write a typed line into the mailbox and wake the program.
export function writeLine(sab, text) {
  const ctrl = new Int32Array(sab, 0, 2);
  const data = new Uint8Array(sab, 8);
  const bytes = new TextEncoder().encode(text).slice(0, data.length);
  data.set(bytes);
  Atomics.store(ctrl, 1, bytes.length);
  Atomics.store(ctrl, 0, 1);
  Atomics.notify(ctrl, 0);
}

export function writeEOF(sab) {
  const ctrl = new Int32Array(sab, 0, 2);
  Atomics.store(ctrl, 0, 2);
  Atomics.notify(ctrl, 0);
}

// ---------- Fallback when the browser has no SharedArrayBuffer ----------
// (some Safari versions, in-app browsers, private windows, school proxies.)
// The program runs with the lines typed so far. When it wants one more, it stops;
// the page asks the student, then runs the program again from the start with one more line
// and hides the output that is already on the screen. Same result, no shared memory needed.
export class NeedMoreInput extends Error { constructor() { super('need more input'); this.needInput = true; } }
export function makeReplayReadLine(inputs, post) {
  let i = 0, asked = false;
  const read = function readLine() {
    if (i < inputs.length) return inputs[i++];
    if (!asked) { asked = true; post({ type: 'need-input', replay: true }); }
    throw new NeedMoreInput();
  };
  read.paused = () => asked;
  return read;
}

// The same "random" numbers on every replay (so a guessing game keeps its secret number).
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
