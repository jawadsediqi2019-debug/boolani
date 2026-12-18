// Endless exam-style questions: every question is made fresh with random numbers,
// so Piraki can always give "more questions".
import { label, runAll, clone, ids, pretty } from './flow.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const txt = (s) => ({ en: s });

function options(right, wrongs) {
  const seen = new Set([String(right)]);
  const list = [{ t: String(right), ok: true }];
  for (const w of wrongs) {
    if (list.length >= 4) break;
    const s = String(w);
    if (seen.has(s) || s === 'NaN' || s === 'undefined' || s === '') continue;
    seen.add(s); list.push({ t: s, ok: false });
  }
  return shuffle(list);
}

export const SHAPE_NAMES = {
  terminal: 'Oval (Start / End)',
  io: 'Parallelogram (Input / Output)',
  process: 'Rectangle (Process)',
  decision: 'Diamond (Decision)',
  connector: 'Circle (Connector)',
  predefined: 'Double-sided box (Sub-process)',
};
const SHAPE_USE = {
  terminal: 'starts or stops the flowchart',
  io: 'talks to the user: takes data in or gives results out',
  process: 'does the math and background work',
  decision: 'checks a condition and splits the flow into Yes / No',
  connector: 'joins parts of a chart that continue elsewhere',
  predefined: 'is a step explained in another flowchart',
};
const MAIN4 = ['terminal', 'io', 'process', 'decision'];

const ACTIONS = [
  ['io', 'Ask the user to enter the battery level'], ['io', 'Display "Battery too low. Do not start."'], ['io', 'Take n value from the user'],
  ['io', 'Show the total price'], ['io', 'Read the student\'s three grades'], ['io', 'Print the sum'],
  ['process', 'sum ← sum + i * i'], ['process', 'area ← length * width'], ['process', 'Add 1 to the counter'],
  ['process', 'avg ← total / 3'], ['process', 'Set count to 0'], ['process', 'fact ← fact * i'],
  ['decision', 'Is the battery level less than 1%?'], ['decision', 'Is i <= n?'], ['decision', 'Is the password correct?'],
  ['decision', 'Is n MOD 2 = 0?'], ['decision', 'Is sensor_value > max_limit?'],
  ['terminal', 'The beginning of the algorithm'], ['terminal', 'End the program'],
];

const RULES = [
  [true, 'A decision (diamond) has two exits: Yes and No.', 'Correct: one question, two possible answers.'],
  [false, 'Input is drawn as a rectangle.', 'No — input and output use the parallelogram.'],
  [true, 'A flowchart has exactly one Start.', 'Yes — there is one way in.'],
  [false, 'An arrow can come OUT of the End shape.', 'No — End is the last shape.'],
  [true, 'In "x ← x + 1", the arrow means "store the result in x".', 'Right: it is an assignment, not an equation.'],
  [false, 'A loop does not need a step like i ← i + 1.', 'Without a step the condition never changes and the loop never ends.'],
  [true, 'To add numbers in a loop, the total should start at 0.', 'Yes — 0 is the "empty" starting value for adding.'],
  [false, 'To multiply numbers in a loop (factorial), the result should start at 0.', 'No — start at 1. Anything × 0 = 0.'],
  [true, '7 MOD 2 = 1', '7 ÷ 2 = 3, remainder 1.'],
  [false, '10 MOD 3 = 3', '10 ÷ 3 = 3 remainder 1, so 10 MOD 3 = 1.'],
  [true, 'A linear flowchart has no conditions and no loops.', 'Right: input → calculation → output.'],
  [false, 'A cyclic flowchart never uses a diamond.', 'Loops need a diamond to decide when to stop.'],
  [true, 'In an IF / ELSE IF chain, the strictest condition should come first.', 'Otherwise a bigger value can be caught by a weaker condition (FizzBuzz, grades).'],
  [true, '"1% or higher" means >= 1.', '"or higher" includes the number itself.'],
  [false, '"less than 5" means <= 5.', '"less than 5" is < 5; 5 itself is not included.'],
];

const TYPES = { linear: 'Linear (sequential)', cond: 'Logical (conditional)', cyclic: 'Cyclic (iterative)' };

// ---------------------------------------------------------------- random programs
function progCalc() {
  const op = pick(['+', '-', '*']);
  const a = rnd(2, 12), b = rnd(2, 9);
  const prog = [{ k: 'start' }, { k: 'input', vars: ['a', 'b'] }, { k: 'set', v: 'r', e: `a ${op} b` }, { k: 'set', v: 'r', e: 'r * 2' }, { k: 'output', items: ['r'] }, { k: 'end' }];
  const calc = (o) => (o === '+' ? a + b : o === '-' ? a - b : a * b);
  const good = calc(op) * 2;
  return { prog, inputs: [a, b], wrongs: [calc(op), calc(op === '+' ? '*' : '+') * 2, good + 2, a + b * 2], why: 'calc', type: 'linear' };
}
function progIf() {
  const k = rnd(10, 50);
  const x = pick([k - rnd(1, 9), k + rnd(1, 9), k]);
  const cmp = pick(['>', '>=', '<']);
  const prog = [{ k: 'start' }, { k: 'input', vars: ['x'] }, { k: 'if', c: `x ${cmp} ${k}`, yes: [{ k: 'output', items: [txt('Yes path')] }], no: [{ k: 'output', items: [txt('No path')] }] }, { k: 'end' }];
  return { prog, inputs: [x], why: 'if', type: 'cond' };
}
function progBattery() {
  const lim = pick([1, 5, 10, 20]);
  const x = pick([lim - 1, lim, lim + rnd(1, 30), 0]);
  const prog = [{ k: 'start' }, { k: 'input', vars: ['level'] }, { k: 'if', c: `level < ${lim}`, yes: [{ k: 'output', items: [txt('Too low')] }], no: [{ k: 'output', items: [txt('Starting')] }] }, { k: 'end' }];
  return { prog, inputs: [Math.max(0, x)], why: 'boundary', type: 'cond' };
}
function progEven() {
  const n = rnd(3, 40);
  const prog = [{ k: 'start' }, { k: 'input', vars: ['n'] }, { k: 'if', c: 'n % 2 == 0', yes: [{ k: 'output', items: [txt('Even')] }], no: [{ k: 'output', items: [txt('Odd')] }] }, { k: 'end' }];
  return { prog, inputs: [n], why: 'mod', type: 'cond' };
}
function progLoop() {
  const s = rnd(1, 3), step = pick([1, 2, 3]), e = s + step * rnd(2, 4) + pick([0, 1]);
  const prog = [{ k: 'start' }, { k: 'set', v: 'i', e: String(s) }, { k: 'while', c: `i <= ${e}`, body: [{ k: 'output', items: ['i'] }, { k: 'set', v: 'i', e: `i + ${step}` }] }, { k: 'end' }];
  return { prog, inputs: [], why: 'loop', seq: true, type: 'cyclic' };
}
function progSum() {
  const n = rnd(3, 5);
  const kind = pick(['sum', 'sq', 'fact', 'sum']);
  const body = { sum: 's + i', sq: 's + i * i', fact: 's * i' }[kind];
  const prog = [{ k: 'start' }, { k: 'input', vars: ['n'] }, { k: 'set', many: [['s', kind === 'fact' ? '1' : '0'], ['i', '1']] }, { k: 'while', c: 'i <= n', body: [{ k: 'set', v: 's', e: body }, { k: 'set', v: 'i', e: 'i + 1' }] }, { k: 'output', items: ['s'] }, { k: 'end' }];
  const sum = (n * (n + 1)) / 2, sq = (n * (n + 1) * (2 * n + 1)) / 6;
  let f = 1; for (let i = 2; i <= n; i++) f *= i;
  return { prog, inputs: [n], wrongs: [sum, sq, f, sum - n, sq - n * n, f / n], why: kind, type: 'cyclic' };
}
function progDouble() {
  const lim = rnd(10, 60);
  const prog = [{ k: 'start' }, { k: 'set', v: 'x', e: '1' }, { k: 'while', c: `x < ${lim}`, body: [{ k: 'set', v: 'x', e: 'x * 2' }] }, { k: 'output', items: ['x'] }, { k: 'end' }];
  return { prog, inputs: [], why: 'double', type: 'cyclic' };
}
function progMax() {
  const a = rnd(1, 20), b = rnd(1, 20);
  const prog = [{ k: 'start' }, { k: 'input', vars: ['a', 'b'] }, { k: 'if', c: 'a > b', yes: [{ k: 'set', v: 'max', e: 'a' }], no: [{ k: 'set', v: 'max', e: 'b' }] }, { k: 'output', items: ['max'] }, { k: 'end' }];
  return { prog, inputs: [a, b], wrongs: [Math.min(a, b), a + b], why: 'if', type: 'cond' };
}
const PROG_GENS = [progCalc, progIf, progBattery, progEven, progLoop, progSum, progSum, progDouble, progMax];

const WHY = {
  calc: 'Follow the boxes in order. Each ← stores a NEW value in the variable.',
  if: 'Put the real numbers into the question, decide Yes or No, then follow only that arrow.',
  boundary: 'Check the boundary carefully: "<" does NOT include the number itself.',
  mod: 'MOD is the remainder: even numbers give remainder 0 when divided by 2.',
  loop: 'Make a trace table: check the condition, print, then change i. Stop when the condition becomes No.',
  sum: 's starts at 0 and adds 1, 2, 3 … up to n.',
  sq: 's starts at 0 and adds 1², 2², 3² … up to n² (sum of squares).',
  fact: 's starts at 1 and is multiplied by 1, 2, 3 … up to n (factorial).',
  double: 'x doubles each round: 1, 2, 4, 8, 16 … The loop stops as soon as x is NOT smaller than the limit.',
};

function outWrongs(g, res) {
  const right = res.out.join(', ');
  const w = [];
  if (g.seq) {
    const nums = res.out.map(Number);
    const last = nums[nums.length - 1], first = nums[0];
    const st = nums.length > 1 ? nums[1] - nums[0] : 1;
    w.push([...nums, last + st].join(', '), nums.slice(0, -1).join(', ') || String(first + st), nums.slice(1).concat(last + st).join(', '), [...nums].reverse().join(', '));
  } else if (g.wrongs) w.push(...g.wrongs);
  else {
    const v = Number(right);
    if (!Number.isNaN(v)) w.push(v + 1, v - 1, v * 2, v + 2);
  }
  return { right, w };
}
function walk(ops, fn) { for (const op of ops) { fn(op); for (const k of ['yes', 'no', 'body']) if (op[k]) walk(op[k], fn); } }

function traceQ(mode) {
  const g = pick(PROG_GENS)();
  const prog = ids(clone(g.prog), 'q');
  const res = runAll(prog, g.inputs.slice());
  const { right, w } = outWrongs(g, res);
  const extra = [];
  walk(prog, (op) => { if (op.k === 'output') for (const it of op.items) if (typeof it === 'object') extra.push(it.en); });
  return {
    tag: mode === 'pseudo' ? 'pseudo' : 'read',
    prompt: `${g.inputs.length ? `Input: ${g.inputs.join(', ')}. ` : ''}What does it print?`,
    chart: mode === 'chart' ? prog : null,
    pseudo: mode === 'pseudo' ? prog : null,
    options: options(right, [...extra, ...w]),
    explain: WHY[g.why] || WHY.calc,
  };
}

// "Which box goes inside the loop?" — the sum-of-squares skill
const LOOP_TASKS = [
  { q: 'the sum of squares 1² + 2² + … + n²', right: 'sum ← sum + i * i', start: '0', why: 'Each round adds i², which is i * i. Everything else stays like "sum from 1 to n".' },
  { q: 'the sum 1 + 2 + … + n', right: 'sum ← sum + i', start: '0', why: 'Each round adds the counter i.' },
  { q: 'the sum of cubes 1³ + 2³ + … + n³', right: 'sum ← sum + i * i * i', start: '0', why: 'i³ = i * i * i.' },
  { q: 'n! = 1 × 2 × … × n (factorial)', right: 'sum ← sum * i', start: '1', why: 'Factorial multiplies, and must start at 1.' },
  { q: 'the sum of the doubles 2 + 4 + … + 2n', right: 'sum ← sum + 2 * i', start: '0', why: 'Each round adds 2 × i.' },
  { q: 'the sum 1 + 1/2 + 1/3 + … + 1/n', right: 'sum ← sum + 1 / i', start: '0', why: 'Each round adds 1 divided by i.' },
];
const LOOP_WRONGS = ['sum ← sum + i', 'sum ← sum + i * i', 'sum ← i * i', 'sum ← sum * i', 'sum ← sum + n * n', 'sum ← sum + i * i * i', 'i ← i + 1', 'sum ← sum + 2 * i'];

const CONDS = [
  ['less than', '<', (k) => [`level <= ${k}`, `level > ${k}`, `level >= ${k}`]],
  ['or higher', '>=', (k) => [`level > ${k}`, `level < ${k}`, `level <= ${k}`]],
  ['more than', '>', (k) => [`level >= ${k}`, `level < ${k}`, `level = ${k}`]],
  ['or less', '<=', (k) => [`level < ${k}`, `level >= ${k}`, `level > ${k}`]],
];

const Q = {
  // --- flowchart ---
  shapeName() {
    const k = pick(Object.keys(SHAPE_NAMES));
    return { tag: 'shapes', prompt: 'What is this shape called, and what is it for?', shape: k,
      options: options(SHAPE_NAMES[k], shuffle(Object.keys(SHAPE_NAMES).filter((x) => x !== k)).map((x) => SHAPE_NAMES[x])),
      explain: `${SHAPE_NAMES[k]}: ${SHAPE_USE[k]}.` };
  },
  shapeFor() {
    const [k, act] = pick(ACTIONS);
    return { tag: 'shapes', prompt: `Which shape do you use for: “${act}”?`,
      options: options(SHAPE_NAMES[k], shuffle(MAIN4.filter((x) => x !== k)).map((x) => SHAPE_NAMES[x])),
      explain: `${SHAPE_NAMES[k]} — it ${SHAPE_USE[k]}.` };
  },
  rule() {
    const [ok, text, why] = pick(RULES);
    return { tag: 'rules', prompt: `True or false? “${text}”`, options: [{ t: 'True', ok }, { t: 'False', ok: !ok }], explain: why };
  },
  type() {
    const g = pick([progCalc, progMax, progEven, progLoop, progSum, progDouble, progBattery])();
    const prog = ids(clone(g.prog), 'q');
    return { tag: 'types', prompt: 'Which type of flowchart is this?', chart: prog,
      options: options(TYPES[g.type], Object.values(TYPES)),
      explain: g.type === 'linear' ? 'Only input → process → output, no diamond: LINEAR.' : g.type === 'cond' ? 'There is a decision but nothing repeats: CONDITIONAL.' : 'An arrow goes back up, so steps repeat: CYCLIC.' };
  },
  traceChart() { return traceQ('chart'); },
  loopBox() {
    const task = pick(LOOP_TASKS);
    const prog = ids([{ k: 'start' }, { k: 'input', vars: ['n'] }, { k: 'set', many: [['sum', task.start], ['i', '1']] }, { k: 'while', c: 'i <= n', body: [{ k: 'proc', id: 'h', text: '?' }, { k: 'set', v: 'i', e: 'i + 1' }] }, { k: 'output', items: ['sum'] }, { k: 'end' }], 'q');
    return { tag: 'loops', prompt: `This flowchart should calculate ${task.q}. What goes in the "?" box?`, chart: prog, hide: 'h',
      options: options(task.right, shuffle(LOOP_WRONGS.filter((w) => w !== task.right))), explain: `${task.why} The loop stays the same — only this box changes.` };
  },
  startValue() {
    const kind = pick(['add', 'mul', 'count']);
    const map = { add: ['adding numbers (a sum)', '0', 'Adding starts from 0 (empty).'], mul: ['multiplying numbers (a factorial)', '1', 'Multiplying must start from 1 — anything × 0 is 0.'], count: ['counting from 1 to n', '1', 'The counter starts at the first number we want: 1.'] };
    const [what, right, why] = map[kind];
    return { tag: 'loops', prompt: `Before a loop for ${what}, what is the starting value?`, options: options(right, ['0', '1', 'n', 'nothing — no start value is needed']), explain: why };
  },
  condWords() {
    const k = pick([1, 5, 10, 18, 50]);
    const [words, sign, wr] = pick(CONDS);
    const phrase = words === 'less than' ? `is less than ${k}` : words === 'more than' ? `is more than ${k}` : `is ${k} ${words}`;
    return { tag: 'conditions', prompt: `The question says: “if the level ${phrase} …”. Which diamond is right?`,
      options: options(`Is level ${sign} ${k}?`, wr(k).map((x) => `Is ${x}?`)),
      explain: '"less than" → <, "more than" → >, "or higher / at least" → >=, "or less / at most" → <=.' };
  },
  loopCount() {
    const s = rnd(0, 3), step = pick([1, 1, 2]), e = s + step * rnd(2, 5) + pick([0, 0, 1]);
    const cmp = pick(['<=', '<']);
    const prog = ids([{ k: 'start' }, { k: 'set', v: 'i', e: String(s) }, { k: 'while', c: `i ${cmp} ${e}`, body: [{ k: 'output', items: ['i'] }, { k: 'set', v: 'i', e: `i + ${step}` }] }, { k: 'end' }], 'q');
    const res = runAll(prog, []);
    const n = res.out.length;
    return { tag: 'loops', prompt: 'How many times does the loop print i?', chart: prog,
      options: options(n, [n + 1, n - 1, n + 2, e]), explain: `It prints: ${res.out.join(', ')}. ${WHY.loop}` };
  },
  missing() {
    const kind = pick(['inc', 'zero', 'cond']);
    let prog, right, wrongs, why, goal;
    if (kind === 'inc') {
      prog = [{ k: 'start' }, { k: 'set', v: 'i', e: '1' }, { k: 'while', c: 'i <= 10', body: [{ k: 'output', items: ['i'] }, { k: 'proc', id: 'h', text: '?' }] }, { k: 'end' }];
      right = 'i ← i + 1'; wrongs = ['i ← 1', 'i ← i - 1', 'Print i', 'i ← 10']; why = 'Without i ← i + 1 the loop never ends.'; goal = 'print 1 to 10';
    } else if (kind === 'zero') {
      prog = [{ k: 'start' }, { k: 'input', vars: ['n'] }, { k: 'proc', id: 'h', text: '?' }, { k: 'while', c: 'i <= n', body: [{ k: 'set', v: 'sum', e: 'sum + i' }, { k: 'set', v: 'i', e: 'i + 1' }] }, { k: 'output', items: ['sum'] }, { k: 'end' }];
      right = 'sum ← 0\ni ← 1'; wrongs = ['sum ← n\ni ← 1', 'sum ← 1\ni ← 0', 'i ← 1', 'Input sum']; why = 'Both the total (0) and the counter (1) need a start value before the loop.'; goal = 'add 1 + 2 + … + n';
    } else {
      const lim = rnd(5, 9);
      prog = [{ k: 'start' }, { k: 'set', v: 'i', e: '1' }, { k: 'while', id: 'h', c: `i <= ${lim}`, text: '?', body: [{ k: 'output', items: ['i'] }, { k: 'set', v: 'i', e: 'i + 1' }] }, { k: 'end' }];
      right = `Is i <= ${lim}?`; wrongs = [`Is i >= ${lim}?`, `i ← ${lim}`, 'Is i <= 0?', `Is i > ${lim}?`]; why = `To print 1 to ${lim}, keep going while i <= ${lim}.`; goal = `print 1 to ${lim}`;
    }
    ids(prog, 'q');
    return { tag: 'loops', prompt: `This flowchart should ${goal}. What goes in the "?" shape?`, chart: prog, hide: 'h',
      options: options(right.replace('\n', ',  '), wrongs.map((w) => w.replace('\n', ',  '))), explain: why };
  },
  wrongShape() {
    const base = pick([
      () => [{ k: 'start' }, { k: 'input', vars: ['length', 'width'] }, { k: 'set', v: 'area', e: 'length * width' }, { k: 'output', items: ['area'] }, { k: 'end' }],
      () => [{ k: 'start' }, { k: 'input', vars: ['batteryLevel'] }, { k: 'if', c: 'batteryLevel < 1', yes: [{ k: 'output', items: [txt('Too low')] }], no: [{ k: 'output', items: [txt('Starting')] }] }, { k: 'end' }],
      () => [{ k: 'start' }, { k: 'input', vars: ['celsius'] }, { k: 'set', v: 'f', e: 'celsius * 9.0 / 5.0 + 32' }, { k: 'output', items: ['f'] }, { k: 'end' }],
    ])();
    ids(base, 'q');
    const cands = [];
    for (const op of base) if (['input', 'set', 'output', 'if'].includes(op.k)) cands.push(op);
    const victim = pick(cands);
    victim.shape = { input: 'process', output: 'process', set: pick(['io', 'decision']), if: 'process' }[victim.k];
    const rightShape = { input: 'io', output: 'io', set: 'process', if: 'decision' }[victim.k];
    return { tag: 'shapes', prompt: 'One shape in this flowchart is WRONG. Which step?', chart: base,
      options: shuffle(cands.map((op) => ({ t: label(op), ok: op === victim }))), explain: `“${label(victim)}” must be a ${SHAPE_NAMES[rightShape]}.` };
  },
  // --- pseudocode ---
  keyword() {
    const items = [
      ['gets a value from the user', 'INPUT'], ['shows something on the screen', 'PRINT'], ['runs lines only if a condition is true', 'IF … THEN'],
      ['repeats lines as long as a condition is true', 'WHILE … DO'], ['closes an IF block', 'END IF'], ['repeats lines a fixed number of times with a counter', 'FOR … TO'],
      ['checks another condition when the first IF was false', 'ELSE IF'], ['gives the remainder of a division', 'MOD'], ['is true only when BOTH conditions are true', 'AND'],
    ];
    const [desc, k] = pick(items);
    return { tag: 'pseudo', prompt: `Which keyword ${desc}?`, options: options(k, shuffle(items.map((x) => x[1]).filter((x) => x !== k))), explain: `${k} — ${desc}.` };
  },
  tracePseudo() { return traceQ('pseudo'); },
  softRules() {
    const items = [
      ['Which line follows the pseudocode rules?', 'PRINT "Hello"', ['printf("Hello");', 'System.out.println("Hello")', 'print "hello"'], 'Use plain UPPERCASE keywords, never syntax from a real language like printf or System.out.println.'],
      ['Which variable name follows the soft rules?', 'playerScore', ['PLAYERSCORE', 'player score', 'PlayerScore()'], 'Variables are camelCase, so they look different from UPPERCASE keywords.'],
      ['How must an IF block be closed?', 'END IF', ['}', 'STOP', 'nothing — indentation is enough'], 'Every control structure is closed explicitly: IF … END IF, WHILE … END WHILE.'],
      ['How do you show which lines are inside a loop?', 'Indent them (about 3 spaces)', ['Put them in { }', 'Write them in UPPERCASE', 'Number them'], 'Pseudocode has no braces, so indentation shows the scope.'],
      ['Which is correct pseudocode?', 'INPUT a\nINPUT b', ['INPUT a; INPUT b; sum = a + b', 'a = input()', 'cin >> a >> b;'], 'One statement per line, no language-specific syntax.'],
      ['In many languages 9 / 5 gives…', '1 (integer division)', ['1.8', '9.5', '0'], 'Write 9.0 / 5.0 to keep the decimals — a trap from the C-to-F example.'],
    ];
    const [q, right, wrongs, why] = pick(items);
    return { tag: 'pseudo', prompt: q, options: options(right.replace('\n', ' / '), wrongs), explain: why };
  },
  pseudoTrap() {
    const items = [
      ['FizzBuzz: which condition must be checked FIRST?', '(i MOD 3 == 0) AND (i MOD 5 == 0)', ['i MOD 3 == 0', 'i MOD 5 == 0', 'i == 15'], 'Check the strictest condition first, otherwise 15 prints "Fizz".'],
      ['Maximum of a sequence: what should max start with?', 'the first number entered', ['0', '-1', '100'], 'Starting at 0 fails when all numbers are negative.'],
      ['Guess the number: where must the second INPUT guess go?', 'at the end, inside the loop', ['before the loop only', 'after END WHILE', 'it is not needed'], 'Without a new guess inside the loop, the condition never changes.'],
      ['Prime checker: when can you print "Prime"?', 'only after the loop has finished', ['as soon as one i does not divide num', 'before the loop', 'inside the loop'], 'Prime is only proven after checking every divisor.'],
      ['ATM: what must be checked first?', 'amount <= 0', ['amount > balance', 'balance > 0', 'nothing'], 'Validate the input first, or -500 adds money to the account.'],
      ['Second largest: when a new highest is found, what comes first?', 'second = highest', ['highest = num', 'second = num', 'highest = second'], 'Hand the old maximum to second BEFORE overwriting it.'],
    ];
    const [q, right, wrongs, why] = pick(items);
    return { tag: 'pseudo', prompt: q, options: options(right, wrongs), explain: why };
  },
  lineShape() {
    const lines = [['io', 'INPUT x'], ['io', 'PRINT total'], ['process', 'total = total + x'], ['decision', 'IF x > 5 THEN'], ['decision', 'WHILE i <= 10 DO'], ['terminal', 'BEGIN'], ['process', 'count = 0'], ['decision', 'FOR i = 1 TO n']];
    const [k, ln] = pick(lines);
    return { tag: 'pseudo', prompt: `In a flowchart, which shape is this line?   ${ln}`,
      options: options(SHAPE_NAMES[k], shuffle(MAIN4.filter((x) => x !== k)).map((x) => SHAPE_NAMES[x])), explain: `${SHAPE_NAMES[k]} — it ${SHAPE_USE[k]}.` };
  },
};

export const TOPICS = {
  flow: [
    { id: 'all', name: 'Everything' }, { id: 'shapes', name: 'Shapes' }, { id: 'types', name: 'Flowchart types' },
    { id: 'conditions', name: 'Conditions' }, { id: 'loops', name: 'Loops' }, { id: 'read', name: 'Read the chart' }, { id: 'rules', name: 'Rules' },
  ],
  pseudo: [{ id: 'all', name: 'Everything' }, { id: 'rules', name: 'Rules & keywords' }, { id: 'read', name: 'What does it print?' }, { id: 'traps', name: 'Example traps' }],
};
const MAKERS = {
  flow: { shapes: ['shapeName', 'shapeFor', 'wrongShape'], types: ['type'], conditions: ['condWords', 'traceChart'], loops: ['loopBox', 'loopBox', 'startValue', 'loopCount', 'missing'], read: ['traceChart'], rules: ['rule'] },
  pseudo: { rules: ['keyword', 'softRules', 'lineShape'], read: ['tracePseudo'], traps: ['pseudoTrap'] },
};

let lastKey = '';
export function makeQuestion(course, topic) {
  const table = MAKERS[course];
  const pool = topic === 'all' || !table[topic] ? Object.values(table).flat() : table[topic];
  for (let tries = 0; tries < 8; tries++) {
    const q = Q[pick(pool)]();
    const key = q.prompt + q.options.map((o) => o.t).join('|');
    if (key === lastKey) continue;
    lastKey = key;
    return q;
  }
  return Q[pick(pool)]();
}

export { pretty };
