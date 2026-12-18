// The flowchart course (English). Built from the class slides and real exam questions.
// Each lesson is a list of steps; Piraki says one bubble per step.
// show: shapes that appear (they stay), focus: shapes that glow, run: show the "Run it" panel,
// chart: switch to another program from this step on, mark: color a shape red (bad) or green (good).

export const FLOW_PARTS = [
  { id: 'A', title: 'The basics' },
  { id: 'B', title: 'Linear (sequential) flowcharts' },
  { id: 'C', title: 'Conditional flowcharts' },
  { id: 'D', title: 'Cyclic flowcharts (loops)' },
  { id: 'E', title: 'Exam training' },
];

export const FLOW_LESSONS = [
  // ================================================================== A
  {
    id: 'what', part: 'A', mins: 4, chart: 'tea',
    title: 'What is a flowchart?',
    steps: [
      { say: 'Hi! An algorithm is a list of steps that solves a problem. A flowchart shows that algorithm as a picture: every step is a shape, and arrows show the order. Let\'s draw an everyday algorithm: making a cup of coffee. ☕' },
      { show: ['s'], focus: ['s'], say: 'Every flowchart begins with Start. It is drawn as an oval.' },
      { show: ['p1', 'p2'], focus: ['p1', 'p2'], say: 'Then the steps, one per box, in the right order. The arrow means "when this is done, go here".' },
      { show: ['p3', 'p4'], focus: ['p3', 'p4'], say: 'Keep every box short, clear and understandable — that is a rule from your slides. "Make coffee" is too big. Small steps are better.' },
      { show: ['e'], focus: ['e'], say: 'And every flowchart finishes with End — also an oval. You just read a flowchart from top to bottom! 🎉' },
      { show: 'all', say: 'Why do programmers draw flowcharts? To plan the logic BEFORE writing code. The shapes are international, so anyone can read them. If the plan is right, the code is easy.' },
    ],
  },
  {
    id: 'shapes', part: 'A', mins: 5, gallery: true,
    title: 'The shapes',
    steps: [
      { say: 'Your slides use five symbols: Start/End, Arrows, Input/Output, Process and Decision. Learn them and you can read and draw any flowchart.' },
      { show: ['g1'], focus: ['g1'], say: 'OVAL = Start or End. "We start and stop with the Oval."' },
      { show: ['g2'], focus: ['g2'], say: 'PARALLELOGRAM = Input or Output. "We talk to the user with the Parallelogram" — taking data in (Input n) or giving results out (Print sum).' },
      { show: ['g3'], focus: ['g3'], say: 'RECTANGLE = Process. "We do the actual math and background work in the Rectangle." The arrow ← means "put the value into": sum ← a + b.' },
      { show: ['g4'], focus: ['g4'], say: 'DIAMOND = Decision. The program checks a condition and the flow splits: Yes or No. Example: "Is age >= 18?" If Yes, let them in.' },
      { show: ['g5', 'g6'], focus: ['g5', 'g6'], say: 'Two extras you may meet: the small circle (connector) joins a chart that continues somewhere else, and the double-sided box (sub-process) is a step explained in another flowchart.' },
      { show: 'all', say: 'Trick: Oval = begin/finish, Slanted box = talk to the user, Rectangle = do math, Diamond = ask a question. The colors are only Boolani\'s help — in the exam you draw them with a pen. ✏️' },
    ],
  },
  {
    id: 'types', part: 'A', mins: 4, chart: 'area',
    title: 'The 3 types of flowcharts',
    steps: [
      { show: 'all', say: 'Your slides say flowcharts come in three types. Type 1: LINEAR (sequential). Input → calculation → output, one after another. No conditions, no loops. Example: the area of a rectangle.' },
      { chart: 'max2', show: 'all', focus: ['d'], say: 'Type 2: LOGICAL (conditional). The flow changes direction depending on a condition, so some steps may not happen. Example: the bigger of two numbers.' },
      { chart: 'sumN', show: 'all', focus: ['d'], say: 'Type 3: CYCLIC (iterative). Some steps are repeated while a condition is true — see the arrow going back up? Example: the sum of numbers from 1 to n.' },
      { show: 'all', say: 'How to recognise them in a question: "calculate / find the area" → linear. "if / larger / odd or even / check" → conditional. "from 1 to n / repeat / until / 100 times" → cyclic. The next parts teach each type.' },
    ],
  },
  {
    id: 'rules', part: 'A', mins: 4, chart: 'area',
    title: 'Arrows and the golden rules',
    steps: [
      { show: 'all', say: 'Arrows connect the shapes and show what happens next. Now the rules every teacher checks when grading.' },
      { show: 'all', focus: ['s', 'e'], say: 'Rule 1: exactly one Start, and the flow must reach End. Nothing comes before Start, nothing goes out of End.' },
      { show: 'all', focus: ['in', 'calc'], say: 'Rule 2: every arrow has an arrowhead. The flow goes top → bottom. No shape is left without an arrow going out (except End).' },
      { show: 'all', focus: ['in', 'out'], say: 'Rule 3: the right shape for the right job. Input and Print → parallelogram. Calculations → rectangle. Questions → diamond. This is where most students lose points!' },
      { show: 'all', focus: ['calc'], say: 'Rule 4: short, clear expressions. Write "area ← length * width", not a long sentence. You may put two simple steps in one box (like sum ← 0 and i ← 1), like the slides do.' },
      { show: 'all', say: 'Rule 5: a diamond always has two labelled exits, Yes and No, and lines should not cross. Neat charts get full marks. ✅' },
    ],
  },
  // ================================================================== B
  {
    id: 'area', part: 'B', mins: 5, chart: 'area',
    title: 'Area of a rectangle',
    steps: [
      { say: 'Example from the slides: "Calculate the area of a rectangle." It is LINEAR: input, calculate, output. Let\'s build it.' },
      { show: ['s'], focus: ['s'], say: 'Always first: Start.' },
      { show: ['in'], focus: ['in'], say: 'What do we need from the user? The length and the width → Input length, width (parallelogram). These names are variables — boxes that keep a value.' },
      { show: ['calc'], focus: ['calc'], say: 'The math → rectangle: area ← length * width. Read it as "multiply, then PUT the answer into area". * means multiply.' },
      { show: ['out', 'e'], focus: ['out'], say: 'Show the result: Print area (parallelogram). Then End. The linear pattern: Start → Input → Process → Output → End.' },
      { show: 'all', run: { inputs: '5 3' }, say: 'Press ▶ Run it. Watch the dot move through the chart. The trace table shows every variable when it changes. Try other numbers!' },
    ],
  },
  {
    id: 'formulas', part: 'B', mins: 6, chart: 'circle',
    title: 'Formulas: circle, average, °C to °F',
    steps: [
      { show: 'all', say: 'Slides example: "Find the circumference and the area of a circle." One input, TWO calculations, two outputs.' },
      { show: 'all', focus: ['c', 'a'], say: 'circumference ← 2 * 3.14 * r and area ← 3.14 * r * r. One formula per box, in order. Every value you print must be calculated BEFORE the Print.' },
      { show: 'all', run: { inputs: '4' }, say: 'Run it with r = 4.' },
      { chart: 'avg3', show: 'all', focus: ['calc'], say: 'Class average of 3 grades: avg ← (g1 + g2 + g3) / 3. The brackets matter! Without them, only g3 is divided by 3.' },
      { chart: 'ctof', show: 'all', focus: ['calc'], say: 'Celsius to Fahrenheit: fahrenheit ← (celsius * 9.0 / 5.0) + 32. Your slides warn: write 9.0 / 5.0, not 9 / 5 — in many languages 9 / 5 gives exactly 1 (integer division) and destroys the formula!' },
      { show: 'all', run: { inputs: '100' }, say: 'Run it: 100 °C → 212 °F. Linear flowcharts are the easiest points in the exam — never lose them.' },
    ],
  },
  // ================================================================== C
  {
    id: 'bigger', part: 'C', mins: 5, chart: 'max2',
    title: 'The bigger of two numbers',
    steps: [
      { say: 'Slides example: "Print the bigger number of two given numbers." Now the flow must CHOOSE — we need a diamond.' },
      { show: ['s', 'in'], say: 'Start, then Input a, b.' },
      { show: ['d'], focus: ['d'], say: 'The question: Is a > b? A decision always has exactly two answers: Yes or No.' },
      { show: ['ma', 'mb'], focus: ['ma', 'mb'], say: 'Yes → max ← a. No → max ← b. Only ONE of these two boxes runs each time. Always write Yes and No on the arrows!' },
      { show: ['out', 'e'], focus: ['out'], say: 'Both roads join again and we Print max. One Print at the end is cleaner than two Prints.' },
      { show: 'all', run: { inputs: '4 9' }, say: 'Run it with 4 9, then 12 3, then 5 5. When they are equal, "a > b" is No, so it prints b — still correct. Always test the "equal" case.' },
    ],
  },
  {
    id: 'battery', part: 'C', mins: 7, chart: 'battery',
    title: 'Exam question: battery check',
    steps: [
      { say: 'A real exam question: "Draw a flowchart for a system that checks a device\'s battery level before starting. 1) Ask the user to enter the battery level. 2) If it is less than 1%, display "Battery too low. Do not start." 3) If it is 1% or higher, display "Battery sufficient. System starting." 4) End. Use START, INPUT, DECISION, OUTPUT and END symbols."' },
      { say: 'Method: turn every sentence into a shape. "Ask the user to enter" → INPUT. "If … less than" → DECISION. "Display" → OUTPUT. "End the program" → END. The question even lists the symbols for you — no rectangle is needed here.' },
      { show: ['s', 'in'], focus: ['in'], say: 'START, then INPUT: Input batteryLevel (parallelogram).' },
      { show: ['d'], focus: ['d'], say: 'DECISION: "less than 1%" → Is batteryLevel < 1? Careful with words: "less than" is <, "1% or higher" is >= 1. These two are exact opposites, so ONE diamond is enough: Yes = less than 1, No = 1 or higher.' },
      { show: ['low'], focus: ['low'], say: 'Yes → OUTPUT: Print "Battery too low. Do not start." Write the message exactly as the question says, in quotes.' },
      { show: ['ok'], focus: ['ok'], say: 'No → OUTPUT: Print "Battery sufficient. System starting."' },
      { show: ['e'], focus: ['e'], say: 'Both paths go to END. Done — full marks: 5 kinds of symbols, both arrows labelled Yes/No.' },
      { show: 'all', run: { inputs: '0' }, say: 'Test the boundary like a teacher: run with 0, then 1, then 0.5, then 80. 1 must say "sufficient", because 1% counts as "1% or higher".' },
    ],
  },
  {
    id: 'evenodd', part: 'C', mins: 5, chart: 'evenOdd',
    title: 'Odd or even (MOD)',
    steps: [
      { show: ['s', 'in'], say: 'Slides example: "Determine whether an entered number is odd or even." Start and Input n.' },
      { show: ['d'], focus: ['d'], say: 'The trick: MOD gives the remainder of a division. 8 MOD 2 = 0, 7 MOD 2 = 1. Even numbers have remainder 0. So: Is n MOD 2 = 0?' },
      { show: ['even', 'odd', 'e'], focus: ['even', 'odd'], say: 'Yes → Print "Even". No → Print "Odd". MOD is also how you test "divisible by": n MOD 5 = 0 means n is a multiple of 5.' },
      { show: 'all', run: { inputs: '7' }, say: 'Run it with 7 and with 10. Watch the dot take a different road each time. 🛣️' },
    ],
  },
  {
    id: 'grades', part: 'C', mins: 6, chart: 'grade',
    title: 'Many choices (ELSE IF)',
    steps: [
      { say: 'From the slides: score >= 90 → "HighScore!", score >= 50 → "Avg.", otherwise → "Try Again." Three answers, but a diamond only has two exits. Solution: a chain of diamonds.' },
      { show: ['s', 'in', 'd1', 'g1'], focus: ['d1'], say: 'First question: Is score >= 90? Yes → Print "HighScore!".' },
      { show: ['d2', 'g2'], focus: ['d2'], say: 'If No, ask the NEXT question on the No side: Is score >= 50? We already know it is below 90, so Yes means "Avg.".' },
      { show: ['g3', 'e'], focus: ['g3'], say: 'No again → "Try Again.". Every path ends at the same End. For 3 answers you need 2 diamonds; for 4 answers, 3 diamonds.' },
      { show: 'all', say: 'Order matters! Start with the STRICTEST condition. If you asked "score >= 50" first, a score of 95 would print "Avg." 😱' },
      { show: 'all', run: { inputs: '77' }, say: 'Run with 95, 77 and 20. Count how many diamonds each one passes.' },
    ],
  },
  {
    id: 'max3', part: 'C', mins: 6, chart: 'max3',
    title: 'The biggest of three numbers',
    steps: [
      { show: ['s', 'in'], say: 'Slides example: "Find the biggest number of three numbers given." Input a, b, c.' },
      { show: ['m'], focus: ['m'], say: 'Smart idea from the slides: guess that a is the biggest — max ← a. Then fix the guess only if we find something bigger.' },
      { show: ['d1', 'mb'], focus: ['d1', 'mb'], say: 'Is b > max? Yes → max ← b. No → keep max. Notice there is nothing on the No side; it just continues.' },
      { show: ['d2', 'mc', 'out', 'e'], focus: ['d2', 'mc'], say: 'Same for c: Is c > max? → max ← c. Then Print max. This "keep the best so far" trick also works for 10 numbers or a whole list.' },
      { show: 'all', run: { inputs: '4 11 7' }, say: 'Test: 4 11 7, then 9 2 3 (first is biggest), then 1 2 8 (last is biggest). If all three are right, your flowchart is right.' },
      { chart: 'max3nested', show: 'all', say: 'The slides also show an alternative: nested diamonds (a > b, then a > c or b > c). It is correct too, just bigger. In the exam, both ways get the points — choose the one you understand best.' },
    ],
  },
  // ================================================================== D
  {
    id: 'loop', part: 'D', mins: 7, chart: 'count5',
    title: 'Loops: repeating steps',
    steps: [
      { say: 'Cyclic flowcharts repeat steps. Question: "Print the numbers 1 to 5." You could draw 5 Print boxes… but what about 1 to 1000? We need a loop: an arrow that goes BACK up.' },
      { show: ['s', 'init'], focus: ['init'], say: 'Part 1 — START VALUE: i ← 1. i is the counter (you can name it count).' },
      { show: ['d'], focus: ['d'], say: 'Part 2 — CONDITION: Is i <= 5? As long as the answer is Yes, we repeat.' },
      { show: ['out'], focus: ['out'], say: 'Yes → do the work: Print i.' },
      { show: ['inc'], focus: ['inc'], say: 'Part 3 — STEP: i ← i + 1. Take the old i, add 1, store it back. Without this, i stays 1 forever and the loop never ends!' },
      { show: ['e'], focus: ['d'], say: 'The arrow goes back up to the diamond. When i becomes 6, the answer is No → we leave the loop → End.' },
      { show: 'all', run: { inputs: '' }, say: 'Run it and watch i in the trace table: 1, 2, 3, 4, 5, 6. It stops at 6 but prints only up to 5. Every loop = start value + condition + step. 🔁' },
      { chart: 'word100', show: 'all', focus: ['d'], say: 'Slides example: "Print an entered word 100 times." Same loop! Only the condition (count <= 100) and the Print box changed.' },
      { show: 'all', run: { inputs: 'hello' }, say: 'Run it — after a few rounds the dot speeds up so you don\'t wait forever. 😄' },
    ],
  },
  {
    id: 'sum', part: 'D', mins: 7, chart: 'sumN',
    title: 'Sum of numbers from 1 to n',
    steps: [
      { say: 'The most famous loop in exams (it is in your slides): "Find the sum of numbers from 1 to n." We need a counter (i) AND a box that collects the total (sum).' },
      { show: ['s', 'in'], focus: ['in'], say: 'Input n — how far we add.' },
      { show: ['init'], focus: ['init'], say: 'Before the loop: sum ← 0 (the collector starts empty) and i ← 1. Like the slides, both can go in one box. Forgetting sum ← 0 is a very common mistake!' },
      { show: ['d', 'add'], focus: ['add'], say: 'Inside the loop: sum ← sum + i. Each round, add the current number to the total.' },
      { show: ['inc', 'out', 'e'], focus: ['inc', 'out'], say: 'Then the step i ← i + 1. When the loop ends (No side) we Print sum — only ONCE, after the loop.' },
      { show: 'all', run: { inputs: '4' }, say: 'Run with n = 4 and read the trace table: sum goes 0 → 1 → 3 → 6 → 10. Teachers love asking you to fill in exactly this table!' },
    ],
  },
  {
    id: 'squares', part: 'D', mins: 8, chart: 'sumSquares',
    title: 'Exam question: sum of squares',
    steps: [
      { say: 'Real exam question (35 points!): "Draw a flowchart to calculate the sum of squares from 1 to n (1² + 2² + … + n²). Take the n value from the user." Looks scary? It is the last lesson\'s flowchart with ONE box changed.' },
      { say: 'Method: 1) What do I INPUT? n. 2) What do I REPEAT? Adding, for i = 1, 2, … n → a loop. 3) What do I add each round? Not i, but i² = i * i. 4) What do I PRINT? the sum.' },
      { show: ['s', 'in', 'init'], focus: ['init'], say: 'Start, Input n, then sum ← 0 and i ← 1. Exactly like "sum from 1 to n".' },
      { show: ['d'], focus: ['d'], say: 'Condition: Is i <= n? (We must include n itself, so <=, not <.)' },
      { show: ['add'], focus: ['add'], say: 'THE ONLY CHANGE: sum ← sum + i * i. Round 1 adds 1, round 2 adds 4, round 3 adds 9…' },
      { show: ['inc', 'out', 'e'], focus: ['inc'], say: 'Step i ← i + 1, and after the loop Print sum. Done!' },
      { show: 'all', run: { inputs: '3' }, say: 'Check it with n = 3: 1 + 4 + 9 = 14. Run it and watch sum: 0 → 1 → 5 → 14. ✅' },
      { show: 'all', focus: ['add'], say: 'The big secret of loop questions: the loop stays the same, only the box inside changes. Sum of cubes → sum + i * i * i. Sum of doubles → sum + 2 * i. Product → start at 1 and use *. Next lesson shows more.' },
    ],
  },
  {
    id: 'patterns', part: 'D', mins: 8, chart: 'factorial',
    title: 'Loop patterns: factorial, evens, average',
    steps: [
      { show: 'all', focus: ['init', 'mul'], say: 'Slides example: factorial. n! = 1 × 2 × … × n. Two changes from the sum: start with fact ← 1 (NOT 0 — anything × 0 = 0!) and multiply: fact ← fact * i.' },
      { show: 'all', run: { inputs: '5' }, say: 'Run it with 5 → 120. Remember: adding starts at 0, multiplying starts at 1.' },
      { chart: 'sumEven', show: 'all', focus: ['init', 'inc'], say: 'Sum of even numbers up to n: start i at 2 and step by 2 (i ← i + 2). Changing the start or the step changes WHICH numbers the loop visits.' },
      { show: 'all', run: { inputs: '10' }, say: 'With n = 10: 2 + 4 + 6 + 8 + 10 = 30.' },
      { chart: 'avgN', show: 'all', focus: ['num'], say: 'Class average of n students: the Input is INSIDE the loop, so the user types one grade each round. After the loop: avg ← sum / n.' },
      { show: 'all', run: { inputs: '3 80 90 70' }, say: 'Run it: 3 students with 80, 90, 70 → average 80. If you can do these four (sum, squares, factorial, average), you can do almost any loop question.' },
    ],
  },
  {
    id: 'until', part: 'D', mins: 7, chart: 'sensorBad',
    title: 'Repeat until something happens',
    steps: [
      { show: 'all', say: 'Slides example: "A sensor triggers an alarm if it reads a danger limit (try to optimize it)." We don\'t know how many readings it takes, so we repeat UNTIL the value is too high.' },
      { show: 'all', focus: ['in', 'd'], say: 'Read sensorValue, then ask: Is sensorValue > maxLimit? No → go back and read again. Yes → Trigger alarm. The question is at the BOTTOM, so the reading happens at least once.' },
      { show: 'all', mark: { lim: 'bad' }, focus: ['lim'], say: 'The "optimize" part: here maxLimit ← 100 is INSIDE the loop, so it is set again on every round. It never changes — wasted work! ❌' },
      { chart: 'sensor', show: 'all', mark: { lim: 'good' }, focus: ['lim'], say: 'Optimized ✅: set maxLimit ← 100 once BEFORE the loop, and make the No arrow go back only to "Input sensorValue". That is exactly the dashed arrow in your slides.' },
      { show: 'all', run: { inputs: '40 85 120' }, say: 'Run it: 40, 85, then 120 → alarm!' },
      { chart: 'guess', show: 'all', focus: ['in1', 'in2'], say: 'Guess-the-number game (from the pseudocode slides): Input guess once BEFORE the loop and again at the END of the loop. While guess ≠ secret, say "Too high!" or "Too low!".' },
      { show: 'all', run: { inputs: '50 30 42' }, say: 'Run with 50, 30, 42. Forget the second Input and the program checks the same wrong guess forever!' },
    ],
  },
  // ================================================================== E
  {
    id: 'method', part: 'E', mins: 5, chart: 'sumSquares',
    title: 'How to solve ANY flowchart question',
    steps: [
      { say: 'In the exam, read the question twice and underline the key words. Then answer 5 questions on the side of your paper.' },
      { show: ['s', 'in'], focus: ['in'], say: '1) What do I INPUT? Words: "take", "enter", "read", "ask the user" → parallelogram.' },
      { show: ['init'], focus: ['init'], say: '2) What do I CALCULATE? Formulas, totals, counters → rectangles. Give every total/counter a starting value first (0 for adding, 1 for multiplying).' },
      { show: ['d'], focus: ['d'], say: '3) Do I need to CHOOSE? Words: "if", "check", "larger", "odd/even", "less than" → diamond. 4) Do I need to REPEAT? Words: "from 1 to n", "100 times", "until", "sum of" → diamond with an arrow going back up.' },
      { show: 'all', focus: ['out'], say: '5) What do I PRINT? Words: "display", "print", "show" → parallelogram. Then Start and End around everything.' },
      { show: 'all', say: 'Finally, TEST your chart with a small example (a mini trace table). n = 3 should give 14 here. If the test works, hand it in with confidence. 💪' },
    ],
  },
  {
    id: 'mistakes', part: 'E', mins: 7, chart: 'badShape',
    title: 'Common mistakes (and fixes)',
    steps: [
      { show: 'all', mark: { in: 'bad' }, focus: ['in'], say: 'Mistake 1: wrong shape. "Input length, width" is drawn as a rectangle. ❌ Input is talking to the user → parallelogram.' },
      { chart: 'area', show: 'all', mark: { in: 'good' }, focus: ['in'], say: 'Fixed ✅. Same for Print: always a parallelogram.' },
      { chart: 'badDecision', show: 'all', mark: { d: 'bad' }, focus: ['d'], say: 'Mistake 2: a question inside a rectangle. ❌ A rectangle can\'t have two exits. Questions → diamond, with Yes and No on the arrows.' },
      { chart: 'goodDecision', show: 'all', mark: { d: 'good' }, focus: ['d'], say: 'Fixed ✅.' },
      { chart: 'forever', show: 'all', mark: { d: 'bad' }, focus: ['out'], run: { inputs: '' }, say: 'Mistake 3: the never-ending loop. There is no i ← i + 1, so i is always 1 and "i <= 3" is always Yes. Run it and see. ♾️' },
      { chart: 'fixedLoop', show: 'all', mark: { inc: 'good' }, focus: ['inc'], run: { inputs: '' }, say: 'Fixed ✅: the step i ← i + 1 inside the loop. Now it prints 1, 2, 3 and stops.' },
      { chart: 'noInit', show: 'all', mark: { add: 'bad' }, focus: ['add'], run: { inputs: '3' }, say: 'Mistake 4: sum ← sum + i * i, but sum never got a starting value. What is "nothing + 1"? Run it to see. Always initialise BEFORE the loop.' },
      { chart: 'sumSquares', show: 'all', mark: { init: 'good' }, focus: ['init'], say: 'Fixed ✅ with sum ← 0. Last checks before you hand in: one Start, an End, arrowheads, Yes/No labels, no crossing lines, the exact messages from the question.' },
    ],
  },
];

export const CHEAT = { id: 'cheat', part: 'E', mins: 3, title: 'Cheat sheet' };
