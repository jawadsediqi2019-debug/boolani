// The pseudocode course (English), built from the "Flowcharts and Pseudocodes" slides.
// Each lesson shows the pseudocode line by line, next to the same program as a flowchart.
import { pretty } from './flow.js';

export const PSEUDO_PARTS = [
  { id: 'A', title: 'The rules and the building blocks' },
  { id: 'B', title: 'Examples from class' },
];

export const PSEUDO_LESSONS = [
  // ================================================================== A
  {
    id: 'p-what', part: 'A', chart: 'pIO', mins: 5, run: '19',
    title: 'What is pseudocode? (+ the soft rules)',
    intro: 'Pseudocode means "fake code": a step-by-step written outline of your logic, in plain English. No computer runs it. The golden rule: it is strictly LOGIC — syntax rules are not strict. You solve the problem first and worry about C#, Python or Java later.',
    hints: [
      'Soft rule 1: KEYWORDS are UPPERCASE — BEGIN, INPUT, PRINT, IF, THEN, ELSE, WHILE, FOR, END.',
      'Soft rule 2: variables are camelCase — userAge, grossPay, playerScore — so they look different from keywords.',
      'Soft rule 3: indentation shows what is inside what (usually 3 spaces), because pseudocode has no { }.',
      'Soft rule 4: ONE statement per line, and never use syntax from a real language (no printf, no def, no public static). Use plain words like PRINT.',
      'Soft rule 5: close every block — IF … END IF, WHILE … END WHILE, FOR … END FOR.',
    ],
    notes: {
      s: 'BEGIN — the program starts. Everything between BEGIN and END is pushed in (indented).',
      ask: 'PRINT shows something to the user. Text goes in "quotes". Here we tell the user what to type.',
      in: 'INPUT (or READ / GET) takes a value from the user and stores it in the variable userAge. Note the camelCase name.',
      out: 'PRINT "text", variable — the text is shown as it is, then the value of userAge. (The slides also write it with +.)',
    },
    outro: 'That\'s the input/output example from the slides. In a flowchart, INPUT and PRINT are both parallelograms. Press ▶ Run it and type an age.',
  },
  {
    id: 'p-vocab', part: 'A', chart: 'area', mins: 4, run: '6 4',
    title: 'The core vocabulary and operators',
    intro: 'There is no single official syntax, but good pseudocode uses the same keywords every time. Here is the vocabulary from your slides.',
    hints: [
      'Input / Output: INPUT, READ, GET — PRINT, DISPLAY, WRITE.',
      'Math & memory: SET, COMPUTE, INITIALIZE — or simply x = value.',
      'Decisions: IF, THEN, ELSE, ELSE IF, END IF.  Loops: WHILE … DO, END WHILE, FOR … TO, END FOR, REPEAT … UNTIL.  Structure: BEGIN, END.',
      'Arithmetic: + - * /  and MOD (remainder: 7 MOD 2 = 1).',
      'Comparison: == (is equal?), != (not equal?), >, <, >=, <=.  Logic: AND (both true), OR (at least one), NOT (reverses).',
    ],
    notes: {
      calc: '"area = length * width" — the right side is calculated and stored in area. Some teachers write SET area = … or area ← … — all mean the same thing.',
    },
    outro: 'A linear program: INPUT → calculation → PRINT. Same as the flowchart on the right — one shape becomes one line.',
  },
  {
    id: 'p-if', part: 'A', chart: 'grade', mins: 4, run: '72',
    title: 'IF … ELSE IF … ELSE',
    intro: 'Selection is how a program makes choices — the diamond in a flowchart. IF/THEN runs code only when the condition is true; ELSE does something else; ELSE IF chains more conditions. This is the example from the slides.',
    notes: {
      d1: 'IF score >= 90 THEN — the strictest condition comes first.',
      'd2:elseif': 'ELSE IF score >= 50 THEN — only checked when the first answer was No.',
      'd2:else': 'ELSE — runs when NONE of the conditions above were true.',
      'd1:end': 'END IF closes the whole chain. One END IF for the whole IF … ELSE IF … ELSE.',
    },
    outro: 'Notice the indentation: the PRINT lines are pushed in, so you see which answer they belong to. Try 95, 72 and 30.',
  },
  {
    id: 'p-while', part: 'A', chart: 'pBattery', mins: 4, run: '',
    title: 'WHILE loops',
    intro: 'A WHILE loop repeats a block as long as a condition is true — great when you don\'t know exactly how many times it will run. This is the battery example from the slides (we start at 5 instead of 100 so it is quick to watch).',
    notes: {
      init: 'Start value BEFORE the loop: batteryLevel = 5.',
      d: 'WHILE batteryLevel > 0 DO — check first; if true, run the lines inside.',
      dec: 'This line changes the condition. Without it the loop would never end!',
      'd:end': 'END WHILE — go back up and check the condition again.',
      off: 'After the loop: runs once, when batteryLevel is no longer > 0.',
    },
    outro: 'A DO-WHILE / REPEAT … UNTIL loop is the other kind: it runs once first and checks at the bottom.',
  },
  {
    id: 'p-for', part: 'A', chart: 'pFor', mins: 3, run: '',
    title: 'FOR loops',
    intro: 'A FOR loop repeats code a specific number of times using a counter. Use FOR when you KNOW how many times; use WHILE when you don\'t.',
    notes: {
      f: 'FOR counter = 1 TO 10 — the counter starts at 1, goes up by 1 each round, and stops after 10. (The slides also write FOR counter FROM 1 TO 10 DO.)',
      'f:end': 'END FOR — back to the top, counter + 1.',
    },
    outro: 'In a flowchart, a FOR loop is drawn as: counter ← 1, a diamond "Is counter <= 10?", the work, and counter ← counter + 1 with an arrow back up. Look at the chart on the right.',
  },
  // ================================================================== B
  {
    id: 'p-atm', part: 'B', chart: 'atm', mins: 5, run: '300',
    title: 'Example 1: ATM cash withdrawal',
    intro: 'Task: simulate withdrawing money from an account balance.',
    hints: [
      'Hint: validate the input BEFORE doing any math on the balance.',
      'Watch out: if you only check amount <= balance, a user typing -500 would ADD money to the account! So first check amount <= 0.',
    ],
    notes: {
      d1: 'Validation first: IF amount <= 0 THEN — reject zero and negative numbers.',
      'd2:elseif': 'ELSE IF amount > balance THEN — not enough money.',
      'd2:else': 'ELSE — everything is fine, so now we can do the math.',
      sub: 'balance = balance - amount (only reached with a valid amount).',
    },
    outro: 'Test like a hacker: run with 300, then -500, then 2000.',
  },
  {
    id: 'p-max', part: 'B', chart: 'maxSeq', mins: 5, run: '4 -5 -10 -3 -8',
    title: 'Example 2: maximum of a sequence',
    intro: 'Task: numbers are entered one by one — find and print the largest. (Here the user first types how many numbers, n.)',
    hints: [
      'Hint: initialise max with the very FIRST number the user enters.',
      'Watch out: if you start with max = 0, a sequence of only negative numbers (-5, -10, -3) would wrongly print 0!',
    ],
    notes: {
      m: 'max = num — the first value is our best guess so far.',
      f: 'FOR i = 2 TO n — the first number is already read, so we start counting at 2.',
      d: 'IF num > max THEN max = num — keep the best so far.',
    },
    outro: 'Run with 4 numbers: -5, -10, -3, -8. The answer is -3, not 0. ✅',
  },
  {
    id: 'p-prime', part: 'B', chart: 'prime', mins: 6, run: '7',
    title: 'Example 3: prime number checker',
    intro: 'Task: take an integer and decide whether it is a prime number (only divisible by 1 and itself).',
    hints: [
      'Hint: use a boolean FLAG — isPrime = true before the loop — and only change it to false if a divisor is found.',
      'Watch out: "Prime" is only proven AFTER the loop finishes; "Not prime" is known as soon as one divisor is found. Don\'t print "Prime" inside the loop!',
    ],
    notes: {
      flag: 'The flag: we assume the number IS prime until we find a reason it is not.',
      loop: 'Try every i from 2 to num - 1, but stop early once isPrime becomes false. (The slides use FOR with BREAK — this WHILE does the same without BREAK.)',
      d2: 'num MOD i == 0 means i divides num exactly → not prime.',
      d3: 'Only now, after the loop, we decide what to print.',
    },
    outro: 'Run with 7 (Prime), 9 (Not Prime) and 1 (Not Prime).',
  },
  {
    id: 'p-guess', part: 'B', chart: 'guess', mins: 4, run: '50 30 42',
    title: 'Example 4: guess the number',
    intro: 'Task: a loop-based game where the player keeps guessing a secret number.',
    hints: [
      'Hint: put one INPUT before the loop and another INPUT at the very END inside the loop.',
      'Watch out: if you forget the INPUT inside the loop, the program checks the first wrong guess forever (infinite loop).',
    ],
    notes: {
      in1: 'First guess, BEFORE the loop, so the WHILE condition has something to check.',
      d: 'WHILE guess != secret — != means "is not equal".',
      in2: 'The next guess, at the end of the loop. This is what changes the condition.',
    },
    outro: 'Run with 50, 30, 42.',
  },
  {
    id: 'p-login', part: 'B', chart: 'login', mins: 6, run: 'abc 1234 mypassword',
    title: 'Example 5: 3-attempt login screen',
    intro: 'Task: give the user at most 3 tries to enter the correct password.',
    hints: [
      'Hint: use a counter (attempts) and trace exactly where it changes.',
      'Watch out for the off-by-one trap: if the counter is increased at the wrong place, the user might only get 2 real tries instead of 3.',
    ],
    notes: {
      d: 'Two conditions joined with AND: keep asking while there are tries left AND access is not granted yet.',
      inc: 'Count the attempt right after reading it.',
      g: 'granted = true makes the WHILE condition false, so the loop stops.',
      d3: 'After the loop: if still not granted, all 3 tries were used.',
    },
    outro: 'Run with abc, 1234, mypassword → granted on the 3rd try. Then try three wrong passwords → "Account Locked".',
  },
  {
    id: 'p-fizz', part: 'B', chart: 'fizz', mins: 5, run: '',
    title: 'Example 6: FizzBuzz',
    intro: 'Task: print the numbers (the slides use 1 to 50, we use 1 to 15) but print "Fizz" for multiples of 3, "Buzz" for multiples of 5 and "FizzBuzz" for multiples of both.',
    hints: [
      'Hint: order IF / ELSE IF from the MOST restrictive condition to the least restrictive.',
      'Watch out: check "divisible by 3 AND by 5" FIRST. If you check 3 first, 15 prints "Fizz" and the rest is skipped.',
    ],
    notes: {
      d1: 'The strictest test first: (i MOD 3 == 0) AND (i MOD 5 == 0).',
    },
    outro: 'Run it and look at 15 — it must say FizzBuzz.',
  },
  {
    id: 'p-temp', part: 'B', chart: 'ctof', mins: 3, run: '37',
    title: 'Example 7: Celsius to Fahrenheit',
    intro: 'Task: convert a temperature from Celsius to Fahrenheit with the standard formula.',
    hints: [
      'Hint: be explicit about decimals in formulas — write 9.0 / 5.0.',
      'Watch out for integer division: in many languages 9 / 5 is exactly 1, which destroys the formula.',
    ],
    notes: { calc: 'fahrenheit = (celsius * 9.0 / 5.0) + 32' },
    outro: 'Run it with 37 → 98.6.',
  },
  {
    id: 'p-second', part: 'B', chart: 'second', mins: 6, run: '5 15 42 8 99 63',
    title: 'Example 8: second largest number',
    intro: 'Task: from a stream of numbers (at least two), find the second largest. (The user first types how many numbers, n.)',
    hints: [
      'Hint: keep TWO variables — highest and second — and update both in the same loop.',
      'Watch out: when you find a new maximum, hand the old maximum to second BEFORE it gets overwritten.',
    ],
    notes: {
      d0: 'Start with the first two numbers: the bigger one is highest, the other is second.',
      'h:second': 'second = highest FIRST…',
      'h:highest': '…then highest = num. In the other order, the old highest would be lost!',
      'd2:elseif': 'Not a new highest, but maybe bigger than second.',
    },
    outro: 'Run with 15, 42, 8, 99, 63 → second largest 63.',
  },
];

// A short note for one pseudocode line (used when the lesson has no special note).
export function lineNote(line, op, lesson) {
  const keys = [line.id + (line.part ? ':' + line.part : ''), line.v ? line.id + ':' + line.v : null, line.part ? null : line.id].filter(Boolean);
  for (const k of keys) if (lesson.notes && lesson.notes[k]) return lesson.notes[k];
  const c = (x) => pretty(x || '', 'pseudo');
  switch (op.k) {
    case 'start': return 'BEGIN — the program starts here. (Flowchart: the Start oval.)';
    case 'end': return 'END — the program stops here. (Flowchart: the End oval.)';
    case 'input': return `INPUT — wait for the user to type, and keep the value in ${op.vars.join(', ')}. (Flowchart: parallelogram.)`;
    case 'output': return 'PRINT — show this on the screen. Text in "quotes" is shown as it is. (Flowchart: parallelogram.)';
    case 'set': return `Calculate the right side and store the answer in ${line.v || op.v}. (Flowchart: rectangle.)`;
    case 'proc': return 'A simple step.';
    case 'if':
      if (line.part === 'else') return 'ELSE — these lines run when the answer was No.';
      if (line.part === 'end') return 'END IF — the decision is finished. Every IF needs its END IF.';
      if (line.part === 'elseif') return `ELSE IF — only checked if the condition above was false: ${c(op.c)}.`;
      return `IF ${c(op.c)} THEN — the indented lines below run only when this is true. (Flowchart: diamond.)`;
    case 'while':
      if (line.part === 'end') return 'END WHILE — go back up and check the condition again.';
      return `WHILE ${c(op.c)} DO — repeat the indented lines as long as this is true. (Flowchart: diamond with an arrow going back up.)`;
    case 'for':
      if (line.part === 'end') return `END FOR — ${op.v} goes up by 1 and we go back to the top.`;
      return `FOR — repeat the lines inside for ${op.v} = ${op.from}, ${op.from}+1, … up to ${op.to}.`;
    case 'repeat':
      if (line.part === 'head') return 'REPEAT — the lines inside run at least once.';
      return `UNTIL ${c(op.until)} — stop when this is true; otherwise go back to REPEAT.`;
    default: return '';
  }
}
