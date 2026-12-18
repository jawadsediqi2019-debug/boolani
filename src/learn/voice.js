// Piraki's voice — ONE recorded human-like voice (pre-made audio clips in /voice/), the same
// on every device. Each fixed sentence has its own mp3 named by clipId(text). Sentences that
// are made on the fly (random quiz numbers) have no recording and stay silent.

const KEY = 'boolani.learn.voice';
/** Stable id of a sentence → name of its recorded audio file (FNV-1a 32-bit). */
export function clipId(text) {
  let h = 0x811c9dc5;
  const s = String(text).normalize('NFC').replace(/\s+/g, ' ').trim();
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const saved = load();

export const voice = {
  supported: typeof window !== 'undefined' && typeof Audio !== 'undefined',
  on: saved.on === undefined ? true : !!saved.on,
  rate: saved.rate || 1,
  token: 0,
  listeners: new Set(),
};
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ on: voice.on, rate: voice.rate })); } catch { /* ignore */ } };
const emit = () => voice.listeners.forEach((f) => f(voice));
export function onVoiceChange(f) { voice.listeners.add(f); return () => voice.listeners.delete(f); }

const BASE = ((typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/') + 'voice/';
let manifest = null, manifestP = null;
/** Load the list of recorded clips ({id: seconds}). */
export function loadVoices() {
  if (!manifestP) {
    manifestP = (typeof fetch === 'function' ? fetch(BASE + 'index.json').then((r) => (r.ok ? r.json() : {})) : Promise.resolve({}))
      .catch(() => ({}))
      .then((m) => { manifest = m; return m; });
  }
  return manifestP;
}
if (voice.supported) loadVoices();
let audio = null;
const getAudio = () => { if (!audio && voice.supported) { audio = new Audio(); audio.preload = 'auto'; } return audio; };
/** Which clips say this text? (null = no recording) */
function clipsFor(text) {
  if (!manifest) return null;
  const id = clipId(text);
  if (manifest[id]) return [id];
  for (const pre of ['Yes!', 'Almost!']) {
    if (text.startsWith(pre + ' ')) { const rest = clipId(text.slice(pre.length + 1)); const p = clipId(pre); if (manifest[rest] && manifest[p]) return [p, rest]; }
  }
  return null;
}
export const hasClip = (text) => !!clipsFor(text);

export function setVoiceOn(on) {
  voice.on = !!on && voice.supported;
  if (!voice.on) stopVoice();
  persist(); emit();
}
export function setRate(r) { voice.rate = r; persist(); emit(); }
export function stopVoice() {
  voice.token++;
  voice.playing = false;
  if (audio) { try { audio.pause(); } catch { /* ignore */ } }
}

/** Turn display text into something a voice reads well. */
export function speakable(text) {
  let s = String(text).replace(/≠/g, ' is not equal to ').replace(/≤/g, ' at most ').replace(/≥/g, ' at least ').normalize('NFD');
  s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B50}\u{2705}\u{274C}]/gu, ' ');
  s = s.replace(/•/g, '. ');
  // numbers with a base subscript: 1011₂ → "1 0 1 1, base 2"
  const subMap = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
  s = s.replace(/([0-9A-F.]+)([₀-₉]+)/g, (_, num, sub) => {
    const base = [...sub].map((c) => subMap[c]).join('');
    const digits = base === '10' ? num : [...num].map((c) => (c === '.' ? 'point' : c)).join(' ');
    return `${digits}, base ${base}, `;
  });
  // superscripts: 2⁴ → 2 to the power 4
  const supMap = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  s = s.replace(/([0-9a-zA-Z)])⁻?([⁰¹²³⁴⁵⁶⁷⁸⁹]+|ⁿ)/g, (m, b, e) => {
    const neg = m.includes('⁻');
    const ex = e === 'ⁿ' ? 'n' : [...e].map((c) => supMap[c]).join('');
    return `${b} to the power ${neg ? 'minus ' : ''}${ex}`;
  });
  // group NOT and letter NOT
  s = s.replace(/\(([^()]+)\)′/g, ' not ($1) ');
  s = s.replace(/([A-Za-z])[\u0304\u0305]/g, ' not $1 ');
  s = s.replace(/([A-Za-z])′/g, ' not $1 ');
  // Boolean + between letters / brackets reads "or"
  s = s.replace(/([A-Za-z)])\s*\+\s*(?=\s*(not\s)?[A-Za-z(])/g, '$1 or ');
  s = s.replace(/⊕/g, ' X-OR ').replace(/⊙/g, ' X-NOR ');
  s = s.replace(/·/g, ' and ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ');
  s = s.replace(/←/g, ' gets ').replace(/[→⇒]/g, ', ').replace(/[↑]/g, ' up ').replace(/[↓]/g, ' down ');
  s = s.replace(/≠/g, ' is not equal to ').replace(/≥|>=/g, ' at least ').replace(/≤|<=/g, ' at most ');
  s = s.replace(/≈/g, ' about ').replace(/Σ/g, ' sum of ').replace(/…/g, '. ');
  s = s.replace(/\bKB\b/g, 'kilobytes').replace(/\bMB\b/g, 'megabytes').replace(/\bGB\b/g, 'gigabytes').replace(/\bTB\b/g, 'terabytes');
  s = s.replace(/\b(MSB|LSB|CPU|RAM|ROM|SSD|HDD|NAS|SAN|RAID|ALU|BIOS|USB|LAN|IPOS|PSU|OS)\b/g, (m) => m.split('').join(' '));
  s = s.replace(/\bCin\b/g, 'C in').replace(/\bCo\b/g, 'C out');
  s = s.replace(/\bXNOR\b/g, 'X-NOR').replace(/\bXOR\b/g, 'X-OR');
  // Boolean products like AB, ABC → "A B C" (so the voice does not read them as a word)
  s = s.replace(/\b([A-D]{2,4})\b/g, (m) => (m === 'ADD' ? m : m.split('').join(' ')));
  s = s.replace(/−/g, ' minus ');
  s = s.replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/["“”]/g, '').replace(/\s+/g, ' ');
  return s.trim();
}

/** Split into sentence-sized pieces (Chrome cuts very long utterances). */
function chunks(text) {
  // sentence ends: . ! ? followed by a space/end (so 0.625 and 1100.10₂ stay whole), or a newline
  const out = [];
  let start = 0;
  for (let k = 0; k < text.length; k++) {
    const c = text[k], nx = text[k + 1];
    const end = c === '\n' || ('.!?'.includes(c) && (nx === undefined || /\s/.test(nx)));
    if (end && k + 1 - start > 50) {
      const piece = text.slice(start, k + 1);
      if (piece.trim()) out.push({ text: piece, start });
      start = k + 1;
    } else if (c === '\n') {
      const piece = text.slice(start, k + 1);
      if (piece.trim()) out.push({ text: piece, start });
      start = k + 1;
    }
  }
  if (text.slice(start).trim()) out.push({ text: text.slice(start), start });
  return out;
}

/**
 * Speak `text` with the recorded voice. onProgress(displayIndex) follows the audio,
 * onEnd() when it finishes, onFail() when there is no recording (or the browser blocked playback).
 * Returns a token, or null when nothing will be played.
 */
export function speak(text, { onProgress, onEnd, onFail, force = false, rate } = {}) {
  stopVoice();
  if ((!voice.on && !force) || !voice.supported) return null;
  const my = ++voice.token;
  const t = String(text);
  const run = () => {
    if (my !== voice.token) return;
    const parts = clipsFor(t);
    if (!parts) { onFail && onFail(); return; }
    const durs = parts.map((id) => manifest[id] || 1);
    const total = durs.reduce((a, b) => a + b, 0);
    const a = getAudio();
    let k = 0, done = 0, raf = 0;
    const tick = () => {
      if (my !== voice.token) return cancelAnimationFrame(raf);
      const pos = done + Math.min(a.currentTime || 0, durs[k] || 0);
      onProgress && onProgress(Math.round(Math.min(1, pos / total) * t.length));
      raf = requestAnimationFrame(tick);
    };
    const next = () => {
      if (my !== voice.token) return;
      if (k >= parts.length) { voice.playing = false; cancelAnimationFrame(raf); onProgress && onProgress(t.length); onEnd && onEnd(); return; }
      a.onended = () => { done += durs[k]; k++; next(); };
      a.onerror = () => { if (my === voice.token) { voice.playing = false; cancelAnimationFrame(raf); onFail && onFail(); } };
      a.src = BASE + parts[k] + '.mp3';
      a.playbackRate = rate || voice.rate;
      try { a.preservesPitch = true; } catch { /* ignore */ }
      voice.playing = true;
      const p = a.play();
      if (p && p.catch) p.catch(() => { if (my === voice.token) { voice.playing = false; cancelAnimationFrame(raf); onFail && onFail(); } });
    };
    raf = requestAnimationFrame(tick);
    next();
  };
  if (manifest) run(); else loadVoices().then(run);
  return my;
}
