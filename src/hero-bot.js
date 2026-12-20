// The big Piraki on the home page: a glossy white head, a dark visor with glowing happy eyes and
// headphones. It floats, blinks now and then, and closes its eyes and bounces when someone clicks it.
// Piraki for the home page, drawn after the Boolani reference picture: a wide white helmet turned a
// little to its right, a big black visor with two glowing "rainbow" eyes, a glowing headphone ring,
// floating above a round holographic platform. Class names (hb-…) are the hooks for the moods.
export const HERO_BOT_SVG = `<svg class="hero-bot" viewBox="0 0 620 440" aria-hidden="true">
  <defs>
    <radialGradient id="hbHelmet" cx="34%" cy="18%" r="88%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".28" stop-color="#eef2ff"/><stop offset=".5" stop-color="#c9d3f6"/>
      <stop offset=".7" stop-color="#8ea1e0"/><stop offset=".88" stop-color="#4a63b8"/><stop offset="1" stop-color="#2a3f8f"/>
    </radialGradient>
    <linearGradient id="hbRim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".5" stop-color="#a6bcff" stop-opacity=".3"/><stop offset="1" stop-color="#5fc8ff" stop-opacity="1"/>
    </linearGradient>
    <radialGradient id="hbSpec"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="hbVisor" cx="45%" cy="38%" r="75%">
      <stop offset="0" stop-color="#0b1236"/><stop offset=".55" stop-color="#040719"/><stop offset=".9" stop-color="#01030c"/><stop offset="1" stop-color="#0d1838"/>
    </radialGradient>
    <linearGradient id="hbVisorTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".4" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hbBezel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4f7ff"/><stop offset=".55" stop-color="#aebdf0"/><stop offset="1" stop-color="#6f86d6"/>
    </linearGradient>
    <linearGradient id="hbGlass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d6e4ff" stop-opacity=".45"/><stop offset="1" stop-color="#d6e4ff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hbEye" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d9ffff"/><stop offset=".5" stop-color="#49e6ff"/><stop offset="1" stop-color="#1f9cff"/>
    </linearGradient>
    <linearGradient id="hbEar" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5a6aa6"/><stop offset=".45" stop-color="#1c2550"/><stop offset="1" stop-color="#090d22"/>
    </linearGradient>
    <linearGradient id="hbOrbit" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d48cff"/><stop offset=".4" stop-color="#8f78ff"/><stop offset=".75" stop-color="#5e86ff" stop-opacity=".6"/><stop offset="1" stop-color="#5e86ff" stop-opacity=".2"/>
    </linearGradient>
    <linearGradient id="hbPlatSide" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a3170"/><stop offset=".45" stop-color="#141a45"/><stop offset="1" stop-color="#070a20"/>
    </linearGradient>
    <radialGradient id="hbPlatTop" cx="50%" cy="50%" r="55%">
      <stop offset="0" stop-color="#bff4ff" stop-opacity=".95"/><stop offset=".3" stop-color="#4fb4ff" stop-opacity=".55"/><stop offset=".7" stop-color="#2a3a9c" stop-opacity=".9"/><stop offset="1" stop-color="#151b4c"/>
    </radialGradient>
    <linearGradient id="hbHolo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#a88cff"/><stop offset=".5" stop-color="#9ff4ff"/><stop offset="1" stop-color="#a88cff"/>
    </linearGradient>
    <clipPath id="hbHeadClip"><ellipse cx="310" cy="182" rx="150" ry="136"/></clipPath>
    <clipPath id="hbVisorClip"><path d="M256 104 H326 A68 68 0 0 1 394 172 V186 A68 68 0 0 1 326 254 H256 A68 68 0 0 1 188 186 V172 A68 68 0 0 1 256 104 Z"/></clipPath>
    <filter id="hbGlow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="hbGlowS" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="hbSoft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="20"/></filter>
    <filter id="hbBlur8" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="hbBlur3" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>

  <!-- atmosphere and the orbit ring behind Piraki -->
  <ellipse cx="310" cy="360" rx="200" ry="50" fill="#3a4dff" opacity=".2" filter="url(#hbSoft)"/>
  <ellipse cx="310" cy="232" rx="292" ry="104" transform="rotate(-12 310 232)" fill="none" stroke="url(#hbOrbit)" stroke-width="2" opacity=".75" filter="url(#hbGlowS)"/>

  <g class="hb-float">
    <ellipse class="hb-shadow" cx="310" cy="352" rx="86" ry="12" fill="#060c3a" opacity=".55" filter="url(#hbBlur8)"/>
    <g class="hb-head">
      <!-- left ear (mostly hidden behind the helmet) -->
      <g class="hb-earL"><ellipse cx="166" cy="192" rx="16" ry="38" fill="url(#hbEar)" stroke="#59679f" stroke-width="2"/></g>
      <!-- purple light from the left -->
      <ellipse cx="190" cy="196" rx="44" ry="104" fill="#7e65ff" opacity=".24" filter="url(#hbSoft)"/>

      <!-- helmet -->
      <ellipse cx="310" cy="182" rx="150" ry="136" fill="url(#hbHelmet)"/>
      <g clip-path="url(#hbHeadClip)">
        <ellipse cx="350" cy="250" rx="150" ry="112" fill="none" stroke="#1d2c66" stroke-width="40" opacity=".16" filter="url(#hbBlur8)"/>
        <ellipse cx="398" cy="282" rx="86" ry="44" fill="#13baff" opacity=".4" filter="url(#hbSoft)"/>
        <ellipse cx="182" cy="214" rx="30" ry="90" fill="#a78bff" opacity=".36" filter="url(#hbSoft)"/>
        <ellipse cx="310" cy="336" rx="130" ry="32" fill="#6f8dff" opacity=".45" filter="url(#hbBlur8)"/>
        <ellipse cx="250" cy="70" rx="44" ry="14" fill="url(#hbSpec)" transform="rotate(-16 250 70)"/>
        <ellipse cx="405" cy="98" rx="9" ry="4" fill="#fff" opacity=".7" transform="rotate(38 405 98)" filter="url(#hbBlur3)"/>
      </g>
      <ellipse cx="310" cy="182" rx="149" ry="135" fill="none" stroke="url(#hbRim)" stroke-width="2.6"/>

      <!-- small pad on top and a seam on the chin -->
      <ellipse cx="292" cy="50" rx="27" ry="9" fill="#2a3767" stroke="#9fb2ea" stroke-width="2"/>
      <ellipse cx="292" cy="48" rx="17" ry="4.5" fill="#121b40"/>
      <path d="M318 302 Q336 298 352 294" fill="none" stroke="#7f93cf" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <path d="M319 300 Q336 296 351 292" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>

      <!-- the face (visor, eyes, cheeks). It slides round the helmet when Piraki turns away. -->
      <g clip-path="url(#hbHeadClip)"><g class="hb-face">
        <path d="M256 104 H326 A68 68 0 0 1 394 172 V186 A68 68 0 0 1 326 254 H256 A68 68 0 0 1 188 186 V172 A68 68 0 0 1 256 104 Z" fill="url(#hbBezel)" transform="translate(290 180) scale(1.045 1.06) translate(-290 -180)"/>
        <path d="M256 104 H326 A68 68 0 0 1 394 172 V186 A68 68 0 0 1 326 254 H256 A68 68 0 0 1 188 186 V172 A68 68 0 0 1 256 104 Z" fill="url(#hbVisor)"/>
        <g clip-path="url(#hbVisorClip)">
          <path d="M256 104 H326 A68 68 0 0 1 394 172 V186 A68 68 0 0 1 326 254 H256 A68 68 0 0 1 188 186 V172 A68 68 0 0 1 256 104 Z" fill="url(#hbVisorTop)"/>
          <rect class="hb-red" x="170" y="100" width="240" height="160" fill="#ff2d55" opacity="0"/>
          <ellipse class="hb-spill" cx="290" cy="198" rx="100" ry="34" fill="#1aa8ff" opacity=".16" filter="url(#hbBlur8)"/>
          <path d="M214 122 Q290 104 368 122 Q356 134 290 132 Q226 134 214 122 Z" fill="url(#hbGlass)"/>
          <path d="M392 200 Q394 230 368 244" fill="none" stroke="#7fa8ff" stroke-width="4" opacity=".3" stroke-linecap="round"/>
        </g>
        <path d="M196 132 Q206 116 228 112" fill="none" stroke="#fff" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>

        <!-- eyes: wide glow, colour, hot core -->
        <g class="hb-open" fill="none" stroke-linecap="round">
          <path class="hb-eye" d="M222 190 A23 23 0 0 1 268 190" stroke="#159aff" stroke-width="24" opacity=".35" filter="url(#hbGlow)"/>
          <path class="hb-eye" d="M312 190 A23 23 0 0 1 358 190" stroke="#159aff" stroke-width="24" opacity=".35" filter="url(#hbGlow)"/>
          <path class="hb-eye" d="M222 190 A23 23 0 0 1 268 190" stroke="url(#hbEye)" stroke-width="11" filter="url(#hbGlowS)"/>
          <path class="hb-eye" d="M312 190 A23 23 0 0 1 358 190" stroke="url(#hbEye)" stroke-width="11" filter="url(#hbGlowS)"/>
          <path class="hb-eye" d="M222 190 A23 23 0 0 1 268 190" stroke="#f2ffff" stroke-width="3" opacity=".85"/>
          <path class="hb-eye" d="M312 190 A23 23 0 0 1 358 190" stroke="#f2ffff" stroke-width="3" opacity=".85"/>
        </g>
        <g class="hb-mad" fill="none" stroke-linecap="round" opacity="0">
          <g stroke="#ff4d6d" stroke-width="20" opacity=".35" filter="url(#hbGlow)"><path d="M222 172 L264 190"/><path d="M358 172 L316 190"/></g>
          <g stroke="#ff6b85" stroke-width="10" filter="url(#hbGlowS)"><path d="M222 172 L264 190"/><path d="M358 172 L316 190"/><path d="M230 206 L258 206" stroke-width="7"/><path d="M322 206 L350 206" stroke-width="7"/></g>
        </g>
        <g class="hb-calm" fill="none" stroke-linecap="round" opacity="0">
          <path d="M222 180 A23 23 0 0 0 268 180" stroke="#159aff" stroke-width="22" opacity=".35" filter="url(#hbGlow)"/>
          <path d="M312 180 A23 23 0 0 0 358 180" stroke="#159aff" stroke-width="22" opacity=".35" filter="url(#hbGlow)"/>
          <path d="M222 180 A23 23 0 0 0 268 180" stroke="url(#hbEye)" stroke-width="10" filter="url(#hbGlowS)"/>
          <path d="M312 180 A23 23 0 0 0 358 180" stroke="url(#hbEye)" stroke-width="10" filter="url(#hbGlowS)"/>
        </g>
        <g class="hb-blush" opacity="0" filter="url(#hbBlur3)">
          <ellipse cx="214" cy="274" rx="22" ry="9" fill="#ff7aa8"/><ellipse cx="368" cy="274" rx="22" ry="9" fill="#ff7aa8"/>
        </g>
      </g></g>

      <!-- right ear: dark headphone with a glowing ring -->
      <g class="hb-earR">
        <ellipse class="hb-ring-halo" cx="462" cy="188" rx="36" ry="52" fill="#2fdcff" opacity=".24" filter="url(#hbBlur8)"/>
        <ellipse cx="452" cy="188" rx="32" ry="50" fill="url(#hbEar)" stroke="#6f80c4" stroke-width="2.5"/>
        <path d="M436 156 Q442 143 455 141" fill="none" stroke="#c9d6ff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>
        <ellipse cx="460" cy="188" rx="21" ry="37" fill="#050a1c"/>
        <ellipse class="hb-ring" cx="460" cy="188" rx="19" ry="34" fill="none" stroke="#4fe3ff" stroke-width="5" filter="url(#hbGlow)"/>
        <ellipse cx="460" cy="188" rx="19" ry="34" fill="none" stroke="#e2ffff" stroke-width="1.4" opacity=".9"/>
        <ellipse cx="460" cy="188" rx="11" ry="24" fill="#0b1430"/>
      </g>
      <!-- left ear, in front: only seen when the head is turned away -->
      <g class="hb-earL2" opacity="0">
        <ellipse cx="166" cy="188" rx="30" ry="48" fill="url(#hbEar)" stroke="#6f80c4" stroke-width="2.5"/>
        <ellipse cx="160" cy="188" rx="17" ry="34" fill="#050a1c" stroke="#4fe3ff" stroke-width="3" opacity=".8"/>
      </g>
    </g>
  </g>


  <!-- holographic platform -->
  <g class="hb-pad">
    <ellipse cx="310" cy="394" rx="178" ry="31" fill="#04061a"/>
    <rect x="132" y="368" width="356" height="26" fill="url(#hbPlatSide)"/>
    <ellipse cx="310" cy="394" rx="178" ry="31" fill="none" stroke="#5b6fe0" stroke-width="1.6" opacity=".7"/>
    <ellipse cx="310" cy="368" rx="178" ry="31" fill="url(#hbPlatTop)" stroke="#7d8fff" stroke-width="2"/>
    <ellipse class="hb-pad-ring" cx="310" cy="367" rx="134" ry="22" fill="none" stroke="url(#hbHolo)" stroke-width="3.5" filter="url(#hbGlow)"/>
    <ellipse cx="310" cy="367" rx="130" ry="19" fill="none" stroke="#e6fdff" stroke-width="2"/>
    <ellipse class="hb-scan" cx="310" cy="367" rx="98" ry="13" fill="none" stroke="#d9c9ff" stroke-width="1.5" stroke-dasharray="40 26 6 26" opacity=".7"/>
    <ellipse cx="310" cy="364" rx="84" ry="12" fill="#7fe9ff" opacity=".55" filter="url(#hbSoft)"/>
    <ellipse cx="310" cy="400" rx="200" ry="18" fill="#3f63ff" opacity=".35" filter="url(#hbSoft)"/>
  </g>
</svg>`;

// What Piraki says when it is clicked, poked too much or petted.
const SAY = {
  en: { hurt: 'Ouch! That hurts.', hurtMe: 'You hurt me…', pet: 'Ummm!' },
  tr: { hurt: 'Ay! Acıyor.', hurtMe: 'Beni incittin…', pet: 'Hımmm!' },
  fa: { hurt: 'آخ! درد دارد.', hurtMe: 'اذیتم کردی…', pet: 'اوممم!' },
};

// Piraki is alive:
//  - blinks now and then;
//  - one or two clicks: closes its eyes and bounces;
//  - a third click: gets angry ("Ouch! That hurts.");
//  - more clicks: turns its face away ("You hurt me…"), then comes back;
//  - press and move (stroking it, on a phone: slide a finger sideways): it is petted ("Ummm!").
export function wakeHeroBot(root = document) {
  const el = root.querySelector('.hb-robot');
  if (!el || el.dataset.alive) return;
  el.dataset.alive = '1';
  const box = el.parentElement;
  const say = document.createElement('div');
  say.className = 'hb-say';
  say.setAttribute('role', 'status');
  box.appendChild(say);
  const head = el.querySelector('.hb-head');
  const lang = () => (SAY[document.documentElement.lang] ? document.documentElement.lang : 'en');
  let sayTimer = 0;
  const speak = (key, ms = 1800) => {
    say.textContent = SAY[lang()][key];
    say.dataset.mood = key;
    say.classList.add('on');
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => say.classList.remove('on'), ms);
  };
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch {} };

  const blink = (ms = 160) => {
    el.classList.add('blink');
    setTimeout(() => el.classList.remove('blink'), ms);
  };
  const busy = () => el.classList.contains('angry') || el.classList.contains('turned') || el.classList.contains('pet');
  const idle = () => {
    if (!el.isConnected) return;
    if (!document.hidden && !busy() && !el.classList.contains('happy')) {
      blink();
      if (Math.random() < 0.25) setTimeout(() => blink(), 300); // sometimes a double blink
    }
    setTimeout(idle, 2600 + Math.random() * 3200);
  };
  setTimeout(idle, 1800);

  // ---- clicks ----
  let pokes = 0, pokeTimer = 0, moodTimer = 0;
  const calmDown = () => { el.classList.remove('angry', 'turned', 'happy', 'blink'); };
  const poke = () => {
    if (el.classList.contains('turned')) return; // it is not looking: it ignores you
    pokes++;
    clearTimeout(pokeTimer);
    pokeTimer = setTimeout(() => { pokes = 0; }, 3000);
    clearTimeout(moodTimer);
    if (pokes <= 2) {
      el.classList.remove('happy', 'angry');
      void el.offsetWidth; // restart the bounce if clicked again
      el.classList.add('happy', 'blink');
      moodTimer = setTimeout(() => el.classList.remove('happy', 'blink'), 950);
    } else if (pokes === 3) {
      el.classList.remove('happy', 'blink');
      void el.offsetWidth;
      el.classList.add('angry');
      speak('hurt', 1900);
      buzz(40);
      moodTimer = setTimeout(() => el.classList.remove('angry'), 1900);
    } else {
      el.classList.remove('happy', 'blink', 'angry');
      el.classList.add('turned');
      speak('hurtMe', 2600);
      buzz([30, 60, 30]);
      pokes = 0;
      moodTimer = setTimeout(calmDown, 2800);
    }
  };

  // ---- petting: press and move ----
  let down = null, petting = false, petEnd = 0;
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || el.classList.contains('turned')) return;
    down = { x: e.clientX, y: e.clientY, lastX: e.clientX, travel: 0 };
    try { el.setPointerCapture(e.pointerId); } catch {}
  });
  el.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.lastX;
    down.travel += Math.abs(dx) + Math.abs(e.movementY || 0);
    down.lastX = e.clientX;
    if (!petting && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) {
      petting = true;
      clearTimeout(petEnd); clearTimeout(moodTimer);
      el.classList.remove('happy', 'angry', 'blink');
      el.classList.add('pet');
      pokes = 0; // being petted makes it forget the pokes
      speak('pet', 60000);
    }
    if (petting) {
      // the head leans into the hand
      const lean = Math.max(-9, Math.min(9, (e.clientX - down.x) / 9));
      head.style.setProperty('--lean', lean.toFixed(1) + 'deg');
    }
  });
  const release = () => {
    if (!down) return;
    down = null;
    if (petting) {
      head.style.setProperty('--lean', '0deg');
      petEnd = setTimeout(() => { el.classList.remove('pet'); say.classList.remove('on'); }, 700);
      // the click that follows a stroke is not a poke
      el.dataset.stroked = '1';
      setTimeout(() => { delete el.dataset.stroked; }, 50);
    }
    petting = false;
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('click', () => { if (!el.dataset.stroked) poke(); });
}
