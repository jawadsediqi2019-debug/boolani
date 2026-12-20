// Classic beginner programs. Piraki teaches them like a tutor:
// 1) the plan in plain words, 2) a hint or two, 3) a skeleton to fill in, 4) only then the full code.
// Every program here is tested (scripts/piraki-test.mjs) in all six languages.

const J = (body, imports = '') => `${imports}public class Main {\n    public static void main(String[] args) {\n${body}\n    }\n}`;
const CS = (body) => `using System;\n\nclass Program\n{\n    static void Main()\n    {\n${body}\n    }\n}`;
const C = (body, inc = '') => `#include <stdio.h>\n${inc}\nint main() {\n${body}\n    return 0;\n}`;
const CPP = (body) => `#include <iostream>\nusing namespace std;\n\nint main() {\n${body}\n    return 0;\n}`;
const ind = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');
const SC = 'import java.util.Scanner;\n\n';

export const PROGRAMS = [
  { id: 'even-odd', t: 'Even or odd', keys: ['even or odd', 'even odd', 'odd or even', 'is even', 'is odd', 'tek çift', 'çift mi', 'زوج فرد'],
    plan: ['Read a whole number n.', 'Divide by 2 and look at the remainder: n % 2.', 'If the remainder is 0, print "even"; otherwise print "odd".'],
    hints: ['Which operator gives you the remainder of a division?', 'n % 2 is 0 for every even number. Put that inside an if.'],
    skel: { c: 'int n;\nscanf("%d", &n);\nif ( /* ??? */ ) {\n    printf("even\\n");\n} else {\n    printf("odd\\n");\n}', python: 'n = int(input("Number: "))\nif ___:\n    print("even")\nelse:\n    print("odd")' },
    code: {
      c: C(ind('int n;\nprintf("Enter a number: ");\nscanf("%d", &n);\nif (n % 2 == 0) {\n    printf("%d is even\\n", n);\n} else {\n    printf("%d is odd\\n", n);\n}', 4)),
      cpp: CPP(ind('int n;\ncout << "Enter a number: ";\ncin >> n;\nif (n % 2 == 0) {\n    cout << n << " is even" << endl;\n} else {\n    cout << n << " is odd" << endl;\n}', 4)),
      csharp: CS(ind('Console.Write("Enter a number: ");\nint n = int.Parse(Console.ReadLine());\nif (n % 2 == 0)\n{\n    Console.WriteLine(n + " is even");\n}\nelse\n{\n    Console.WriteLine(n + " is odd");\n}', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter a number: ");\nint n = scanner.nextInt();\nif (n % 2 == 0) {\n    System.out.println(n + " is even");\n} else {\n    System.out.println(n + " is odd");\n}', 8), SC),
      python: 'n = int(input("Enter a number: "))\nif n % 2 == 0:\n    print(n, "is even")\nelse:\n    print(n, "is odd")',
      js: 'let n = Number(prompt("Enter a number:"));\nif (n % 2 === 0) {\n  console.log(n + " is even");\n} else {\n  console.log(n + " is odd");\n}',
    },
    test: { input: '7\n', expect: /7 is odd/ } },

  { id: 'largest-three', t: 'The largest of three numbers', keys: ['largest of three', 'biggest of three', 'max of three', 'greatest of three', 'largest number of 3', 'maximum of three', 'en büyük sayı', 'بزرگترین عدد'],
    plan: ['Read three numbers a, b, c.', 'Start by assuming a is the largest: max = a.', 'If b is bigger than max, max becomes b. Then the same for c.', 'Print max.'],
    hints: ['You do not need a long chain of && — keep one variable "max" and update it.', 'if (b > max) max = b; — do the same for c.'],
    code: {
      c: C(ind('int a, b, c;\nprintf("Enter three numbers: ");\nscanf("%d %d %d", &a, &b, &c);\nint max = a;\nif (b > max) max = b;\nif (c > max) max = c;\nprintf("Largest: %d\\n", max);', 4)),
      cpp: CPP(ind('int a, b, c;\ncout << "Enter three numbers: ";\ncin >> a >> b >> c;\nint mx = a;\nif (b > mx) mx = b;\nif (c > mx) mx = c;\ncout << "Largest: " << mx << endl;', 4)),
      csharp: CS(ind('Console.Write("a: ");\nint a = int.Parse(Console.ReadLine());\nConsole.Write("b: ");\nint b = int.Parse(Console.ReadLine());\nConsole.Write("c: ");\nint c = int.Parse(Console.ReadLine());\nint max = a;\nif (b > max) max = b;\nif (c > max) max = c;\nConsole.WriteLine("Largest: " + max);', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter three numbers: ");\nint a = scanner.nextInt();\nint b = scanner.nextInt();\nint c = scanner.nextInt();\nint max = a;\nif (b > max) max = b;\nif (c > max) max = c;\nSystem.out.println("Largest: " + max);', 8), SC),
      python: 'a = int(input("a: "))\nb = int(input("b: "))\nc = int(input("c: "))\nlargest = a\nif b > largest:\n    largest = b\nif c > largest:\n    largest = c\nprint("Largest:", largest)',
      js: 'let a = Number(prompt("a:"));\nlet b = Number(prompt("b:"));\nlet c = Number(prompt("c:"));\nlet max = a;\nif (b > max) max = b;\nif (c > max) max = c;\nconsole.log("Largest: " + max);',
    },
    test: { input: '4\n9\n2\n', expect: /Largest: 9/ } },

  { id: 'sum-n', t: 'Sum of the numbers 1 to n', keys: ['sum of numbers', 'sum 1 to n', 'sum from 1 to n', 'add numbers 1 to', 'sum of first n', 'total of 1 to n', 'toplam', '1den nye', 'مجموع اعداد'],
    plan: ['Read n.', 'Make a variable sum and start it at 0.', 'Loop i from 1 to n, and add i to sum each time.', 'After the loop, print sum.'],
    hints: ['A total always starts at 0, before the loop.', 'Inside the loop: sum = sum + i (or sum += i). Make sure the loop includes n itself (<=).'],
    skel: { c: 'int n, sum = 0;\nscanf("%d", &n);\nfor (int i = 1; /* until? */; i++) {\n    /* add i to sum */\n}\nprintf("%d\\n", sum);', python: 'n = int(input())\ntotal = 0\nfor i in range(1, ___):\n    total += ___\nprint(total)' },
    code: {
      c: C(ind('int n, sum = 0;\nprintf("Enter n: ");\nscanf("%d", &n);\nfor (int i = 1; i <= n; i++) {\n    sum += i;\n}\nprintf("Sum = %d\\n", sum);', 4)),
      cpp: CPP(ind('int n, sum = 0;\ncout << "Enter n: ";\ncin >> n;\nfor (int i = 1; i <= n; i++) {\n    sum += i;\n}\ncout << "Sum = " << sum << endl;', 4)),
      csharp: CS(ind('Console.Write("Enter n: ");\nint n = int.Parse(Console.ReadLine());\nint sum = 0;\nfor (int i = 1; i <= n; i++)\n{\n    sum += i;\n}\nConsole.WriteLine("Sum = " + sum);', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter n: ");\nint n = scanner.nextInt();\nint sum = 0;\nfor (int i = 1; i <= n; i++) {\n    sum += i;\n}\nSystem.out.println("Sum = " + sum);', 8), SC),
      python: 'n = int(input("Enter n: "))\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint("Sum =", total)',
      js: 'let n = Number(prompt("Enter n:"));\nlet sum = 0;\nfor (let i = 1; i <= n; i++) {\n  sum += i;\n}\nconsole.log("Sum = " + sum);',
    },
    test: { input: '10\n', expect: /Sum = 55/ } },

  { id: 'factorial', t: 'Factorial', keys: ['factorial', 'n!', 'faktöriyel', 'فاکتوریل'],
    plan: ['Read n.', 'Start a result variable at 1 (not 0 — you are multiplying!).', 'Loop i from 1 to n and multiply: result = result * i.', 'Print the result. (0! is 1.)'],
    hints: ['For a total you start at 0; for a product you start at 1. Why?', 'Factorials grow fast: 13! does not fit in an int — use long (C/Java/C#) or long long (C++).'],
    code: {
      c: C(ind('int n;\nlong long fact = 1;\nprintf("Enter n: ");\nscanf("%d", &n);\nfor (int i = 1; i <= n; i++) {\n    fact *= i;\n}\nprintf("%d! = %lld\\n", n, fact);', 4)),
      cpp: CPP(ind('int n;\nlong long fact = 1;\ncout << "Enter n: ";\ncin >> n;\nfor (int i = 1; i <= n; i++) {\n    fact *= i;\n}\ncout << n << "! = " << fact << endl;', 4)),
      csharp: CS(ind('Console.Write("Enter n: ");\nint n = int.Parse(Console.ReadLine());\nlong fact = 1;\nfor (int i = 1; i <= n; i++)\n{\n    fact *= i;\n}\nConsole.WriteLine(n + "! = " + fact);', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter n: ");\nint n = scanner.nextInt();\nlong fact = 1;\nfor (int i = 1; i <= n; i++) {\n    fact *= i;\n}\nSystem.out.println(n + "! = " + fact);', 8), SC),
      python: 'n = int(input("Enter n: "))\nfact = 1\nfor i in range(1, n + 1):\n    fact *= i\nprint(f"{n}! = {fact}")',
      js: 'let n = Number(prompt("Enter n:"));\nlet fact = 1;\nfor (let i = 1; i <= n; i++) {\n  fact *= i;\n}\nconsole.log(n + "! = " + fact);',
    },
    test: { input: '5\n', expect: /5! = 120/ } },

  { id: 'table', t: 'Multiplication table', keys: ['multiplication table', 'times table', 'table of', 'çarpım tablosu', 'جدول ضرب'],
    plan: ['Read a number n.', 'Loop i from 1 to 10.', 'Each round, print "n x i = n*i".'],
    hints: ['One loop is enough: the number stays the same, only i changes.'],
    code: {
      c: C(ind('int n;\nprintf("Number: ");\nscanf("%d", &n);\nfor (int i = 1; i <= 10; i++) {\n    printf("%d x %d = %d\\n", n, i, n * i);\n}', 4)),
      cpp: CPP(ind('int n;\ncout << "Number: ";\ncin >> n;\nfor (int i = 1; i <= 10; i++) {\n    cout << n << " x " << i << " = " << n * i << endl;\n}', 4)),
      csharp: CS(ind('Console.Write("Number: ");\nint n = int.Parse(Console.ReadLine());\nfor (int i = 1; i <= 10; i++)\n{\n    Console.WriteLine(n + " x " + i + " = " + (n * i));\n}', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Number: ");\nint n = scanner.nextInt();\nfor (int i = 1; i <= 10; i++) {\n    System.out.println(n + " x " + i + " = " + (n * i));\n}', 8), SC),
      python: 'n = int(input("Number: "))\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")',
      js: 'let n = Number(prompt("Number:"));\nfor (let i = 1; i <= 10; i++) {\n  console.log(n + " x " + i + " = " + (n * i));\n}',
    },
    test: { input: '7\n', expect: /7 x 10 = 70/ } },

  { id: 'prime', t: 'Is a number prime?', keys: ['prime', 'prime number', 'is prime', 'check prime', 'asal sayı', 'عدد اول'],
    plan: ['Read n. Numbers below 2 are not prime.', 'Assume it is prime: isPrime = true.', 'Try every divisor d from 2 while d × d ≤ n. If n % d == 0, it is not prime — stop.', 'Print the answer after the loop.'],
    hints: ['A prime has no divisor between 2 and n−1. You only need to test up to √n (d * d <= n).', 'Do not print inside the loop — decide first, print once at the end.'],
    code: {
      c: C(ind('int n, isPrime = 1;\nprintf("Enter a number: ");\nscanf("%d", &n);\nif (n < 2) isPrime = 0;\nfor (int d = 2; d * d <= n; d++) {\n    if (n % d == 0) {\n        isPrime = 0;\n        break;\n    }\n}\nif (isPrime) printf("%d is prime\\n", n);\nelse printf("%d is not prime\\n", n);', 4)),
      cpp: CPP(ind('int n;\nbool isPrime = true;\ncout << "Enter a number: ";\ncin >> n;\nif (n < 2) isPrime = false;\nfor (int d = 2; d * d <= n; d++) {\n    if (n % d == 0) {\n        isPrime = false;\n        break;\n    }\n}\ncout << n << (isPrime ? " is prime" : " is not prime") << endl;', 4)),
      csharp: CS(ind('Console.Write("Enter a number: ");\nint n = int.Parse(Console.ReadLine());\nbool isPrime = n >= 2;\nfor (int d = 2; d * d <= n; d++)\n{\n    if (n % d == 0)\n    {\n        isPrime = false;\n        break;\n    }\n}\nConsole.WriteLine(n + (isPrime ? " is prime" : " is not prime"));', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter a number: ");\nint n = scanner.nextInt();\nboolean isPrime = n >= 2;\nfor (int d = 2; d * d <= n; d++) {\n    if (n % d == 0) {\n        isPrime = false;\n        break;\n    }\n}\nSystem.out.println(n + (isPrime ? " is prime" : " is not prime"));', 8), SC),
      python: 'n = int(input("Enter a number: "))\nis_prime = n >= 2\nd = 2\nwhile d * d <= n:\n    if n % d == 0:\n        is_prime = False\n        break\n    d += 1\nprint(n, "is prime" if is_prime else "is not prime")',
      js: 'let n = Number(prompt("Enter a number:"));\nlet isPrime = n >= 2;\nfor (let d = 2; d * d <= n; d++) {\n  if (n % d === 0) {\n    isPrime = false;\n    break;\n  }\n}\nconsole.log(n + (isPrime ? " is prime" : " is not prime"));',
    },
    test: { input: '29\n', expect: /29 is prime/ } },

  { id: 'fibonacci', t: 'Fibonacci numbers', keys: ['fibonacci', 'fibonaci', 'fibo', 'fibonacci series', 'fibonacci dizisi', 'فیبوناچی'],
    plan: ['Read how many terms n to print.', 'Start with a = 0 and b = 1.', 'Repeat n times: print a, then move forward: next = a + b, a = b, b = next.'],
    hints: ['Each number is the sum of the two before it: 0 1 1 2 3 5 8 …', 'You need a third variable to hold a + b before you overwrite a.'],
    code: {
      c: C(ind('int n;\nlong long a = 0, b = 1, next;\nprintf("How many terms? ");\nscanf("%d", &n);\nfor (int i = 0; i < n; i++) {\n    printf("%lld ", a);\n    next = a + b;\n    a = b;\n    b = next;\n}\nprintf("\\n");', 4)),
      cpp: CPP(ind('int n;\nlong long a = 0, b = 1, next;\ncout << "How many terms? ";\ncin >> n;\nfor (int i = 0; i < n; i++) {\n    cout << a << " ";\n    next = a + b;\n    a = b;\n    b = next;\n}\ncout << endl;', 4)),
      csharp: CS(ind('Console.Write("How many terms? ");\nint n = int.Parse(Console.ReadLine());\nlong a = 0, b = 1;\nfor (int i = 0; i < n; i++)\n{\n    Console.Write(a + " ");\n    long next = a + b;\n    a = b;\n    b = next;\n}\nConsole.WriteLine();', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("How many terms? ");\nint n = scanner.nextInt();\nlong a = 0, b = 1;\nfor (int i = 0; i < n; i++) {\n    System.out.print(a + " ");\n    long next = a + b;\n    a = b;\n    b = next;\n}\nSystem.out.println();', 8), SC),
      python: 'n = int(input("How many terms? "))\na, b = 0, 1\nfor i in range(n):\n    print(a, end=" ")\n    a, b = b, a + b\nprint()',
      js: 'let n = Number(prompt("How many terms?"));\nlet a = 0, b = 1, out = "";\nfor (let i = 0; i < n; i++) {\n  out += a + " ";\n  let next = a + b;\n  a = b;\n  b = next;\n}\nconsole.log(out);',
    },
    test: { input: '8\n', expect: /0 1 1 2 3 5 8 13/ } },

  { id: 'reverse', t: 'Reverse a number', keys: ['reverse a number', 'reverse number', 'reverse digits', 'reverse of a number', 'sayıyı ters', 'معکوس عدد'],
    plan: ['Read n. Start rev = 0.', 'While n > 0: take the last digit (n % 10), add it to the end of rev (rev = rev * 10 + digit), and remove it from n (n = n / 10).', 'Print rev.'],
    hints: ['n % 10 gives the last digit; n / 10 (integer division) removes it.', 'rev * 10 shifts rev one place left to make room for the new digit.'],
    code: {
      c: C(ind('int n, rev = 0;\nprintf("Enter a number: ");\nscanf("%d", &n);\nwhile (n > 0) {\n    rev = rev * 10 + n % 10;\n    n = n / 10;\n}\nprintf("Reversed: %d\\n", rev);', 4)),
      cpp: CPP(ind('int n, rev = 0;\ncout << "Enter a number: ";\ncin >> n;\nwhile (n > 0) {\n    rev = rev * 10 + n % 10;\n    n = n / 10;\n}\ncout << "Reversed: " << rev << endl;', 4)),
      csharp: CS(ind('Console.Write("Enter a number: ");\nint n = int.Parse(Console.ReadLine());\nint rev = 0;\nwhile (n > 0)\n{\n    rev = rev * 10 + n % 10;\n    n = n / 10;\n}\nConsole.WriteLine("Reversed: " + rev);', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter a number: ");\nint n = scanner.nextInt();\nint rev = 0;\nwhile (n > 0) {\n    rev = rev * 10 + n % 10;\n    n = n / 10;\n}\nSystem.out.println("Reversed: " + rev);', 8), SC),
      python: 'n = int(input("Enter a number: "))\nrev = 0\nwhile n > 0:\n    rev = rev * 10 + n % 10\n    n = n // 10\nprint("Reversed:", rev)',
      js: 'let n = Number(prompt("Enter a number:"));\nlet rev = 0;\nwhile (n > 0) {\n  rev = rev * 10 + n % 10;\n  n = Math.floor(n / 10);\n}\nconsole.log("Reversed: " + rev);',
    },
    test: { input: '1234\n', expect: /Reversed: 4321/ } },

  { id: 'digit-sum', t: 'Sum of the digits', keys: ['sum of digits', 'digit sum', 'add the digits', 'basamakları toplamı', 'رقم‌ها'],
    plan: ['Read n. Start sum = 0.', 'While n > 0: add n % 10 to sum, then n = n / 10.', 'Print sum.'],
    hints: ['It is the same loop as reversing a number — only what you do with each digit changes.'],
    code: {
      c: C(ind('int n, sum = 0;\nprintf("Enter a number: ");\nscanf("%d", &n);\nwhile (n > 0) {\n    sum += n % 10;\n    n /= 10;\n}\nprintf("Sum of digits: %d\\n", sum);', 4)),
      cpp: CPP(ind('int n, sum = 0;\ncout << "Enter a number: ";\ncin >> n;\nwhile (n > 0) {\n    sum += n % 10;\n    n /= 10;\n}\ncout << "Sum of digits: " << sum << endl;', 4)),
      csharp: CS(ind('Console.Write("Enter a number: ");\nint n = int.Parse(Console.ReadLine());\nint sum = 0;\nwhile (n > 0)\n{\n    sum += n % 10;\n    n /= 10;\n}\nConsole.WriteLine("Sum of digits: " + sum);', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter a number: ");\nint n = scanner.nextInt();\nint sum = 0;\nwhile (n > 0) {\n    sum += n % 10;\n    n /= 10;\n}\nSystem.out.println("Sum of digits: " + sum);', 8), SC),
      python: 'n = int(input("Enter a number: "))\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n //= 10\nprint("Sum of digits:", total)',
      js: 'let n = Number(prompt("Enter a number:"));\nlet sum = 0;\nwhile (n > 0) {\n  sum += n % 10;\n  n = Math.floor(n / 10);\n}\nconsole.log("Sum of digits: " + sum);',
    },
    test: { input: '4096\n', expect: /Sum of digits: 19/ } },

  { id: 'average', t: 'Average of n numbers', keys: ['average', 'average of numbers', 'mean', 'avg', 'ortalama', 'میانگین'],
    plan: ['Read how many numbers n.', 'Start sum = 0. Loop n times: read a number and add it to sum.', 'average = sum / n — as a decimal number!', 'Print the average with 2 decimals.'],
    hints: ['Careful: if sum and n are both int, sum / n cuts off the decimals. Make one of them a double.', 'Print with %.2f (C), or round to 2 places.'],
    code: {
      c: C(ind('int n;\ndouble x, sum = 0;\nprintf("How many numbers? ");\nscanf("%d", &n);\nfor (int i = 0; i < n; i++) {\n    scanf("%lf", &x);\n    sum += x;\n}\nprintf("Average: %.2f\\n", sum / n);', 4)),
      cpp: CPP(ind('int n;\ndouble x, sum = 0;\ncout << "How many numbers? ";\ncin >> n;\nfor (int i = 0; i < n; i++) {\n    cin >> x;\n    sum += x;\n}\ncout << "Average: " << sum / n << endl;', 4)),
      csharp: CS(ind('Console.Write("How many numbers? ");\nint n = int.Parse(Console.ReadLine());\ndouble sum = 0;\nfor (int i = 0; i < n; i++)\n{\n    sum += double.Parse(Console.ReadLine());\n}\nConsole.WriteLine("Average: " + (sum / n).ToString("F2"));', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("How many numbers? ");\nint n = scanner.nextInt();\ndouble sum = 0;\nfor (int i = 0; i < n; i++) {\n    sum += scanner.nextDouble();\n}\nSystem.out.printf("Average: %.2f%n", sum / n);', 8), SC),
      python: 'n = int(input("How many numbers? "))\ntotal = 0\nfor i in range(n):\n    total += float(input())\nprint(f"Average: {total / n:.2f}")',
      js: 'let n = Number(prompt("How many numbers?"));\nlet sum = 0;\nfor (let i = 0; i < n; i++) {\n  sum += Number(prompt());\n}\nconsole.log("Average: " + (sum / n).toFixed(2));',
    },
    test: { input: '3\n4\n5\n7\n', expect: /Average: 5(\.33)?/ } },

  { id: 'array-max', t: 'The largest number in an array', keys: ['largest in array', 'max in array', 'biggest in array', 'maximum of array', 'largest element', 'find max', 'find the largest', 'en büyük eleman', 'بزرگترین عنصر'],
    plan: ['Read the numbers into an array.', 'Start with max = the first element (not 0 — what if all numbers are negative?).', 'Loop through the rest; whenever an element is bigger than max, update max.', 'Print max.'],
    hints: ['Starting max at 0 is a classic bug: with -5, -2, -9 you would get 0.', 'Loop from index 1 to the last index (i < size).'],
    code: {
      c: C(ind('int n;\nprintf("How many numbers? ");\nscanf("%d", &n);\nint a[100];\nfor (int i = 0; i < n; i++) scanf("%d", &a[i]);\nint max = a[0];\nfor (int i = 1; i < n; i++) {\n    if (a[i] > max) max = a[i];\n}\nprintf("Largest: %d\\n", max);', 4)),
      cpp: CPP(ind('int n;\ncout << "How many numbers? ";\ncin >> n;\nint a[100];\nfor (int i = 0; i < n; i++) cin >> a[i];\nint mx = a[0];\nfor (int i = 1; i < n; i++) {\n    if (a[i] > mx) mx = a[i];\n}\ncout << "Largest: " << mx << endl;', 4)),
      csharp: CS(ind('Console.Write("How many numbers? ");\nint n = int.Parse(Console.ReadLine());\nint[] a = new int[n];\nfor (int i = 0; i < n; i++) a[i] = int.Parse(Console.ReadLine());\nint max = a[0];\nfor (int i = 1; i < n; i++)\n{\n    if (a[i] > max) max = a[i];\n}\nConsole.WriteLine("Largest: " + max);', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("How many numbers? ");\nint n = scanner.nextInt();\nint[] a = new int[n];\nfor (int i = 0; i < n; i++) a[i] = scanner.nextInt();\nint max = a[0];\nfor (int i = 1; i < n; i++) {\n    if (a[i] > max) max = a[i];\n}\nSystem.out.println("Largest: " + max);', 8), SC),
      python: 'n = int(input("How many numbers? "))\nnums = []\nfor i in range(n):\n    nums.append(int(input()))\nlargest = nums[0]\nfor x in nums[1:]:\n    if x > largest:\n        largest = x\nprint("Largest:", largest)',
      js: 'let n = Number(prompt("How many numbers?"));\nlet a = [];\nfor (let i = 0; i < n; i++) a.push(Number(prompt()));\nlet max = a[0];\nfor (let i = 1; i < n; i++) {\n  if (a[i] > max) max = a[i];\n}\nconsole.log("Largest: " + max);',
    },
    test: { input: '4\n-5\n-2\n-9\n-3\n', expect: /Largest: -2/ } },

  { id: 'grade', t: 'Grade calculator', keys: ['grade', 'grade calculator', 'letter grade', 'marks to grade', 'exam result', 'pass or fail', 'not hesaplama', 'harf notu', 'نمره'],
    plan: ['Read a score from 0 to 100.', 'Check the highest grade first: if score >= 90 → A, else if >= 80 → B, else if >= 70 → C, else if >= 50 → D, else F.', 'Print the grade.'],
    hints: ['Use one if / else-if chain — only the first true branch runs.', 'Start from the top (90) and go down; if you start from 50, everything above 50 becomes D.'],
    code: {
      c: C(ind('int score;\nprintf("Score (0-100): ");\nscanf("%d", &score);\nif (score >= 90) printf("Grade: A\\n");\nelse if (score >= 80) printf("Grade: B\\n");\nelse if (score >= 70) printf("Grade: C\\n");\nelse if (score >= 50) printf("Grade: D\\n");\nelse printf("Grade: F\\n");', 4)),
      cpp: CPP(ind('int score;\ncout << "Score (0-100): ";\ncin >> score;\nif (score >= 90) cout << "Grade: A" << endl;\nelse if (score >= 80) cout << "Grade: B" << endl;\nelse if (score >= 70) cout << "Grade: C" << endl;\nelse if (score >= 50) cout << "Grade: D" << endl;\nelse cout << "Grade: F" << endl;', 4)),
      csharp: CS(ind('Console.Write("Score (0-100): ");\nint score = int.Parse(Console.ReadLine());\nif (score >= 90) Console.WriteLine("Grade: A");\nelse if (score >= 80) Console.WriteLine("Grade: B");\nelse if (score >= 70) Console.WriteLine("Grade: C");\nelse if (score >= 50) Console.WriteLine("Grade: D");\nelse Console.WriteLine("Grade: F");', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Score (0-100): ");\nint score = scanner.nextInt();\nif (score >= 90) System.out.println("Grade: A");\nelse if (score >= 80) System.out.println("Grade: B");\nelse if (score >= 70) System.out.println("Grade: C");\nelse if (score >= 50) System.out.println("Grade: D");\nelse System.out.println("Grade: F");', 8), SC),
      python: 'score = int(input("Score (0-100): "))\nif score >= 90:\n    print("Grade: A")\nelif score >= 80:\n    print("Grade: B")\nelif score >= 70:\n    print("Grade: C")\nelif score >= 50:\n    print("Grade: D")\nelse:\n    print("Grade: F")',
      js: 'let score = Number(prompt("Score (0-100):"));\nif (score >= 90) console.log("Grade: A");\nelse if (score >= 80) console.log("Grade: B");\nelse if (score >= 70) console.log("Grade: C");\nelse if (score >= 50) console.log("Grade: D");\nelse console.log("Grade: F");',
    },
    test: { input: '84\n', expect: /Grade: B/ } },

  { id: 'swap', t: 'Swap two numbers', keys: ['swap', 'swap two numbers', 'swap variables', 'exchange values', 'yer değiştir', 'جابجایی'],
    plan: ['Read a and b.', 'Use a third variable: temp = a, then a = b, then b = temp.', 'Print a and b.'],
    hints: ['If you write a = b first, the old value of a is lost. Save it somewhere first.'],
    code: {
      c: C(ind('int a, b, temp;\nprintf("a and b: ");\nscanf("%d %d", &a, &b);\ntemp = a;\na = b;\nb = temp;\nprintf("a = %d, b = %d\\n", a, b);', 4)),
      cpp: CPP(ind('int a, b, temp;\ncout << "a and b: ";\ncin >> a >> b;\ntemp = a;\na = b;\nb = temp;\ncout << "a = " << a << ", b = " << b << endl;', 4)),
      csharp: CS(ind('Console.Write("a: ");\nint a = int.Parse(Console.ReadLine());\nConsole.Write("b: ");\nint b = int.Parse(Console.ReadLine());\nint temp = a;\na = b;\nb = temp;\nConsole.WriteLine("a = " + a + ", b = " + b);', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("a and b: ");\nint a = scanner.nextInt();\nint b = scanner.nextInt();\nint temp = a;\na = b;\nb = temp;\nSystem.out.println("a = " + a + ", b = " + b);', 8), SC),
      python: 'a = int(input("a: "))\nb = int(input("b: "))\na, b = b, a      # Python can swap in one line\nprint("a =", a, ", b =", b)',
      js: 'let a = Number(prompt("a:"));\nlet b = Number(prompt("b:"));\nlet temp = a;\na = b;\nb = temp;\nconsole.log("a = " + a + ", b = " + b);',
    },
    test: { input: '3\n8\n', expect: /a = 8 ?, b = 3/ } },

  { id: 'palindrome', t: 'Palindrome number', keys: ['palindrome', 'palindrome number', 'is palindrome', 'palindrom', 'پالیندروم'],
    plan: ['Read n and keep a copy: original = n.', 'Reverse n (same loop as "reverse a number").', 'If the reversed number equals original, it is a palindrome.'],
    hints: ['The reverse loop destroys n, so save a copy before the loop.'],
    code: {
      c: C(ind('int n, original, rev = 0;\nprintf("Enter a number: ");\nscanf("%d", &n);\noriginal = n;\nwhile (n > 0) {\n    rev = rev * 10 + n % 10;\n    n /= 10;\n}\nif (rev == original) printf("%d is a palindrome\\n", original);\nelse printf("%d is not a palindrome\\n", original);', 4)),
      cpp: CPP(ind('int n, original, rev = 0;\ncout << "Enter a number: ";\ncin >> n;\noriginal = n;\nwhile (n > 0) {\n    rev = rev * 10 + n % 10;\n    n /= 10;\n}\ncout << original << (rev == original ? " is a palindrome" : " is not a palindrome") << endl;', 4)),
      csharp: CS(ind('Console.Write("Enter a number: ");\nint n = int.Parse(Console.ReadLine());\nint original = n, rev = 0;\nwhile (n > 0)\n{\n    rev = rev * 10 + n % 10;\n    n /= 10;\n}\nConsole.WriteLine(original + (rev == original ? " is a palindrome" : " is not a palindrome"));', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("Enter a number: ");\nint n = scanner.nextInt();\nint original = n, rev = 0;\nwhile (n > 0) {\n    rev = rev * 10 + n % 10;\n    n /= 10;\n}\nSystem.out.println(original + (rev == original ? " is a palindrome" : " is not a palindrome"));', 8), SC),
      python: 'n = int(input("Enter a number: "))\nprint(n, "is a palindrome" if str(n) == str(n)[::-1] else "is not a palindrome")',
      js: 'let n = Number(prompt("Enter a number:"));\nlet original = n, rev = 0;\nwhile (n > 0) {\n  rev = rev * 10 + n % 10;\n  n = Math.floor(n / 10);\n}\nconsole.log(original + (rev === original ? " is a palindrome" : " is not a palindrome"));',
    },
    test: { input: '12321\n', expect: /12321 is a palindrome/ } },

  { id: 'bubble-sort', t: 'Sorting an array (bubble sort)', keys: ['sort', 'sorting', 'bubble sort', 'sort an array', 'sort numbers', 'ascending order', 'sıralama', 'مرتب‌سازی'],
    plan: ['Read the numbers into an array of size n.', 'Repeat n−1 passes. In each pass, compare every pair of neighbours a[j] and a[j+1].', 'If they are in the wrong order (a[j] > a[j+1]), swap them.', 'After the passes, the array is sorted — print it.'],
    hints: ['Each pass "bubbles" the biggest remaining number to the end.', 'The inner loop goes j < n - 1 - i, so you never read past the end (a[j+1]).'],
    code: {
      c: C(ind('int n, a[100];\nprintf("How many numbers? ");\nscanf("%d", &n);\nfor (int i = 0; i < n; i++) scanf("%d", &a[i]);\nfor (int i = 0; i < n - 1; i++) {\n    for (int j = 0; j < n - 1 - i; j++) {\n        if (a[j] > a[j + 1]) {\n            int t = a[j];\n            a[j] = a[j + 1];\n            a[j + 1] = t;\n        }\n    }\n}\nfor (int i = 0; i < n; i++) printf("%d ", a[i]);\nprintf("\\n");', 4)),
      cpp: CPP(ind('int n, a[100];\ncout << "How many numbers? ";\ncin >> n;\nfor (int i = 0; i < n; i++) cin >> a[i];\nfor (int i = 0; i < n - 1; i++) {\n    for (int j = 0; j < n - 1 - i; j++) {\n        if (a[j] > a[j + 1]) swap(a[j], a[j + 1]);\n    }\n}\nfor (int i = 0; i < n; i++) cout << a[i] << " ";\ncout << endl;', 4)),
      csharp: CS(ind('Console.Write("How many numbers? ");\nint n = int.Parse(Console.ReadLine());\nint[] a = new int[n];\nfor (int i = 0; i < n; i++) a[i] = int.Parse(Console.ReadLine());\nfor (int i = 0; i < n - 1; i++)\n{\n    for (int j = 0; j < n - 1 - i; j++)\n    {\n        if (a[j] > a[j + 1])\n        {\n            int t = a[j];\n            a[j] = a[j + 1];\n            a[j + 1] = t;\n        }\n    }\n}\nConsole.WriteLine(string.Join(" ", a));', 8)),
      java: J(ind('Scanner scanner = new Scanner(System.in);\nSystem.out.print("How many numbers? ");\nint n = scanner.nextInt();\nint[] a = new int[n];\nfor (int i = 0; i < n; i++) a[i] = scanner.nextInt();\nfor (int i = 0; i < n - 1; i++) {\n    for (int j = 0; j < n - 1 - i; j++) {\n        if (a[j] > a[j + 1]) {\n            int t = a[j];\n            a[j] = a[j + 1];\n            a[j + 1] = t;\n        }\n    }\n}\nfor (int i = 0; i < n; i++) System.out.print(a[i] + " ");\nSystem.out.println();', 8), SC),
      python: 'n = int(input("How many numbers? "))\na = [int(input()) for i in range(n)]\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]\nprint(*a)',
      js: 'let n = Number(prompt("How many numbers?"));\nlet a = [];\nfor (let i = 0; i < n; i++) a.push(Number(prompt()));\nfor (let i = 0; i < n - 1; i++) {\n  for (let j = 0; j < n - 1 - i; j++) {\n    if (a[j] > a[j + 1]) {\n      let t = a[j];\n      a[j] = a[j + 1];\n      a[j + 1] = t;\n    }\n  }\n}\nconsole.log(a.join(" "));',
    },
    test: { input: '5\n4\n1\n9\n3\n7\n', expect: /1 3 4 7 9/ } },
];

import { norm } from './kb.js';
export function findProgram(question) {
  const text = norm(question);
  let best = null, bestS = 0;
  for (const p of PROGRAMS) {
    let s = 0;
    for (const k of p.keys) if (text.includes(' ' + k.toLowerCase())) s += 2 + k.split(' ').length;
    if (s > bestS) { best = p; bestS = s; }
  }
  return best;
}
