// The big Piraki on the home page: a glossy white head, a dark visor with glowing happy eyes and
// headphones. It floats, blinks now and then, and closes its eyes and bounces when someone clicks it.
export const HERO_BOT_SVG = `<svg class="hero-bot" viewBox="0 0 600 500" aria-hidden="true">
  <defs>
    <radialGradient id="hbShell" cx="38%" cy="24%" r="82%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".34" stop-color="#eef0fb"/><stop offset=".62" stop-color="#c4cae9"/><stop offset=".84" stop-color="#7f88cc"/><stop offset="1" stop-color="#4a55a6"/>
    </radialGradient>
    <radialGradient id="hbUnder" cx="50%" cy="100%" r="60%">
      <stop offset="0" stop-color="#6f9dff" stop-opacity=".75"/><stop offset="1" stop-color="#6f9dff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hbRim" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".45" stop-color="#9cc0ff" stop-opacity="0"/><stop offset="1" stop-color="#a9c8ff" stop-opacity=".95"/>
    </linearGradient>
    <radialGradient id="hbVisor" cx="40%" cy="30%" r="85%">
      <stop offset="0" stop-color="#18204a"/><stop offset=".5" stop-color="#080b1c"/><stop offset="1" stop-color="#020309"/>
    </radialGradient>
    <linearGradient id="hbGloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hbCup" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#cfd5ef"/><stop offset=".25" stop-color="#5a6188"/><stop offset=".7" stop-color="#1b1f36"/><stop offset="1" stop-color="#0a0c18"/>
    </linearGradient>
    <linearGradient id="hbOrbit" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d77bff"/><stop offset=".35" stop-color="#8b6cff"/><stop offset=".7" stop-color="#5a8dff" stop-opacity=".55"/><stop offset="1" stop-color="#5a8dff" stop-opacity=".15"/>
    </linearGradient>
    <linearGradient id="hbDisc" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a1e44"/><stop offset="1" stop-color="#07081a"/>
    </linearGradient>
    <radialGradient id="hbPadTop" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#9fdcff" stop-opacity=".9"/><stop offset=".45" stop-color="#3f7dff" stop-opacity=".35"/><stop offset="1" stop-color="#151a40" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hbPadGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#4a7dff" stop-opacity=".55"/><stop offset="1" stop-color="#4a7dff" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="hbHeadClip"><ellipse cx="300" cy="196" rx="130" ry="120"/></clipPath>
    <filter id="hbGlow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="hbLine" x="-10%" y="-30%" width="120%" height="160%">
      <feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="hbBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="hbSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>

  <!-- orbit ring (behind the robot) -->
  <ellipse cx="300" cy="250" rx="286" ry="92" fill="none" stroke="url(#hbOrbit)" stroke-width="2.6" filter="url(#hbLine)" transform="rotate(-11 300 250)"/>

  <!-- platform -->
  <g class="hb-pad">
    <ellipse cx="300" cy="452" rx="230" ry="46" fill="url(#hbPadGlow)" filter="url(#hbBlur)"/>
    <ellipse cx="300" cy="458" rx="150" ry="27" fill="#05061a"/>
    <rect x="150" y="430" width="300" height="28" fill="url(#hbDisc)"/>
    <ellipse cx="300" cy="458" rx="150" ry="27" fill="none" stroke="#4f6fe0" stroke-width="1.5" opacity=".55"/>
    <ellipse cx="300" cy="430" rx="150" ry="27" fill="#11143a" stroke="#3a48a8" stroke-width="1.5"/>
    <ellipse cx="300" cy="430" rx="130" ry="22" fill="url(#hbPadTop)"/>
    <ellipse class="hb-pad-ring" cx="300" cy="430" rx="108" ry="17" fill="none" stroke="#8fdcff" stroke-width="4" filter="url(#hbGlow)"/>
    <ellipse cx="300" cy="430" rx="64" ry="9" fill="none" stroke="#e4f6ff" stroke-width="2" opacity=".75"/>
  </g>

  <g class="hb-float"><g class="hb-head">
    <!-- left ear, mostly behind the head -->
    <ellipse cx="174" cy="200" rx="17" ry="40" fill="url(#hbCup)"/>
    <!-- head -->
    <ellipse cx="300" cy="196" rx="130" ry="120" fill="url(#hbShell)"/>
    <g clip-path="url(#hbHeadClip)">
      <ellipse cx="300" cy="330" rx="170" ry="90" fill="url(#hbUnder)"/>
      <ellipse cx="250" cy="96" rx="70" ry="26" fill="#fff" opacity=".7" filter="url(#hbSoft)" transform="rotate(-14 250 96)"/>
    </g>
    <ellipse cx="300" cy="196" rx="129" ry="119" fill="none" stroke="url(#hbRim)" stroke-width="3"/>
    <!-- small details: a cap on top and a slot below the visor -->
    <rect x="278" y="72" width="40" height="12" rx="6" fill="#59608a"/>
    <rect x="281" y="73" width="34" height="5" rx="2.5" fill="#9aa2cc"/>
    <rect x="276" y="286" width="44" height="7" rx="3.5" fill="#8f98c8" opacity=".8"/>
    <!-- visor with a white bezel -->
    <rect x="190" y="110" width="210" height="136" rx="64" fill="#e9ecfa"/>
    <rect x="194" y="114" width="202" height="128" rx="61" fill="url(#hbVisor)"/>
    <path d="M222 126 C262 114 330 114 370 126 C356 138 236 138 222 126 Z" fill="url(#hbGloss)"/>
    <!-- eyes: two happy arcs -->
    <g class="hb-eyes" filter="url(#hbGlow)" fill="none" stroke-linecap="round">
      <path class="hb-eye" d="M226 194 A22 22 0 0 1 270 194" stroke="#3fd2ff" stroke-width="12"/>
      <path class="hb-eye" d="M320 194 A22 22 0 0 1 364 194" stroke="#3fd2ff" stroke-width="12"/>
    </g>
    <g fill="none" stroke-linecap="round" stroke="#d8f8ff" stroke-width="3.5" opacity=".9">
      <path class="hb-eye" d="M226 194 A22 22 0 0 1 270 194"/>
      <path class="hb-eye" d="M320 194 A22 22 0 0 1 364 194"/>
    </g>
    <!-- right ear: headphone with a glowing ring -->
    <ellipse cx="424" cy="198" rx="28" ry="50" fill="url(#hbCup)"/>
    <ellipse cx="431" cy="198" rx="17" ry="37" fill="#070914"/>
    <ellipse class="hb-ring" cx="431" cy="198" rx="15" ry="34" fill="none" stroke="#3fd2ff" stroke-width="5" filter="url(#hbGlow)"/>
  </g></g>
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
