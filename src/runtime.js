// Starts, talks to, and stops the language engines (all running in the browser).
import { STDIN_BYTES, writeLine, writeEOF } from './workers/stdin.js';
import EXEC_URL from './workers/exec.worker.js?worker&url';
import { analyzeC } from './helper/c.js';
import { analyzePythonSyntax, analyzePythonRuntime } from './helper/python.js';
// The JavaScript checker (with its parser) loads only when JavaScript is used.
let jsHelper = null;
const loadJs = () => (jsHelper ||= import('./helper/js.js'));
import { checkCSharp, checkJava } from './csharp/index.js';

const MAX_BUSY_MS = 8000;        // running this long without asking for input = probably endless
const MAX_OUTPUT_CHARS = 200000; // printing this much = probably an endless loop

let nextId = 1;

// A fresh worker for every run. Each one gets its own address (?n=…): Safari refuses to start a
// second module worker from the same address after the first one was stopped.
let workerCount = 0;
function newExecWorker() {
  return new Worker(`${EXEC_URL}${EXEC_URL.includes('?') ? '&' : '?'}n=${++workerCount}`, { type: 'module' });
}

function loopLine(code) {
  const lines = code.split('\n');
  const i = lines.findIndex((l) => /\b(while|for)\b/.test(l));
  return i >= 0 ? i + 1 : 1;
}

function runtimeCrash(message, lang, code) {
  const m = String(message).toLowerCase();
  let id = 'runtime-abort';
  if (/divide by zero|division by zero/.test(m)) id = 'runtime-div-zero';
  else if (/out of bounds|memory access/.test(m)) id = 'runtime-memory';
  else if (/call stack|too much recursion|recursion/.test(m)) id = 'runtime-recursion';
  const lines = code.split('\n');
  const line = Math.max(1, lines.findIndex((l) => /\bmain\b/.test(l)) + 1);
  return { id, lang, severity: 'error', source: 'runtime', line, col: 1, endLine: line, endCol: (lines[line - 1] || '').length + 1, params: {}, raw: message, fix: null };
}

export class Engines {
  constructor({ onProgress, onReset }) {
    this.onProgress = onProgress;
    this.onReset = onReset || (() => {});
    this.workers = {};
    this.pending = new Map();
    this.current = null;
  }

  _worker(kind) {
    if (this.workers[kind]) return this.workers[kind];
    const w = kind === 'clang'
      ? new Worker(new URL('./workers/clang.worker.js', import.meta.url), { type: 'module' })
      : new Worker(new URL('./workers/python.worker.js', import.meta.url), { type: 'module' });
    w.onmessage = (e) => this._onMessage(kind, e.data);
    w.onerror = (e) => {
      for (const [id, p] of this.pending) if (p.kind === kind) { p.reject(e); this.pending.delete(id); }
    };
    this.workers[kind] = w;
    return w;
  }

  _onMessage(kind, msg) {
    if (msg.type === 'progress') { this.onProgress(kind, msg.pct); return; }
    if (this.current && this.current.kind === kind && this.current.handle(msg)) return;
    const p = this.pending.get(msg.id);
    if (p) { this.pending.delete(msg.id); p.resolve(msg); }
  }

  _call(kind, payload, transfer) {
    const id = nextId++;
    const w = this._worker(kind);
    return new Promise((resolve, reject) => {
      this.pending.set(id, { kind, resolve, reject });
      w.postMessage({ id, ...payload }, transfer || []);
    });
  }

  engineFor(lang) { return lang === 'python' ? 'python' : (lang === 'c' || lang === 'cpp') ? 'clang' : null; }

  warm(lang) {
    const kind = this.engineFor(lang);
    if (!kind) return Promise.resolve();
    return this._call(kind, { cmd: 'warmup', lang });
  }

  // Live check while typing: returns a list of problems (may be empty).
  async check(lang, code) {
    if (lang === 'js') return (await loadJs()).checkJs(code);
    if (lang === 'csharp') return checkCSharp(code);
    if (lang === 'java') return checkJava(code);
    if (lang === 'python') {
      const r = await this._call('python', { cmd: 'check', code });
      return analyzePythonSyntax(r.result, code);
    }
    if (lang === 'c' || lang === 'cpp') {
      const r = await this._call('clang', { cmd: 'check', lang, code });
      if (r.crashed) return [];
      return analyzeC(code, r.stderr || '', lang);
    }
    return [];
  }

  // Run a program. `h` = { onStatus, onOutput, onNeedInput, onProblems, onExit }
  async run(lang, code, h) {
    this.stop(true);
    // Live input needs SharedArrayBuffer. Browsers without it (older Safari, in-app browsers…)
    // still run everything: the program is replayed with the typed lines (see workers/stdin.js).
    const live = typeof SharedArrayBuffer !== 'undefined' && self.crossOriginIsolated;
    const sab = live ? new SharedArrayBuffer(8 + STDIN_BYTES) : null;
    const replay = live ? null : { inputs: [], seed: (Math.random() * 2 ** 31) | 0, t0: Date.now(), skip: 0, shown: 0, paused: false };
    const run = { lang, code, sab, replay, h, waiting: false, busy: 0, chars: 0, done: false, worker: null, kind: null };
    this.current = run;

    const finish = (info) => {
      if (run.done) return;
      run.done = true;
      clearInterval(run.timer);
      if (run.worker) run.worker.terminate();
      if (this.current === run) this.current = null;
      h.onExit(info);
    };
    run.finish = finish;

    run.handle = (msg) => {
      if (run.done) return true;
      switch (msg.type) {
        case 'out': {
          let text = msg.text;
          if (run.replay) {
            if (run.replay.paused) return true; // output after the pause belongs to a run that is thrown away
            const d = Math.min(run.replay.skip, text.length); // already on the screen from the last replay
            text = text.slice(d); run.replay.skip -= d;
            run.replay.shown += text.length;
            if (!text) return true;
          }
          run.chars += text.length;
          h.onOutput(text, msg.stream);
          if (run.chars > MAX_OUTPUT_CHARS) this._endless(run);
          return true;
        }
        case 'need-input':
          run.waiting = true;
          if (run.replay) {
            run.replay.paused = true;
            if (run.worker) { run.worker.terminate(); run.worker = null; }
          }
          h.onNeedInput();
          return true;
        case 'py-paused':
          run.pyIdle = true;
          if (run.pendingLaunch) { run.pendingLaunch = false; clearTimeout(run.idleTimer); run.launch(); }
          return true;
        case 'flood': this._endless(run); return true;
        case 'exit': finish({ code: msg.code }); return true;
        case 'crash': h.onProblems([runtimeCrash(msg.message, lang, code)]); finish({ crashed: true }); return true;
        case 'js-error': loadJs().then((m) => { h.onProblems(m.analyzeJsRuntime(msg, code)); finish({ crashed: true }); }); return true;
        case 'cs-result': h.onProblems(msg.problems); finish({ crashed: true }); return true;
        case 'py-result': {
          const r = msg.result;
          if (r.kind === 'syntax') { h.onProblems(analyzePythonSyntax(r, code)); finish({ blocked: true }); }
          else if (r.kind === 'runtime') { h.onProblems(analyzePythonRuntime(r, code)); finish({ crashed: true }); }
          else finish({ code: 0 });
          return true;
        }
        default: return false;
      }
    };

    // Endless-loop guard: only counts time when the program is NOT waiting for the student.
    let last = performance.now();
    run.timer = setInterval(() => {
      const now = performance.now();
      if (run.started && !run.waiting) run.busy += now - last;
      last = now;
      if (run.started && run.busy > MAX_BUSY_MS) this._endless(run);
    }, 200);

    try {
      if (lang === 'c' || lang === 'cpp') {
        h.onStatus('compiling');
        // Same code as a moment ago (e.g. Code Practice testing it several times)? Reuse the build.
        this.builds = this.builds || new Map();
        const key = lang + '\u0000' + code;
        let r = this.builds.get(key);
        if (!r) {
          r = await this._call('clang', { cmd: 'compile', lang, code });
          if (r && r.ok) { this.builds.set(key, r); if (this.builds.size > 6) this.builds.delete(this.builds.keys().next().value); }
        }
        if (run.done) return;
        const problems = analyzeC(code, r.stderr || '', lang);
        if (!r.ok) {
          // Linker or other errors Boo could not map: still show something useful.
          if (!problems.some((p) => p.severity === 'error')) {
            const first = (r.stderr || '').split('\n').find((l) => /error/.test(l)) || r.stderr || 'build failed';
            const m = /undefined symbol: (\w+)/.exec(first);
            problems.push({ id: m ? 'undeclared-function' : 'unknown', lang, severity: 'error', source: 'compiler', line: 1, col: 1, endLine: 1, endCol: 2,
              params: { name: m ? m[1] : '' }, raw: first.replace(/^.*?error:\s*/, ''), fix: null });
          }
          h.onProblems(problems); finish({ blocked: true }); return;
        }
        h.onProblems(problems); // warnings only
        run.worker = newExecWorker();
        run.worker.onmessage = (e) => run.handle(e.data);
        run.worker.onerror = (e) => { h.onProblems([runtimeCrash(e.message || 'error', lang, code)]); finish({ crashed: true }); };
        h.onStatus('running');
        run.started = true; run.busy = 0; last = performance.now();
        run.launch = () => {
          if (!run.worker) { run.worker = newExecWorker(); run.worker.onmessage = (e) => run.handle(e.data); run.worker.onerror = (e) => { h.onProblems([runtimeCrash(e.message || 'error', lang, code)]); finish({ crashed: true }); }; }
          run.worker.postMessage({ lang, wasm: r.wasm, sab, replay: run.replay && { inputs: run.replay.inputs, seed: run.replay.seed, t0: run.replay.t0 } });
        };
        run.launch();
      } else if (lang === 'js' || lang === 'csharp' || lang === 'java') {
        const problems = lang === 'js' ? (await loadJs()).checkJs(code) : lang === 'java' ? checkJava(code) : checkCSharp(code);
        if (run.done) return;
        h.onProblems(problems);
        if (problems.some((p) => p.severity === 'error')) { finish({ blocked: true }); return; }
        run.worker = newExecWorker();
        run.worker.onmessage = (e) => run.handle(e.data);
        h.onStatus('running');
        run.started = true; run.busy = 0; last = performance.now();
        run.launch = () => {
          if (!run.worker) { run.worker = newExecWorker(); run.worker.onmessage = (e) => run.handle(e.data); }
          run.worker.postMessage({ lang, code, sab, replay: run.replay && { inputs: run.replay.inputs, seed: run.replay.seed } });
        };
        run.launch();
      } else if (lang === 'python') {
        run.kind = 'python';
        h.onStatus('running');
        const w = this._worker('python');
        run.started = true; run.busy = 0; last = performance.now();
        run.launch = () => {
          // A replay waits until Python has finished the run before (a moment). If that run is stuck
          // (a loop that swallows the pause), restart the Python engine.
          if (run.replay && run.replay.inputs.length && !run.pyIdle) {
            if (!run.pendingLaunch) { run.pendingLaunch = true; run.idleTimer = setTimeout(() => { if (run.pendingLaunch && !run.done) { run.pendingLaunch = false; this._killPythonIfNeeded(run); run.pyIdle = true; run.launch(); } }, 2500); }
            return;
          }
          run.pyIdle = false;
          this._worker('python').postMessage({ id: nextId++, cmd: 'run', code, sab, replay: run.replay && { inputs: run.replay.inputs, seed: run.replay.seed } });
        };
        void w;
        run.launch();
      }
    } catch (err) {
      h.onProblems([runtimeCrash(String(err && err.message || err), lang, code)]);
      finish({ crashed: true });
    }
  }

  _endless(run) {
    const line = loopLine(run.code);
    const text = run.code.split('\n')[line - 1] || '';
    run.h.onProblems([{
      id: 'infinite-loop', lang: run.lang, severity: 'error', source: 'runtime', line, col: (text.search(/\S/) + 1) || 1,
      endLine: line, endCol: text.length + 1, params: { secs: Math.round(MAX_BUSY_MS / 1000) }, fix: null,
    }]);
    this._killPythonIfNeeded(run);
    run.finish({ endless: true });
  }

  _killPythonIfNeeded(run) {
    if (run.kind === 'python' && this.workers.python) {
      this.workers.python.terminate();
      delete this.workers.python;
      this.onReset('python');
    }
  }

  sendInput(text) {
    const run = this.current;
    if (!run || run.done) return;
    run.waiting = false;
    if (run.replay) {
      // Run it again from the start with one more line; hide what is already on the screen.
      run.replay.inputs.push(text);
      run.replay.skip = run.replay.shown; // shown = everything printed so far (it stays the running total)
      run.replay.paused = false;
      run.launch();
      return;
    }
    writeLine(run.sab, text);
  }

  stop(silent = false) {
    const run = this.current;
    if (!run || run.done) return;
    if (run.sab) writeEOF(run.sab);
    this._killPythonIfNeeded(run);
    run.finish({ stopped: !silent });
  }

  get running() { return !!(this.current && !this.current.done); }
}
