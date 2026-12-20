// The big Piraki on the home page: a glossy white head, a dark visor with glowing happy eyes and
// headphones. It floats, blinks now and then, and closes its eyes and bounces when someone clicks it.
export const HERO_BOT_SVG = `<svg class="hero-bot" viewBox="0 0 320 300" aria-hidden="true">
  <defs>
    <radialGradient id="hbShell" cx="36%" cy="28%" r="78%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#eef1f9"/><stop offset=".72" stop-color="#b9c0d6"/><stop offset="1" stop-color="#6d7699"/>
    </radialGradient>
    <radialGradient id="hbRim" cx="50%" cy="50%" r="50%">
      <stop offset=".86" stop-color="#7aa8ff" stop-opacity="0"/><stop offset="1" stop-color="#8fb4ff" stop-opacity=".75"/>
    </radialGradient>
    <radialGradient id="hbVisor" cx="42%" cy="34%" r="80%">
      <stop offset="0" stop-color="#1f2747"/><stop offset=".55" stop-color="#0c1022"/><stop offset="1" stop-color="#04050d"/>
    </radialGradient>
    <linearGradient id="hbGloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hbCup" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a4058"/><stop offset=".6" stop-color="#191c2b"/><stop offset="1" stop-color="#0b0d16"/>
    </linearGradient>
    <filter id="hbGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="hbSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  </defs>
  <!-- left ear (mostly behind the head) -->
  <ellipse cx="44" cy="150" rx="20" ry="40" fill="url(#hbCup)"/>
  <!-- head -->
  <circle cx="160" cy="150" r="122" fill="url(#hbShell)"/>
  <circle cx="160" cy="150" r="122" fill="url(#hbRim)"/>
  <ellipse cx="118" cy="70" rx="52" ry="24" fill="#fff" opacity=".55" filter="url(#hbSoft)" transform="rotate(-24 118 70)"/>
  <!-- visor -->
  <rect x="62" y="84" width="196" height="132" rx="64" fill="#9aa3c2" opacity=".55"/>
  <rect x="66" y="88" width="188" height="124" rx="60" fill="url(#hbVisor)"/>
  <path d="M96 100 C130 88 190 88 224 100 C214 112 106 112 96 100 Z" fill="url(#hbGloss)"/>
  <!-- eyes -->
  <g class="hb-eyes" filter="url(#hbGlow)" fill="none" stroke="#63e6ff" stroke-width="12" stroke-linecap="round">
    <path class="hb-eye" d="M100 162 Q122 124 144 162"/>
    <path class="hb-eye" d="M176 162 Q198 124 220 162"/>
  </g>
  <!-- right ear: headphone with a glowing ring -->
  <ellipse cx="278" cy="150" rx="24" ry="46" fill="url(#hbCup)"/>
  <ellipse cx="284" cy="150" rx="13" ry="31" fill="#0a0c16"/>
  <ellipse class="hb-ring" cx="284" cy="150" rx="13" ry="31" fill="none" stroke="#5fd8ff" stroke-width="4" filter="url(#hbGlow)"/>
</svg>`;

// Blinks on its own, and closes its eyes + bounces when clicked.
export function wakeHeroBot(root = document) {
  const el = root.querySelector('.hb-robot');
  if (!el || el.dataset.alive) return;
  el.dataset.alive = '1';
  const blink = (ms = 160) => {
    el.classList.add('blink');
    setTimeout(() => el.classList.remove('blink'), ms);
  };
  const idle = () => {
    if (!el.isConnected) return;
    if (!document.hidden && !el.classList.contains('happy')) {
      blink();
      if (Math.random() < 0.25) setTimeout(() => blink(), 300); // sometimes a double blink
    }
    setTimeout(idle, 2600 + Math.random() * 3200);
  };
  setTimeout(idle, 1800);
  el.addEventListener('click', () => {
    el.classList.remove('happy');
    void el.offsetWidth; // restart the bounce if clicked again
    el.classList.add('happy', 'blink');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('happy', 'blink'), 950);
  });
}
