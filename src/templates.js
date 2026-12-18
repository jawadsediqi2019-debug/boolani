// Starter code for each language, plus the info shown on the language cards.

export const LANGUAGES = [
  { id: 'c', name: 'C', badge: 'C', color: '#4f8cff', glow: '79,140,255', ext: 'main.c', ready: true },
  { id: 'cpp', name: 'C++', badge: 'C++', color: '#8a6bff', glow: '138,107,255', ext: 'main.cpp', ready: true },
  { id: 'csharp', name: 'C#', badge: 'C#', color: '#c25cff', glow: '194,92,255', ext: 'Program.cs', ready: true },
  { id: 'python', name: 'Python', badge: 'Py', color: '#ffd43b', glow: '255,212,59', ext: 'main.py', ready: true },
  { id: 'js', name: 'JavaScript', badge: 'JS', color: '#f7df1e', glow: '247,223,30', ext: 'main.js', ready: true },
  { id: 'java', name: 'Java', badge: 'Java', color: '#f89820', glow: '248,152,32', ext: 'Main.java', ready: true },
];

// The long examples from version 1 (used only to replace them if they were saved).
export const OLD_TEMPLATES = {
  c: `#include <stdio.h>

int main() {
    char name[20];
    int age;

    printf("What is your name?\\n");
    scanf("%s", name);

    printf("How old are you?\\n");
    scanf("%d", &age);

    printf("Hello %s! Next year you will be %d.\\n", name, age + 1);

    for (int i = 1; i <= 3; i++) {
        printf("Boo says hi #%d\\n", i);
    }
    return 0;
}
`,
  cpp: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int age;

    cout << "What is your name?" << endl;
    cin >> name;

    cout << "How old are you?" << endl;
    cin >> age;

    cout << "Hello " << name << "! Next year you will be " << age + 1 << "." << endl;

    for (int i = 1; i <= 3; i++) {
        cout << "Boo says hi #" << i << endl;
    }
    return 0;
}
`,
  python: `name = input("What is your name? ")
age = int(input("How old are you? "))

print("Hello", name + "! Next year you will be", age + 1)

for i in range(1, 4):
    print("Boo says hi #" + str(i))
`,
  js: `// prompt() asks a question in the terminal and waits for your answer
let name = prompt("What is your name?");
let age = Number(prompt("How old are you?"));

console.log("Hello " + name + "! Next year you will be " + (age + 1));

for (let i = 1; i <= 3; i++) {
  console.log("Boo says hi #" + i);
}
`,
  csharp: `using System;

class Program {
    static void Main() {
        Console.WriteLine("What is your name?");
        string name = Console.ReadLine();
        Console.WriteLine("Hello " + name + "!");
    }
}
`,
};

// Starter code: only what each language really needs. The student writes the rest.
export const TEMPLATES = {
  c: `#include <stdio.h>
int main() {
    
}
`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    
}
`,
  csharp: `using System;

class Program
{
    static void Main()
    {
        
    }
}
`,
  python: '',
  js: '',
  java: `public class Main {
    public static void main(String[] args) {
        
    }
}
`,
};

