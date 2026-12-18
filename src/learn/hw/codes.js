// Part 1 — Exam cheat codes: the rules on top, then tools that solve ANY exam question step by step.
// In the text, ~A means "A with a bar" (NOT A).

export const HW_CODES = [
  {
    id: 'cc-convert', video: 'convert', icon: '🔁', title: 'Any base → any base',
    say: 'This is the most important cheat code! Type ANY number, pick the two bases, and I show you every way to convert it — step by step, exactly how you write it in the exam. Try 25.625 from base 10 to base 2, or 3F from base 16 to base 8.',
    blocks: [
      { title: 'The cheat code', rules: [
        'Base → decimal: multiply every digit by its place weight (… b², b¹, b⁰ . b⁻¹, b⁻² …) and ADD.',
        'Decimal → base, whole part: DIVIDE by the base, keep the remainders, read them UP.',
        'Decimal → base, fraction part: MULTIPLY by the base, keep the whole parts, read them DOWN.',
        'Binary ↔ octal: groups of 3 bits. Binary ↔ hex: groups of 4 bits. Group from the point outwards, pad with 0s.',
        'Octal ↔ hex: go through binary. Any other two bases: go through decimal.',
        'Hex letters: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.',
        'Always check: convert your answer back.',
      ] },
      { title: 'Convert anything — every way, step by step', w: { type: 'convert', num: '25.625', from: 10, to: 2 } },
      { title: 'Practice — now you try (endless questions)', practice: true, w: { type: 'practice', set: 'convert' } },
      { title: 'Digits of each base', w: { type: 'systems' } },
    ],
  },
  {
    id: 'cc-math', video: 'math', icon: '➕', title: 'Binary + − ×',
    say: 'Binary math in one page. Type two binary numbers, pick plus, minus or times, and press "Next column" to see every carry and borrow.',
    blocks: [
      { title: 'The cheat code', rules: [
        '0 + 0 = 0 · 0 + 1 = 1 · 1 + 1 = 10 (write 0, carry 1) · 1 + 1 + 1 = 11 (write 1, carry 1)',
        '0 − 0 = 0 · 1 − 0 = 1 · 1 − 1 = 0 · 0 − 1 → borrow: 10 − 1 = 1 (the left neighbour gets 1 smaller)',
        '× is shift and add: every 1 copies the top number shifted left, every 0 gives zeros.',
        'Always start on the RIGHT. Always check in decimal.',
      ] },
      { title: 'Column by column', w: { type: 'arith', a: '1011', b: '0110', op: '+' } },
      { title: 'Practice — now you try (endless questions)', practice: true, w: { type: 'practice', set: 'math' } },
    ],
  },
  {
    id: 'cc-comp', video: 'comp', icon: '🔄', title: 'Complements',
    say: 'Complements in one page. Type any number in any base and I show you the (r−1)\'s and the r\'s complement, with the formula check. Below that: how to subtract by adding a complement.',
    blocks: [
      { title: 'The cheat code', rules: [
        '(r−1)\'s complement: subtract EVERY digit from the biggest digit (9 in decimal, 7 in octal, 1 in binary, F in hex). Formula: (rⁿ − 1) − N.',
        'r\'s complement = (r−1)\'s complement + 1. Formula: rⁿ − N.',
        'Binary: 1\'s complement = flip every bit. 2\'s complement = flip + 1.',
        '2\'s complement shortcut: from the right, copy up to and including the first 1, then flip the rest.',
        'Keep the same number of digits (n) as the original number.',
        'A − B = A + (r\'s complement of B). Extra carry → throw it away (positive). No carry → negative: take the complement of the result.',
      ] },
      { title: 'Any number, any base', w: { type: 'comp', num: '4527', base: 10 } },
      { title: 'Subtract by adding', w: { type: 'compsub', a: '72532', b: '3250', base: 10 } },
      { title: 'Practice — now you try (endless questions)', practice: true, w: { type: 'practice', set: 'comp' } },
    ],
  },
  {
    id: 'cc-gates', video: 'gates', icon: '🔌', title: 'Logic gates',
    say: 'All the gates on one page. Pick any gate in the tester and tap the inputs. Remember: the little circle — the bubble — always means NOT.',
    blocks: [
      { title: 'The cheat code', rules: [
        'AND = 1 only if ALL inputs are 1 · OR = 1 if ANY input is 1 · NOT = the opposite.',
        'NAND = NOT AND (0 only when all are 1) · NOR = NOT OR (1 only when all are 0).',
        'XOR = 1 when the inputs are DIFFERENT · XNOR = 1 when they are the SAME.',
        'The bubble means NOT. Buffer = triangle without a bubble (output = input).',
        'NAND only: NOT = 1, AND = 2, OR = 3, NOR = 4 gates. NOR only: NOT = 1, OR = 2, AND = 3, NAND = 4.',
        'Control input: AND with 1 = enabled, AND with 0 = stuck at 0. OR with 0 = enabled, OR with 1 = stuck at 1.',
        'A ⊕ 0 = A · A ⊕ 1 = ~A · A ⊕ A = 0 · A ⊕ ~A = 1 · XOR = 1 when the number of 1s is ODD.',
        'X through n XOR gates with 1: n even → X, n odd → ~X.',
      ] },
      { title: 'Every gate and its truth table', w: { type: 'gates' } },
      { title: 'Gate tester', gatePicker: true },
      { title: 'The XOR chain question', w: { type: 'xorchain', n: 20, k: 1 } },
      { title: 'Practice — now you try (endless questions)', practice: true, w: { type: 'practice', set: 'gates' } },
    ],
  },
  {
    id: 'cc-bool', video: 'bool', icon: '🧮', title: 'Boolean algebra',
    say: 'Every Boolean law on one page. And a checker: type your answer next to the question, like AB + BC + ABC = AB + BC, and the truth table tells you if they are really equal.',
    blocks: [
      { title: 'The cheat code', rules: [
        'Order: ( ) → NOT → AND → OR. Truth table: n variables → 2ⁿ rows.',
        'Identity: A + 0 = A · A·1 = A. Null: A + 1 = 1 · A·0 = 0.',
        'Idempotent: A + A = A · A·A = A. Complement: A + ~A = 1 · A·~A = 0. Double complement: (A′)′ = A.',
        'Commutative: A + B = B + A. Associative: (A + B) + C = A + (B + C).',
        'Distributive: A(B + C) = AB + AC and A + BC = (A + B)(A + C).',
        'Absorption: A + AB = A · A(A + B) = A · A + ~AB = A + B.',
        'De Morgan — break the bar, change the sign: (A + B)′ = ~A·~B · (A·B)′ = ~A + ~B.',
        'XOR: A ⊕ B = ~AB + A~B = (A + B)(~A + ~B). XNOR: AB + ~A~B.',
      ] },
      { title: 'Are two expressions equal? Check it', w: { type: 'truth', expr: 'AB + BC + ABC', prove: 'AB + BC', steps: false, tryit: true } },
      { title: 'Truth table of any expression', w: { type: 'truth', expr: "A'B + AC", tryit: true } },
      { title: 'Practice — now you try (endless questions)', practice: true, w: { type: 'practice', set: 'bool' } },
    ],
  },
  {
    id: 'cc-kmap', video: 'kmap', icon: '🗺️', title: 'K-map solver',
    say: 'The K-map solver. Choose 2, 3 or 4 variables, then tap the cells — or type the minterms like 0, 2, 5, 7 — and press Solve. It draws the best groups and gives you the smallest answer.',
    blocks: [
      { title: 'The cheat code', rules: [
        'Labels in Gray order: 00, 01, 11, 10. The map wraps around: left ↔ right, top ↔ bottom, the 4 corners are neighbours.',
        'No zeros in a group · sizes 1, 2, 4, 8, 16 only · every 1 must be in a group · overlapping is OK.',
        'Make groups as BIG as possible, and use as FEW groups as possible.',
        'Read a group: a variable that stays the same is kept (1 → A, 0 → ~A); a variable that changes is dropped.',
        'A group of 2ᵏ cells drops k letters (2 cells → 1 letter gone, 4 → 2, 8 → 3).',
        'Minterm number: plain letter = 1, bar = 0 → A~BC = 101 = 5.',
        'Chessboard pattern (no 1s touching) = XOR.',
      ] },
      { title: 'Solve any K-map', w: { type: 'kmap', vars: ['A', 'B', 'C', 'D'], ones: [0, 2, 8, 10, 5, 7, 13, 15], mode: 'play', choose: true } },
      { title: 'Practice — now you try (endless questions)', practice: true, w: { type: 'practice', set: 'kmap' } },
    ],
  },
  {
    id: 'cc-adders', video: 'adders', icon: '🧩', title: 'Adders & circuits',
    say: 'Half adder and full adder: the formulas, the truth table and the circuits. Tap the inputs to test any row.',
    blocks: [
      { title: 'The cheat code', rules: [
        'Combinational = output depends only on the inputs now. Sequential = has memory and feedback.',
        'Half adder (2 inputs): S = A ⊕ B · C = A·B.',
        'Full adder (3 inputs): S = A ⊕ B ⊕ Cin · Co = AB + ACin + BCin = AB + Cin(A ⊕ B).',
        'Full adder = 2 half adders + 1 OR gate (2 XOR, 2 AND, 1 OR).',
        'Reading a circuit: go left to right and write the value (or expression) on every wire.',
      ] },
      { title: 'Half adder', w: { type: 'circuit', preset: 'halfAdder' } },
      { title: 'Full adder', w: { type: 'circuit', preset: 'fullAdder' } },
      { title: 'Practice — now you try (endless questions)', practice: true, w: { type: 'practice', set: 'adders' } },
    ],
  },
];
