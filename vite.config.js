import { defineConfig } from 'vite';

// These two headers make the page "cross-origin isolated".
// That unlocks SharedArrayBuffer, which lets a running program pause and
// wait for the student to type input (like scanf / input()).
const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

export default defineConfig({
  // On GitHub Pages the site lives at https://<username>.github.io/boolani/ so files need that prefix.
  base: process.env.BASE_PATH || '/',
  server: { headers: isolation, open: true },
  preview: { headers: isolation },
  optimizeDeps: { exclude: ['@yowasp/clang', 'pyodide'] },
  worker: { format: 'es' },
  build: { target: ['es2020', 'safari15', 'chrome90', 'firefox90', 'edge90'], chunkSizeWarningLimit: 4000 },
});
