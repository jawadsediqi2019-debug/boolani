// Piraki's programming knowledge (the code editor).
// Each idea: a = normal answer, simple = an easier picture-in-words, ex = example per language,
// mistake = the classic beginner mistake, tip = a habit worth having, rel = related ideas,
// find = how to spot this idea in the student's own code (so Piraki can say "in your code, line 7…").
// keys = words a student may use (English, plus a few Turkish and Persian words).

const C_LIKE = ['c', 'cpp', 'csharp', 'java'];
export const KB = [
  // ------------------------------------------------------------------ basics
  { id: 'program', t: 'What a program is', keys: ['what is a program', 'what is programming', 'what is code', 'how does a program work', 'what is coding', 'program nedir', 'برنامه چیست'],
    a: 'A program is a list of instructions the computer follows <b>from top to bottom</b>, one line at a time. Each instruction is tiny: store a number, compare two values, print a word. Put enough tiny steps together and you get a game, a website or a calculator.',
    simple: 'Like a recipe: "take 2 eggs, mix, bake 20 minutes". The computer is a very fast cook that does exactly what is written — nothing more, nothing less.',
    tip: 'When something goes wrong, read your code the way the computer does: top to bottom, one line at a time, and say out loud what each line does.',
    rel: ['main', 'compile', 'variable'] },
  { id: 'main', t: 'The main function', keys: ['main', 'int main', 'static void main', 'public static void main', 'entry point', 'where does the program start', 'why main'],
    a: 'In C, C++, C# and Java the program starts inside <b>main</b>. The computer looks for main, runs the lines inside its braces { } from top to bottom, and when it reaches the end, the program is finished. Python and JavaScript have no main: they simply run the file from the first line.',
    simple: 'main is the front door of your program. The computer always walks in through it.',
    ex: { c: 'int main() {\n    printf("Hello!\\n");\n    return 0;   // 0 = "everything went fine"\n}', cpp: 'int main() {\n    cout << "Hello!" << endl;\n    return 0;\n}', csharp: 'class Program\n{\n    static void Main()\n    {\n        Console.WriteLine("Hello!");\n    }\n}', java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello!");\n    }\n}', python: '# Python has no main — it runs from the top\nprint("Hello!")', js: '// JavaScript runs from the top too\nconsole.log("Hello!");' },
    mistake: 'Writing code outside main (in C/C++/Java/C#). Statements like printf or a for loop must be inside a function.',
    find: { c: /\bint\s+main\s*\(/, cpp: /\bint\s+main\s*\(/, csharp: /\bstatic\s+void\s+Main\s*\(/, java: /\bstatic\s+void\s+main\s*\(/ },
    rel: ['function', 'program'] },
  { id: 'compile', t: 'Compiling, and compile vs runtime errors', keys: ['compile', 'compiler', 'compiling', 'compile error', 'runtime error', 'difference between compile', 'syntax error', 'what is a compiler', 'interpreter', 'derleme', 'کامپایل'],
    a: 'A <b>compiler</b> translates your code into instructions the computer can run (C, C++, C#, Java). Python and JavaScript use an <b>interpreter</b> that translates while running. There are two kinds of mistakes:<br>• <b>Compile errors</b> (syntax errors): the code breaks a rule of the language — a missing ; or }, a misspelled name. The program <b>cannot start</b>.<br>• <b>Runtime errors</b>: the code is written correctly, but something goes wrong <b>while it runs</b> — dividing by zero, reading outside an array, a number that is not a number.',
    simple: 'A compile error is like a sentence with a spelling mistake — the reader refuses to read it. A runtime error is like a correct sentence that asks for something impossible: "divide the cake into zero pieces".',
    tip: 'Fix the first error first. One small mistake (like a missing ;) can cause several errors after it, and they disappear together.',
    rel: ['debug', 'logic-error'] },
  { id: 'logic-error', t: 'Logic errors (wrong answer, no error message)', keys: ['wrong answer', 'wrong output', 'logic error', 'gives wrong', 'not correct', 'incorrect result', 'output is wrong', 'answer is wrong', 'yanlış sonuç', 'جواب اشتباه'],
    a: 'A <b>logic error</b> means the program runs without any error message, but the answer is wrong. The computer did exactly what you wrote — but what you wrote is not what you meant. Common causes: a wrong condition (< instead of <=), a variable that does not start at 0, integer division (7 / 2 = 3), or updating the wrong variable.',
    simple: 'Your recipe says "add 2 spoons of salt" but you meant sugar. The cook follows it perfectly — and the cake tastes terrible.',
    tip: 'Print your variables in the middle of the program (a "debug print") to see where the values stop being what you expect.',
    rel: ['debug', 'int-division', 'off-by-one'] },
  { id: 'debug', t: 'How to debug', keys: ['debug', 'debugging', 'find the bug', 'how to find mistake', 'fix my code', 'bug', 'not working', 'doesnt work', "doesn't work", 'hata ayıklama', 'دیباگ'],
    a: 'Debugging is finding out <b>where</b> the program stops doing what you expect. A simple method:<br>1. Read the first error message and the line it points to.<br>2. If there is no error but the answer is wrong, add a print after each important step to see the values.<br>3. Test with small, easy inputs where you know the answer (like 2 and 3).<br>4. Change one thing at a time, then run again.',
    simple: 'Be a detective: follow the values step by step until you find the moment they go wrong.',
    tip: 'Ask me "check my logic" — I read your code and look for common traps, even when there is no error message.',
    rel: ['logic-error', 'compile'] },
  { id: 'comment', t: 'Comments', keys: ['comment', 'comments', '//', 'what does // mean', 'note in code', 'yorum satırı', 'کامنت'],
    a: 'A comment is a note for humans. The computer skips it completely. Use comments to explain <b>why</b> you wrote something.',
    ex: { c: '// one-line comment\n/* a comment over\n   several lines */', cpp: '// one-line comment\n/* several lines */', csharp: '// one-line comment\n/* several lines */', java: '// one-line comment\n/* several lines */', python: '# one-line comment', js: '// one-line comment\n/* several lines */' },
    tip: 'You can "switch off" a line while testing by turning it into a comment.',
    rel: ['program'] },

  // ------------------------------------------------------------------ variables & types
  { id: 'variable', t: 'Variables', keys: ['variable', 'variables', 'what is a variable', 'declare', 'declaration', 'store a value', 'değişken', 'متغیر'],
    a: 'A variable is a named box that stores a value. You give it a <b>name</b> (and in C, C++, C#, Java a <b>type</b>), put a value in it, and can change it later. Whenever you use the name, the computer looks inside the box.',
    simple: 'A variable is like a labelled jar: the label is the name ("age"), the jar holds one thing at a time (20). Put in something new and the old value is gone.',
    ex: { c: 'int age = 20;      // whole number\nfloat price = 9.5; // number with a point\nchar grade = \'A\';  // one character\nage = age + 1;     // now age is 21', cpp: 'int age = 20;\ndouble price = 9.5;\nstring name = "Ali";\nage = age + 1;', csharp: 'int age = 20;\ndouble price = 9.5;\nstring name = "Ali";\nage = age + 1;', java: 'int age = 20;\ndouble price = 9.5;\nString name = "Ali";\nage = age + 1;', python: 'age = 20        # Python finds the type itself\nprice = 9.5\nname = "Ali"\nage = age + 1', js: 'let age = 20;\nconst name = "Ali"; // const = cannot change\nage = age + 1;' },
    mistake: 'Using a variable before giving it a value. In C, an empty variable holds random leftover garbage.',
    tip: 'Choose names that say what is inside: total, count, average — not x, y, z.',
    find: { c: /\b(int|float|double|char|long)\s+[A-Za-z_]/, cpp: /\b(int|float|double|char|long|string|bool)\s+[A-Za-z_]/, csharp: /\b(int|double|float|string|bool|char|var)\s+[A-Za-z_]/, java: /\b(int|double|float|String|boolean|char|long)\s+[A-Za-z_]/, python: /^\s*[A-Za-z_]\w*\s*=[^=]/, js: /\b(let|const|var)\s+[A-Za-z_]/ },
    rel: ['types', 'assign', 'const'] },
  { id: 'types', t: 'Data types', keys: ['data type', 'data types', 'type', 'int', 'float', 'double', 'char', 'boolean', 'bool', 'string type', 'difference between int and float', 'int vs float', 'float vs double', 'veri tipi', 'نوع داده'],
    a: 'The type says what kind of value a variable can hold:<br>• <b>int</b> — whole numbers: 5, -12, 2026<br>• <b>float / double</b> — numbers with a decimal point: 3.14 (double is more precise)<br>• <b>char</b> — one character: \'A\', \'7\'<br>• <b>string</b> — text: "hello"<br>• <b>bool / boolean</b> — true or false<br>Python and JavaScript decide the type by themselves from the value.',
    simple: 'Different boxes for different things: a small box for whole numbers, a box with a decimal point, a box for one letter, a long box for text.',
    mistake: 'Storing 7.5 in an int — the .5 is thrown away and you get 7.',
    tip: 'Money, averages and measurements: use double. Counting things: use int.',
    rel: ['variable', 'int-division', 'cast', 'string'] },
  { id: 'assign', t: '= (assign) vs == (compare)', keys: ['=', '==', 'assignment', 'assign', 'equal sign', 'double equal', 'difference between = and ==', 'single equal', 'atama', 'انتساب'],
    a: '<b>=</b> means "put the value on the right into the variable on the left": x = 5. <b>==</b> asks a question: "are these two equal?" — the answer is true or false. Use == inside if and while.',
    simple: '= is an action ("make x be 5"). == is a question ("is x 5?").',
    ex: { c: 'x = 5;          // store 5 in x\nif (x == 5) {   // is x equal to 5?\n    printf("five\\n");\n}', python: 'x = 5\nif x == 5:\n    print("five")', js: 'x = 5;\nif (x === 5) {   // in JavaScript use ===\n  console.log("five");\n}' },
    mistake: 'if (x = 5) — this stores 5 in x instead of comparing, and the if is always true (in C and C++).',
    find: { all: /==/ },
    rel: ['operators', 'if'] },
  { id: 'const', t: 'Constants', keys: ['constant', 'const', 'final', '#define', 'cannot change', 'sabit', 'ثابت'],
    a: 'A constant is a variable whose value can never change after you set it. It protects important values (like PI or a tax rate) from being changed by mistake.',
    ex: { c: 'const double PI = 3.14159;\n#define MAX 100', cpp: 'const double PI = 3.14159;', csharp: 'const double PI = 3.14159;', java: 'final double PI = 3.14159;', python: 'PI = 3.14159  # by habit, CAPITAL names mean "do not change"', js: 'const PI = 3.14159;' },
    rel: ['variable'] },
  { id: 'string', t: 'Strings (text)', keys: ['string', 'strings', 'text', 'char array', 'word', 'sentence', 'metin', 'رشته'],
    a: 'A string is text: a row of characters, written in double quotes: "Hello". In C, a string is an array of char that ends with a hidden \\0 character. In the other languages it is its own type (string / String / str).',
    ex: { c: 'char name[20];\nscanf("%19s", name);     // no & for strings\nprintf("Hi %s\\n", name);\nprintf("%d letters\\n", (int)strlen(name)); // needs #include <string.h>', cpp: 'string name;\ncin >> name;\ncout << "Hi " << name << ", " << name.length() << " letters" << endl;', csharp: 'string name = Console.ReadLine();\nConsole.WriteLine("Hi " + name + ", " + name.Length + " letters");', java: 'String name = scanner.nextLine();\nSystem.out.println("Hi " + name + ", " + name.length() + " letters");', python: 'name = input("Name: ")\nprint("Hi", name, "-", len(name), "letters")', js: 'let name = prompt("Name:");\nconsole.log("Hi " + name + ", " + name.length + " letters");' },
    mistake: 'C: comparing strings with == (it compares addresses). Use strcmp(a, b) == 0. Java: use a.equals(b), not ==.',
    rel: ['string-compare', 'types', 'input'] },
  { id: 'string-compare', t: 'Comparing two strings', keys: ['compare strings', 'strcmp', 'equals', 'string equal', 'string ==', 'same text', 'check password', 'metin karşılaştır'],
    a: 'How to check if two texts are the same depends on the language:<br>• C: <b>strcmp(a, b) == 0</b> (needs &lt;string.h&gt;)<br>• Java: <b>a.equals(b)</b><br>• C++, C#, Python: <b>a == b</b> works<br>• JavaScript: <b>a === b</b>',
    ex: { c: 'if (strcmp(password, "1234") == 0) {\n    printf("Welcome\\n");\n}', java: 'if (password.equals("1234")) {\n    System.out.println("Welcome");\n}', python: 'if password == "1234":\n    print("Welcome")' },
    mistake: 'In C and Java, == on strings compares where they are stored in memory, not the letters — so it is usually false even when the text looks the same.',
    rel: ['string', 'if'] },
  { id: 'cast', t: 'Type conversion (casting)', keys: ['cast', 'casting', 'convert to int', 'convert string to number', 'parse', 'int()', 'parseint', 'int.parse', 'type conversion', 'tür dönüşümü', 'تبدیل نوع'],
    a: 'Converting a value from one type to another. Two common cases:<br>• <b>text → number</b>: input arrives as text in Python, JavaScript, C# and Java\'s nextLine, so convert it before doing maths.<br>• <b>int → double</b> to avoid integer division: (double) sum / count.',
    ex: { c: 'double avg = (double) sum / count;', cpp: 'double avg = (double) sum / count;', csharp: 'int n = int.Parse(Console.ReadLine());\ndouble avg = (double) sum / count;', java: 'int n = Integer.parseInt(scanner.nextLine());\ndouble avg = (double) sum / count;', python: 'n = int(input("Number: "))     # text -> whole number\nx = float(input("Price: "))    # text -> decimal number', js: 'let n = Number(prompt("Number:"));  // text -> number' },
    mistake: 'Python: input("Age: ") + 1 gives an error, because "20" is text. Write int(input("Age: ")).',
    rel: ['input', 'int-division', 'types'] },

  // ------------------------------------------------------------------ operators
  { id: 'operators', t: 'Operators (+ − * / %)', keys: ['operator', 'operators', 'arithmetic', 'plus', 'minus', 'multiply', 'divide', 'math operators', 'operatör', 'عملگر'],
    a: 'Arithmetic: <b>+</b> add, <b>−</b> subtract, <b>*</b> multiply, <b>/</b> divide, <b>%</b> remainder (modulo).<br>Comparison: <b>==</b> equal, <b>!=</b> not equal, <b>&lt; &gt; &lt;= &gt;=</b>.<br>Logic: <b>&amp;&amp;</b> and, <b>||</b> or, <b>!</b> not (Python: and, or, not).',
    tip: 'Like in maths, * and / are done before + and −. Use brackets to be sure: (a + b) / 2.',
    rel: ['modulo', 'int-division', 'logical', 'increment'] },
  { id: 'modulo', t: 'The % operator (remainder)', keys: ['%', 'modulo', 'mod', 'remainder', 'modulus', 'even or odd', 'divisible', 'kalan', 'باقیمانده'],
    a: '<b>a % b</b> gives the remainder after dividing a by b. 17 % 5 = 2, because 17 = 3×5 + <b>2</b>. It is perfect for: even/odd (n % 2 == 0 means even), "is divisible by" (n % 3 == 0), and getting the last digit (n % 10).',
    simple: 'Share 17 sweets between 5 friends: everyone gets 3, and 2 are left over. % tells you the leftovers.',
    ex: { c: 'if (n % 2 == 0) printf("even\\n");\nelse printf("odd\\n");\nint lastDigit = n % 10;', python: 'if n % 2 == 0:\n    print("even")\nelse:\n    print("odd")\nlast_digit = n % 10', java: 'if (n % 2 == 0) System.out.println("even");\nelse System.out.println("odd");' },
    find: { all: /[\w)\]]\s*%\s*[\w(]/ },
    rel: ['operators', 'int-division'] },
  { id: 'int-division', t: 'Integer division (why 7 / 2 = 3)', keys: ['integer division', '7/2', '7 / 2', 'division gives wrong', 'average wrong', 'decimal lost', 'division result', 'why is my average', 'tam sayı bölme', 'تقسیم صحیح'],
    a: 'When <b>both</b> numbers are int, C, C++, C# and Java do <b>integer division</b>: the decimal part is cut off. 7 / 2 = 3, and 1 / 2 = 0! To get 3.5, make one of them a double: 7.0 / 2 or (double) a / b. Python: 7 / 2 = 3.5 (use // for the cut-off version). JavaScript always gives 3.5.',
    ex: { c: 'int sum = 7, count = 2;\ndouble wrong = sum / count;          // 3.0 !\ndouble right = (double) sum / count; // 3.5', java: 'double right = (double) sum / count; // 3.5', csharp: 'double right = (double) sum / count; // 3.5', python: 'print(7 / 2)   # 3.5\nprint(7 // 2)  # 3  (whole part only)' },
    mistake: 'double avg = sum / n; with int sum and n — the division happens first, in ints, and the decimals are already lost.',
    rel: ['cast', 'types', 'modulo'] },
  { id: 'increment', t: 'i++, i--, +=', keys: ['i++', '++', '--', 'increment', 'decrement', '+=', '-=', 'plus equals', 'arttırma', 'افزایش'],
    a: '<b>i++</b> adds 1 to i (same as i = i + 1). <b>i--</b> subtracts 1. <b>x += 5</b> is short for x = x + 5 (also -=, *=, /=). Python has no ++: write i += 1.',
    find: { all: /\+\+|--|\+=|-=/ },
    rel: ['for', 'operators'] },
  { id: 'logical', t: 'AND, OR, NOT', keys: ['and', 'or', 'not', '&&', '||', 'logical operator', 'two conditions', 'both conditions', 've veya', 'و یا'],
    a: '<b>&amp;&amp;</b> (and): true only if <b>both</b> sides are true.<br><b>||</b> (or): true if <b>at least one</b> side is true.<br><b>!</b> (not): flips true and false.<br>Python writes them as words: and, or, not.',
    ex: { c: 'if (age >= 13 && age <= 19) printf("teenager\\n");\nif (day == 6 || day == 7) printf("weekend\\n");', python: 'if age >= 13 and age <= 19:\n    print("teenager")\nif day == 6 or day == 7:\n    print("weekend")' },
    mistake: 'Writing if (x > 1 && < 10). Each side needs its own comparison: if (x > 1 && x < 10).',
    find: { all: /&&|\|\||\band\b|\bor\b/ },
    rel: ['if', 'operators'] },

  // ------------------------------------------------------------------ input / output
  { id: 'input', t: 'Reading input from the user', keys: ['input', 'read input', 'get input', 'user input', 'scanf', 'cin', 'scanner', 'readline', 'console.readline', 'prompt', 'ask the user', 'enter a number', 'keyboard', 'girdi', 'ورودی'],
    a: 'Input lets the user type a value while the program runs. The program waits at that line until the user presses Enter, and then stores what was typed in a variable.',
    ex: { c: 'int number;\nprintf("Enter a number: ");\nscanf("%d", &number);   // & = "the address of number"', cpp: 'int number;\ncout << "Enter a number: ";\ncin >> number;', csharp: 'Console.Write("Enter a number: ");\nint number = int.Parse(Console.ReadLine());', java: 'import java.util.Scanner;   // at the very top\n// inside main:\nScanner scanner = new Scanner(System.in);\nSystem.out.print("Enter a number: ");\nint number = scanner.nextInt();', python: 'number = int(input("Enter a number: "))', js: 'let number = Number(prompt("Enter a number:"));' },
    mistake: 'C: forgetting the & in scanf("%d", &number). Python/JS/C#: forgetting to convert the text into a number.',
    tip: 'In Boolani, type your input in the terminal below the code and press Enter.',
    find: { c: /\bscanf\s*\(/, cpp: /\bcin\s*>>|\bscanf\s*\(/, csharp: /Console\.ReadLine\s*\(/, java: /\.next(Int|Line|Double)?\s*\(/, python: /\binput\s*\(/, js: /\bprompt\s*\(/ },
    rel: ['format', 'cast', 'output'] },
  { id: 'output', t: 'Printing output', keys: ['print', 'printf', 'cout', 'output', 'console.writeline', 'system.out.println', 'console.log', 'show on screen', 'display', 'new line', '\\n', 'endl', 'çıktı', 'خروجی'],
    a: 'Output shows text and values in the terminal. Text goes in double quotes; variables go outside the quotes (or into %d/%f placeholders in C). <b>\\n</b> (or endl / println) moves to a new line.',
    ex: { c: 'printf("Total: %d\\n", total);\nprintf("Average: %.2f\\n", avg);', cpp: 'cout << "Total: " << total << endl;', csharp: 'Console.WriteLine("Total: " + total);\nConsole.WriteLine($"Average: {avg:F2}");', java: 'System.out.println("Total: " + total);\nSystem.out.printf("Average: %.2f%n", avg);', python: 'print("Total:", total)\nprint(f"Average: {avg:.2f}")', js: 'console.log("Total: " + total);\nconsole.log(`Average: ${avg.toFixed(2)}`);' },
    mistake: 'Forgetting \\n in printf — all the output ends up glued together on one line.',
    find: { c: /\bprintf\s*\(|\bputs\s*\(/, cpp: /\bcout\s*<</, csharp: /Console\.Write/, java: /System\.out\.print/, python: /\bprint\s*\(/, js: /console\.log\s*\(/ },
    rel: ['format', 'input'] },
  { id: 'format', t: 'Format specifiers (%d, %f, %s, %c)', keys: ['%d', '%f', '%s', '%c', '%lf', '%.2f', 'format specifier', 'placeholder', 'printf format', 'scanf format', 'what does %d mean', 'format belirteci'],
    a: 'In printf and scanf, a % code is a placeholder that says what type of value goes there:<br>• <b>%d</b> — int<br>• <b>%f</b> — float/double in printf (in scanf: %f for float, <b>%lf</b> for double)<br>• <b>%.2f</b> — 2 digits after the point<br>• <b>%c</b> — one char<br>• <b>%s</b> — a string (char array)<br>The values come after the text, in the same order as the placeholders.',
    ex: { c: 'int age = 20;\ndouble h = 1.756;\nprintf("Age %d, height %.2f\\n", age, h);  // Age 20, height 1.76\nscanf("%d %lf", &age, &h);', java: 'System.out.printf("Age %d, height %.2f%n", age, h);' },
    mistake: 'Using %d for a double (prints garbage) or %f in scanf for a double (use %lf).',
    find: { c: /%\.?\d*(d|f|lf|s|c)\b/, cpp: /%\.?\d*(d|f|lf|s|c)\b/ },
    rel: ['output', 'input', 'types'] },

  // ------------------------------------------------------------------ decisions
  { id: 'if', t: 'if / else', keys: ['if', 'else', 'if else', 'condition', 'conditions', 'decision', 'if statement', 'else if', 'elif', 'koşul', 'eğer', 'شرط'],
    a: '<b>if</b> runs a block of code only when a condition is true. <b>else</b> runs when it is false. <b>else if</b> (Python: elif) checks another condition when the first was false. Only <b>one</b> branch of an if / else if / else chain ever runs: the first one whose condition is true.',
    simple: 'A fork in the road: "if it rains, take an umbrella; otherwise, take sunglasses".',
    ex: { c: 'if (score >= 90) {\n    printf("A\\n");\n} else if (score >= 70) {\n    printf("B\\n");\n} else {\n    printf("Try again\\n");\n}', cpp: 'if (score >= 90) {\n    cout << "A" << endl;\n} else if (score >= 70) {\n    cout << "B" << endl;\n} else {\n    cout << "Try again" << endl;\n}', csharp: 'if (score >= 90)\n{\n    Console.WriteLine("A");\n}\nelse if (score >= 70)\n{\n    Console.WriteLine("B");\n}\nelse\n{\n    Console.WriteLine("Try again");\n}', java: 'if (score >= 90) {\n    System.out.println("A");\n} else if (score >= 70) {\n    System.out.println("B");\n} else {\n    System.out.println("Try again");\n}', python: 'if score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("Try again")', js: 'if (score >= 90) {\n  console.log("A");\n} else if (score >= 70) {\n  console.log("B");\n} else {\n  console.log("Try again");\n}' },
    mistake: 'A ; right after the condition: if (x > 5); { … } — the ; ends the if, so the block always runs.',
    tip: 'Order matters in else-if chains: check the strictest condition (score >= 90) first.',
    find: { all: /\bif\b/ },
    rel: ['logical', 'switch', 'assign'] },
  { id: 'switch', t: 'switch / case', keys: ['switch', 'case', 'switch case', 'break in switch', 'menu', 'match'],
    a: '<b>switch</b> compares one value against a list of <b>case</b> values and jumps to the matching one. Each case should end with <b>break</b>, otherwise the program "falls through" into the next case. <b>default</b> runs when nothing matches. (Python uses if/elif, or match in newer versions.)',
    ex: { c: 'switch (choice) {\n    case 1: printf("Add\\n"); break;\n    case 2: printf("Delete\\n"); break;\n    default: printf("Unknown\\n");\n}', java: 'switch (choice) {\n    case 1: System.out.println("Add"); break;\n    case 2: System.out.println("Delete"); break;\n    default: System.out.println("Unknown");\n}', csharp: 'switch (choice)\n{\n    case 1: Console.WriteLine("Add"); break;\n    case 2: Console.WriteLine("Delete"); break;\n    default: Console.WriteLine("Unknown"); break;\n}' },
    mistake: 'Forgetting break — case 1 then also runs case 2.',
    find: { all: /\bswitch\s*\(/ },
    rel: ['if'] },

  // ------------------------------------------------------------------ loops
  { id: 'loop', t: 'Loops (repeating code)', keys: ['loop', 'loops', 'repeat', 'repeat code', 'iteration', 'how do loops work', 'döngü', 'حلقه'],
    a: 'A loop repeats a block of code. Use <b>for</b> when you know how many times (count from 1 to 10). Use <b>while</b> when you repeat until something happens (until the user types 0). Each repeat is called an <b>iteration</b>.',
    simple: 'Like doing 10 push-ups: "for each number from 1 to 10, do a push-up". Or "while you are not tired, keep running".',
    ex: { c: 'for (int i = 1; i <= 5; i++) {\n    printf("%d\\n", i);   // 1 2 3 4 5\n}', cpp: 'for (int i = 1; i <= 5; i++) {\n    cout << i << endl;\n}', csharp: 'for (int i = 1; i <= 5; i++)\n{\n    Console.WriteLine(i);\n}', java: 'for (int i = 1; i <= 5; i++) {\n    System.out.println(i);\n}', python: 'for i in range(1, 6):   # 1 to 5 (6 is not included)\n    print(i)', js: 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}' },
    find: { all: /\b(for|while)\b/ },
    rel: ['for', 'while', 'infinite-loop', 'break'] },
  { id: 'for', t: 'The for loop', keys: ['for loop', 'for', 'for i', 'range', 'for(int i', 'how does for work', 'for döngüsü'],
    a: 'A C-style for loop has three parts: <b>for (start; condition; step)</b>.<br>1. <b>start</b> runs once: int i = 0<br>2. <b>condition</b> is checked before every round: i &lt; 5 — if false, the loop ends<br>3. the body runs<br>4. <b>step</b> runs after every round: i++ — then back to 2.<br>Python: for i in range(a, b) goes from a up to <b>b−1</b>.',
    ex: { c: 'for (int i = 0; i < 5; i++)   // i = 0,1,2,3,4 → 5 times\n    printf("%d ", i);', python: 'for i in range(5):        # 0,1,2,3,4\n    print(i)\nfor i in range(1, 11):    # 1..10\n    print(i)\nfor i in range(10, 0, -1):  # 10 down to 1\n    print(i)', java: 'for (int i = 0; i < 5; i++)\n    System.out.print(i + " ");', js: 'for (let i = 0; i < 5; i++) console.log(i);' },
    mistake: 'i <= 5 vs i < 5: starting at 0, i < 5 runs 5 times, i <= 5 runs 6 times.',
    tip: 'To count how many times a loop runs: (last − first) + 1. for (i = 3; i <= 7; i++) runs 7 − 3 + 1 = 5 times.',
    find: { all: /\bfor\b/ },
    rel: ['loop', 'off-by-one', 'nested'] },
  { id: 'while', t: 'The while loop', keys: ['while', 'while loop', 'do while', 'do-while', 'until', 'keep asking', 'while döngüsü'],
    a: '<b>while (condition) { … }</b> checks the condition first; if it is true, the body runs, and then it checks again. It stops the first time the condition is false — so the body must change something, or it never stops. <b>do { … } while (condition);</b> runs the body at least once before checking (great for menus and "ask again" input).',
    ex: { c: 'int n;\ndo {\n    printf("Enter a positive number: ");\n    scanf("%d", &n);\n} while (n <= 0);   // ask again until it is positive', python: 'n = int(input("Positive number: "))\nwhile n <= 0:\n    n = int(input("Try again: "))', java: 'int n;\ndo {\n    n = scanner.nextInt();\n} while (n <= 0);' },
    mistake: 'Forgetting to change the variable inside the loop, so the condition stays true forever (an infinite loop).',
    find: { all: /\bwhile\b/ },
    rel: ['loop', 'infinite-loop', 'break'] },
  { id: 'infinite-loop', t: 'Infinite loops', keys: ['infinite loop', 'never ends', 'never stops', 'program hangs', 'stuck', 'runs forever', 'freezes', 'sonsuz döngü', 'حلقه بی‌نهایت'],
    a: 'An infinite loop never stops because its condition never becomes false. Usual causes: the loop variable is never changed, it changes in the wrong direction (i-- instead of i++), or the condition can never be false. In Boolani, press ■ Stop to end it.',
    ex: { c: 'int i = 0;\nwhile (i < 5) {\n    printf("%d\\n", i);\n    i++;          // without this line, i stays 0 forever\n}' },
    tip: 'Check three things: where the variable starts, the condition, and the line that changes it.',
    rel: ['while', 'for', 'debug'] },
  { id: 'break', t: 'break and continue', keys: ['break', 'continue', 'exit loop', 'stop loop', 'skip', 'leave the loop'],
    a: '<b>break</b> leaves the loop immediately. <b>continue</b> skips the rest of this round and goes to the next round.',
    ex: { c: 'for (int i = 1; i <= 10; i++) {\n    if (i == 3) continue;  // skip 3\n    if (i == 6) break;     // stop at 6\n    printf("%d ", i);      // 1 2 4 5\n}', python: 'for i in range(1, 11):\n    if i == 3: continue\n    if i == 6: break\n    print(i)' },
    find: { all: /\b(break|continue)\b/ },
    rel: ['loop', 'switch'] },
  { id: 'nested', t: 'Nested loops', keys: ['nested loop', 'nested loops', 'loop inside loop', 'two loops', 'pattern', 'star pattern', 'triangle', 'multiplication table', 'iç içe'],
    a: 'A loop inside another loop. For every single round of the outer loop, the inner loop runs <b>completely</b>. Outer 3 × inner 4 = the inner body runs 12 times. Typical use: rows and columns (tables, star patterns, 2D arrays).',
    ex: { c: 'for (int row = 1; row <= 3; row++) {\n    for (int col = 1; col <= row; col++) {\n        printf("*");\n    }\n    printf("\\n");\n}\n// *\n// **\n// ***', python: 'for row in range(1, 4):\n    for col in range(row):\n        print("*", end="")\n    print()' },
    tip: 'Use different variable names for the two loops (i and j, or row and col).',
    rel: ['for', 'array2d'] },
  { id: 'off-by-one', t: 'Off-by-one mistakes', keys: ['off by one', 'one too many', 'one less', 'last element missing', 'extra iteration', 'runs one more time'],
    a: 'An off-by-one mistake means a loop runs one time too many or too few — usually because of &lt; vs &lt;=, or starting at 1 instead of 0. Arrays are numbered from 0, so an array of 5 has indexes 0 to 4: loop with i &lt; 5, not i &lt;= 5.',
    rel: ['for', 'array'] },

  // ------------------------------------------------------------------ arrays & collections
  { id: 'array', t: 'Arrays', keys: ['array', 'arrays', 'list', 'lists', 'index', 'indexes', 'element', 'store many values', 'dizi', 'liste', 'آرایه', 'لیست'],
    a: 'An array stores many values of the same type under one name. Each value has a position, the <b>index</b>, starting at <b>0</b>. An array of 5 numbers has indexes 0, 1, 2, 3, 4. You almost always go through an array with a for loop. (Python calls it a list.)',
    simple: 'A row of numbered lockers: locker 0, locker 1, locker 2… The name of the row is the array, the number on the locker is the index.',
    ex: { c: 'int marks[5] = {70, 85, 90, 60, 75};\nint sum = 0;\nfor (int i = 0; i < 5; i++) {\n    sum += marks[i];\n}\nprintf("First: %d, last: %d\\n", marks[0], marks[4]);', cpp: 'int marks[5] = {70, 85, 90, 60, 75};\nint sum = 0;\nfor (int i = 0; i < 5; i++) sum += marks[i];', csharp: 'int[] marks = { 70, 85, 90, 60, 75 };\nint sum = 0;\nfor (int i = 0; i < marks.Length; i++) sum += marks[i];', java: 'int[] marks = { 70, 85, 90, 60, 75 };\nint sum = 0;\nfor (int i = 0; i < marks.length; i++) sum += marks[i];', python: 'marks = [70, 85, 90, 60, 75]\ntotal = 0\nfor m in marks:\n    total += m\nprint(marks[0], marks[-1])   # first, last', js: 'let marks = [70, 85, 90, 60, 75];\nlet sum = 0;\nfor (let i = 0; i < marks.length; i++) sum += marks[i];' },
    mistake: 'Reading marks[5] in an array of 5 — the last index is 4. In C this reads garbage; in other languages it crashes.',
    find: { c: /\w+\s*\[\s*\w*\s*\]/, cpp: /\w+\s*\[\s*\w*\s*\]/, csharp: /\w+\[\]|\[\s*\w+\s*\]/, java: /\w+\[\]|\[\s*\w+\s*\]/, python: /\[[^\]]*\]/, js: /\[[^\]]*\]/ },
    rel: ['off-by-one', 'array2d', 'loop'] },
  { id: 'array2d', t: '2D arrays (tables, matrices)', keys: ['2d array', 'two dimensional', 'matrix', 'matrices', 'table', 'grid', 'rows and columns', 'iki boyutlu', 'ماتریس'],
    a: 'A 2D array is a table with rows and columns: grid[row][col]. Go through it with two nested loops: the outer loop for rows, the inner loop for columns.',
    ex: { c: 'int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\nfor (int r = 0; r < 2; r++) {\n    for (int c = 0; c < 3; c++) printf("%d ", m[r][c]);\n    printf("\\n");\n}', python: 'm = [[1, 2, 3], [4, 5, 6]]\nfor row in m:\n    print(*row)', java: 'int[][] m = {{1, 2, 3}, {4, 5, 6}};\nfor (int r = 0; r < 2; r++) {\n    for (int c = 0; c < 3; c++) System.out.print(m[r][c] + " ");\n    System.out.println();\n}' },
    rel: ['array', 'nested'] },
  { id: 'dict', t: 'Dictionaries / maps', keys: ['dictionary', 'dict', 'map', 'hashmap', 'key value', 'object', 'sözlük', 'دیکشنری'],
    a: 'A dictionary (map) stores pairs: a <b>key</b> and its <b>value</b>, like a word and its meaning. You look a value up by its key instead of by a number.',
    ex: { python: 'ages = {"Ali": 20, "Sara": 22}\nprint(ages["Sara"])   # 22\nages["Omid"] = 19', js: 'let ages = { Ali: 20, Sara: 22 };\nconsole.log(ages["Sara"]);', java: 'Map<String, Integer> ages = new HashMap<>();\nages.put("Ali", 20);\nSystem.out.println(ages.get("Ali"));', csharp: 'var ages = new Dictionary<string, int>();\nages["Ali"] = 20;\nConsole.WriteLine(ages["Ali"]);' },
    rel: ['array'] },

  // ------------------------------------------------------------------ functions
  { id: 'function', t: 'Functions', keys: ['function', 'functions', 'method', 'methods', 'def', 'procedure', 'call a function', 'make a function', 'write a function', 'fonksiyon', 'metot', 'تابع'],
    a: 'A function is a named block of code you can run whenever you need it by <b>calling</b> it. It can take inputs (<b>parameters</b>) and give back a result (<b>return</b>). Functions stop you from repeating code and make big programs easier to read.',
    simple: 'A function is like a coffee machine: you put in water and beans (parameters), press the button (call it), and get coffee back (the return value).',
    ex: { c: 'int square(int x) {      // takes an int, gives an int back\n    return x * x;\n}\n\nint main() {\n    printf("%d\\n", square(4));   // 16\n    return 0;\n}', cpp: 'int square(int x) {\n    return x * x;\n}\n// in main: cout << square(4);', csharp: 'static int Square(int x)\n{\n    return x * x;\n}\n// in Main: Console.WriteLine(Square(4));', java: 'static int square(int x) {\n    return x * x;\n}\n// in main: System.out.println(square(4));', python: 'def square(x):\n    return x * x\n\nprint(square(4))   # 16', js: 'function square(x) {\n  return x * x;\n}\nconsole.log(square(4));' },
    mistake: 'Calling a function that is written below main in C without declaring it first — put the function above main.',
    find: { c: /^\s*(int|void|float|double|char)\s+(?!main\b)\w+\s*\([^;]*\)\s*\{?\s*$/, cpp: /^\s*(int|void|float|double|char|bool|string)\s+(?!main\b)\w+\s*\([^;]*\)\s*\{?\s*$/, csharp: /\bstatic\s+\w+\s+(?!Main\b)\w+\s*\(/, java: /\bstatic\s+\w+\s+(?!main\b)\w+\s*\(/, python: /^\s*def\s+\w+/, js: /\bfunction\s+\w+|=>\s*/ },
    rel: ['return', 'parameters', 'recursion', 'scope'] },
  { id: 'return', t: 'return', keys: ['return', 'return value', 'what does return do', 'return 0', 'void'],
    a: '<b>return</b> ends a function and sends a value back to where it was called. A function marked <b>void</b> gives nothing back. In C/C++, <b>return 0;</b> at the end of main tells the system "the program finished without problems".',
    find: { all: /\breturn\b/ },
    rel: ['function'] },
  { id: 'parameters', t: 'Parameters and arguments', keys: ['parameter', 'parameters', 'argument', 'arguments', 'pass a value', 'pass by value', 'pass by reference', 'parametre', 'پارامتر'],
    a: '<b>Parameters</b> are the variables in a function\'s definition: int add(int a, int b). <b>Arguments</b> are the actual values you give when you call it: add(2, 3). The function gets a <b>copy</b> of simple values, so changing a parameter inside does not change the caller\'s variable (in C you pass a pointer to allow that).',
    rel: ['function', 'pointer'] },
  { id: 'scope', t: 'Scope (where a variable exists)', keys: ['scope', 'local variable', 'global variable', 'not declared in this scope', 'variable not found', 'kapsam'],
    a: 'A variable only exists inside the block { } where it was created. A variable made inside a loop or function disappears at the closing brace. A <b>global</b> variable is declared outside all functions and is visible everywhere (use them sparingly).',
    mistake: 'Declaring a variable inside an if or loop, then trying to use it after the closing }.',
    rel: ['variable', 'function'] },
  { id: 'recursion', t: 'Recursion', keys: ['recursion', 'recursive', 'function calls itself', 'base case', 'özyineleme', 'بازگشتی'],
    a: 'Recursion is when a function calls <b>itself</b> with a smaller problem. It needs a <b>base case</b> that stops the calls — otherwise it never ends (stack overflow). Example: factorial(n) = n × factorial(n − 1), and factorial(0) = 1.',
    ex: { c: 'int factorial(int n) {\n    if (n <= 1) return 1;          // base case: stop here\n    return n * factorial(n - 1);   // smaller problem\n}', python: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)', java: 'static int factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}' },
    mistake: 'No base case, or a base case that is never reached.',
    rel: ['function'] },

  // ------------------------------------------------------------------ C specifics, OOP
  { id: 'pointer', t: 'Pointers (C/C++)', keys: ['pointer', 'pointers', '*', 'address', '&', 'ampersand', 'what does & mean', 'işaretçi', 'اشاره‌گر'],
    a: 'Every variable lives at an <b>address</b> in memory. <b>&amp;x</b> means "the address of x". A <b>pointer</b> is a variable that stores an address: int *p = &amp;x;. <b>*p</b> means "the value at that address". scanf needs &amp;x because it must know <b>where</b> to put the number.',
    simple: 'x is a house; &amp;x is its street address; a pointer is a piece of paper with the address written on it.',
    ex: { c: 'int x = 10;\nint *p = &x;     // p holds the address of x\n*p = 20;         // change x through p\nprintf("%d\\n", x);   // 20' },
    find: { c: /&\w|\*\s*\w+\s*=/, cpp: /&\w|\*\s*\w+\s*=/ },
    rel: ['input', 'parameters'] },
  { id: 'include', t: '#include, import, using', keys: ['include', '#include', 'stdio', 'stdio.h', 'iostream', 'import', 'using', 'using namespace std', 'library', 'header', 'kütüphane'],
    a: 'These lines bring in ready-made tools from a library. #include &lt;stdio.h&gt; gives C printf and scanf; #include &lt;iostream&gt; gives C++ cin and cout; using System; gives C# Console; import java.util.Scanner; gives Java the Scanner. Without the right one, the compiler says it does not know the name.',
    find: { c: /#include/, cpp: /#include|using namespace/, csharp: /^\s*using\s/, java: /^\s*import\s/, python: /^\s*(import|from)\s/ },
    rel: ['main'] },
  { id: 'class', t: 'Classes and objects', keys: ['class', 'classes', 'object', 'objects', 'oop', 'object oriented', 'constructor', 'new', 'sınıf', 'nesne', 'کلاس'],
    a: 'A <b>class</b> is a blueprint: it describes what data an object has (fields) and what it can do (methods). An <b>object</b> is one real thing built from the blueprint with <b>new</b>. A <b>constructor</b> sets up a new object.',
    simple: 'The class is the cookie cutter; each object is a cookie.',
    ex: { java: 'class Student {\n    String name;\n    int age;\n    Student(String name, int age) { this.name = name; this.age = age; }\n    void greet() { System.out.println("Hi, I am " + name); }\n}\n// Student s = new Student("Ali", 20); s.greet();', csharp: 'class Student\n{\n    public string Name;\n    public Student(string name) { Name = name; }\n    public void Greet() { Console.WriteLine("Hi, I am " + Name); }\n}', python: 'class Student:\n    def __init__(self, name):\n        self.name = name\n    def greet(self):\n        print("Hi, I am", self.name)\n\ns = Student("Ali")\ns.greet()', cpp: 'class Student {\npublic:\n    string name;\n    void greet() { cout << "Hi, I am " << name << endl; }\n};', js: 'class Student {\n  constructor(name) { this.name = name; }\n  greet() { console.log("Hi, I am " + this.name); }\n}' },
    find: { all: /\bclass\s+\w+/ },
    rel: ['function', 'struct'] },
  { id: 'struct', t: 'struct (C)', keys: ['struct', 'structure', 'typedef', 'record'],
    a: 'A struct groups several variables into one new type, like a record: a student with a name, an age and a mark.',
    ex: { c: 'struct Student {\n    char name[20];\n    int age;\n};\n\nstruct Student s = {"Ali", 20};\nprintf("%s is %d\\n", s.name, s.age);' },
    rel: ['class'] },
  { id: 'random', t: 'Random numbers', keys: ['random', 'rand', 'random number', 'dice', 'guess the number', 'rastgele', 'تصادفی'],
    a: 'Each language has a tool for random numbers:',
    ex: { c: '#include <stdlib.h>\n#include <time.h>\nsrand(time(NULL));          // once, at the start\nint dice = rand() % 6 + 1;  // 1..6', cpp: 'srand(time(0));\nint dice = rand() % 6 + 1;', csharp: 'Random r = new Random();\nint dice = r.Next(1, 7);   // 1..6', java: 'import java.util.Random;\nRandom r = new Random();\nint dice = r.nextInt(6) + 1;', python: 'import random\ndice = random.randint(1, 6)', js: 'let dice = Math.floor(Math.random() * 6) + 1;' },
    rel: ['modulo'] },
  { id: 'math', t: 'Math functions (power, square root…)', keys: ['pow', 'power', 'sqrt', 'square root', 'abs', 'absolute', 'math', 'round', 'math.h', 'üs', 'karekök', 'توان', 'جذر'],
    a: 'Powers, roots and rounding come from the math library:',
    ex: { c: '#include <math.h>\ndouble p = pow(2, 10);   // 1024\ndouble r = sqrt(25);     // 5\nint a = abs(-7);         // 7 (stdlib.h)', cpp: '#include <cmath>\ndouble p = pow(2, 10);\ndouble r = sqrt(25);', csharp: 'double p = Math.Pow(2, 10);\ndouble r = Math.Sqrt(25);', java: 'double p = Math.pow(2, 10);\ndouble r = Math.sqrt(25);', python: 'import math\np = 2 ** 10\nr = math.sqrt(25)', js: 'let p = 2 ** 10;\nlet r = Math.sqrt(25);' },
    mistake: 'C: writing 2^10 for a power — ^ is not power in C, Java, C# or JS. Use pow(2, 10) (or ** in Python/JS).',
    rel: ['operators'] },
  { id: 'exception', t: 'Exceptions (try / catch)', keys: ['exception', 'try', 'catch', 'try catch', 'except', 'error handling', 'handle errors', 'istisna'],
    a: 'An exception is a runtime error the program can "catch" instead of crashing. Put risky code in <b>try</b>; if it fails, the <b>catch</b> (Python: except) block runs.',
    ex: { python: 'try:\n    n = int(input("Number: "))\nexcept ValueError:\n    print("That was not a number")', java: 'try {\n    int n = Integer.parseInt(text);\n} catch (NumberFormatException e) {\n    System.out.println("That was not a number");\n}', csharp: 'try\n{\n    int n = int.Parse(text);\n}\ncatch (FormatException)\n{\n    Console.WriteLine("That was not a number");\n}', js: 'try {\n  riskyThing();\n} catch (e) {\n  console.log("Something went wrong: " + e.message);\n}' },
    rel: ['compile', 'cast'] },
];

// ------------------------------------------------------------------ finding the best idea for a question
export const norm = (s) => ' ' + String(s).toLowerCase().replace(/[’']/g, "'").replace(/[?!.,;:()"]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const SHORT_SYMBOL = /^[^a-z0-9\u0600-\u06ff\u00c0-\u024f]+$/i; // keys like "==", "%", "++"
function has(text, raw, key) {
  const k = key.toLowerCase();
  if (SHORT_SYMBOL.test(k) || /[%#&*\\[\]+=]/.test(k)) return raw.toLowerCase().includes(k);
  return text.includes(' ' + k + ' ') || (k.length > 5 && text.includes(' ' + k)) || (k.length > 4 && text.includes(' ' + k + 's '));
}
// Words that appear in many questions, so they count less.
const WEAK = new Set(['for', 'if', 'print', 'input', 'type', 'string', 'text', 'list', 'and', 'or', 'not', 'class', 'new', 'return', 'case', 'index', 'element', 'output', 'display', 'object', 'word', 'include', '*', '&', '=', 'bug', 'until', 'mod', 'match', 'table', 'record', 'stuck', 'skip', 'menu', 'pattern', 'compile']);
export function findConcepts(question) {
  const text = norm(question);
  const out = [];
  for (const e of KB) {
    let s = 0;
    for (const k of e.keys) if (has(text, question, k)) s += WEAK.has(k) ? 1.2 : 2 + k.split(' ').length * 1.5;
    if (has(text, question, e.t.toLowerCase())) s += 3;
    if (s > 0) out.push({ e, s });
  }
  return out.sort((a, b) => b.s - a.s);
}
export const byId = (id) => KB.find((e) => e.id === id);

// Where this idea appears in the student's code: [{ line, text }]
export function findInCode(entry, code, lang) {
  if (!entry.find) return [];
  const re = entry.find[lang] || entry.find.all || (C_LIKE.includes(lang) ? entry.find.c : null);
  if (!re) return [];
  const out = [];
  const lines = code.split('\n');
  let inBlock = false;
  lines.forEach((l, i) => {
    let s = l;
    if (inBlock) { const e = s.indexOf('*/'); if (e < 0) return; s = s.slice(e + 2); inBlock = false; }
    const b = s.indexOf('/*'); if (b >= 0 && lang !== 'python') { inBlock = !s.includes('*/', b); s = s.slice(0, b); }
    s = lang === 'python' ? s.replace(/#.*$/, '') : s.replace(/\/\/.*$/, '');
    if (entry.id === 'include' || entry.id === 'format') s = l; // these live in strings/hash lines
    if (re.test(s) && l.trim()) out.push({ line: i + 1, text: l.trim() });
  });
  return out;
}
