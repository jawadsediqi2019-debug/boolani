// Hardware & Software — the lessons.
// Every lesson: a hook → small steps with something to touch → quick checks in the middle
// → a "remember this" card → a short quiz at the end (generated, so it is different every time).
// In the text, ~A means "A with a bar" (NOT A).

const ck = (prompt, right, wrongs, explain) => ({ prompt, right, wrongs, explain });

export const HW_PARTS = [
  { id: 1, title: 'Exam cheat codes ⚡' },
  { id: 2, title: 'Number systems' },
  { id: 3, title: 'Binary math & complements' },
  { id: 4, title: 'Logic gates' },
  { id: 5, title: 'Boolean algebra' },
  { id: 6, title: 'K-maps & adders' },
];

export const HW_LESSONS = [
  // =================================================================== PART 2
  {
    id: 'hw-bases', part: 2, mins: 8, title: 'Counting with fewer fingers',
    steps: [
      { say: 'Hi! I\'m Piraki. 👋 Let\'s start with numbers. Why do we count in tens? Because we have 10 fingers! 🖐️🖐️ A number system with 10 digits is called BASE 10. The base (also called the RADIX) is how many different digits you may use.' },
      { say: 'Watch a car odometer count in base 10. When a wheel reaches 9 — the biggest digit — the next step rolls it back to 0 and pushes the next wheel by one. That\'s a CARRY.', w: { type: 'odometer', base: 10, start: 95, title: 'Press +1 and watch 99 roll over' } },
      { say: 'Now switch the odometer to BINARY (base 2). Only two digits: 0 and 1. Now it rolls over after just 1! Count with me: 0, 1, 10, 11, 100…' },
      { say: 'Quick check!', check: ck('In base 8 (octal), what comes right after 7?', '10', ['8', '0', '11'], 'Base 8 has no digit "8". After 7 the wheel rolls back to 0 and carries → 10.') },
      { say: 'Here are the systems you need. Every base uses the digits from 0 up to base − 1. Hexadecimal needs 16 digits, so after 9 it borrows letters: A to F.', w: { type: 'systems' } },
      { say: 'Careful, many students get this wrong: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. F is 15, not 16 — because we start at 0, sixteen digits end at 15.' },
      { say: 'Quick check!', check: ck('Which of these is NOT a valid octal number?', '1792', ['1777', '7', '0'], 'Octal digits only go from 0 to 7, so a 9 is impossible.') },
      { say: 'Two words you will see everywhere: the MSB (most significant bit) is the leftmost bit — the heaviest. The LSB (least significant bit) is the rightmost — the lightest.', w: { type: 'switches', n: 8, value: 0b10010110, title: 'Leftmost = MSB, rightmost = LSB' } },
      { say: 'One more idea: binary is a WEIGHTED code — each position has a weight (8, 4, 2, 1). Some codes are UNWEIGHTED, like Gray code and Excess-3: their positions have no fixed weight. Gray code comes back later in the K-map lessons!' },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'Base b uses digits 0 … b−1', text: 'Binary 0–1 · Octal 0–7 · Decimal 0–9 · Hex 0–9 and A(10) … F(15). After the biggest digit: roll to 0 and carry.' }] } },
    ],
    end: ['digits', 'hexDigit', 'hexDigit'],
  },
  {
    id: 'hw-units', part: 2, mins: 6, title: 'Bits, nibbles, bytes & KB',
    steps: [
      { say: 'One bit is one switch. Group switches and you get bigger units. 4 bits = a NIBBLE (a small bite 😄). 8 bits = a BYTE — enough for one letter.', w: { type: 'switches', n: 8, value: 65, groups: [{ n: 4, name: 'nibble' }, { n: 4, name: 'nibble' }], title: '8 bits = 1 byte. 01000001 is the letter "A"!' } },
      { say: 'Each extra bit DOUBLES the number of values. 8 bits can make 2⁸ = 256 different values: from 0 to 255. Turn all the switches on — you get 255.' },
      { say: 'Quick check!', check: ck('What is the biggest number 4 bits can hold?', '15', ['16', '8', '4'], '1111₂ = 8 + 4 + 2 + 1 = 15. (16 values: 0 to 15.)') },
      { say: 'Here is the whole ladder. In this course a WORD is 16 bits (2 bytes). From KB up, every step is × 1024 — not 1000 — because 1024 = 2¹⁰, a power of 2.', w: { type: 'units' } },
      { say: 'Going to a SMALLER unit? Multiply. Going to a BIGGER unit? Divide. Try the calculator under the ladder: 3 KB → bytes.' },
      { say: 'Quick check!', check: ck('2 KB = ? bytes', '2048', ['2000', '16384', '1024'], '2 × 1024 = 2048 bytes.') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'bit → nibble (4) → byte (8) → word (16)', text: 'Then KB, MB, GB, TB: each × 1024. Smaller unit = multiply, bigger unit = divide.' }] } },
    ],
    end: ['units', 'units', 'units'],
  },
  {
    id: 'hw-todec', part: 2, mins: 9, title: 'Any base → decimal',
    steps: [
      { say: 'Secret: you already know this. In 352, the 3 is worth 300, the 5 is worth 50 and the 2 is worth 2. Each place is worth TEN times the place on its right: 1, 10, 100…', w: { type: 'place', num: '352', base: 10, tryit: false, title: '352 in our normal base 10' } },
      { say: 'In base 2, each place is worth TWO times the place on its right: 1, 2, 4, 8, 16… The method never changes: digit × weight, then add everything up.', w: { type: 'place', num: '1011', base: 2 } },
      { say: '1011₂: 1×8 + 0×4 + 1×2 + 1×1 = 11. Zeros add nothing — so for binary, just add the weights under the 1s!' },
      { say: 'Quick check!', check: ck('110₂ = ?₁₀', '6', ['3', '110', '5'], 'Weights 4, 2, 1 → 4 + 2 = 6.') },
      { say: 'Same method for octal: weights 1, 8, 64, 512… And hex: 1, 16, 256… Remember to turn letters into numbers first: 2AF₁₆ = 2×256 + 10×16 + 15×1 = 687.', w: { type: 'place', num: '2AF', base: 16 } },
      { say: 'Now try your own number! Pick a base, type a number and press "Show me". Type a wrong digit on purpose — like 8 in base 8 — and see what happens.' },
      { say: 'Numbers with a point: after the point the powers go NEGATIVE. In binary the weights are ½, ¼, ⅛… So 1100.10₂ = 8 + 4 + 0.5 = 12.5.', w: { type: 'place', num: '1100.10', base: 2 } },
      { say: 'Quick check!', check: ck('101.1₂ = ?₁₀', '5.5', ['5.1', '6', '11'], '4 + 1 = 5, and the first place after the point is worth ½ → 5.5.') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'Digit × weight, then add', text: 'Weights are powers of the base: … b², b¹, b⁰ . b⁻¹, b⁻² … In binary just add the weights under the 1s.' }] } },
    ],
    end: ['toDec', 'toDec', 'fraction'],
  },
  {
    id: 'hw-fromdec', part: 2, mins: 9, title: 'Decimal → any base',
    steps: [
      { say: 'Going the other way, we use the DIVISION LADDER. Divide by the base, write down the remainder, and keep dividing the answer until it reaches 0.', w: { type: 'divide', n: 25, base: 2 } },
      { say: 'Now the most important part: read the remainders from the BOTTOM UP. The first remainder is the LSB (the smallest place). 25 → 11001₂.' },
      { say: 'Why bottom up? The first division tells you if the number is odd or even — that is the 1s place, the LAST digit. 😉' },
      { say: 'Quick check!', check: ck('You divide 6 by 2 again and again. The remainders, in order, are 0, 1, 1. What is 6 in binary?', '110', ['011', '101', '111'], 'Read from the bottom up: 1, 1, 0 → 110. (Check: 4 + 2 = 6 ✓)') },
      { say: 'Let\'s do a bigger one: 67. Many students make mistakes here — watch every step. 67 → 1000011₂ (64 + 2 + 1).', w: { type: 'divide', n: 67, base: 2 } },
      { say: 'Same ladder for octal — just divide by 8. And for hex divide by 16; any remainder 10 to 15 becomes a letter A to F. Try 250 in base 16: remainders 10 and 15 → FA.', w: { type: 'divide', n: 250, base: 16 } },
      { say: 'Quick check!', check: ck('45₁₀ = ?₈', '55', ['54', '45', '5'], '45 ÷ 8 = 5 remainder 5, then 5 ÷ 8 = 0 remainder 5 → 55₈. Check: 5×8 + 5 = 45 ✓') },
      { say: 'Always check your answer by converting back! Use the "Try your own" box with numbers from your homework.' },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'Divide, keep the remainders, read UP', text: 'Stop when the answer is 0. In hex, remainders 10–15 become A–F. Check by converting back.' }] } },
    ],
    end: ['fromDec', 'fromDec', 'fromDec'],
  },
  {
    id: 'hw-frac', part: 2, mins: 8, title: 'Fractions: multiply, don\'t divide',
    steps: [
      { say: 'Exams love numbers like 25.625. Here is the trick: split it at the point. The whole part (25) uses the division ladder. The fraction part (0.625) uses the opposite: MULTIPLICATION.' },
      { say: 'Multiply the fraction by the base. The whole part of the answer (0 or 1 in binary) is your next digit. Keep only the part after the point and multiply again — until it becomes 0.', w: { type: 'frac', f: 0.625, base: 2 } },
      { say: 'This time read the digits from the TOP DOWN. 0.625 → 0.101₂. A rhyme to remember: "divide the whole and read it UP, multiply the fraction and read it DOWN." 🎵' },
      { say: 'Quick check!', check: ck('0.25 × 2 = 0.5 → 0, then 0.5 × 2 = 1.0 → 1. So 0.25₁₀ = ?₂', '0.01', ['0.10', '0.11', '0.001'], 'Read DOWN: 0 then 1 → 0.01₂ (= ¼ ✓)') },
      { say: 'Put both halves together: 25 = 11001 and 0.625 = .101, so 25.625₁₀ = 11001.101₂. In hex: 25 → 19, and 0.625 × 16 = 10 → A, so 25.625₁₀ = 19.A₁₆.', w: { type: 'frac', f: 0.625, base: 16, title: 'The same fraction in base 16' } },
      { say: 'Some fractions never end! 0.1 in binary goes 0.000110011… forever. Then you just stop after a few digits (usually 4 to 6) — the exam will tell you how many.', w: { type: 'frac', f: 0.1, base: 2, title: '0.1 never ends in binary' } },
      { say: 'Quick check!', check: ck('Which part of 13.75 do you MULTIPLY by the base?', '0.75', ['13', '13.75', 'Neither — you divide both'], 'Whole part: divide (13). Fraction part: multiply (0.75).') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '🎵', title: 'Divide the whole → read UP. Multiply the fraction → read DOWN.', text: 'Then glue them together at the point. 25.625 = 11001.101₂ = 19.A₁₆' }] } },
    ],
    end: ['fraction', 'fraction', 'fromDec'],
  },
  {
    id: 'hw-groups', part: 2, mins: 8, title: 'The binary ↔ octal ↔ hex shortcut',
    steps: [
      { say: 'Here is a gift: 8 = 2³ and 16 = 2⁴. That means one octal digit is EXACTLY 3 bits, and one hex digit is EXACTLY 4 bits. No division needed!', w: { type: 'group', bin: '11010110', size: 4 } },
      { say: 'Binary → hex: cut the bits into groups of 4, starting from the RIGHT (from the point). Each group uses the weights 8 4 2 1. 1101 = 13 = D and 0110 = 6, so 11010110₂ = D6₁₆.' },
      { say: 'Switch to groups of 3 for octal: weights 4 2 1. If the last group on the left is short, add zeros in front — they change nothing.' },
      { say: 'Quick check!', check: ck('101101₂ = ?₈', '55', ['56', '2D', '45'], 'Groups of 3 from the right: 101 101 → 5 5.') },
      { say: 'Going back is even easier: write every digit as its own group of bits. 3F₁₆ → 0011 1111 → 111111₂.', w: { type: 'ungroup', num: '3F', base: 16 } },
      { say: 'Octal ↔ hex? Go THROUGH binary: octal → bits → regroup in 4s → hex. Points work too — group away from the point on both sides: 11001.101₂ → 0001 1001 . 1010 → 19.A₁₆.', w: { type: 'group', bin: '11001.101', size: 4, title: 'With a point: group outwards from the point' } },
      { say: 'Quick check!', check: ck('Why do we group in 4s for hex?', 'Because 16 = 2⁴', ['Because hex has 4 letters', 'Because a byte has 4 bits', 'It is just a tradition'], '16 = 2⁴, so one hex digit covers exactly 4 bits.') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'Octal = 3 bits · Hex = 4 bits', text: 'Group from the point outwards, pad with zeros. Octal ↔ hex always goes through binary.' }] } },
    ],
    end: ['group', 'group', 'ungroup'],
  },

  // =================================================================== PART 3
  {
    id: 'hw-add', part: 3, mins: 8, title: 'Binary addition & multiplication',
    steps: [
      { say: 'Binary addition has only FOUR rules. That\'s it — the whole thing!', w: { type: 'cards', cols: 4, items: [
        { title: '0 + 0', text: '= 0' }, { title: '0 + 1', text: '= 1' }, { title: '1 + 1', text: '= 10 → write 0, carry 1' }, { title: '1 + 1 + 1', text: '= 11 → write 1, carry 1' }] } },
      { say: 'Why is 1 + 1 = 10? Because 2 in binary is written 10. It\'s just like 5 + 5 in decimal: write 0, carry 1.' },
      { say: 'Let\'s add 1011 + 0110 together, column by column, starting on the RIGHT. Press "Next column".', w: { type: 'arith', a: '1011', b: '0110', op: '+' } },
      { say: 'Always check in decimal: 1011 = 11 and 0110 = 6. 11 + 6 = 17 = 10001₂ ✓. Now try your own numbers!' },
      { say: 'Quick check!', check: ck('111₂ + 1₂ = ?', '1000', ['112', '110', '1111'], '1+1 = 10 carry, carry ripples through every column → 1000. (7 + 1 = 8 ✓)') },
      { say: 'Multiplication is even easier, because you only ever multiply by 0 or 1. Each 1 copies the top number (shifted left), each 0 gives zeros. Then add — "shift and add".', w: { type: 'arith', a: '101', b: '11', op: '×', title: 'Shift and add' } },
      { say: 'Division works like long division in decimal — but each step the answer digit is only 0 ("doesn\'t fit") or 1 ("fits, subtract").' },
      { say: 'Quick check!', check: ck('110₂ × 10₂ = ?', '1100', ['120', '1000', '111'], 'Multiplying by 10₂ (= 2) just shifts left and adds a 0. 6 × 2 = 12 = 1100₂.') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: '1 + 1 = 10 (write 0, carry 1)', text: 'Start on the right. Multiply = shift and add. Always check in decimal.' }] } },
    ],
    end: ['addBin', 'addBin', 'mulBin'],
  },
  {
    id: 'hw-sub', part: 3, mins: 7, title: 'Binary subtraction (borrowing)',
    steps: [
      { say: 'Subtraction rules: 0 − 0 = 0, 1 − 0 = 1, 1 − 1 = 0… and the tricky one: 0 − 1. You can\'t, so you BORROW 1 from the left. In binary that borrowed 1 is worth 2, so 10 − 1 = 1.', w: { type: 'cards', cols: 4, items: [
        { title: '0 − 0', text: '= 0' }, { title: '1 − 0', text: '= 1' }, { title: '1 − 1', text: '= 0' }, { title: '0 − 1', text: 'borrow → 10 − 1 = 1' }] } },
      { say: 'Watch 1011 − 0110. When a column is too small, we borrow from the left neighbour — the neighbour becomes one smaller.', w: { type: 'arith', a: '1011', b: '0110', op: '-' } },
      { say: 'Check: 11 − 6 = 5 = 101₂ ✓. Borrowing is the place where most mistakes happen, so go slowly and mark every borrow.' },
      { say: 'Quick check!', check: ck('1000₂ − 1₂ = ?', '111', ['1001', '0001', '1111'], 'You borrow all the way from the 1 on the left: 8 − 1 = 7 = 111₂.') },
      { say: 'Coming up next: computers usually don\'t subtract this way at all. They ADD a "complement" instead. Let\'s see that magic trick!' },
    ],
    end: ['subBin', 'subBin', 'addBin'],
  },
  {
    id: 'hw-comp', part: 3, mins: 10, title: 'Complements: r\'s and (r−1)\'s',
    steps: [
      { say: 'A complement answers one question: how much is MISSING to reach a round number? The complement of 7 (to reach 10) is 3. The complement of 30 (to reach 100) is 70.', w: { type: 'cards', cols: 4, items: [
        { title: '7', back: '3', backText: '7 + 3 = 10' }, { title: '4', back: '6', backText: '4 + 6 = 10' }, { title: '1', back: '9', backText: '1 + 9 = 10' }, { title: '30', back: '70', backText: '30 + 70 = 100' }], note: 'Tap a card to reveal its complement.' } },
      { say: 'Every base has TWO complements. The radix complement — r\'s — and the diminished radix complement — (r−1)\'s. For decimal that\'s 10\'s and 9\'s. For binary 2\'s and 1\'s. Octal: 8\'s and 7\'s. Hex: 16\'s and 15\'s.', w: { type: 'cards', cols: 2, items: [
        { icon: '➖', title: '(r−1)\'s complement', text: 'Formula: (rⁿ − 1) − N. Easy way: subtract EVERY digit from the biggest digit (9, 7, 1, F).' },
        { icon: '➕', title: 'r\'s complement', text: 'Formula: rⁿ − N. Easy way: (r−1)\'s complement + 1.' }] } },
      { say: 'Here it is for 4527 in base 10. 9999 − 4527 = 5472 (9\'s complement). Add 1 → 5473 (10\'s complement). Change the number and the base and try it!', w: { type: 'comp', num: '4527', base: 10 } },
      { say: 'Quick check!', check: ck('9\'s complement of 3500?', '6499', ['6500', '7500', '3499'], '9999 − 3500 = 6499. (6500 would be the 10\'s complement.)') },
      { say: 'In binary the biggest digit is 1, so the 1\'s complement is just FLIP every bit. The 2\'s complement = flip + 1. And there is a fast shortcut: from the right, copy up to the first 1, then flip the rest.', w: { type: 'comp', num: '10110', base: 2 } },
      { say: 'Octal: biggest digit 7. The 7\'s complement of 65₈ is 77 − 65 = 12₈ (not 22!). The 8\'s complement is 12 + 1 = 13₈.', w: { type: 'comp', num: '65', base: 8 } },
      { say: 'Quick check!', check: ck('2\'s complement of 01100?', '10100', ['10011', '01101', '00011'], 'Flip → 10011, add 1 → 10100. Shortcut: copy "100" from the right, flip "01" → "10" → 10100.') },
      { say: 'Quick check!', check: ck('15\'s complement of 3A₁₆?', 'C5', ['C6', '3A', 'D6'], 'F − 3 = C, F − A = 5 → C5. (The 16\'s complement would be C6.)') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: '(r−1)\'s: every digit from the biggest digit. r\'s: then + 1.', text: 'Binary: 1\'s = flip, 2\'s = flip + 1 (or copy up to the first 1 from the right, flip the rest).' }] } },
    ],
    end: ['comp2', 'compR', 'compR'],
  },
  {
    id: 'hw-compsub', part: 3, mins: 6, title: 'Why complements? Subtract by adding',
    steps: [
      { say: 'Here is why computers love complements: the ALU only needs an ADDER. To do A − B it adds A + (r\'s complement of B), then throws away the extra carry.', w: { type: 'compsub', a: '72532', b: '3250', base: 10 } },
      { say: 'If an extra carry appears at the front → drop it, the answer is positive. If NO carry appears → the answer is negative: take the complement of the sum and put a minus sign.' },
      { say: 'Same thing in binary with the 2\'s complement. Try it: 1010100 − 1000011.', w: { type: 'compsub', a: '1010100', b: '1000011', base: 2 } },
      { say: 'Quick check!', check: ck('A computer does A − B by…', 'adding A and the 2\'s complement of B', ['subtracting with borrows', 'dividing A by B', 'adding A and B, then flipping'], 'A − B = A + (2\'s complement of B), and the extra carry is thrown away.') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'A − B = A + complement(B)', text: 'Extra carry → drop it, positive. No carry → negative: complement the result.' }] } },
    ],
    end: ['compR', 'comp2', 'subBin'],
  },

  // =================================================================== PART 4
  {
    id: 'hw-gates', part: 4, mins: 9, title: 'AND, OR, NOT — the three bosses',
    steps: [
      { say: 'Every chip in the world — your phone, a rocket, a calculator — is built from tiny decision-makers called LOGIC GATES. They take bits in and give one bit out. Meet the three bosses.' },
      { say: 'AND is a bank vault with two keys. 🔑🔑 It opens (1) ONLY if key A AND key B are both turned. Tap the inputs and watch the truth table.', w: { type: 'circuit', preset: 'AND', story: 'AND: output 1 only when ALL inputs are 1. Written A·B (or AB). Shape: a "D".' } },
      { say: 'OR is a house with two doorbells. 🔔 If the front OR the back bell is pressed — or both — the bell rings (1).', w: { type: 'circuit', preset: 'OR', story: 'OR: output 1 when AT LEAST ONE input is 1. Written A + B. Shape: a shield / bullet.' } },
      { say: 'Quick check!', check: ck('A = 1 and B = 0. What does an AND gate output?', '0', ['1'], 'AND needs BOTH inputs to be 1.') },
      { say: 'NOT is the rebel. 😤 Whatever you say, it says the opposite. 1 becomes 0, 0 becomes 1. The little circle (the "bubble") means NOT — remember that bubble!', w: { type: 'circuit', preset: 'NOT', story: 'NOT (inverter): output is the opposite. Written Ā or A′. Shape: triangle + bubble.' } },
      { say: 'And the BUFFER — a triangle without the bubble. It doesn\'t change the bit; it just makes a weak signal strong again, like a relay runner passing the baton.', w: { type: 'circuit', preset: 'BUF', story: 'Buffer: output = input. Used to strengthen or delay a signal.' } },
      { say: 'Quick check!', check: ck('Which gate is 0 only when ALL its inputs are 0?', 'OR', ['AND', 'NOT', 'Buffer'], 'OR is 1 if any input is 1, so it is 0 only when every input is 0.') },
      { say: 'Here is the whole gate family in one place. Bubble = NOT, so NAND = AND + NOT and NOR = OR + NOT. We will meet them soon.', w: { type: 'gates' } },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 3, items: [{ icon: '🔑', title: 'AND = both', text: 'A·B' }, { icon: '🔔', title: 'OR = at least one', text: 'A + B' }, { icon: '😤', title: 'NOT = opposite', text: 'Ā — the bubble means NOT' }] } },
    ],
    end: ['gateOut', 'gateOut', 'gateName'],
  },
  {
    id: 'hw-enable', part: 4, mins: 6, title: 'Gates as on/off switches & delay',
    steps: [
      { say: 'A trick used inside every CPU: use one input of a gate as a CONTROL switch, and send data through the other one.' },
      { say: 'AND gate: set Control = 1 and the data passes straight through (ENABLED). Set Control = 0 and the output is stuck at 0, whatever the data does (DISABLED). Try it!', w: { type: 'circuit', preset: 'AND', names: ['Data', 'Ctrl'], story: 'AND: Ctrl = 1 → output = Data (enabled). Ctrl = 0 → output always 0 (disabled).' } },
      { say: 'OR gate is the mirror: Control = 0 lets the data pass, Control = 1 forces the output to 1.', w: { type: 'circuit', preset: 'OR', names: ['Data', 'Ctrl'], story: 'OR: Ctrl = 0 → output = Data (enabled). Ctrl = 1 → output always 1 (disabled).' } },
      { say: 'Quick check!', check: ck('An OR gate has its control input at 1. The output is…', 'Always 1', ['Always 0', 'The same as the data', 'The opposite of the data'], 'OR with 1 is always 1 — the gate is "disabled".') },
      { say: 'One more truth about real gates: they are FAST, but not instant. After an input changes, the output needs a tiny moment to follow. That moment is called PROPAGATION DELAY. Here it is slowed down a million times — flip A and watch.', w: { type: 'circuit', preset: 'AND', values: [0, 1], delay: 900, story: 'Real gates: a few nanoseconds. Many gates in a row → the delays add up, which limits how fast a chip can run.' } },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 2, items: [{ icon: '🚪', title: 'AND: 1 enables, 0 disables (stuck at 0)', text: '' }, { icon: '🚪', title: 'OR: 0 enables, 1 disables (stuck at 1)', text: '' }, { icon: '⏱', title: 'Propagation delay', text: 'the small time a gate needs before its output changes' }] } },
    ],
    end: ['enable', 'enable', 'gateOut'],
  },
  {
    id: 'hw-nand', part: 4, mins: 9, title: 'NAND & NOR — the LEGO gates',
    steps: [
      { say: 'NAND = NOT AND. Put a bubble on an AND gate and every answer flips: NAND is 0 only when BOTH inputs are 1.', w: { type: 'circuit', preset: 'NAND' } },
      { say: 'NOR = NOT OR: it is 1 only when BOTH inputs are 0.', w: { type: 'circuit', preset: 'NOR' } },
      { say: 'Quick check!', check: ck('A = 1, B = 1. What does a NAND gate output?', '0', ['1'], 'AND would give 1, and the bubble flips it → 0.') },
      { say: 'Now the amazing part. With ONLY NAND gates you can build ANY circuit — like LEGO bricks. 🧱 That\'s why NAND and NOR are called UNIVERSAL gates. Factories love them: one kind of brick for everything.' },
      { say: 'Brick 1 — NOT from 1 NAND: connect both inputs together. Then NAND(A, A) = NOT A. Tap A.', w: { type: 'circuit', preset: 'nandNot' } },
      { say: 'Brick 2 — AND from 2 NANDs: a NAND, then a NAND-as-NOT to flip it back.', w: { type: 'circuit', preset: 'nandAnd' } },
      { say: 'Brick 3 — OR from 3 NANDs: flip A, flip B, then NAND them. (That\'s De Morgan\'s law in disguise — coming in Part 5!)', w: { type: 'circuit', preset: 'nandOr' } },
      { say: 'Brick 4 — NOR from 4 NANDs: build an OR (3 NANDs), then flip it with one more.', w: { type: 'circuit', preset: 'nandNor' } },
      { say: 'Quick check!', check: ck('How many NAND gates do you need to build an OR gate?', '3', ['1', '2', '4'], 'NOT A, NOT B, then a NAND of those two → 3 NANDs.') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 4, items: [{ title: 'NOT', text: '1 NAND' }, { title: 'AND', text: '2 NANDs' }, { title: 'OR', text: '3 NANDs' }, { title: 'NOR', text: '4 NANDs' }], note: 'Counting rhyme: NOT-AND-OR-NOR = 1-2-3-4. (With only NORs: NOT 1, OR 2, AND 3, NAND 4.)' } },
    ],
    end: ['universal', 'universal', 'gateOut'],
  },
  {
    id: 'hw-xor', part: 4, mins: 9, title: 'XOR & XNOR — the difference detector',
    steps: [
      { say: 'Have you seen a staircase light with a switch at the bottom AND one at the top? 💡 Flip EITHER switch and the light changes. That is XOR — "exclusive OR".', w: { type: 'circuit', preset: 'XOR', story: 'XOR: 1 when the inputs are DIFFERENT. Written A ⊕ B. Shape: OR with an extra curved line.' } },
      { say: 'XOR answers one question: "are they DIFFERENT?" 0 and 1 → yes (1). 1 and 1 → no (0). That is the only difference from OR: when both are 1, OR says 1 but XOR says 0.' },
      { say: 'XNOR is XOR with a bubble: "are they the SAME?" It is an equality checker — 1 when the inputs match.', w: { type: 'circuit', preset: 'XNOR', story: 'XNOR: 1 when the inputs are EQUAL. Written (A ⊕ B)′ or A ⊙ B.' } },
      { say: 'Quick check!', check: ck('A = 1, B = 1. XOR output?', '0', ['1'], 'The inputs are the same, so XOR says 0.') },
      { say: 'XOR can be built from the basic gates: A ⊕ B = ~AB + A~B. In words: "A is 0 and B is 1, OR A is 1 and B is 0" — exactly "different".', w: { type: 'circuit', preset: 'xorBasic' } },
      { say: 'Four XOR properties that solve many exam questions. Tap each card to check yourself.', w: { type: 'cards', cols: 4, items: [
        { title: 'A ⊕ 0', back: 'A', backText: 'XOR with 0 changes nothing' }, { title: 'A ⊕ 1', back: '~A', backText: 'XOR with 1 flips' }, { title: 'A ⊕ A', back: '0', backText: 'same → 0' }, { title: 'A ⊕ ~A', back: '1', backText: 'different → 1' }] } },
      { say: 'A famous exam question: "X goes through 20 XOR gates; the other input of each is 1. What comes out?" Each gate FLIPS. 20 flips is even → you are back to X! Play with the chain.', w: { type: 'xorchain', n: 20, k: 1 } },
      { say: 'Quick check!', check: ck('X passes through 7 XOR gates, each with its other input = 1. Output?', '~X', ['X', '0', '1'], '7 flips is odd → X̄.') },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 2, items: [{ icon: '💡', title: 'XOR = different', text: 'A ⊕ B = ~AB + A~B · ⊕1 flips, ⊕0 keeps' }, { icon: '🤝', title: 'XNOR = same', text: '(A ⊕ B)′ = AB + ~A~B · an equality checker' }] } },
    ],
    end: ['xorProp', 'xorChain', 'gateName'],
  },
  {
    id: 'hw-read', part: 4, mins: 6, title: 'Reading a circuit like a detective',
    steps: [
      { say: 'Exams often show a circuit and ask: what is the output? Or: write its expression. The detective method: go LEFT to RIGHT, and write the value (or expression) on EVERY wire.' },
      { say: 'Here is a circuit with three inputs. Before tapping anything, guess the output for A = 1, B = 0, C = 1. Then tap the inputs and check!', w: { type: 'circuit', spec: { inputs: ['A', 'B', 'C'], gates: [{ id: 'g1', type: 'AND', in: ['A', 'B'] }, { id: 'g2', type: 'OR', in: ['B', 'C'] }, { id: 'g3', type: 'XOR', in: ['g1', 'g2'] }], outputs: [{ from: 'g3', name: 'Q', expr: 'AB ⊕ (B + C)' }] } } },
      { say: 'Step by step for A = 1, B = 0, C = 1: the AND gives 1·0 = 0. The OR gives 0 + 1 = 1. The XOR gets 0 and 1 → different → 1.' },
      { say: 'For the EXPRESSION, do the same with letters: AND → AB, OR → B + C, XOR → AB ⊕ (B + C). Use brackets so the order is clear.' },
      { say: 'Your turn — one with real numbers.', check: 'circuitOut' },
      { say: 'And one with letters.', check: 'circuitExpr' },
    ],
    end: ['circuitOut', 'circuitExpr', 'circuitOut'],
  },

  // =================================================================== PART 5
  {
    id: 'hw-notation', part: 5, mins: 8, title: 'Boolean algebra: the language of gates',
    steps: [
      { say: 'Boolean algebra is math with only two numbers: 0 and 1. It was invented by George Boole in the 1800s — 100 years before computers existed! — and now every chip is designed with it.' },
      { say: 'Three symbols. OR is written +. AND is written · or just letters side by side (AB). NOT is a bar over the letter (~A) or a dash after it (A′).', w: { type: 'cards', cols: 3, items: [{ title: 'A + B', text: 'A OR B' }, { title: 'A · B = AB', text: 'A AND B' }, { title: '~A = A′', text: 'NOT A' }] } },
      { say: 'Order of operations — like × before + in normal math: first brackets, then NOT, then AND, then OR.', w: { type: 'cards', cols: 4, items: [{ icon: '1️⃣', title: '( )', text: 'brackets' }, { icon: '2️⃣', title: 'NOT', text: 'the bar' }, { icon: '3️⃣', title: 'AND', text: '·' }, { icon: '4️⃣', title: 'OR', text: '+' }] } },
      { say: 'Quick check!', check: ck('In A + B·C, which operation happens first?', 'AND (B·C)', ['OR (A + B)', 'Left to right', 'They happen together'], 'AND before OR, just like × before +. So it is A + (B·C).') },
      { say: 'A TRUTH TABLE lists every possible input and the output. With n inputs there are 2ⁿ rows: 2 inputs → 4 rows, 3 → 8, 4 → 16. Fill this one row by row — try to guess each row first!', w: { type: 'truth', expr: '~AB + AC', showNot: true } },
      { say: 'The middle columns are your scratch work — one column per small piece. That way you never make a mistake in your head. You can type any expression in the box — use + for OR, AB for AND and \' or ~ for NOT.', w: { type: 'truth', expr: "A + B'C", tryit: true } },
      { say: 'Quick check!', check: 'rows' },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: '+ is OR · AB is AND · bar is NOT', text: 'Order: brackets → NOT → AND → OR. Truth table: 2ⁿ rows.' }] } },
    ],
    end: ['precedence', 'precedence', 'rows'],
  },
  {
    id: 'hw-laws', part: 5, mins: 10, title: 'The laws — cheat codes for simplifying',
    steps: [
      { say: 'Boolean laws are cheat codes 🎮: they let you make long expressions short, and a shorter expression means a cheaper, faster circuit with fewer gates. Most of them you can figure out yourself — tap each card and guess first!' },
      { say: 'Laws with 0 and 1. Think of OR as "is anyone 1?" and AND as "is everyone 1?".', w: { type: 'cards', cols: 4, items: [
        { title: 'A + 0', back: 'A', backText: 'Identity' }, { title: 'A · 1', back: 'A', backText: 'Identity' }, { title: 'A + 1', back: '1', backText: 'one 1 is enough for OR' }, { title: 'A · 0', back: '0', backText: 'one 0 kills AND' }] } },
      { say: 'Laws about A and itself.', w: { type: 'cards', cols: 4, items: [
        { title: 'A + A', back: 'A', backText: 'Idempotent — no "2A"!' }, { title: 'A · A', back: 'A', backText: 'Idempotent' }, { title: 'A + ~A', back: '1', backText: 'Complement: one is always 1' }, { title: 'A · ~A', back: '0', backText: 'Complement: never both 1' }] } },
      { say: 'Quick check!', check: ck('A + A + A = ?', 'A', ['3A', '1', '0'], 'Idempotent law: OR-ing A with itself is still A. There are no 2s or 3s in Boolean algebra!') },
      { say: 'Double complement: NOT NOT A is A — like "I am NOT NOT hungry" means "I am hungry". 😋 And the "moving" laws from normal math still work: Commutative (A + B = B + A), Associative ((A + B) + C = A + (B + C)), Distributive (A(B + C) = AB + AC).', w: { type: 'cards', cols: 2, items: [
        { title: 'Double complement', text: '(A′)′ = A' }, { title: 'Commutative', text: 'A + B = B + A · AB = BA' }, { title: 'Associative', text: '(A + B) + C = A + (B + C)' }, { title: 'Distributive', text: 'A(B + C) = AB + AC' }] } },
      { say: 'Now a STRANGE one that is NOT true in normal math: A + BC = (A + B)(A + C). Don\'t believe me? Let the truth table prove it — the two columns match in every row.', w: { type: 'truth', expr: 'A + BC', prove: '(A + B)(A + C)', steps: false } },
      { say: 'And absorption — the biggest time-saver: A + AB = A. If A is 1, the whole thing is 1. If A is 0, both parts are 0. So the AB part adds nothing — it gets "absorbed".', w: { type: 'truth', expr: 'A + AB', prove: 'A', steps: false } },
      { say: 'Quick check!', check: 'laws' },
      { say: 'Prove ANY law yourself: type "left = right" in the box, e.g. A(A + B) = A, and fill the table.', w: { type: 'truth', expr: 'A(A + B)', prove: 'A', steps: false, tryit: true } },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 2, items: [{ title: 'A + 1 = 1 · A·0 = 0', text: 'A + 0 = A · A·1 = A' }, { title: 'A + A = A · A + ~A = 1', text: 'A·A = A · A·~A = 0' }, { title: 'A + AB = A', text: 'absorption' }, { title: 'A + BC = (A+B)(A+C)', text: 'the strange distributive law' }] } },
    ],
    end: ['laws', 'laws', 'laws'],
  },
  {
    id: 'hw-demorgan', part: 5, mins: 7, title: 'De Morgan: break the bar, change the sign',
    steps: [
      { say: 'This one is the MOST important law — it is on almost every exam. De Morgan has a rhyme: "Break the bar, change the sign." ✂️' },
      { say: 'Rule 1: (A + B)′ = ~A · ~B. NOT (A OR B) = (NOT A) AND (NOT B). In real life: "I did NOT eat pizza or burger" means "I didn\'t eat pizza AND I didn\'t eat burger."', w: { type: 'truth', expr: "(A + B)'", prove: '~A~B', steps: false } },
      { say: 'Rule 2: (A · B)′ = ~A + ~B. NOT (A AND B) = (NOT A) OR (NOT B). "It is NOT both sunny and warm" means "it is not sunny, OR it is not warm (or both)".', w: { type: 'truth', expr: "(AB)'", prove: '~A + ~B', steps: false } },
      { say: 'Here are both sides built as circuits. Tap the inputs — the two lamps ALWAYS agree.', w: { type: 'circuit', preset: 'demorgan' } },
      { say: 'Quick check!', check: ck('(A · B · C)′ = ?', '~A + ~B + ~C', ['~A · ~B · ~C', '~A + B + C', 'A + B + C'], 'Break the bar over every letter AND change every · into +.') },
      { say: 'This is why NAND is universal: a NAND gate is the SAME as an OR gate with bubbles on its inputs (~A + ~B). Same idea for NOR = AND with inverted inputs.' },
      { say: 'Quick check!', check: 'demorgan' },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 2, items: [{ icon: '✂️', title: '(A + B)′ = ~A·~B', text: 'break the bar, + becomes ·' }, { icon: '✂️', title: '(A·B)′ = ~A + ~B', text: 'break the bar, · becomes +' }] } },
    ],
    end: ['demorgan', 'demorgan', 'laws'],
  },
  {
    id: 'hw-simplify', part: 5, mins: 10, title: 'Simplifying step by step',
    steps: [
      { say: 'Time to use the cheat codes for real. Plan: look for a common factor, take it out, then hunt for A + ~A = 1, A + 1 = 1 or absorption. Each step uses ONE law — write its name next to it.' },
      { say: 'Example 1: AB + A~B. Both terms have A — factor it out.', w: { type: 'steps', title: 'Simplify AB + A~B', lines: [
        { e: 'AB + A~B', why: 'start' }, { e: 'A(B + ~B)', why: 'distributive: take A out' }, { e: 'A·1', why: 'complement: B + ~B = 1' }, { e: 'A', why: 'identity: A·1 = A' }] } },
      { say: 'Quick check!', check: ck('Simplify ~AB + AB', 'B', ['A', 'AB', '1'], 'B(~A + A) = B·1 = B.') },
      { say: 'Example 2 — a classic exam question: AB + BC + ABC. The term ABC is "inside" AB, so it gets absorbed.', w: { type: 'steps', title: 'Simplify AB + BC + ABC', lines: [
        { e: 'AB + BC + ABC', why: 'start' }, { e: 'AB(1 + C) + BC', why: 'take AB out of AB and ABC' }, { e: 'AB·1 + BC', why: '1 + C = 1' }, { e: 'AB + BC', why: 'identity' }] } },
      { say: 'Example 3: A + ~AB. This one hides a trick — use the strange distributive law.', w: { type: 'steps', title: 'Simplify A + ~AB', lines: [
        { e: 'A + ~AB', why: 'start' }, { e: '(A + ~A)(A + B)', why: 'A + BC = (A + B)(A + C)' }, { e: '1·(A + B)', why: 'A + ~A = 1' }, { e: 'A + B', why: 'identity' }] } },
      { say: 'Example 4 — PROVE that A ⊕ B = (A + B)(~A + ~B). Multiply out and watch the zeros disappear.', w: { type: 'steps', title: 'Prove (A + B)(~A + ~B) = A ⊕ B', lines: [
        { e: '(A + B)(~A + ~B)', why: 'start' }, { e: 'A~A + A~B + B~A + B~B', why: 'multiply out (distributive)' }, { e: '0 + A~B + ~AB + 0', why: 'A·~A = 0' }, { e: 'A~B + ~AB', why: 'identity' }, { e: 'A ⊕ B', why: 'that is the XOR formula!' }] } },
      { say: 'Quick check!', check: 'simplify' },
      { say: 'Not sure about your answer? Prove it with a truth table: if the columns match in every row, you\'re right. Type yours here!', w: { type: 'truth', expr: 'AB + BC + ABC', prove: 'AB + BC', steps: false, tryit: true } },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'Factor → find X + ~X = 1 or 1 + X = 1 → clean up', text: 'One law per line, write its name. Check with a truth table when unsure.' }] } },
    ],
    end: ['simplify', 'simplify', 'demorgan'],
  },

  // =================================================================== PART 6
  {
    id: 'hw-kmap1', part: 6, mins: 9, title: 'K-maps: a map where neighbours differ by one',
    steps: [
      { say: 'Simplifying with laws needs clever ideas. A Karnaugh map (K-map) needs only your EYES. 👀 It is the truth table folded into a grid, so the answers that can be combined sit next to each other.' },
      { say: 'The secret is the order of the labels: 00, 01, 11, 10 — NOT 00, 01, 10, 11. This is Gray code: neighbours differ in exactly ONE bit. Compare it with normal counting — normal counting sometimes changes 2 or 3 bits at once.', w: { type: 'gray', n: 3 } },
      { say: 'Quick check!', check: ck('In a K-map, which label comes after 01?', '11', ['10', '00', '02'], 'Gray order: 00 → 01 → 11 → 10. Only one bit changes each step.') },
      { say: 'Each cell is one row of the truth table — one MINTERM. The small number in the corner is its row number. Plain letter = 1, barred letter = 0: so A~BC = 101 = cell 5.', w: { type: 'kmap', vars: ['A', 'B', 'C'], ones: [5], title: 'A 3-variable map: A on the rows, BC on the columns', groups: 'none' } },
      { say: 'To put an expression in the map, put a 1 in every cell of each term. Press "Next term" and watch ~A~B~C + ~AB~C + ~ABC + AB~C fill in.', w: { type: 'kmap', vars: ['A', 'B', 'C'], expr: '~A~B~C + ~AB~C + ~ABC + AB~C', mode: 'fill' } },
      { say: 'Exams also write functions as a list of minterm numbers: f(x, y, z) = Σm(2, 3, 4, 5) means "put a 1 in cells 2, 3, 4 and 5". Σ means "sum of" — OR of those minterms.', w: { type: 'kmap', vars: ['x', 'y', 'z'], ones: [2, 3, 4, 5], groups: 'none', title: 'f(x, y, z) = Σm(2, 3, 4, 5)' } },
      { say: 'Quick check!', check: 'minterm' },
      { say: 'One more secret: the map WRAPS AROUND like the world map in a video game 🌍 — walk off the right edge and you appear on the left. So the left and right columns are neighbours, and in a 4-variable map so are the top and bottom rows.' },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'Labels: 00, 01, 11, 10 (Gray code)', text: 'One cell = one minterm. Plain letter = 1, bar = 0. The map wraps around at the edges.' }] } },
    ],
    end: ['minterm', 'kmapRule', 'minterm'],
  },
  {
    id: 'hw-kmap2', part: 6, mins: 12, title: 'Grouping: the 7 rules',
    steps: [
      { say: 'Now we circle the 1s in groups. Each group becomes ONE short term. The game has 7 rules — think of drawing boxes around candy on a tray. 🍬', w: { type: 'cards', cols: 2, items: [
        { icon: '1️⃣', title: 'No zeros', text: 'a group may never contain a 0' }, { icon: '2️⃣', title: 'Sizes 1, 2, 4, 8, 16', text: 'powers of 2 only — never 3 or 6' },
        { icon: '3️⃣', title: 'As BIG as possible', text: 'bigger group = shorter term' }, { icon: '4️⃣', title: 'Every 1 in a group', text: 'no 1 left alone' },
        { icon: '5️⃣', title: 'Overlap is OK', text: 'a 1 may be in two groups' }, { icon: '6️⃣', title: 'Wrap & corners', text: 'opposite edges and the 4 corners are neighbours' },
        { icon: '7️⃣', title: 'As FEW groups as possible', text: 'fewer groups = fewer terms' }] } },
      { say: 'How to read a group: look at each variable. If it stays the SAME everywhere in the group, keep it (1 → A, 0 → ~A). If it CHANGES inside the group, drop it. Here, Σm(2, 3, 4, 5) gives two groups of 2.', w: { type: 'kmap', vars: ['x', 'y', 'z'], ones: [2, 3, 4, 5], mode: 'groups' } },
      { say: 'Top group (cells 2, 3): x = 0 and y = 1 stay the same, z changes → ~xy. Bottom group (cells 4, 5): x = 1, y = 0 → x~y. Answer: F = ~xy + x~y — that\'s XOR!' },
      { say: 'Quick check!', check: 'kmapTerm' },
      { say: 'Back to ~A~B~C + ~AB~C + ~ABC + AB~C. Press "Next group" — notice the cell in the middle is used by three groups. That\'s allowed (rule 5)!', w: { type: 'kmap', vars: ['A', 'B', 'C'], expr: '~A~B~C + ~AB~C + ~ABC + AB~C', mode: 'groups' } },
      { say: 'Four variables: AB on the rows, CD on the columns, 16 cells. The 4 CORNERS are all neighbours (the map wraps both ways), so they make one group of 4 → ~B~D.', w: { type: 'kmap', vars: ['A', 'B', 'C', 'D'], ones: [0, 2, 8, 10], mode: 'groups', title: 'Corner grouping' } },
      { say: 'A bigger one. Be greedy: the two bottom rows are a group of 8 → A. The two right columns are another group of 8 → C. The 1s still alone are the corners — and the corners make ~B~D. Answer: A + C + ~B~D. (A common mistake is to use small groups and get a longer answer!)', w: { type: 'kmap', vars: ['A', 'B', 'C', 'D'], expr: 'A + C + ~B~C~D', mode: 'groups' } },
      { say: 'Quick check!', check: ck('A group of 8 cells in a 4-variable K-map gives a term with how many letters?', '1', ['2', '3', '8'], '8 = 2³ cells → 3 variables drop out → 4 − 3 = 1 letter left.') },
      { say: 'Now YOU play: tap cells to make your own map, try to group it in your head, then press "Solve it" to check. Use 🎲 for random puzzles.', w: { type: 'kmap', vars: ['A', 'B', 'C', 'D'], ones: [1, 5, 7, 13, 15], mode: 'play' } },
      { say: 'Exam check!', check: 'kmapSolve' },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 1, items: [{ icon: '📌', title: 'Biggest groups, fewest groups, powers of 2, no zeros, wrap around', text: 'Read a group: same → keep (1 = A, 0 = Ā), changes → drop. Group of 2ᵏ cells drops k letters.' }] } },
    ],
    end: ['kmapSolve', 'kmapSolve', 'kmapRule'],
  },
  {
    id: 'hw-half', part: 6, mins: 8, title: 'Circuits with memory? + the half adder',
    steps: [
      { say: 'Circuits come in two kinds. COMBINATIONAL: the output depends only on the inputs RIGHT NOW — like a calculator. SEQUENTIAL: it also REMEMBERS the past, using a memory element and a feedback loop — like an elevator that knows which floor it is on.', w: { type: 'diagram', name: 'seqcomb' } },
      { say: 'Quick check!', check: ck('A traffic light that changes based on its current colour is…', 'Sequential', ['Combinational', 'A half adder', 'A NAND gate'], 'It must remember its current state → it needs memory → sequential.') },
      { say: 'Now let\'s build something REAL: a circuit that adds. Adding two single bits: 0+0 = 0, 0+1 = 1, 1+0 = 1, 1+1 = 10 — a SUM bit and a CARRY bit.' },
      { say: 'Look at the columns. Sum is 1 when the inputs are DIFFERENT — that\'s XOR! Carry is 1 only when BOTH are 1 — that\'s AND! So: S = A ⊕ B and C = A·B. This is the HALF ADDER. Try 1 + 1!', w: { type: 'circuit', preset: 'halfAdder' } },
      { say: 'You can get the same result from K-maps: the sum map has two 1s on a diagonal (~AB + A~B = A ⊕ B) and the carry map has a single 1 (AB).', w: { type: 'kmap', vars: ['A', 'B'], expr: 'A~B + ~AB', title: 'K-map for the sum S' } },
      { say: 'Quick check!', check: ck('Which gate gives the CARRY of a half adder?', 'AND', ['XOR', 'OR', 'NOT'], 'You only carry when 1 + 1 → both inputs 1 → AND.') },
      { say: 'Why "half"? It can\'t accept a carry coming FROM a previous column — so it can only add the rightmost column. To add real numbers we need its big brother…' },
    ],
    end: ['adder', 'adder', 'gateOut'],
  },
  {
    id: 'hw-full', part: 6, mins: 10, title: 'The full adder — build a calculator',
    steps: [
      { say: 'A FULL ADDER has 3 inputs: A, B and the carry coming in from the column on the right (Cin). Outputs: the sum S and the carry out Co. Truth table: 2³ = 8 rows.', w: { type: 'truth', expr: 'A ⊕ B ⊕ Cin', prove: 'AB + ACin + BCin', steps: false, all: true, compare: false, names: ['S', 'Co'], title: 'The full adder truth table: 8 rows' } },
      { say: 'The SUM is 1 when an ODD number of inputs is 1. Its K-map looks like a chessboard ♟️ — no two 1s touch, so nothing can be grouped. A chessboard map is the sign of XOR: S = A ⊕ B ⊕ Cin.', w: { type: 'kmap', vars: ['A', 'B', 'Cin'], expr: 'A ⊕ B ⊕ Cin', groups: 'none', title: 'K-map of S — the chessboard' } },
      { say: 'The CARRY is 1 when at least TWO inputs are 1. Its K-map gives three groups of 2: Co = AB + ACin + BCin.', w: { type: 'kmap', vars: ['A', 'B', 'Cin'], expr: 'AB + ACin + BCin', mode: 'groups', title: 'K-map of Co' } },
      { say: 'Quick check!', check: ck('Full adder: A = 1, B = 1, Cin = 1. S and Co?', 'S = 1, Co = 1', ['S = 0, Co = 1', 'S = 1, Co = 0', 'S = 0, Co = 0'], '1 + 1 + 1 = 3 = 11₂.') },
      { say: 'The circuit usually uses a smarter form: Co = AB + Cin(A ⊕ B). It is EQUAL to AB + ACin + BCin — the truth table proves it — and it reuses the A ⊕ B we already need for the sum. So both forms are correct!', w: { type: 'truth', expr: 'AB + ACin + BCin', prove: 'AB + Cin(A ⊕ B)', steps: false, all: true, title: 'Both carry formulas are equal' } },
      { say: 'Here is the full adder: 2 XORs, 2 ANDs and 1 OR. Look closely — it is really TWO half adders plus an OR. Tap the inputs.', w: { type: 'circuit', preset: 'fullAdder' } },
      { say: 'Final boss 🏆: chain four full adders, each carry feeding the next, and you have a 4-bit adder — a real piece of a CPU\'s ALU. You just built a calculator from gates. Tap the bits!', w: { type: 'ripple', a: '0101', b: '0110' } },
      { say: 'Exam check!', check: 'adder' },
      { say: 'Remember this! 🧠', w: { type: 'cards', cols: 2, items: [{ icon: '➕', title: 'Half adder', text: 'S = A ⊕ B · C = AB · 2 inputs' }, { icon: '➕', title: 'Full adder', text: 'S = A ⊕ B ⊕ Cin · Co = AB + Cin(A ⊕ B) = AB + ACin + BCin · 3 inputs' }] } },
    ],
    end: ['adder', 'adder', 'adder'],
  },
];
