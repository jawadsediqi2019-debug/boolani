// Copies the Python engine (Pyodide) into public/pyodide so the site can load it.
// Runs automatically after `npm install`.
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const src = join('node_modules', 'pyodide');
const dest = join('public', 'pyodide');
if (!existsSync(src)) {
  console.log('[boolani] pyodide not installed yet, skipping copy');
  process.exit(0);
}
mkdirSync(dest, { recursive: true });
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  cpSync(join(src, f), join(dest, f));
}
console.log('[boolani] Python engine copied to public/pyodide');
