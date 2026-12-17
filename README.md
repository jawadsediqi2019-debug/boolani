# Boolani 🐼

**Code without the setup.** Students pick a language, write code, press **Run**, and see it work, right in the browser.
Mistakes get a red box and a plain-language explanation from **Piraki** (پیرکی), our panda, in English, Türkçe or فارسی.

Made by **Javad Sediqi**.

## Start it on your laptop

You need **Node.js (LTS)** installed. Then open a terminal **inside this folder** and run:

```
npm install
npm run dev
```

- `npm install` downloads everything once. It is big (about 150 MB), because it includes a real C/C++ compiler and Python, so give it a few minutes.
- `npm run dev` starts the website and opens it in your browser (at http://localhost:5173).
- To stop it, click the terminal and press `Ctrl + C`.

Use **Chrome, Edge or Firefox**. The first time you open C/C++ it downloads the compiler (about 25 MB compressed). After that, it is cached and fast.

## What is inside

| Folder / file | What it does |
|---|---|
| `src/main.js` | The app: home screen, editor screen, Run button, language switching |
| `src/styles.css` | The whole design (colors, glow, layout) |
| `src/i18n.js` | Every word on the site in English, Turkish and Persian |
| `src/templates.js` | The starter example for each language |
| `src/editor.js` | The code editor and Piraki's red boxes |
| `src/terminal.js` | The terminal with live input |
| `src/boo.js` | Piraki the panda: drawing, chat panel, offline answers, "explain my code" |
| `src/helper/` | Piraki's brain: finds mistakes and turns them into simple explanations |
| `src/csharp/` | Boolani's own C# engine (reads, checks and runs beginner C#) |
| `src/helper/catalog.js` | All mistake explanations (3 languages), easy to add more (C# ones are in `catalog-cs.js`) |
| `src/runtime.js` | Starts and stops the language engines |
| `src/workers/` | The engines: Clang (C/C++), Python, and the program runner |

## How it works

Everything runs **in the browser**. There is no server and nothing to pay for.
- **C / C++:** the real Clang compiler, compiled to WebAssembly.
- **Python:** Pyodide (real Python compiled to WebAssembly).
- **JavaScript:** the browser itself.
- **C#:** Boolani's own C# engine, written for beginner programs (Console, variables, if/else, loops, switch, arrays, List, Dictionary, methods, simple classes, try/catch). It checks types like the real C# compiler, so students see real C# mistakes.
- **Live input:** when a program calls `scanf` / `cin` / `input()` / `prompt()`, it pauses and waits for the student to type.
- **Endless loops** are stopped automatically after 8 seconds and explained by Piraki.

## Putting it online (GitHub Pages)

The file `.github/workflows/deploy.yml` builds the site and publishes it every time you publish changes from GitHub Desktop.
One-time setup on github.com: open the repository → **Settings → Pages → Source: GitHub Actions**.
The site address is `https://<your-username>.github.io/boolani/`.
`public/coi-serviceworker.js` turns on the security mode that live input needs (the first visit reloads the page once).

## Coming next

- Export code and output as an image/PDF for homework
