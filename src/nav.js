// Clean addresses (boolani.net/learn/flowchart instead of boolani.net/#/learn/flowchart),
// so Google can see every page. Links like <a href="/learn"> open without reloading the page.
export function routeHash() { return '#' + location.pathname + location.search; } // the old "#/…" shape the routers read
export const ROUTE_EVENT = 'boolani:route';
const fire = () => window.dispatchEvent(new Event(ROUTE_EVENT));

export function navigate(to, { replace = false } = {}) {
  const url = to.startsWith('#') ? to.slice(1) : to;
  if (url === location.pathname + location.search) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', url);
  window.scrollTo(0, 0);
  fire();
}

// Old links and bookmarks (boolani.net/#/python) keep working.
if (location.hash.startsWith('#/')) history.replaceState(null, '', location.hash.slice(1));

window.addEventListener('popstate', fire);
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download')) return;
  const href = a.getAttribute('href');
  if (!href.startsWith('/') || href.startsWith('//')) return;
  e.preventDefault();
  navigate(href);
});
