/*! coi-serviceworker v0.1.7 - Guido Zuidhof and contributors, licensed under MIT */
/* Boolani: the same worker also keeps a copy of the site's files, so the next visit (and the
   home-screen app) opens fast. Pages: newest from the internet first. Files with a fingerprint
   in their name (/assets/…), voices and Python: from the copy. */
const CACHE = 'boolani-v1';
let coepCredentialless = false;
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
  self.addEventListener('message', (e) => {
    if (!e.data) return;
    if (e.data.type === 'deregister') {
      self.registration.unregister().then(() => self.clients.matchAll()).then((cs) => cs.forEach((c) => c.navigate(c.url)));
    } else if (e.data.type === 'coepCredentialless') {
      coepCredentialless = e.data.value;
    }
  });

  const isolate = (r) => {
    if (r.status === 0) return r;
    const h = new Headers(r.headers);
    h.set('Cross-Origin-Embedder-Policy', coepCredentialless ? 'credentialless' : 'require-corp');
    if (!coepCredentialless) h.set('Cross-Origin-Resource-Policy', 'cross-origin');
    h.set('Cross-Origin-Opener-Policy', 'same-origin');
    return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
  };
  const keepable = (req, url) => req.method === 'GET' && url.origin === self.location.origin && !req.headers.has('range');
  const longLived = (url) => /^\/(assets|voice|pyodide|icons)\//.test(url.pathname);

  async function fromNetwork(req, s, url) {
    const res = isolate(await fetch(s));
    if (keepable(req, url) && res.status === 200) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
    }
    return res;
  }

  self.addEventListener('fetch', (e) => {
    const r = e.request;
    if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
    const s = coepCredentialless && r.mode === 'no-cors' ? new Request(r, { credentials: 'omit' }) : r;
    const url = new URL(r.url);
    if (!keepable(r, url)) {
      e.respondWith(fetch(s).then(isolate).catch((err) => console.error(err)));
      return;
    }
    if (longLived(url)) {
      // files that never change: the saved copy is instant
      e.respondWith(caches.match(r).then((hit) => hit || fromNetwork(r, s, url)).catch(() => fetch(s).then(isolate)));
    } else {
      // pages and everything else: newest first, the saved copy when offline
      e.respondWith(fromNetwork(r, s, url).catch(() => caches.match(r).then((hit) => hit || caches.match('/'))));
    }
  });
} else {
  (() => {
    const e = { shouldRegister: () => true, shouldDeregister: () => false, coepCredentialless: () => !(window.chrome || window.netscape), doReload: () => window.location.reload(), quiet: false, ...window.coi };
    const n = navigator;
    if (n.serviceWorker && n.serviceWorker.controller) {
      n.serviceWorker.controller.postMessage({ type: 'coepCredentialless', value: e.coepCredentialless() });
      if (e.shouldDeregister()) n.serviceWorker.controller.postMessage({ type: 'deregister' });
    }
    if (window.crossOriginIsolated === false && e.shouldRegister()) {
      if (!window.isSecureContext) { !e.quiet && console.log('COOP/COEP Service Worker not registered, a secure context is required.'); return; }
      n.serviceWorker && n.serviceWorker.register(window.document.currentScript.src).then((reg) => {
        !e.quiet && console.log('COOP/COEP Service Worker registered', reg.scope);
        reg.addEventListener('updatefound', () => { !e.quiet && console.log('Reloading page to make use of updated COOP/COEP Service Worker.'); e.doReload(); });
        if (reg.active && !n.serviceWorker.controller) { !e.quiet && console.log('Reloading page to make use of COOP/COEP Service Worker.'); e.doReload(); }
      }, (err) => { !e.quiet && console.error('COOP/COEP Service Worker failed to register:', err); });
    }
  })();
}
