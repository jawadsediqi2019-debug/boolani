// The big Piraki on the home page: a glossy white head, a dark visor with glowing happy eyes and
// headphones. It floats, blinks now and then, and closes its eyes and bounces when someone clicks it.
// Piraki for the home page. The shape follows the supplied PirakiRobot.jsx exactly (head, visor,
// eyes, ear, sensor, platform, orbit); only the lighting and materials are richer.
// Class names (hb-…) are the hooks for the moods in wakeHeroBot().
export const HERO_BOT_SVG = `<svg class="hero-bot" viewBox="0 0 620 430" aria-hidden="true">
  <defs>
    <radialGradient id="hbHelmet" cx="35%" cy="20%" r="85%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#e6ecff"/><stop offset=".55" stop-color="#b9c7f0"/>
      <stop offset=".75" stop-color="#7d93d2"/><stop offset=".9" stop-color="#3f5598"/><stop offset="1" stop-color="#22336d"/>
    </radialGradient>
    <linearGradient id="hbRim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".45" stop-color="#9fb6f5" stop-opacity=".35"/><stop offset="1" stop-color="#5fd4ff" stop-opacity=".95"/>
    </linearGradient>
    <radialGradient id="hbSpec" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hbVisor" cx="50%" cy="40%" r="75%">
      <stop offset="0" stop-color="#0a1030"/><stop offset=".55" stop-color="#030616"/><stop offset=".85" stop-color="#01030d"/><stop offset="1" stop-color="#14224a"/>
    </radialGradient>
    <linearGradient id="hbVisorTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".65"/><stop offset=".35" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hbBezel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c9d7ff"/><stop offset=".5" stop-color="#6d83c9"/><stop offset="1" stop-color="#9fb4f2"/>
    </linearGradient>
    <linearGradient id="hbGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hbEye" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d6ffff"/><stop offset=".45" stop-color="#42eaff"/><stop offset="1" stop-color="#168cff"/>
    </linearGradient>
    <linearGradient id="hbEar" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e2edff"/><stop offset=".4" stop-color="#536baf"/><stop offset="1" stop-color="#0f1a44"/>
    </linearGradient>
    <linearGradient id="hbOrbit" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c28bff"/><stop offset=".45" stop-color="#7d7bff"/><stop offset="1" stop-color="#637eff" stop-opacity=".35"/>
    </linearGradient>
    <linearGradient id="hbPlatSide" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8a9cff"/><stop offset=".3" stop-color="#2d3c8f"/><stop offset="1" stop-color="#060b26"/>
    </linearGradient>
    <radialGradient id="hbPlatTop" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="#7fe9ff" stop-opacity=".75"/><stop offset=".45" stop-color="#6b5cff" stop-opacity=".45"/><stop offset="1" stop-color="#101d51" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="hbHolo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#b48cff"/><stop offset=".5" stop-color="#7ff0ff"/><stop offset="1" stop-color="#b48cff"/>
    </linearGradient>
    <clipPath id="hbHeadClip"><ellipse cx="310" cy="180" rx="145" ry="135"/></clipPath>
    <clipPath id="hbVisorClip"><path d="M215 102 Q310 70 398 108 Q421 125 420 183 Q422 244 384 264 Q310 290 233 264 Q196 246 197 182 Q196 127 215 102 Z"/></clipPath>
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

  <!-- atmosphere -->
  <ellipse cx="310" cy="340" rx="190" ry="48" fill="#3a4dff" opacity=".18" filter="url(#hbSoft)"/>
  <!-- orbit ring (back part) -->
  <ellipse cx="310" cy="235" rx="260" ry="105" transform="rotate(-13 310 235)" fill="none" stroke="url(#hbOrbit)" stroke-width="1.6" opacity=".6"/>
  <ellipse cx="310" cy="355" rx="155" ry="24" fill="#5a4cff" opacity=".5" filter="url(#hbSoft)"/>

  <g class="hb-float">
    <!-- shadow on the platform, shrinks as Piraki rises -->
    <ellipse class="hb-shadow" cx="310" cy="335" rx="85" ry="14" fill="#060c3a" opacity=".6" filter="url(#hbBlur8)"/>
    <g class="hb-head">
      <!-- purple light from the left -->
      <ellipse cx="200" cy="190" rx="48" ry="104" fill="#7e65ff" opacity=".22" filter="url(#hbSoft)"/>

      <!-- right ear: soft halo, housing, glowing ring -->
      <g class="hb-earR">
        <ellipse class="hb-ring-halo" cx="451" cy="184" rx="34" ry="46" fill="#2fdcff" opacity=".22" filter="url(#hbBlur8)"/>
        <ellipse cx="442" cy="184" rx="37" ry="48" fill="#172653" stroke="#718bd1" stroke-width="4"/>
        <ellipse cx="447" cy="184" rx="27" ry="39" fill="url(#hbEar)" stroke="#344a91" stroke-width="3"/>
        <path d="M430 160 Q436 148 448 147" fill="none" stroke="#fff" stroke-width="2.5" opacity=".55" stroke-linecap="round"/>
        <ellipse class="hb-ring" cx="451" cy="184" rx="17" ry="28" fill="#07142e" stroke="#64eaff" stroke-width="3.5" filter="url(#hbGlow)"/>
        <ellipse cx="451" cy="184" rx="17" ry="28" fill="none" stroke="#d9ffff" stroke-width="1.2" opacity=".9"/>
        <ellipse cx="451" cy="184" rx="11" ry="21" fill="#101e3e" stroke="#9cffff" stroke-width="1"/>
        <ellipse cx="455" cy="178" rx="4" ry="8" fill="#7ff0ff" opacity=".35" filter="url(#hbBlur3)"/>
      </g>

      <!-- helmet -->
      <ellipse cx="310" cy="180" rx="145" ry="135" fill="url(#hbHelmet)"/>
      <g clip-path="url(#hbHeadClip)">
        <!-- metallic bands: core shadow and reflected light -->
        <ellipse cx="350" cy="235" rx="150" ry="120" fill="none" stroke="#1d2c66" stroke-width="40" opacity=".18" filter="url(#hbBlur8)"/>
        <ellipse cx="386" cy="282" rx="80" ry="40" fill="#13baff" opacity=".34" filter="url(#hbSoft)"/>
        <ellipse cx="196" cy="210" rx="32" ry="88" fill="#a78bff" opacity=".34" filter="url(#hbSoft)"/>
        <ellipse cx="310" cy="330" rx="120" ry="30" fill="#6f8dff" opacity=".35" filter="url(#hbBlur8)"/>
        <!-- upper reflection and a sharp specular highlight -->
        <path d="M195 112 Q255 20 350 47 Q414 64 437 125 Q380 75 310 73 Q239 70 195 112" fill="#fff" opacity=".33"/>
        <ellipse cx="258" cy="72" rx="34" ry="12" fill="url(#hbSpec)" transform="rotate(-18 258 72)"/>
        <ellipse cx="404" cy="96" rx="9" ry="4" fill="#fff" opacity=".7" transform="rotate(35 404 96)" filter="url(#hbBlur3)"/>
      </g>
      <!-- rim light (fresnel edge) -->
      <ellipse cx="310" cy="180" rx="144" ry="134" fill="none" stroke="url(#hbRim)" stroke-width="2.5"/>
      <ellipse cx="310" cy="180" rx="145" ry="135" fill="none" stroke="#8ea9ef" stroke-width="1" opacity=".5"/>

      <!-- top sensor -->
      <ellipse cx="310" cy="49" rx="27" ry="10" fill="#263d72" stroke="#8ca5e8" stroke-width="2"/>
      <ellipse cx="310" cy="47" rx="18" ry="5" fill="#101c42"/>
      <ellipse cx="303" cy="45.5" rx="7" ry="1.6" fill="#8fb8ff" opacity=".6"/>
      <!-- lower helmet detail -->
      <path d="M276 300 Q310 287 345 300" fill="none" stroke="#7188c8" stroke-width="2" opacity=".5"/>
      <path d="M278 302 Q310 290 343 302" fill="none" stroke="#fff" stroke-width="1" opacity=".25"/>

      <!-- the face (visor, eyes, cheeks). It slides round the helmet when Piraki turns away. -->
      <g clip-path="url(#hbHeadClip)"><g class="hb-face">
        <path d="M215 102 Q310 70 398 108 Q421 125 420 183 Q422 244 384 264 Q310 290 233 264 Q196 246 197 182 Q196 127 215 102 Z" fill="url(#hbVisor)"/>
        <g clip-path="url(#hbVisorClip)">
          <path d="M215 102 Q310 70 398 108 Q421 125 420 183 Q422 244 384 264 Q310 290 233 264 Q196 246 197 182 Q196 127 215 102 Z" fill="url(#hbVisorTop)"/>
          <rect class="hb-red" x="190" y="70" width="240" height="230" fill="#ff2d55" opacity="0"/>
          <!-- light the eyes throw on the glass -->
          <ellipse class="hb-spill" cx="302" cy="196" rx="95" ry="34" fill="#1aa8ff" opacity=".16" filter="url(#hbBlur8)"/>
          <!-- reflections in the glass -->
          <path d="M228 108 Q300 86 380 108 Q368 122 300 118 Q240 118 228 108 Z" fill="url(#hbGlass)" opacity=".35"/>
          <path d="M392 196 Q402 236 372 258" fill="none" stroke="#7fa8ff" stroke-width="4" opacity=".25" stroke-linecap="round"/>
        </g>
        <path d="M215 102 Q310 70 398 108 Q421 125 420 183 Q422 244 384 264 Q310 290 233 264 Q196 246 197 182 Q196 127 215 102 Z" fill="none" stroke="url(#hbBezel)" stroke-width="5"/>
        <path d="M211 125 Q224 98 259 91" fill="none" stroke="#c4dcff" stroke-width="5" opacity=".6" stroke-linecap="round"/>
        <path d="M218 118 Q226 106 240 100" fill="none" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round"/>

        <!-- eyes: wide glow, colour, hot white core -->
        <g class="hb-open" fill="none" stroke-linecap="round">
          <path class="hb-eye" d="M245 186 Q258 155 275 186" stroke="#159aff" stroke-width="22" opacity=".35" filter="url(#hbGlow)"/>
          <path class="hb-eye" d="M326 186 Q342 155 358 186" stroke="#159aff" stroke-width="22" opacity=".35" filter="url(#hbGlow)"/>
          <path class="hb-eye" d="M245 186 Q258 155 275 186" stroke="url(#hbEye)" stroke-width="9" filter="url(#hbGlowS)"/>
          <path class="hb-eye" d="M326 186 Q342 155 358 186" stroke="url(#hbEye)" stroke-width="9" filter="url(#hbGlowS)"/>
          <path class="hb-eye" d="M245 186 Q258 155 275 186" stroke="#f2ffff" stroke-width="2.5" opacity=".9"/>
          <path class="hb-eye" d="M326 186 Q342 155 358 186" stroke="#f2ffff" stroke-width="2.5" opacity=".9"/>
        </g>
        <!-- angry eyes -->
        <g class="hb-mad" fill="none" stroke-linecap="round" opacity="0">
          <g stroke="#ff4d6d" stroke-width="20" opacity=".35" filter="url(#hbGlow)"><path d="M243 168 L276 184"/><path d="M360 168 L325 184"/></g>
          <g stroke="#ff6b85" stroke-width="9" filter="url(#hbGlowS)"><path d="M243 168 L276 184"/><path d="M360 168 L325 184"/><path d="M250 198 L272 198" stroke-width="7"/><path d="M331 198 L353 198" stroke-width="7"/></g>
        </g>
        <!-- petted: content, closed eyes -->
        <g class="hb-calm" fill="none" stroke-linecap="round" opacity="0">
          <path d="M245 174 Q260 194 275 174" stroke="#159aff" stroke-width="20" opacity=".35" filter="url(#hbGlow)"/>
          <path d="M326 174 Q342 194 358 174" stroke="#159aff" stroke-width="20" opacity=".35" filter="url(#hbGlow)"/>
          <path d="M245 174 Q260 194 275 174" stroke="url(#hbEye)" stroke-width="8" filter="url(#hbGlowS)"/>
          <path d="M326 174 Q342 194 358 174" stroke="url(#hbEye)" stroke-width="8" filter="url(#hbGlowS)"/>
        </g>
        <g class="hb-blush" opacity="0" filter="url(#hbBlur3)">
          <ellipse cx="236" cy="291" rx="22" ry="9" fill="#ff7aa8"/><ellipse cx="386" cy="291" rx="22" ry="9" fill="#ff7aa8"/>
        </g>
      </g></g>
      <!-- left ear: only seen when the head is turned away -->
      <g class="hb-earL2" opacity="0">
        <ellipse cx="168" cy="184" rx="30" ry="44" fill="#172653" stroke="#718bd1" stroke-width="4"/>
        <ellipse cx="166" cy="184" rx="21" ry="34" fill="url(#hbEar)" stroke="#344a91" stroke-width="3"/>
      </g>
    </g>
  </g>

  <!-- orbit ring (front part, in front of the robot) -->
  <path d="M55 270 A260 105 -13 0 0 160 330" fill="none" stroke="#c28bff" stroke-width="2.2" opacity=".85" filter="url(#hbGlowS)"/>

  <!-- holographic platform -->
  <g class="hb-pad">
    <path d="M168 358 Q310 400 452 358 L440 380 Q310 410 180 380 Z" fill="url(#hbPlatSide)" stroke="#253c82" stroke-width="2"/>
    <path d="M180 380 Q310 410 440 380" fill="none" stroke="#7d6bff" stroke-width="1.5" opacity=".6"/>
    <ellipse cx="310" cy="358" rx="142" ry="26" fill="url(#hbPlatTop)" stroke="#718cff" stroke-width="3"/>
    <ellipse class="hb-pad-ring" cx="310" cy="353" rx="112" ry="17" fill="none" stroke="url(#hbHolo)" stroke-width="3" filter="url(#hbGlow)"/>
    <ellipse cx="310" cy="353" rx="108" ry="13" fill="none" stroke="#b6ffff" stroke-width="2"/>
    <ellipse class="hb-scan" cx="310" cy="353" rx="88" ry="10" fill="none" stroke="#d9c9ff" stroke-width="1.5" stroke-dasharray="40 26 6 26" opacity=".8"/>
    <ellipse cx="310" cy="349" rx="65" ry="9" fill="#38dfff" opacity=".5" filter="url(#hbSoft)"/>
    <ellipse cx="310" cy="365" rx="115" ry="5" fill="#55cfff" opacity=".6" filter="url(#hbGlow)"/>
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
