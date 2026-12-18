// The example programs used by the lessons. Flowcharts AND pseudocode are made from them.
// Most come straight from the class slides and exam questions.

const S = (id = 's') => ({ k: 'start', id });
const E = (id = 'e') => ({ k: 'end', id });
const P = (id, ...items) => ({ k: 'output', id, items });   // Print …   (text in {t:"…"}? use objects below)
const txt = (s) => ({ en: s });                                // a piece of text inside Print

export const PROGRAMS = {
  // ----------------------------------------------------------- basics
  tea: [
    S(),
    { k: 'proc', id: 'p1', text: 'Boil water' },
    { k: 'proc', id: 'p2', text: 'Put coffee in the cup' },
    { k: 'proc', id: 'p3', text: 'Pour the hot water' },
    { k: 'proc', id: 'p4', text: 'Stir' },
    E(),
  ],
  // ----------------------------------------------------------- linear (sequential)
  area: [
    S(),
    { k: 'input', id: 'in', vars: ['length', 'width'] },
    { k: 'set', id: 'calc', v: 'area', e: 'length * width' },
    P('out', 'area'),
    E(),
  ],
  circle: [
    S(),
    { k: 'input', id: 'in', vars: ['r'] },
    { k: 'set', id: 'c', v: 'circumference', e: '2 * 3.14 * r' },
    { k: 'set', id: 'a', v: 'area', e: '3.14 * r * r' },
    P('o1', txt('Circumference:'), 'circumference'),
    P('o2', txt('Area:'), 'area'),
    E(),
  ],
  ctof: [
    S(),
    { k: 'input', id: 'in', vars: ['celsius'] },
    { k: 'set', id: 'calc', v: 'fahrenheit', e: '(celsius * 9.0 / 5.0) + 32' },
    P('out', txt('Fahrenheit:'), 'fahrenheit'),
    E(),
  ],
  avg3: [
    S(),
    { k: 'input', id: 'in', vars: ['g1', 'g2', 'g3'] },
    { k: 'set', id: 'calc', v: 'avg', e: '(g1 + g2 + g3) / 3' },
    P('out', txt('Average:'), 'avg'),
    E(),
  ],
  // ----------------------------------------------------------- conditional
  max2: [
    S(),
    { k: 'input', id: 'in', vars: ['a', 'b'] },
    { k: 'if', id: 'd', c: 'a > b', yes: [{ k: 'set', id: 'ma', v: 'max', e: 'a' }], no: [{ k: 'set', id: 'mb', v: 'max', e: 'b' }] },
    P('out', 'max'),
    E(),
  ],
  battery: [
    S(),
    { k: 'input', id: 'in', vars: ['batteryLevel'] },
    { k: 'if', id: 'd', c: 'batteryLevel < 1',
      yes: [P('low', txt('Battery too low. Do not start.'))],
      no: [P('ok', txt('Battery sufficient. System starting.'))] },
    E(),
  ],
  evenOdd: [
    S(),
    { k: 'input', id: 'in', vars: ['n'] },
    { k: 'if', id: 'd', c: 'n % 2 == 0', yes: [P('even', txt('Even'))], no: [P('odd', txt('Odd'))] },
    E(),
  ],
  grade: [
    S(),
    { k: 'input', id: 'in', vars: ['score'] },
    { k: 'if', id: 'd1', c: 'score >= 90', yes: [P('g1', txt('HighScore!'))], no: [
      { k: 'if', id: 'd2', c: 'score >= 50', yes: [P('g2', txt('Avg.'))], no: [P('g3', txt('Try Again.'))] },
    ] },
    E(),
  ],
  max3: [
    S(),
    { k: 'input', id: 'in', vars: ['a', 'b', 'c'] },
    { k: 'set', id: 'm', v: 'max', e: 'a' },
    { k: 'if', id: 'd1', c: 'b > max', yes: [{ k: 'set', id: 'mb', v: 'max', e: 'b' }] },
    { k: 'if', id: 'd2', c: 'c > max', yes: [{ k: 'set', id: 'mc', v: 'max', e: 'c' }] },
    P('out', 'max'),
    E(),
  ],
  max3nested: [
    S(),
    { k: 'input', id: 'in', vars: ['a', 'b', 'c'] },
    { k: 'if', id: 'd1', c: 'a > b',
      yes: [{ k: 'if', id: 'd2', c: 'a > c', yes: [P('pa', txt('a is largest'))], no: [P('pc1', txt('c is largest'))] }],
      no: [{ k: 'if', id: 'd3', c: 'b > c', yes: [P('pb', txt('b is largest'))], no: [P('pc2', txt('c is largest'))] }] },
    E(),
  ],
  // ----------------------------------------------------------- cyclic (loops)
  count5: [
    S(),
    { k: 'set', id: 'init', v: 'i', e: '1' },
    { k: 'while', id: 'd', c: 'i <= 5', body: [
      P('out', 'i'),
      { k: 'set', id: 'inc', v: 'i', e: 'i + 1' },
    ] },
    E(),
  ],
  word100: [
    S(),
    { k: 'input', id: 'in', vars: ['word'] },
    { k: 'set', id: 'init', v: 'count', e: '1' },
    { k: 'while', id: 'd', c: 'count <= 100', body: [
      P('out', 'word'),
      { k: 'set', id: 'inc', v: 'count', e: 'count + 1' },
    ] },
    E(),
  ],
  sumN: [
    S(),
    { k: 'input', id: 'in', vars: ['n'] },
    { k: 'set', id: 'init', many: [['sum', '0'], ['i', '1']] },
    { k: 'while', id: 'd', c: 'i <= n', body: [
      { k: 'set', id: 'add', v: 'sum', e: 'sum + i' },
      { k: 'set', id: 'inc', v: 'i', e: 'i + 1' },
    ] },
    P('out', 'sum'),
    E(),
  ],
  sumSquares: [
    S(),
    { k: 'input', id: 'in', vars: ['n'] },
    { k: 'set', id: 'init', many: [['sum', '0'], ['i', '1']] },
    { k: 'while', id: 'd', c: 'i <= n', body: [
      { k: 'set', id: 'add', v: 'sum', e: 'sum + i * i' },
      { k: 'set', id: 'inc', v: 'i', e: 'i + 1' },
    ] },
    P('out', 'sum'),
    E(),
  ],
  factorial: [
    S(),
    { k: 'input', id: 'in', vars: ['n'] },
    { k: 'set', id: 'init', many: [['fact', '1'], ['i', '1']] },
    { k: 'while', id: 'd', c: 'i <= n', body: [
      { k: 'set', id: 'mul', v: 'fact', e: 'fact * i' },
      { k: 'set', id: 'inc', v: 'i', e: 'i + 1' },
    ] },
    P('out', 'fact'),
    E(),
  ],
  sumEven: [
    S(),
    { k: 'input', id: 'in', vars: ['n'] },
    { k: 'set', id: 'init', many: [['sum', '0'], ['i', '2']] },
    { k: 'while', id: 'd', c: 'i <= n', body: [
      { k: 'set', id: 'add', v: 'sum', e: 'sum + i' },
      { k: 'set', id: 'inc', v: 'i', e: 'i + 2' },
    ] },
    P('out', 'sum'),
    E(),
  ],
  avgN: [
    S(),
    { k: 'input', id: 'in', vars: ['n'] },
    { k: 'set', id: 'init', many: [['sum', '0'], ['i', '1']] },
    { k: 'while', id: 'd', c: 'i <= n', body: [
      { k: 'input', id: 'num', vars: ['grade'] },
      { k: 'set', id: 'add', v: 'sum', e: 'sum + grade' },
      { k: 'set', id: 'inc', v: 'i', e: 'i + 1' },
    ] },
    { k: 'set', id: 'avg', v: 'avg', e: 'sum / n' },
    P('out', txt('Class average:'), 'avg'),
    E(),
  ],
  sensorBad: [
    S(),
    { k: 'repeat', id: 'd', until: 'sensorValue > maxLimit', body: [
      { k: 'set', id: 'lim', v: 'maxLimit', e: '100' },
      { k: 'input', id: 'in', vars: ['sensorValue'] },
    ] },
    { k: 'proc', id: 'alarm', text: 'Trigger alarm', ptext: 'PRINT "ALARM!"' },
    E(),
  ],
  sensor: [
    S(),
    { k: 'set', id: 'lim', v: 'maxLimit', e: '100' },
    { k: 'repeat', id: 'd', until: 'sensorValue > maxLimit', body: [
      { k: 'input', id: 'in', vars: ['sensorValue'] },
    ] },
    { k: 'proc', id: 'alarm', text: 'Trigger alarm', ptext: 'PRINT "ALARM!"' },
    E(),
  ],
  guess: [
    S(),
    { k: 'set', id: 'sec', v: 'secret', e: '42' },
    { k: 'input', id: 'in1', vars: ['guess'] },
    { k: 'while', id: 'd', c: 'guess != secret', body: [
      { k: 'if', id: 'd2', c: 'guess > secret', yes: [P('hi', txt('Too high!'))], no: [P('lo', txt('Too low!'))] },
      { k: 'input', id: 'in2', vars: ['guess'] },
    ] },
    P('ok', txt('Correct!')),
    E(),
  ],
  // ----------------------------------------------------------- mistakes lesson
  badShape: [
    S(),
    { k: 'input', id: 'in', vars: ['length', 'width'], shape: 'process' },
    { k: 'set', id: 'calc', v: 'area', e: 'length * width' },
    P('out', 'area'),
    E(),
  ],
  badDecision: [
    S(),
    { k: 'input', id: 'in', vars: ['age'] },
    { k: 'if', id: 'd', c: 'age >= 18', shape: 'process', yes: [P('y', txt('Adult'))], no: [P('n', txt('Child'))] },
    E(),
  ],
  goodDecision: [
    S(),
    { k: 'input', id: 'in', vars: ['age'] },
    { k: 'if', id: 'd', c: 'age >= 18', yes: [P('y', txt('Adult'))], no: [P('n', txt('Child'))] },
    E(),
  ],
  forever: [
    S(),
    { k: 'set', id: 'init', v: 'i', e: '1' },
    { k: 'while', id: 'd', c: 'i <= 3', body: [P('out', 'i')] },
    E(),
  ],
  fixedLoop: [
    S(),
    { k: 'set', id: 'init', v: 'i', e: '1' },
    { k: 'while', id: 'd', c: 'i <= 3', body: [P('out', 'i'), { k: 'set', id: 'inc', v: 'i', e: 'i + 1' }] },
    E(),
  ],
  noInit: [
    S(),
    { k: 'input', id: 'in', vars: ['n'] },
    { k: 'set', id: 'init', v: 'i', e: '1' },
    { k: 'while', id: 'd', c: 'i <= n', body: [
      { k: 'set', id: 'add', v: 'sum', e: 'sum + i * i' },
      { k: 'set', id: 'inc', v: 'i', e: 'i + 1' },
    ] },
    P('out', 'sum'),
    E(),
  ],

  // ----------------------------------------------------------- pseudocode course
  pIO: [
    S(),
    P('ask', txt('Enter your age:')),
    { k: 'input', id: 'in', vars: ['userAge'] },
    P('out', txt('You entered:'), 'userAge'),
    E(),
  ],
  pBattery: [
    S(),
    { k: 'set', id: 'init', v: 'batteryLevel', e: '5' },
    { k: 'while', id: 'd', c: 'batteryLevel > 0', body: [
      P('run', txt('Device is running')),
      { k: 'set', id: 'dec', v: 'batteryLevel', e: 'batteryLevel - 1' },
    ] },
    P('off', txt('Device shut down.')),
    E(),
  ],
  pFor: [
    S(),
    { k: 'for', id: 'f', v: 'counter', from: '1', to: '10', body: [P('out', txt('This is loop number:'), 'counter')] },
    E(),
  ],
  atm: [
    S(),
    { k: 'set', id: 'bal', v: 'balance', e: '1000' },
    { k: 'input', id: 'in', vars: ['amount'] },
    { k: 'if', id: 'd1', c: 'amount <= 0', yes: [P('bad', txt('Invalid amount. Must be greater than zero.'))], no: [
      { k: 'if', id: 'd2', c: 'amount > balance', yes: [P('nf', txt('Insufficient funds.'))], no: [
        { k: 'set', id: 'sub', v: 'balance', e: 'balance - amount' },
        P('ok', txt('Withdrawal successful.')),
        P('rem', txt('Remaining balance:'), 'balance'),
      ] },
    ] },
    E(),
  ],
  maxSeq: [
    S(),
    { k: 'input', id: 'n', vars: ['n'] },
    { k: 'input', id: 'first', vars: ['num'] },
    { k: 'set', id: 'm', v: 'max', e: 'num' },
    { k: 'for', id: 'f', v: 'i', from: '2', to: 'n', body: [
      { k: 'input', id: 'next', vars: ['num'] },
      { k: 'if', id: 'd', c: 'num > max', yes: [{ k: 'set', id: 'upd', v: 'max', e: 'num' }] },
    ] },
    P('out', txt('Maximum:'), 'max'),
    E(),
  ],
  prime: [
    S(),
    { k: 'input', id: 'in', vars: ['num'] },
    { k: 'set', id: 'flag', v: 'isPrime', e: 'true' },
    { k: 'if', id: 'd1', c: 'num <= 1', yes: [{ k: 'set', id: 'no1', v: 'isPrime', e: 'false' }], no: [
      { k: 'set', id: 'i2', v: 'i', e: '2' },
      { k: 'while', id: 'loop', c: 'i <= num - 1 && isPrime == true', body: [
        { k: 'if', id: 'd2', c: 'num % i == 0', yes: [{ k: 'set', id: 'no2', v: 'isPrime', e: 'false' }] },
        { k: 'set', id: 'inc', v: 'i', e: 'i + 1' },
      ] },
    ] },
    { k: 'if', id: 'd3', c: 'isPrime == true', yes: [P('yes', txt('Prime'))], no: [P('no', txt('Not Prime'))] },
    E(),
  ],
  login: [
    S(),
    { k: 'set', id: 'init', many: [['correctPassword', '"mypassword"'], ['attempts', '0'], ['granted', 'false']] },
    { k: 'while', id: 'd', c: 'attempts < 3 && granted == false', body: [
      { k: 'input', id: 'in', vars: ['enteredPassword'] },
      { k: 'set', id: 'inc', v: 'attempts', e: 'attempts + 1' },
      { k: 'if', id: 'd2', c: 'enteredPassword == correctPassword',
        yes: [P('ok', txt('Access Granted')), { k: 'set', id: 'g', v: 'granted', e: 'true' }],
        no: [P('bad', txt('Incorrect password.'))] },
    ] },
    { k: 'if', id: 'd3', c: 'granted == false', yes: [P('lock', txt('Account Locked'))] },
    E(),
  ],
  fizz: [
    S(),
    { k: 'for', id: 'f', v: 'i', from: '1', to: '15', body: [
      { k: 'if', id: 'd1', c: '(i % 3 == 0) && (i % 5 == 0)', yes: [P('fb', txt('FizzBuzz'))], no: [
        { k: 'if', id: 'd2', c: 'i % 3 == 0', yes: [P('fz', txt('Fizz'))], no: [
          { k: 'if', id: 'd3', c: 'i % 5 == 0', yes: [P('bz', txt('Buzz'))], no: [P('num', 'i')] },
        ] },
      ] },
    ] },
    E(),
  ],
  second: [
    S(),
    { k: 'input', id: 'n', vars: ['n'] },
    { k: 'input', id: 'ab', vars: ['a', 'b'] },
    { k: 'if', id: 'd0', c: 'a > b',
      yes: [{ k: 'set', id: 's1', many: [['highest', 'a'], ['second', 'b']] }],
      no: [{ k: 'set', id: 's2', many: [['highest', 'b'], ['second', 'a']] }] },
    { k: 'for', id: 'f', v: 'i', from: '3', to: 'n', body: [
      { k: 'input', id: 'next', vars: ['num'] },
      { k: 'if', id: 'd1', c: 'num > highest', yes: [{ k: 'set', id: 'h', many: [['second', 'highest'], ['highest', 'num']] }], no: [
        { k: 'if', id: 'd2', c: 'num > second', yes: [{ k: 'set', id: 's3', v: 'second', e: 'num' }] },
      ] },
    ] },
    P('out', txt('Second largest:'), 'second'),
    E(),
  ],
};

// The shapes gallery (same table as the slides)
export const SHAPES = [
  { id: 'g1', shape: 'terminal', text: 'Start / End', caption: 'Start / End (oval)' },
  { id: 'g2', shape: 'io', text: 'Input / Print', caption: 'Input / Output (parallelogram)' },
  { id: 'g3', shape: 'process', text: 'sum ← a + b', caption: 'Process (rectangle)' },
  { id: 'g4', shape: 'decision', text: 'Is a > b?', caption: 'Decision (diamond)' },
  { id: 'g5', shape: 'connector', text: 'A', caption: 'Connector (circle)' },
  { id: 'g6', shape: 'predefined', text: 'Sort list', caption: 'Sub-process' },
];
