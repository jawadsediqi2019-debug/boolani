// Runs every example program Piraki can show, in all six languages, and checks the output.
// node scripts/piraki-test.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PROGRAMS } from '../src/piraki/programs.js';
import { runCSharp } from '../src/csharp/index.js';

const dir = mkdtempSync(join(tmpdir(), 'pk-'));
function run(lang, code, input) {
  if (lang === 'python') return execFileSync('python3', ['-c', code], { input, encoding: 'utf8' });
  if (lang === 'c' || lang === 'cpp') {
    const src = join(dir, 'main.' + lang), exe = join(dir, 'a.out');
    writeFileSync(src, code);
    execFileSync(lang === 'c' ? 'gcc' : 'g++', [src, '-o', exe, '-lm'], { encoding: 'utf8' });
    return execFileSync(exe, [], { input, encoding: 'utf8' });
  }
  const lines = input.split('\n');
  let k = 0, out = '';
  const readLine = () => (k < lines.length ? lines[k++] : null);
  if (lang === 'js') {
    const con = { log: (...a) => { out += a.join(' ') + '\n'; } };
    new Function('console', 'prompt', code)(con, (m) => { if (m) out += m + ' '; return readLine(); });
    return out;
  }
  const r = runCSharp(code, { out: (t) => { out += t; }, readLine }, lang);
  if (r && r.problems) throw new Error(JSON.stringify(r.problems.slice(0, 2)));
  return out;
}
let bad = 0, n = 0;
for (const p of PROGRAMS) {
  for (const lang of ['c', 'cpp', 'csharp', 'java', 'python', 'js']) {
    n++;
    try {
      const out = run(lang, p.code[lang], p.test.input);
      if (!p.test.expect.test(out)) { bad++; console.log(`✖ ${p.id} ${lang}: got ${JSON.stringify(out.slice(-120))}`); }
    } catch (e) { bad++; console.log(`✖ ${p.id} ${lang}: ${String(e.message || e).slice(0, 300)}`); }
  }
}
console.log(`${n - bad}/${n} programs passed`);
process.exit(bad ? 1 : 0);
