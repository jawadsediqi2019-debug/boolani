// Search engines (Google): every page of Boolani has its own address, title and description.
// Used by the app (to update the title while you browse) and by scripts/seo-build.mjs
// (to make one real HTML page per address, the sitemap and robots.txt).
import { HW_LESSONS } from './learn/hw/lessons.js';
import { HW_CODES } from './learn/hw/codes.js';
import { FLOW_LESSONS } from './learn/lessons-flow.js';
import { PSEUDO_LESSONS } from './learn/lessons-pseudo.js';
import { PRACTICE } from './practice/lessons.js';

export const SITE = 'https://boolani.net';
// GitHub Pages serves every page from a folder, so the official address ends with "/".
export const pageUrl = (path) => SITE + (path === '/' ? '/' : path.replace(/\/+$/, '') + '/');
const LANGS = [
  { id: 'c', name: 'C', extra: 'scanf and printf' },
  { id: 'cpp', name: 'C++', extra: 'cin and cout' },
  { id: 'csharp', name: 'C#', extra: 'Console.ReadLine' },
  { id: 'java', name: 'Java', extra: 'Scanner' },
  { id: 'python', name: 'Python', extra: 'input()' },
  { id: 'js', name: 'JavaScript', extra: 'prompt()' },
];
const en = (t) => (t && typeof t === 'object' ? t.en : t) || '';
const clean = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/~([A-Za-z])/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
const cut = (s, n = 155) => { s = clean(s); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…'; };
const T = (s) => `${s} | Boolani`;

export function allRoutes() {
  const r = [];
  r.push({ path: '/', h1: 'Boolani — run C, C++, C#, Java, Python & JavaScript online and learn to code', title: 'Boolani — Run C, C++, C#, Java, Python & JavaScript online · Learn to code', desc: 'Free online code editor for beginners: write and run C, C++, C#, Java, Python and JavaScript in your browser — no setup. Mistakes explained in plain English, guided Learn Coding and Learn courses.', pri: '1.0' });
  for (const l of LANGS) r.push({ path: `/${l.id}`, title: T(`Online ${l.name} compiler for beginners — run ${l.name} code in your browser`), desc: `Write and run ${l.name} code online, free and with no setup. Live input (${l.extra}), clear red marks on mistakes and Piraki explains every error in plain English.`, pri: '0.9' });
  r.push({ path: '/code', title: T('Choose a language — online code editor for C, C++, C#, Java, Python & JavaScript'), desc: 'Pick a programming language and start coding right away in your browser: C, C++, C#, Java, Python or JavaScript. Free, no setup.', pri: '0.9' });
  r.push({ path: '/practice', title: T('Learn Coding — learn C, C++, C#, Java, Python & JavaScript step by step'), desc: '18 guided coding exercises in 6 languages: input/output, if/else, switch, for, while and do-while loops, arrays, functions and mini projects. You write the code, Piraki checks it.', pri: '0.9' });
  for (const lesson of PRACTICE) for (const l of LANGS) {
    r.push({ path: `/practice/${l.id}/${lesson.id}`, title: T(`${lesson.title} in ${l.name} — Learn Coding`), desc: cut(`${lesson.title} in ${l.name}, step by step: ${lesson.goal} You write the code, with hints and automatic checks.`), pri: '0.6' });
  }
  r.push({ path: '/learn', title: T('Learn — Hardware & Software, Flowcharts and Pseudocode'), desc: 'Animated lessons with voice: number systems and conversions, binary math, complements, logic gates, Boolean algebra, K-maps, adders, flowcharts and pseudocode — with quizzes.', pri: '0.9' });
  r.push({ path: '/learn/hardware', title: T('Hardware & Software — number systems, logic gates, Boolean algebra, K-maps'), desc: 'Exam cheat codes that solve any base conversion step by step, then binary math, complements, logic gates, Boolean algebra, De Morgan, K-maps and adders — hands-on.', pri: '0.8', course: 'Hardware & Software' });
  r.push({ path: '/learn/flowchart', title: T('Flowcharts — shapes, decisions, loops and exam questions'), desc: 'Learn to draw flowcharts from zero: the shapes, the 3 types, decisions, loops, real exam questions and the mistakes examiners look for.', pri: '0.8', course: 'Flowcharts' });
  r.push({ path: '/learn/pseudocode', title: T('Pseudocode — rules, keywords, IF / WHILE / FOR and examples'), desc: 'Pseudocode made simple: the soft rules, keywords and operators, IF, WHILE and FOR, and 8 classic examples (ATM, prime numbers, FizzBuzz…) next to their flowcharts.', pri: '0.8', course: 'Pseudocode' });
  for (const c of HW_CODES) r.push({ path: `/learn/hardware/${c.id}`, title: T(`${c.title} — exam cheat code, step by step`), desc: cut(`${c.title}: ${c.say || ''}`), pri: '0.7' });
  for (const l of HW_LESSONS) r.push({ path: `/learn/hardware/${l.id}`, title: T(`${l.title} — Hardware & Software lesson`), desc: cut(l.steps && l.steps[0] && l.steps[0].say), pri: '0.6' });
  for (const l of FLOW_LESSONS) r.push({ path: `/learn/flowchart/${l.id}`, title: T(`${en(l.title)} — Flowchart lesson`), desc: cut(en(l.steps && l.steps[0] && l.steps[0].say)), pri: '0.6' });
  for (const l of PSEUDO_LESSONS) r.push({ path: `/learn/pseudocode/${l.id}`, title: T(`${en(l.title)} — Pseudocode lesson`), desc: cut(en(l.intro)), pri: '0.6' });
  for (const c of ['hardware', 'flowchart', 'pseudocode']) {
    const name = { hardware: 'Hardware & Software', flowchart: 'Flowcharts', pseudocode: 'Pseudocode' }[c];
    r.push({ path: `/learn/${c}/quiz`, title: T(`${name} quiz — endless practice questions`), desc: `Practice ${name.toLowerCase()} with endless exam-style questions. Choose how many, get every answer explained.`, pri: '0.5' });
  }
  r.push({ path: '/learn/flowchart/cheat', title: T('Flowchart cheat sheet — everything on one page'), desc: 'All flowchart shapes, rules, patterns and common mistakes on one page — perfect for the night before the exam.', pri: '0.5' });
  r.push({ path: '/learn/hardware/cheat', title: T('Hardware & Software cheat sheet — conversions, gates, Boolean laws'), desc: 'Conversions, complements, gates, Boolean laws, De Morgan and K-map rules on one page — perfect for the night before the exam.', pri: '0.5' });
  return r;
}

let cache = null;
export function metaFor(path) {
  cache = cache || new Map(allRoutes().map((x) => [x.path, x]));
  const p = path.replace(/\/+$/, '') || '/';
  return cache.get(p) || cache.get('/');
}

// In the browser: keep the title, description and share links in step with the page.
export function applyMeta(path) {
  if (typeof document === 'undefined') return;
  const m = metaFor(path);
  document.title = m.title;
  const set = (sel, attr, v) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, v); };
  const url = pageUrl(m.path);
  set('meta[name="description"]', 'content', m.desc);
  set('link[rel="canonical"]', 'href', url);
  set('meta[property="og:title"]', 'content', m.title);
  set('meta[property="og:description"]', 'content', m.desc);
  set('meta[property="og:url"]', 'content', url);
  set('meta[name="twitter:title"]', 'content', m.title);
  set('meta[name="twitter:description"]', 'content', m.desc);
}
