// Developer self-test (only loads with ?selftest): every answer must pass, every starter must fail.
import { PRACTICE } from './lessons.js';
import { answerFor, starterFor } from './index.js';
import { runOnce, compare, checkMust } from './check.js';

function transcript(engines, lang, code, inputs) {
  return new Promise((resolve) => {
    const parts = []; let used = 0;
    const push = (o) => { const last = parts[parts.length - 1]; if (last && last.o !== undefined && o.o !== undefined) last.o += o.o; else parts.push(o); };
    engines.run(lang, code, {
      onStatus() {}, onProblems() {},
      onOutput: (t, s) => { if (s !== 'err') push({ o: t }); },
      onNeedInput: () => { if (used < inputs.length) { const v = inputs[used++]; push({ i: v }); setTimeout(() => engines.sendInput(v), 0); } else setTimeout(() => engines.stop(true), 0); },
      onExit: () => resolve(parts),
    });
  });
}

export async function selftest(engines, lang, { starters = true, only = null, demos = false } = {}) {
  await engines.warm(lang).catch(() => {});
  const bad = []; let runs = 0;
  const out = {};
  for (const L of PRACTICE) {
    if (only && !only.includes(L.id)) continue;
    for (let k = 1; k <= L.steps.length; k++) {
      const st = L.steps[k - 1];
      const code = answerFor(lang, L, k);
      const m = checkMust(code, lang, st.must);
      if (m) bad.push({ id: L.id, k, what: 'answer fails must', m });
      for (const [ti, test] of st.tests.entries()) {
        const r = await runOnce(engines, lang, code, test.in); runs++;
        const c = compare(r.out, test);
        if (r.info.blocked || r.info.crashed || r.info.endless || r.wantedMore || r.used < test.in.length || !c.ok) {
          bad.push({ id: L.id, k, ti, what: 'answer fails test', info: r.info, c, used: r.used, wantedMore: r.wantedMore, out: r.out.slice(-400), problems: r.problems.map((p) => p.id + ':' + (p.raw || '') + '@' + p.line), code });
          break;
        }
      }
      if (starters) {
        const sc = starterFor(lang, L, k);
        let failed = !!checkMust(sc, lang, st.must);
        let blocked = false;
        if (!failed) {
          for (const test of st.tests) {
            const r = await runOnce(engines, lang, sc, test.in); runs++;
            if (r.info.blocked) { blocked = true; failed = true; break; }
            if (r.info.crashed || r.info.endless || r.wantedMore || r.used < test.in.length || !compare(r.out, test).ok) { failed = true; break; }
          }
        }
        if (!failed) bad.push({ id: L.id, k, what: 'starter already passes' });
        if (blocked) bad.push({ id: L.id, k, what: 'starter does not compile', code: sc, warnOnly: true });
      }
    }
    if (demos) out[L.id] = await transcript(engines, lang, answerFor(lang, L, L.steps.length), L.demo || []);
  }
  return { bad, runs, demos: out };
}
