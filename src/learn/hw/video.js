// Piraki's videos: short animated explainers that play INSIDE Boolani (no YouTube needed).
// A video = scenes. Each scene has narration (spoken by the browser voice + captions) and an
// animated picture whose parts appear with CSS delays. Scenes move on when the voice finishes.
import { speak, stopVoice, voice, clipId, loadVoices } from '../voice.js';
import { bar } from './core.js';
import { VIDEOS } from './video-scripts.js';

const KEY = 'boolani.video';
const prefs = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* ignore */ } };
const words = (s) => String(s).split(/\s+/).filter(Boolean).length;
const lastDelay = (html) => Math.max(0, ...[...html.matchAll(/--d:\s*([\d.]+)s/g)].map((m) => Number(m[1])));
/** seconds a scene needs without a voice */
let clipLen = {};
loadVoices().then((m) => { clipLen = m || {}; });
const estimate = (sc, rate = 1) => {
  const real = clipLen[clipId(bar(sc.say))];
  return Math.max(real ? real / rate + 0.8 : words(sc.say) * 0.4 / rate + 1.2, lastDelay(sc.html) + 2);
};
export const videoLength = (id) => {
  const v = VIDEOS[id]; if (!v) return '';
  const s = Math.round(v.scenes.reduce((a, sc) => a + estimate(sc) + 0.6, 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export { VIDEOS };

export function openVideo(id, { bear = '' } = {}) {
  const v = VIDEOS[id];
  if (!v) return;
  stopVoice();
  const sound = prefs.sound !== false && voice.supported;
  const st = { i: 0, playing: true, sound, cc: prefs.cc !== false, timer: null, t0: 0, est: 0, token: 0, spoke: false, rate: prefs.rate || 1 };
  const ov = document.createElement('div');
  ov.className = 'vid-ov';
  ov.innerHTML = `
    <div class="vid" role="dialog" aria-label="${v.title}">
      <div class="vid-top"><span class="vid-logo">🎬</span><b>${v.title}</b><span class="vid-sub">Piraki explains · ${videoLength(id)}</span><div class="spacer"></div><button type="button" class="vid-x" title="Close (Esc)">✕</button></div>
      <div class="vid-stage">
        <div class="vid-scene"></div>
        <div class="vid-bear">${bear}</div>
        <div class="vid-cap"></div>
        <div class="vid-big-play" hidden>▶</div>
      </div>
      <div class="vid-ctrl">
        <button type="button" class="vid-b vid-play" title="Play / pause (space)">⏸</button>
        <button type="button" class="vid-b vid-prev" title="Previous scene">⏮</button>
        <button type="button" class="vid-b vid-next" title="Next scene">⏭</button>
        <div class="vid-bar">${v.scenes.map((_, k) => `<span data-k="${k}"><i></i></span>`).join('')}</div>
        <span class="vid-n"></span>
        <button type="button" class="vid-b vid-rate" title="Speed">${st.rate}×</button>
        <button type="button" class="vid-b vid-cc ${st.cc ? 'on' : ''}" title="Captions">CC</button>
        <button type="button" class="vid-b vid-snd" title="Sound" ${voice.supported ? '' : 'disabled'}>${st.sound ? '🔊' : '🔇'}</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  const $ = (s) => ov.querySelector(s);
  const scene = $('.vid-scene'), cap = $('.vid-cap'), vb = $('.vid');
  const talking = (on) => $('.vid-bear').classList.toggle('talking', on);

  const bars = () => {
    ov.querySelectorAll('.vid-bar span').forEach((s, k) => {
      const f = k < st.i ? 1 : k > st.i ? 0 : Math.min(1, (performance.now() - st.t0) / 1000 / st.est);
      s.querySelector('i').style.width = `${(f * 100).toFixed(1)}%`;
    });
  };
  let raf = 0;
  const loop = () => { if (st.playing) bars(); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);

  const finishScene = (my) => {
    if (my !== st.token || !st.playing) return;
    const el = (performance.now() - st.t0) / 1000;
    // if the voice "finished" impossibly fast it failed — give the scene its normal reading time
    const failed = el < words(v.scenes[st.i].say) * 0.2;
    const minLeft = Math.max(0, (Math.max(lastDelay(v.scenes[st.i].html) + 1.4, failed ? st.est : 0)) * 1000 - (performance.now() - st.t0));
    st.timer = setTimeout(() => { if (my === st.token) go(st.i + 1); }, minLeft + 700);
  };
  const show = (k) => {
    const sc = v.scenes[k];
    scene.innerHTML = `<div class="vs">${sc.html}</div>`;
    scene.classList.remove('in'); void scene.offsetWidth; scene.classList.add('in');
    cap.textContent = bar(sc.say);
    cap.hidden = !st.cc;
    $('.vid-n').textContent = `${k + 1} / ${v.scenes.length}`;
    $('.vid-prev').disabled = k === 0;
  };
  const go = (k) => {
    clearTimeout(st.timer); clearTimeout(st.cap);
    st.token++;
    stopVoice(); talking(false);
    if (k >= v.scenes.length) return end();
    st.i = Math.max(0, k);
    show(st.i);
    vb.classList.toggle('paused', !st.playing);
    st.t0 = performance.now();
    const sc = v.scenes[st.i];
    st.est = estimate(sc, st.rate);
    if (!st.playing) return;
    const my = st.token;
    if (st.sound) {
      const ok = speak(bar(sc.say), {
        force: true, rate: st.rate,
        onProgress: () => talking(true),
        onEnd: () => { talking(false); finishScene(my); },
        onFail: () => { talking(false); if (my === st.token) st.timer = setTimeout(() => { if (my === st.token) go(st.i + 1); }, st.est * 1000 + 600); },
      });
      if (ok) {
        talking(true);
        // hard cap, in case the audio never reports its end
        st.cap = setTimeout(() => { if (my === st.token) go(st.i + 1); }, st.est * 2500 + 4000);
        return;
      }
    }
    st.timer = setTimeout(() => { if (my === st.token) go(st.i + 1); }, st.est * 1000 + 600);
  };
  const end = () => {
    st.playing = false;
    vb.classList.add('paused', 'ended');
    $('.vid-play').textContent = '↺';
    ov.querySelectorAll('.vid-bar i').forEach((x) => { x.style.width = '100%'; });
    scene.innerHTML = `<div class="vs vend"><div class="v-big a">🎉 Done!</div><div class="v-sub a" style="--d:.3s">Now try the practice questions on this page — I explain every mistake.</div><div class="v-row a" style="--d:.6s"><button type="button" class="run-btn vid-again">↺ Watch again</button><button type="button" class="tool-btn vid-close2">Close and practice ✍️</button></div></div>`;
    cap.hidden = true;
    scene.querySelector('.vid-again').onclick = () => { vb.classList.remove('ended'); st.playing = true; $('.vid-play').textContent = '⏸'; go(0); };
    scene.querySelector('.vid-close2').onclick = close;
  };
  const toggle = () => {
    if (vb.classList.contains('ended')) { vb.classList.remove('ended'); st.playing = true; $('.vid-play').textContent = '⏸'; return go(0); }
    st.playing = !st.playing;
    $('.vid-play').textContent = st.playing ? '⏸' : '▶';
    $('.vid-big-play').hidden = st.playing;
    if (st.playing) go(st.i); // restart the scene (voices can't resume mid-sentence reliably)
    else { clearTimeout(st.timer); st.token++; stopVoice(); talking(false); vb.classList.add('paused'); }
  };
  const close = () => {
    clearTimeout(st.timer); clearTimeout(st.cap); st.token++; stopVoice(); cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey, true);
    ov.classList.add('out');
    setTimeout(() => ov.remove(), 200);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); e.stopPropagation(); toggle(); }
    else if (e.key === 'ArrowRight') { e.stopPropagation(); go(st.i + 1); }
    else if (e.key === 'ArrowLeft') { e.stopPropagation(); go(st.i - 1); }
  };
  document.addEventListener('keydown', onKey, true);
  $('.vid-x').onclick = close;
  ov.onclick = (e) => { if (e.target === ov) close(); };
  $('.vid-play').onclick = toggle;
  $('.vid-big-play').onclick = toggle;
  scene.onclick = (e) => { if (!e.target.closest('button')) toggle(); };
  $('.vid-prev').onclick = () => go(st.i - 1);
  $('.vid-next').onclick = () => go(st.i + 1);
  $('.vid-bar').onclick = (e) => { const s = e.target.closest('span'); if (s) { st.playing = true; $('.vid-play').textContent = '⏸'; vb.classList.remove('ended'); go(Number(s.dataset.k)); } };
  $('.vid-cc').onclick = () => { st.cc = !st.cc; prefs.cc = st.cc; save(); $('.vid-cc').classList.toggle('on', st.cc); cap.hidden = !st.cc; };
  $('.vid-snd').onclick = () => { st.sound = !st.sound; prefs.sound = st.sound; save(); $('.vid-snd').textContent = st.sound ? '🔊' : '🔇'; if (st.playing) go(st.i); };
  $('.vid-rate').onclick = () => { const r = [0.85, 1, 1.15, 1.3]; st.rate = r[(r.indexOf(st.rate) + 1) % r.length]; prefs.rate = st.rate; save(); $('.vid-rate').textContent = `${st.rate}×`; if (st.playing) go(st.i); };
  go(0);
  return { close };
}
