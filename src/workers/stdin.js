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
