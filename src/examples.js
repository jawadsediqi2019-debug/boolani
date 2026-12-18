// Ready-made example programs for every language. Students open one from the "Examples" menu,
// run it, read it and change it. Each example uses the same idea in every language.

export const EXAMPLE_LIST = [
  { id: 'hello', icon: '👋', name: { en: 'Hello + your name', tr: 'Merhaba + adın', fa: 'سلام + اسم تو' }, about: { en: 'print and read input', tr: 'yazdırma ve girdi okuma', fa: 'چاپ و گرفتن ورودی' } },
  { id: 'calc', icon: '🧮', name: { en: 'Mini calculator', tr: 'Mini hesap makinesi', fa: 'ماشین‌حساب کوچک' }, about: { en: 'numbers and math', tr: 'sayılar ve matematik', fa: 'عدد و ریاضی' } },
  { id: 'evenodd', icon: '🔀', name: { en: 'Even or odd?', tr: 'Tek mi çift mi?', fa: 'زوج یا فرد؟' }, about: { en: 'if / else', tr: 'if / else', fa: 'if / else' } },
  { id: 'sum', icon: '🔁', name: { en: 'Sum from 1 to n', tr: "1'den n'e toplam", fa: 'جمع ۱ تا n' }, about: { en: 'loops', tr: 'döngüler', fa: 'حلقه‌ها' } },
  { id: 'array', icon: '📦', name: { en: 'Biggest of 5 numbers', tr: '5 sayının en büyüğü', fa: 'بزرگترین از ۵ عدد' }, about: { en: 'arrays', tr: 'diziler', fa: 'آرایه‌ها' } },
  { id: 'func', icon: '🧩', name: { en: 'Factorial function', tr: 'Faktöriyel fonksiyonu', fa: 'تابع فاکتوریل' }, about: { en: 'functions', tr: 'fonksiyonlar', fa: 'توابع' } },
];

export const EXAMPLES = {
  c: {
    hello: `#include <stdio.h>

int main() {
    char name[50];
    printf("What is your name? ");
    scanf("%s", name);
    printf("Hello, %s! Welcome to Boolani.\\n", name);
    return 0;
}
`,
    calc: `#include <stdio.h>

int main() {
    int a, b;
    printf("First number: ");
    scanf("%d", &a);
    printf("Second number: ");
    scanf("%d", &b);
    printf("%d + %d = %d\\n", a, b, a + b);
    printf("%d - %d = %d\\n", a, b, a - b);
    printf("%d * %d = %d\\n", a, b, a * b);
    if (b != 0) {
        printf("%d / %d = %.2f\\n", a, b, (double)a / b);
    }
    return 0;
}
`,
    evenodd: `#include <stdio.h>

int main() {
    int n;
    printf("Enter a whole number: ");
    scanf("%d", &n);
    if (n % 2 == 0) {
        printf("%d is even\\n", n);
    } else {
        printf("%d is odd\\n", n);
    }
    return 0;
}
`,
    sum: `#include <stdio.h>

int main() {
    int n, sum = 0;
    printf("Enter n: ");
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        sum = sum + i;
    }
    printf("The sum from 1 to %d is %d\\n", n, sum);
    return 0;
}
`,
    array: `#include <stdio.h>

int main() {
    int numbers[5];
    printf("Enter 5 numbers:\\n");
    for (int i = 0; i < 5; i++) {
        scanf("%d", &numbers[i]);
    }
    int biggest = numbers[0];
    for (int i = 1; i < 5; i++) {
        if (numbers[i] > biggest) {
            biggest = numbers[i];
        }
    }
    printf("The biggest number is %d\\n", biggest);
    return 0;
}
`,
    func: `#include <stdio.h>

long factorial(int n) {
    long result = 1;
    for (int i = 2; i <= n; i++) {
        result = result * i;
    }
    return result;
}

int main() {
    int n;
    printf("Enter a number: ");
    scanf("%d", &n);
    printf("%d! = %ld\\n", n, factorial(n));
    return 0;
}
`,
  },
  cpp: {
    hello: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    cout << "What is your name? ";
    cin >> name;
    cout << "Hello, " << name << "! Welcome to Boolani." << endl;
    return 0;
}
`,
    calc: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cout << "First number: ";
    cin >> a;
    cout << "Second number: ";
    cin >> b;
    cout << a << " + " << b << " = " << a + b << endl;
    cout << a << " - " << b << " = " << a - b << endl;
    cout << a << " * " << b << " = " << a * b << endl;
    if (b != 0) {
        cout << a << " / " << b << " = " << (double)a / b << endl;
    }
    return 0;
}
`,
    evenodd: `#include <iostream>
using namespace std;

int main() {
    int n;
    cout << "Enter a whole number: ";
    cin >> n;
    if (n % 2 == 0) {
        cout << n << " is even" << endl;
    } else {
        cout << n << " is odd" << endl;
    }
    return 0;
}
`,
    sum: `#include <iostream>
using namespace std;

int main() {
    int n, sum = 0;
    cout << "Enter n: ";
    cin >> n;
    for (int i = 1; i <= n; i++) {
        sum = sum + i;
    }
    cout << "The sum from 1 to " << n << " is " << sum << endl;
    return 0;
}
`,
    array: `#include <iostream>
using namespace std;

int main() {
    int numbers[5];
    cout << "Enter 5 numbers:" << endl;
    for (int i = 0; i < 5; i++) {
        cin >> numbers[i];
    }
    int biggest = numbers[0];
    for (int i = 1; i < 5; i++) {
        if (numbers[i] > biggest) {
            biggest = numbers[i];
        }
    }
    cout << "The biggest number is " << biggest << endl;
    return 0;
}
`,
    func: `#include <iostream>
using namespace std;

long factorial(int n) {
    long result = 1;
    for (int i = 2; i <= n; i++) {
        result = result * i;
    }
    return result;
}

int main() {
    int n;
    cout << "Enter a number: ";
    cin >> n;
    cout << n << "! = " << factorial(n) << endl;
    return 0;
}
`,
  },
  csharp: {
    hello: `using System;

class Program
{
    static void Main()
    {
        Console.Write("What is your name? ");
        string name = Console.ReadLine();
        Console.WriteLine("Hello, " + name + "! Welcome to Boolani.");
    }
}
`,
    calc: `using System;

class Program
{
    static void Main()
    {
        Console.Write("First number: ");
        int a = int.Parse(Console.ReadLine());
        Console.Write("Second number: ");
        int b = int.Parse(Console.ReadLine());
        Console.WriteLine(a + " + " + b + " = " + (a + b));
        Console.WriteLine(a + " - " + b + " = " + (a - b));
        Console.WriteLine(a + " * " + b + " = " + (a * b));
        if (b != 0)
        {
            Console.WriteLine(a + " / " + b + " = " + ((double)a / b));
        }
    }
}
`,
    evenodd: `using System;

class Program
{
    static void Main()
    {
        Console.Write("Enter a whole number: ");
        int n = int.Parse(Console.ReadLine());
        if (n % 2 == 0)
        {
            Console.WriteLine(n + " is even");
        }
        else
        {
            Console.WriteLine(n + " is odd");
        }
    }
}
`,
    sum: `using System;

class Program
{
    static void Main()
    {
        Console.Write("Enter n: ");
        int n = int.Parse(Console.ReadLine());
        int sum = 0;
        for (int i = 1; i <= n; i++)
        {
            sum = sum + i;
        }
        Console.WriteLine("The sum from 1 to " + n + " is " + sum);
    }
}
`,
    array: `using System;

class Program
{
    static void Main()
    {
        int[] numbers = new int[5];
        Console.WriteLine("Enter 5 numbers:");
        for (int i = 0; i < 5; i++)
        {
            numbers[i] = int.Parse(Console.ReadLine());
        }
        int biggest = numbers[0];
        for (int i = 1; i < 5; i++)
        {
            if (numbers[i] > biggest)
            {
                biggest = numbers[i];
            }
        }
        Console.WriteLine("The biggest number is " + biggest);
    }
}
`,
    func: `using System;

class Program
{
    static long Factorial(int n)
    {
        long result = 1;
        for (int i = 2; i <= n; i++)
        {
            result = result * i;
        }
        return result;
    }

    static void Main()
    {
        Console.Write("Enter a number: ");
        int n = int.Parse(Console.ReadLine());
        Console.WriteLine(n + "! = " + Factorial(n));
    }
}
`,
  },
  python: {
    hello: `name = input("What is your name? ")
print("Hello, " + name + "! Welcome to Boolani.")
`,
    calc: `a = int(input("First number: "))
b = int(input("Second number: "))
print(a, "+", b, "=", a + b)
print(a, "-", b, "=", a - b)
print(a, "*", b, "=", a * b)
if b != 0:
    print(a, "/", b, "=", round(a / b, 2))
`,
    evenodd: `n = int(input("Enter a whole number: "))
if n % 2 == 0:
    print(n, "is even")
else:
    print(n, "is odd")
`,
    sum: `n = int(input("Enter n: "))
total = 0
for i in range(1, n + 1):
    total = total + i
print("The sum from 1 to", n, "is", total)
`,
    array: `print("Enter 5 numbers:")
numbers = []
for i in range(5):
    numbers.append(int(input()))
biggest = numbers[0]
for x in numbers:
    if x > biggest:
        biggest = x
print("The biggest number is", biggest)
`,
    func: `def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result = result * i
    return result

n = int(input("Enter a number: "))
print(str(n) + "! =", factorial(n))
`,
  },
  js: {
    hello: `// prompt() asks a question in the terminal and waits for your answer
let name = prompt("What is your name?");
console.log("Hello, " + name + "! Welcome to Boolani.");
`,
    calc: `let a = Number(prompt("First number:"));
let b = Number(prompt("Second number:"));
console.log(a + " + " + b + " = " + (a + b));
console.log(a + " - " + b + " = " + (a - b));
console.log(a + " * " + b + " = " + (a * b));
if (b !== 0) {
  console.log(a + " / " + b + " = " + (a / b).toFixed(2));
}
`,
    evenodd: `let n = Number(prompt("Enter a whole number:"));
if (n % 2 === 0) {
  console.log(n + " is even");
} else {
  console.log(n + " is odd");
}
`,
    sum: `let n = Number(prompt("Enter n:"));
let sum = 0;
for (let i = 1; i <= n; i++) {
  sum = sum + i;
}
console.log("The sum from 1 to " + n + " is " + sum);
`,
    array: `console.log("Enter 5 numbers:");
let numbers = [];
for (let i = 0; i < 5; i++) {
  numbers.push(Number(prompt("")));
}
let biggest = numbers[0];
for (let x of numbers) {
  if (x > biggest) {
    biggest = x;
  }
}
console.log("The biggest number is " + biggest);
`,
    func: `function factorial(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result = result * i;
  }
  return result;
}

let n = Number(prompt("Enter a number:"));
console.log(n + "! = " + factorial(n));
`,
  },
  java: {
    hello: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("What is your name? ");
        String name = sc.nextLine();
        System.out.println("Hello, " + name + "! Welcome to Boolani.");
    }
}
`,
    calc: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("First number: ");
        int a = sc.nextInt();
        System.out.print("Second number: ");
        int b = sc.nextInt();
        System.out.println(a + " + " + b + " = " + (a + b));
        System.out.println(a + " - " + b + " = " + (a - b));
        System.out.println(a + " * " + b + " = " + (a * b));
        if (b != 0) {
            System.out.printf("%d / %d = %.2f%n", a, b, (double) a / b);
        }
    }
}
`,
    evenodd: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a whole number: ");
        int n = sc.nextInt();
        if (n % 2 == 0) {
            System.out.println(n + " is even");
        } else {
            System.out.println(n + " is odd");
        }
    }
}
`,
    sum: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter n: ");
        int n = sc.nextInt();
        int sum = 0;
        for (int i = 1; i <= n; i++) {
            sum = sum + i;
        }
        System.out.println("The sum from 1 to " + n + " is " + sum);
    }
}
`,
    array: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] numbers = new int[5];
        System.out.println("Enter 5 numbers:");
        for (int i = 0; i < 5; i++) {
            numbers[i] = sc.nextInt();
        }
        int biggest = numbers[0];
        for (int i = 1; i < 5; i++) {
            if (numbers[i] > biggest) {
                biggest = numbers[i];
            }
        }
        System.out.println("The biggest number is " + biggest);
    }
}
`,
    func: `import java.util.Scanner;

public class Main {
    static long factorial(int n) {
        long result = 1;
        for (int i = 2; i <= n; i++) {
            result = result * i;
        }
        return result;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a number: ");
        int n = sc.nextInt();
        System.out.println(n + "! = " + factorial(n));
    }
}
`,
  },
};

/** Autocomplete words for each language (plus every word already in the code). */
export const COMPLETIONS = {
  c: ['printf', 'scanf', 'int', 'double', 'float', 'char', 'long', 'void', 'return', 'include', 'stdio.h', 'stdlib.h', 'string.h', 'math.h', 'strlen', 'strcpy', 'strcmp', 'sqrt', 'pow', 'while', 'for', 'if', 'else', 'switch', 'case', 'break', 'continue', 'sizeof', 'struct', 'const', 'unsigned'],
  cpp: ['cout', 'cin', 'endl', 'string', 'int', 'double', 'float', 'char', 'long', 'bool', 'true', 'false', 'void', 'return', 'include', 'iostream', 'vector', 'push_back', 'size', 'namespace', 'std', 'while', 'for', 'if', 'else', 'switch', 'case', 'break', 'continue', 'class', 'public', 'private', 'getline', 'sqrt', 'pow'],
  csharp: ['Console', 'WriteLine', 'Write', 'ReadLine', 'int', 'Parse', 'double', 'string', 'bool', 'true', 'false', 'char', 'long', 'void', 'static', 'return', 'class', 'public', 'private', 'using', 'System', 'while', 'for', 'foreach', 'if', 'else', 'switch', 'case', 'break', 'continue', 'new', 'List', 'Add', 'Count', 'Length', 'Math', 'Sqrt', 'Pow', 'ToString'],
  python: ['print', 'input', 'int', 'float', 'str', 'len', 'range', 'list', 'append', 'def', 'return', 'while', 'for', 'in', 'if', 'elif', 'else', 'break', 'continue', 'True', 'False', 'None', 'and', 'or', 'not', 'round', 'abs', 'max', 'min', 'sum', 'sorted', 'import', 'math'],
  js: ['console', 'log', 'prompt', 'let', 'const', 'function', 'return', 'Number', 'String', 'parseInt', 'parseFloat', 'while', 'for', 'of', 'if', 'else', 'switch', 'case', 'break', 'continue', 'true', 'false', 'null', 'undefined', 'push', 'length', 'Math', 'floor', 'round', 'random', 'toFixed'],
  java: ['System', 'out', 'println', 'print', 'printf', 'Scanner', 'nextInt', 'nextLine', 'nextDouble', 'int', 'double', 'String', 'boolean', 'true', 'false', 'char', 'long', 'void', 'static', 'public', 'private', 'class', 'return', 'import', 'java.util.Scanner', 'while', 'for', 'if', 'else', 'switch', 'case', 'break', 'continue', 'new', 'ArrayList', 'add', 'size', 'length', 'Math', 'sqrt', 'pow'],
};
