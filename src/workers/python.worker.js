// Long-lived worker holding the Python engine (Pyodide).
// If a program has to be stopped, the page terminates this worker and starts a new one.
import { makeReadLine, makeReplayReadLine } from './stdin.js';

const post = (m) => postMessage(m);
const MAX_CHARS = 200000;
let buf = '', bufStream = 'out', total = 0, lastFlush = 0;
function flush() { if (buf) { post({ type: 'out', stream: bufStream, text: buf }); buf = ''; } lastFlush = performance.now(); }
function out(text, stream) {
  if (stream !== bufStream) { flush(); bufStream = stream; }
  buf += text; total += text.length;
  if (total > MAX_CHARS) { flush(); post({ type: 'flood' }); total = -1e15; }
  if (buf.length > 4096 || performance.now() - lastFlush > 30) flush();
}
let pyodide = null;
let sab = null;
let readLine = null;

const HELPER = `
import json, traceback

def __boolani_syntax(src):
    try:
        compile(src, "main.py", "exec")
        return json.dumps({"ok": True})
    except SyntaxError as e:
        return json.dumps({"ok": False, "type": type(e).__name__, "msg": e.msg,
            "line": e.lineno, "col": e.offset,
            "endLine": getattr(e, "end_lineno", None), "endCol": getattr(e, "end_offset", None),
            "text": e.text})

class __BoolaniPause(BaseException):
    pass

def __boolani_run(src, replay_read=None):
    try:
        code = compile(src, "main.py", "exec")
    except SyntaxError as e:
        return json.dumps({"kind": "syntax", "type": type(e).__name__, "msg": e.msg,
            "line": e.lineno, "col": e.offset,
            "endLine": getattr(e, "end_lineno", None), "endCol": getattr(e, "end_offset", None),
            "text": e.text})
    g = {"__name__": "__main__"}
    import builtins, sys
    old_input = builtins.input
    if replay_read is not None:
        # No shared memory: input() takes the lines typed so far, then pauses the program.
        def _input(prompt=""):
            if prompt != "":
                sys.stdout.write(str(prompt)); sys.stdout.flush()
            line = replay_read()
            if line is None:
                raise __BoolaniPause()
            return line
        builtins.input = _input
    try:
        exec(code, g)
    except SystemExit:
        pass
    except __BoolaniPause:
        return json.dumps({"kind": "paused"})
    except BaseException as e:
        line = col = end = None
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == "main.py":
                line, col, end = fr.lineno, getattr(fr, "colno", None), getattr(fr, "end_colno", None)
        name = getattr(e, "name", None)
        return json.dumps({"kind": "runtime", "type": type(e).__name__, "msg": str(e),
            "line": line, "col": (col + 1) if col is not None else None,
            "endCol": (end + 1) if end is not None else None, "name": name})
    finally:
        builtins.input = old_input
    return json.dumps({"kind": "ok"})
`;

let loading = null;
function ensure() {
  if (!loading) loading = load();
  return loading;
}

async function load() {
  post({ type: 'progress', pct: 10 });
  const base = new URL(import.meta.env.BASE_URL + 'pyodide/', self.location.origin).href;
  const url = base + 'pyodide.mjs';
  const { loadPyodide } = await import(/* @vite-ignore */ url);
  post({ type: 'progress', pct: 40 });
  pyodide = await loadPyodide({ indexURL: base });
  const dec = new TextDecoder();
  pyodide.setStdout({ write: (b) => { out(dec.decode(b, { stream: true }), 'out'); return b.length; } });
  pyodide.setStderr({ write: (b) => { out(dec.decode(b, { stream: true }), 'err'); return b.length; } });
  pyodide.setStdin({ stdin: () => { flush(); return readLine ? readLine() : null; } });
  pyodide.runPython(HELPER);
  post({ type: 'progress', pct: 100 });
  return pyodide;
}

self.onmessage = async (e) => {
  const { id, cmd, code } = e.data;
  try {
    const py = await ensure();
    if (cmd === 'warmup') {
      post({ id, type: 'done' });
    } else if (cmd === 'check') {
      const fn = py.globals.get('__boolani_syntax');
      const res = JSON.parse(fn(code));
      fn.destroy();
      post({ id, type: 'done', result: res });
    } else if (cmd === 'run') {
      sab = e.data.sab;
      total = 0;
      const replay = e.data.replay;
      readLine = sab ? makeReadLine(sab, post) : makeReplayReadLine(replay.inputs, post);
      // Replays must pick the same random numbers every time.
      if (replay) py.runPython(`import random as __r; __r.seed(${replay.seed | 0}); del __r`);
      let replayRead;
      if (replay) {
        let i = 0, asked = false;
        replayRead = () => { flush(); if (i < replay.inputs.length) return replay.inputs[i++]; if (!asked) { asked = true; post({ type: 'need-input', replay: true }); } return undefined; };
        readLine = makeReplayReadLine(replay.inputs, post);
        readLine.paused = () => asked;
      }
      const fn = py.globals.get('__boolani_run');
      const res = JSON.parse(replay ? fn(code, replayRead) : fn(code));
      fn.destroy();
      py.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()');
      const paused = readLine && readLine.paused && readLine.paused();
      if (paused) buf = '';
      flush();
      post(paused ? { id, type: 'py-paused' } : { id, type: 'py-result', result: res });
    }
  } catch (err) {
    post({ id, type: 'crash', message: String(err && err.message || err) });
  }
};
