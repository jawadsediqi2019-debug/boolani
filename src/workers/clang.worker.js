// Long-lived worker that holds the real Clang compiler (C and C++).
// It is big (~100 MB the first time, then cached by the browser), so we keep
// one copy alive and reuse it for live checking and for compiling.
import { runClang } from '@yowasp/clang';

// Makes printf show up right away, even without "\n" before a scanf.
const RUNTIME = `#include <stdio.h>
__attribute__((constructor)) static void boolani_unbuffer(void) { setvbuf(stdout, NULL, _IONBF, 0); }
`;

const COMMON = [
  '-fno-color-diagnostics',
  '-fno-caret-diagnostics',
  '-fdiagnostics-parseable-fixits',
  '-Wall',
  '-Wno-unused-variable',
  '-Wno-unused-but-set-variable',
  '-Wno-unused-function',
  '-Wno-unused-private-field',
];

let lastProgress = -1;
function progress(ev) {
  const pct = ev.totalLength ? Math.floor((ev.doneLength / ev.totalLength) * 100) : 0;
  if (pct !== lastProgress) {
    lastProgress = pct;
    postMessage({ type: 'progress', pct });
  }
}

async function clang(args, files) {
  let stderr = '';
  const dec = new TextDecoder();
  const options = {
    stdout: () => {},
    stderr: (b) => { if (b) stderr += dec.decode(b, { stream: true }); },
    fetchProgress: progress,
  };
  try {
    const out = await runClang(args, files, options);
    return { ok: true, stderr, files: out };
  } catch (e) {
    if (e && typeof e.code === 'number') return { ok: false, stderr };
    throw e;
  }
}

// One job at a time, in order.
let chain = Promise.resolve();
self.onmessage = (e) => { chain = chain.then(() => handle(e)); };

async function handle(e) {
  const { id, cmd, lang, code } = e.data;
  const cpp = lang === 'cpp';
  const main = cpp ? 'main.cpp' : 'main.c';
  const driver = cpp ? 'clang++' : 'clang';
  const std = cpp ? '-std=c++17' : '-std=c17';
  // The browser C++ library has no exception support, so turn exceptions off.
  const extra = cpp ? ['-fno-exceptions'] : [];
  try {
    if (cmd === 'warmup') {
      await clang([driver, '-fsyntax-only', main], { [main]: 'int main(void){return 0;}' });
      postMessage({ id, type: 'done' });
    } else if (cmd === 'check') {
      const r = await clang([driver, std, ...extra, ...COMMON, '-fsyntax-only', main], { [main]: code });
      postMessage({ id, type: 'done', ok: r.ok, stderr: r.stderr });
    } else if (cmd === 'compile') {
      const rt = cpp ? 'boolani_rt.cpp' : 'boolani_rt.c';
      const r = await clang([driver, std, ...extra, ...COMMON, '-O0', main, rt, '-o', 'program.wasm'],
        { [main]: code, [rt]: RUNTIME });
      const wasm = r.ok ? r.files['program.wasm'].slice() : null;
      postMessage({ id, type: 'done', ok: r.ok, stderr: r.stderr, wasm }, wasm ? [wasm.buffer] : []);
    }
  } catch (err) {
    postMessage({ id, type: 'done', ok: false, crashed: true, stderr: String(err && err.message || err) });
  }
}
