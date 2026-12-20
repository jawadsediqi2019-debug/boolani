// Short-lived worker: runs ONE program, then is thrown away.
// Pressing Stop (or an endless loop) simply terminates this worker.
// Handles compiled C/C++ (WebAssembly) and JavaScript.
import { WASI, WASIProcExit, Fd, ConsoleStdout } from '@bjorn3/browser_wasi_shim';
import { makeReadLine, makeReplayReadLine, seededRandom } from './stdin.js';
import { runCSharp } from '../csharp/index.js';

const post = (m) => postMessage(m);

// Output is collected and sent in small batches, so a loop that prints
// millions of lines cannot flood (and freeze) the page.
const MAX_CHARS = 200000;
let buf = '', bufStream = 'out', total = 0, lastFlush = 0;
class Flood extends Error {}
function flush() {
  if (buf) { post({ type: 'out', stream: bufStream, text: buf }); buf = ''; }
  lastFlush = performance.now();
}
function out(text, stream = 'out') {
  if (stream !== bufStream) { flush(); bufStream = stream; }
  buf += text;
  total += text.length;
  if (total > MAX_CHARS) { flush(); post({ type: 'flood' }); throw new Flood(); }
  if (buf.length > 4096 || performance.now() - lastFlush > 30) flush();
}

// ---------- C / C++ ----------
class StdinFd extends Fd {
  constructor(readLine) {
    super();
    this.readLine = readLine;
    this.buf = new Uint8Array(0);
    this.eof = false;
  }
  fd_fdstat_get() {
    // "character device" = a terminal, so the C library treats it like one.
    return {
      ret: 0,
      fdstat: {
        write_bytes(view, ptr) {
          view.setUint8(ptr, 2);
          view.setUint16(ptr + 2, 0, true);
          view.setBigUint64(ptr + 8, 2n, true); // FD_READ right
          view.setBigUint64(ptr + 16, 0n, true);
        },
      },
    };
  }
  fd_read(size) {
    if (this.buf.length === 0 && !this.eof) {
      const line = this.readLine();
      if (line === null) this.eof = true;
      else this.buf = new TextEncoder().encode(line + '\n');
    }
    const chunk = this.buf.slice(0, size);
    this.buf = this.buf.slice(chunk.length);
    return { ret: 0, data: chunk };
  }
}

function streamOut(stream) {
  const dec = new TextDecoder();
  return new ConsoleStdout((bytes) => out(dec.decode(bytes, { stream: true }), stream));
}

async function runWasm(wasmBytes, readLine, frozenMs) {
  const fds = [new StdinFd(readLine), streamOut('out'), streamOut('err')];
  const wasi = new WASI(['program'], [], fds);
  if (frozenMs) {
    // Replays must see the same "now", or srand(time(NULL)) would pick new random numbers.
    const real = wasi.wasiImport.clock_time_get;
    wasi.wasiImport.clock_time_get = (id, precision, ptr) => {
      if (id !== 0) return real(id, precision, ptr);
      new DataView(wasi.inst.exports.memory.buffer).setBigUint64(ptr, BigInt(frozenMs) * 1000000n, true);
      return 0;
    };
  }
  const module = await WebAssembly.compile(wasmBytes);
  const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport });
  try {
    const code = wasi.start(instance);
    flush();
    post({ type: 'exit', code });
  } catch (e) {
    flush();
    if (e instanceof Flood || (e && e.needInput)) return;
    if (e instanceof WASIProcExit) post({ type: 'exit', code: e.code });
    else post({ type: 'crash', message: String(e && e.message || e) });
  }
}

// ---------- JavaScript ----------
function format(v) {
  if (typeof v === 'string') return v;
  try {
    if (v instanceof Error) return `${v.name}: ${v.message}`;
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  } catch { return String(v); }
}

// Where does user code start inside `new Function`? Measure instead of guessing.
function functionLineOffset() {
  try { new Function('throw new Error("x")')(); } catch (e) {
    const m = /<anonymous>:(\d+):\d+/.exec(e.stack || '');
    if (m) return Number(m[1]) - 1;
  }
  return 2;
}

function runJs(code, readLine) {
  const line = (...a) => out(a.map(format).join(' ') + '\n');
  const fakeConsole = {
    log: line, info: line, debug: line,
    warn: (...a) => out(a.map(format).join(' ') + '\n', 'err'),
    error: (...a) => out(a.map(format).join(' ') + '\n', 'err'),
    table: line,
  };
  const prompt = (msg = '') => {
    if (msg) out(String(msg) + ' ');
    return readLine();
  };
  const alert = (msg = '') => out(String(msg) + '\n');
  // Node-style printing without a new line: process.stdout.write("*")
  const process = { stdout: { write: (v = '') => { out(format(v)); return true; } }, argv: [], env: {} };
  const offset = functionLineOffset();
  try {
    const fn = new Function('console', 'prompt', 'alert', 'readline', 'process', code);
    fn(fakeConsole, prompt, alert, () => readLine(), process);
    flush();
    post({ type: 'exit', code: 0 });
  } catch (e) {
    flush();
    if (e instanceof Flood || (e && e.needInput)) return;
    let lineNo = null, col = null;
    const m = /<anonymous>:(\d+):(\d+)/.exec(e && e.stack || '');
    if (m) { lineNo = Number(m[1]) - offset; col = Number(m[2]); }
    post({ type: 'js-error', name: e && e.name || 'Error', message: e && e.message || String(e), line: lineNo, col });
  }
}

self.onmessage = async (e) => {
  const { lang, wasm, code, sab, replay } = e.data;
  const rawRead = sab ? makeReadLine(sab, post) : makeReplayReadLine(replay.inputs, post);
  if (replay) Math.random = seededRandom(replay.seed);
  const readLine = () => { flush(); return rawRead(); };
  try {
    if (lang === 'js') runJs(code, readLine);
    else if (lang === 'csharp' || lang === 'java') {
      let r;
      try { r = runCSharp(code, { out: (text) => out(text), readLine }, lang); } catch (e) { if (e instanceof Flood || (e && e.needInput)) return; throw e; }
      flush();
      if (r.problems) post({ type: 'cs-result', problems: r.problems });
      else post({ type: 'exit', code: 0 });
    }
    else await runWasm(wasm, readLine, replay && replay.t0);
  } catch (err) {
    flush();
    if (err instanceof Flood || (err && err.needInput)) return;
    post({ type: 'crash', message: String(err && err.message || err) });
  }
};
