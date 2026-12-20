// Piraki reads the student's code like a teacher would:
//  • explainLine(): what one line does, in plain words (with its parts broken down)
//  • walkthrough(): the program step by step
//  • review(): logic traps that give NO error message (wrong answers, endless loops…)
// Everything works offline, with simple patterns — it never runs the code.

const C_LIKE = new Set(['c', 'cpp', 'csharp', 'java', 'js']);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const code = (s) => `<code>${esc(s)}</code>`;

// A copy of the code with comments and the inside of strings blanked out (same length, same lines),
// so patterns never match text inside "quotes" or comments.
export function blank(src, lang) {
  let out = '', i = 0, mode = null, q = '';
  while (i < src.length) {
    const ch = src[i], two = src.slice(i, i + 2);
    if (mode === 'line') { if (ch === '\n') { mode = null; out += ch; } else out += ' '; i++; continue; }
    if (mode === 'block') { if (two === '*/') { mode = null; out += '  '; i += 2; } else { out += ch === '\n' ? '\n' : ' '; i++; } continue; }
    if (mode === 'str') {
      if (ch === '\\') { out += '  '; i += 2; continue; }
      if (ch === q) { mode = null; out += ch; i++; continue; }
      out += ch === '\n' ? '\n' : '_'; i++; continue;
    }
    if (lang === 'python' && ch === '#') { mode = 'line'; out += ' '; i++; continue; }
    if (lang !== 'python' && two === '//') { mode = 'line'; out += '  '; i += 2; continue; }
    if (lang !== 'python' && two === '/*') { mode = 'block'; out += '  '; i += 2; continue; }
    if (ch === '"' || (ch === "'" && lang !== 'c' && lang !== 'cpp') || (ch === '`' && lang === 'js')) { mode = 'str'; q = ch; out += ch; i++; continue; }
    if (ch === "'" && (lang === 'c' || lang === 'cpp')) { mode = 'str'; q = "'"; out += ch; i++; continue; }
    out += ch; i++;
  }
  return out;
}

// ------------------------------------------------------------------ structure
// Variables with their type and line; blocks (loops, ifs, functions) with their line ranges.
const TYPES = 'unsigned int|long long|long|int|short|float|double|char|bool|boolean|string|String|var|auto|decimal|byte';
export function parse(src, lang) {
  const b = blank(src, lang);
  const lines = b.split('\n');
  const raw = src.split('\n');
  const vars = new Map(); // name -> { type, line, init, array, size }
  const blocks = [];
  if (C_LIKE.has(lang) && lang !== 'js') {
    const decl = new RegExp(`(?:^|[;{(\\s])(?:const\\s+|final\\s+|static\\s+)*(${TYPES})(\\s*\\[\\s*\\])?\\s+([^;()]*?)(;|\\)|$)`, 'g');
    lines.forEach((l, i) => {
      let m;
      decl.lastIndex = 0;
      while ((m = decl.exec(l))) {
        const type = m[1] + (m[2] ? '[]' : '');
        for (const part of splitTop(m[3])) {
          const v = /^\**\s*([A-Za-z_]\w*)\s*(\[\s*([^\]]*)\])?\s*(=\s*(.*))?$/.exec(part.trim());
          if (v && !vars.has(v[1]) && !/^(main|Main|if|for|while|return)$/.test(v[1])) vars.set(v[1], { type, line: i + 1, init: v[4] != null || m[4] === ')' || /,\s*$|\(\s*$/.test(l.slice(0, m.index + 1)), param: m[4] === ')', value: v[5], array: !!v[2] || !!m[2], size: v[3] });
        }
      }
    });
  } else if (lang === 'js') {
    lines.forEach((l, i) => {
      for (const m of l.matchAll(/\b(let|const|var)\s+([A-Za-z_$][\w$]*)\s*(=\s*([^;,]+))?/g)) if (!vars.has(m[2])) vars.set(m[2], { type: m[1], line: i + 1, init: m[3] != null, value: m[4] });
    });
  } else if (lang === 'python') {
    lines.forEach((l, i) => {
      const m = /^\s*([A-Za-z_]\w*)\s*=(?!=)\s*(.*)$/.exec(l);
      if (m && !vars.has(m[1])) vars.set(m[1], { type: guessPy(m[2], raw[i]), line: i + 1, init: true, value: m[2] });
    });
  }
  // blocks
  if (lang === 'python') {
    lines.forEach((l, i) => {
      const m = /^(\s*)(for|while|if|elif|else|def|class)\b(.*):\s*$/.exec(l);
      if (!m) return;
      const indent = m[1].length;
      let end = i + 1;
      while (end < lines.length && (lines[end].trim() === '' || lines[end].search(/\S/) > indent)) end++;
      while (end - 1 > i && lines[end - 1].trim() === '') end--;
      blocks.push({ kind: m[2], line: i + 1, end, head: raw[i].trim(), cond: m[3].trim() });
    });
  } else {
    lines.forEach((l, i) => {
      const m = /\b(for|while|if|switch|do)\b\s*(\(([^]*?)\))?/.exec(l);
      if (!m) return;
      if (m[1] === 'while' && /^\s*}\s*while\b/.test(l)) return; // the end of a do…while
      const end = blockEnd(lines, i, l.indexOf(m[0]) + m[0].length);
      blocks.push({ kind: m[1], line: i + 1, end, head: raw[i].trim(), cond: (m[3] || '').trim(), semicolon: /^\s*;/.test(l.slice(l.indexOf(m[0]) + m[0].length)) });
    });
  }
  return { vars, blocks, lines, raw };
}
function guessPy(rhs, rawLine) {
  if (/\binput\s*\(/.test(rawLine) && !/\b(int|float)\s*\(\s*input/.test(rawLine)) return 'text (from input)';
  if (/^\s*(int|float)\s*\(/.test(rhs)) return /^\s*int/.test(rhs) ? 'int' : 'float';
  if (/^\s*-?\d+\s*$/.test(rhs)) return 'int';
  if (/^\s*-?\d*\.\d+\s*$/.test(rhs)) return 'float';
  if (/^\s*["']/.test(rawLine.split('=').slice(1).join('='))) return 'str';
  if (/^\s*\[/.test(rhs)) return 'list';
  return '';
}
function splitTop(s) {
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
// The last line of the block that starts after (line i, column col): braces, or a single statement.
function blockEnd(lines, i, col) {
  let depth = 0, started = false;
  for (let r = i; r < lines.length; r++) {
    const l = r === i ? lines[r].slice(col) : lines[r];
    for (const ch of l) {
      if (ch === '{') { depth++; started = true; }
      else if (ch === '}') { depth--; if (started && depth <= 0) return r + 1; }
      else if (ch === ';' && !started && depth === 0) return r + 1;
    }
  }
  return lines.length;
}

// The text inside the first ( … ) after position `from` (keeps nested brackets).
function parenText(s, from = 0) {
  const i = s.indexOf('(', from);
  if (i < 0) return null;
  let d = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === '(') d++;
    else if (s[k] === ')') { d--; if (d === 0) return s.slice(i + 1, k); }
  }
  return s.slice(i + 1);
}
// ------------------------------------------------------------------ one line, explained
const IN_FN = { c: 'scanf', cpp: 'cin', csharp: 'Console.ReadLine', java: 'Scanner', python: 'input', js: 'prompt' };
const SPEC_INFO = { d: 'a whole number (int)', i: 'a whole number (int)', f: 'a decimal number', lf: 'a decimal number (double)', s: 'a word / text', c: 'one character', u: 'a positive whole number', ld: 'a long whole number', lld: 'a long long whole number', x: 'a number in hexadecimal', e: 'a number in scientific notation' };
function specsOf(fmt) {
  return [...fmt.matchAll(/%[-+ 0#]*(\d*)(?:\.(\d+))?(lld|ld|lf|hd|[dicsfuxXe])/g)].map((m) => ({ spec: m[0], kind: m[3].toLowerCase(), dec: m[2] }));
}
function describeSpec(s) {
  const base = SPEC_INFO[s.kind] || 'a value';
  return s.dec != null && /f|lf/.test(s.kind) ? `${base}, with ${s.dec} digit${s.dec === '1' ? '' : 's'} after the point` : base;
}
function exprWords(e) {
  return e.trim()
    .replace(/\s*&&\s*/g, ' AND ').replace(/\s*\|\|\s*/g, ' OR ')
    .replace(/\s*==+\s*/g, ' is equal to ').replace(/\s*!=+\s*/g, ' is not equal to ')
    .replace(/\s*<=\s*/g, ' is at most ').replace(/\s*>=\s*/g, ' is at least ')
    .replace(/\s*<\s*/g, ' is less than ').replace(/\s*>\s*/g, ' is greater than ')
    .replace(/(\w+)\s*%\s*(\d+)/g, 'the remainder of $1 ÷ $2');
}
function countLoop(init, cond, step) {
  const a = /^(?:int\s+|let\s+|var\s+)?([A-Za-z_]\w*)\s*=\s*(-?\d+)$/.exec(init.trim());
  const c = /^([A-Za-z_]\w*)\s*(<=|<|>=|>)\s*(-?\d+)$/.exec(cond.trim());
  if (!a || !c || a[1] !== c[1]) return null;
  const from = +a[2], to = +c[3];
  const up = /\+\+|\+=\s*1\b/.test(step), down = /--|-=\s*1\b/.test(step);
  if (up && (c[2] === '<' || c[2] === '<=')) { const n = (c[2] === '<' ? to - 1 : to) - from + 1; return n > 0 ? { n, from, last: c[2] === '<' ? to - 1 : to } : { n: 0 }; }
  if (down && (c[2] === '>' || c[2] === '>=')) { const n = from - (c[2] === '>' ? to + 1 : to) + 1; return n > 0 ? { n, from, last: c[2] === '>' ? to + 1 : to } : { n: 0 }; }
  return null;
}

export function explainLine(src, lang, n) {
  const raw = src.split('\n');
  const text = (raw[n - 1] || '').trim();
  const b = (blank(src, lang).split('\n')[n - 1] || '').trim();
  const out = (what, parts = []) => ({ line: n, text, what, parts });
  if (!text) return out('This line is empty. Empty lines change nothing — they only make the code easier to read.');
  if (!b || /^\/\//.test(text) || /^#(?!include|define)/.test(text) && lang === 'python' || /^\/\*|^\*/.test(text)) return out('This is a <b>comment</b> — a note for humans. The computer skips it.');
  let m;
  // includes / imports
  if ((m = /^#include\s*[<"]([^>"]+)/.exec(text))) {
    const lib = { 'stdio.h': 'printf and scanf (input and output)', 'stdlib.h': 'rand, abs, malloc and other helpers', 'string.h': 'strlen, strcpy, strcmp (working with text)', 'math.h': 'pow, sqrt and other maths', 'iostream': 'cin and cout (input and output)', 'cmath': 'pow, sqrt and other maths', 'string': 'the string type', 'vector': 'vector (a growing array)', 'time.h': 'time (often used with srand)', 'stdbool.h': 'bool, true and false', 'ctype.h': 'toupper, isdigit and other character tools' }[m[1]];
    return out(`Brings in the library <b>${esc(m[1])}</b>${lib ? ` — it gives you ${lib}` : ''}. Without it, the compiler would not know those names.`);
  }
  if (/^using\s+namespace\s+std/.test(text)) return out('Lets you write <b>cout</b>, <b>cin</b> and <b>string</b> instead of std::cout, std::cin and std::string.');
  if ((m = /^using\s+([\w.]+)\s*;/.exec(text))) return out(`Brings in the <b>${esc(m[1])}</b> namespace${m[1] === 'System' ? ', which contains Console (for input and output)' : ''}.`);
  if ((m = /^import\s+([\w.*]+)/.exec(text)) && lang === 'java') return out(`Brings in <b>${esc(m[1])}</b>${/Scanner/.test(m[1]) ? ' — the tool for reading input from the keyboard' : ''}.`);
  if ((m = /^(?:import\s+(\w+)|from\s+(\w+)\s+import)/.exec(text)) && lang === 'python') return out(`Loads the <b>${esc(m[1] || m[2])}</b> module so you can use its functions.`);
  if (/^#define\s+(\w+)\s+(.+)/.test(text)) { m = /^#define\s+(\w+)\s+(.+)/.exec(text); return out(`Defines a constant: everywhere you write <b>${esc(m[1])}</b>, the compiler puts <b>${esc(m[2])}</b> instead.`); }
  // braces
  if (/^[{}]+;?$/.test(b)) return out(text.includes('{') ? 'Opens a block: the lines until the matching } belong together.' : 'Closes a block that was opened with { earlier.');
  // main / functions / classes
  if (/\bint\s+main\s*\(/.test(b)) return out('This is <b>main</b> — the program starts here. The lines inside its { } run from top to bottom.');
  if (/\bstatic\s+void\s+[Mm]ain\s*\(/.test(b)) return out('This is <b>Main</b> — the program starts here. ' + (lang === 'java' ? '"public static void" means: anyone can call it, it belongs to the class, and it gives nothing back.' : '"static void" means it belongs to the class and gives nothing back.'));
  if ((m = /^(?:public\s+|private\s+)?class\s+(\w+)/.exec(b))) return out(`Starts the class <b>${esc(m[1])}</b>. ${lang === 'java' || lang === 'csharp' ? 'In ' + (lang === 'java' ? 'Java' : 'C#') + ' all code lives inside a class.' : 'A class is a blueprint for objects.'}`);
  if (lang === 'python' && (m = /^def\s+(\w+)\s*\(([^)]*)\)/.exec(b))) return out(`Defines a function called <b>${esc(m[1])}</b>${m[2].trim() ? ` that takes ${esc(m[2])}` : ' with no inputs'}. The indented lines below are its body; they run only when the function is called.`);
  if (lang === 'js' && (m = /^function\s+(\w+)\s*\(([^)]*)\)/.exec(b))) return out(`Defines a function called <b>${esc(m[1])}</b>${m[2].trim() ? ` that takes ${esc(m[2])}` : ''}. Its body runs only when it is called.`);
  if ((m = /^(?:(?:public|private|static|protected)\s+)*(void|int|float|double|char|bool|boolean|string|String|long)\s+(\w+)\s*\(([^)]*)\)\s*\{?\s*$/.exec(b)) && !/^(if|while|for|switch)$/.test(m[2])) {
    return out(`Defines a function <b>${esc(m[2])}</b>${m[3].trim() ? ` with parameter${m[3].includes(',') ? 's' : ''} ${code(m[3].trim())}` : ' with no parameters'}. It ${m[1] === 'void' ? 'gives nothing back (void)' : `gives back a value of type <b>${esc(m[1])}</b>`}.`);
  }
  // loops & decisions
  if ((m = /^for\s*\(([^;]*);([^;]*);([^)]*)\)/.exec(b))) {
    const [, init, cond, step] = m.map((s) => s.trim());
    const cnt = countLoop(init, cond, step);
    const parts = [`<b>Start:</b> ${code(init)} — runs once, before the loop`, `<b>Keep going while:</b> ${code(cond)} — checked before every round`, `<b>After each round:</b> ${code(step)}`];
    return out(`A <b>for loop</b>.${cnt ? (cnt.n > 0 ? ` It runs <b>${cnt.n} time${cnt.n === 1 ? '' : 's'}</b> (from ${cnt.from} to ${cnt.last}).` : ' Careful: with these numbers it runs <b>0 times</b>.') : ''}`, parts);
  }
  if ((m = /^for\s*\(\s*(?:\w+\s+)?(\w+)\s*(?::|of|in)\s*([^)]+)\)/.exec(b))) return out(`Goes through <b>${esc(m[2].trim())}</b> one item at a time; each item is called <b>${esc(m[1])}</b> inside the loop.`);
  if ((m = /^for\s+(\w+)\s+in\s+range\s*\(([^)]*)\)\s*:/.exec(b))) {
    const a = m[2].split(',').map((s) => s.trim());
    const [from, to, step] = a.length === 1 ? ['0', a[0], '1'] : [a[0], a[1], a[2] || '1'];
    let times = '';
    if (/^-?\d+$/.test(from) && /^-?\d+$/.test(to) && /^-?\d+$/.test(step) && +step !== 0) { const k = Math.max(0, Math.ceil((+to - +from) / +step)); times = ` It runs <b>${k} time${k === 1 ? '' : 's'}</b>.`; }
    return out(`A <b>for loop</b>: <b>${esc(m[1])}</b> takes the values from ${esc(from)} up to <b>${esc(to)} − 1</b>${step !== '1' ? `, in steps of ${esc(step)}` : ''} (the end number is not included).${times}`);
  }
  if ((m = /^for\s+(\w+)\s+in\s+(.+):/.exec(b))) return out(`Goes through <b>${esc(m[2])}</b> one item at a time; each item is called <b>${esc(m[1])}</b>.`);
  if (/^while\b/.test(b) && (m = lang === 'python' ? /^while\s+(.*?)\s*:\s*$/.exec(b) : [null, parenText(text, text.indexOf('while'))]) && m[1] != null) return out(`A <b>while loop</b>: it repeats the block as long as ${code(m[1])} is true (${esc(exprWords(m[1]))}). Something inside must change, or it never stops.`);
  if (/^do\b/.test(b)) return out('Starts a <b>do…while</b> loop: the block runs once first, and then repeats while the condition at the bottom is true.');
  if ((m = /^}\s*while\s*\((.*)\)\s*;/.exec(b))) return out(`The end of a do…while loop: go back to the top while ${code(m[1])} is true.`);
  if ((m = /^(?:}\s*)?else\s+if\s*\((.*)\)/.exec(b)) || (m = /^elif\s+(.*):/.exec(b))) return out(`<b>Otherwise, if</b> ${code(m[1])} (${esc(exprWords(m[1]))}) — checked only when the conditions above were false.`);
  if (/^(}\s*)?else\b/.test(b)) return out('<b>else</b>: this block runs only when none of the conditions above were true.');
  if (/^if\b/.test(b) && (m = lang === 'python' ? /^if\s+(.*?)\s*:\s*$/.exec(b) : [null, parenText(text, text.indexOf('if'))]) && m[1] != null) {
    const single = /=/.test(m[1]) && !/[=!<>]=|==/.test(m[1]);
    return out(`<b>if</b> ${code(m[1])} — the block below runs only when this is true (${esc(exprWords(m[1]))}).${single ? ' ⚠️ It uses a single <b>=</b>, which <i>stores</i> a value. To compare, use <b>==</b>.' : ''}`);
  }
  if ((m = /^switch\s*\((.*)\)/.exec(b))) return out(`<b>switch</b>: compares ${code(m[1])} with each <b>case</b> below and jumps to the one that matches.`);
  if ((m = /^case\s+(.+?):/.exec(b))) return out(`If the switch value is ${code(m[1])}, the program continues from here${/\bbreak\b/.test(b) ? ' and then leaves the switch (break)' : ' — until it reaches a break'}.`);
  if (/^default\s*:/.test(b)) return out('<b>default</b>: runs when no case matched.');
  if (/^break\s*;?$/.test(b)) return out('<b>break</b> leaves the loop (or switch) immediately.');
  if (/^continue\s*;?$/.test(b)) return out('<b>continue</b> skips the rest of this round and starts the next round of the loop.');
  if ((m = /^return\s*(.*?);?$/.exec(b))) return out(m[1] === '0' ? 'Ends the program and reports "everything went fine" (0) to the system.' : m[1] ? `Ends the function and gives back ${code(m[1])}.` : 'Ends the function here.');
  // input
  if (/\bscanf\s*\(/.test(b) && (m = /scanf\s*\(\s*"([^"]*)"\s*(?:,(.*))?\)/.exec(text))) {
    const sp = specsOf(m[1]); const args = splitTop(m[2] || '').map((s) => s.trim());
    const parts = sp.map((s, i) => `${code(s.spec)} reads ${describeSpec(s)} into ${code(args[i] || '?')}`);
    const amp = args.some((a, i) => sp[i] && sp[i].kind !== 's' && !/^&/.test(a));
    return out(`<b>Waits for the user</b> to type ${sp.length === 1 ? 'a value' : sp.length + ' values'} and press Enter.${amp ? ' ⚠️ Every variable except strings needs <b>&amp;</b> in scanf.' : ' The <b>&amp;</b> gives scanf the address of the variable, so it knows where to store the value.'}`, parts);
  }
  if ((m = /\bcin\s*>>\s*(.+?);/.exec(b))) return out(`<b>Waits for the user</b> to type and stores it in ${m[1].split('>>').map((s) => code(s.trim())).join(', ')}.`);
  if (/Console\.ReadLine\s*\(/.test(b)) {
    const parse = /(int|double|float|decimal)\.Parse|Convert\.To(\w+)/.exec(b);
    m = /(\w+)\s*=/.exec(b);
    return out(`<b>Waits for the user</b> to type a line${m ? ` and stores it in ${code(m[1])}` : ''}.${parse ? ` ${code(parse[0])} turns the text into a number.` : ' It arrives as text (string).'}`);
  }
  if ((m = /(\w+)\s*=\s*\w+\.next(Int|Double|Line|Long|Boolean)?\s*\(/.exec(b))) return out(`<b>Waits for the user</b> and reads ${{ Int: 'a whole number', Double: 'a decimal number', Line: 'a whole line of text', Long: 'a long whole number', Boolean: 'true or false' }[m[2]] || 'one word'} into ${code(m[1])}.`);
  if (/new\s+Scanner\s*\(\s*System\.in\s*\)/.test(b)) return out('Creates a <b>Scanner</b> — the tool that reads what the user types on the keyboard.');
  if (/\binput\s*\(/.test(b) && lang === 'python') {
    m = /^(\w+)\s*=\s*(int|float)?\s*\(?\s*input\s*\(\s*(.*?)\s*\)\s*\)?$/.exec(b);
    if (m) return out(`<b>Shows</b> ${m[3] ? code(raw[n - 1].match(/input\s*\(\s*(.*?)\s*\)/)[1]) : 'nothing'}, <b>waits</b> for the user to type, ${m[2] ? `turns the text into ${m[2] === 'int' ? 'a whole number' : 'a decimal number'} and ` : ''}stores it in ${code(m[1])}.${m[2] ? '' : ' Note: it stays <b>text</b> — use int(...) if you want to calculate with it.'}`);
    return out('Waits for the user to type something.');
  }
  if (/\bprompt\s*\(/.test(b)) return out(`Shows a question and <b>waits for the user</b> to type.${/Number|parseInt|parseFloat/.test(b) ? ' The answer is turned into a number.' : ' The answer is text — use Number(...) to calculate with it.'}`);
  // output
  if ((m = /\bprintf\s*\(\s*"([^"]*)"\s*(?:,(.*))?\)/.exec(text))) {
    const sp = specsOf(m[1]); const args = splitTop(m[2] || '').map((s) => s.trim());
    const parts = sp.map((s, i) => `${code(s.spec)} is replaced by ${code(args[i] || '?')} — ${describeSpec(s)}`);
    if (m[1].includes('\\n')) parts.push(`${code('\\n')} moves to a new line`);
    return out(`<b>Prints</b> text to the terminal${sp.length ? `, filling in ${sp.length} value${sp.length > 1 ? 's' : ''}` : ''}.`, parts);
  }
  if ((m = /\bcout\s*<<\s*(.+?);/.exec(text))) return out(`<b>Prints</b> ${splitShift(m[1]).map(code).join(' then ')}${/endl|\\n/.test(m[1]) ? ' (endl / \\n = new line)' : ''}.`);
  if ((m = /\b(?:Console\.Write(Line)?|System\.out\.print(ln)?)\s*\((.*)\)\s*;/.exec(text))) return out(`<b>Prints</b> ${m[3].trim() ? code(m[3].trim()) : 'an empty line'}${m[1] || m[2] ? ' and then moves to a new line' : ' (and stays on the same line)'}.${/\+/.test(m[3]) && /"/.test(m[3]) ? ' The + glues text and values together.' : ''}`);
  if ((m = /\bprint\s*\((.*)\)\s*$/.exec(text)) && lang === 'python') return out(`<b>Prints</b> ${code(m[1])} to the terminal${/,/.test(m[1]) ? ' — the commas put a space between the parts' : ''}${/end\s*=/.test(m[1]) ? ' (end= changes what comes after, instead of a new line)' : ''}.`);
  if ((m = /console\.log\s*\((.*)\)/.exec(text))) return out(`<b>Prints</b> ${code(m[1])} to the terminal.`);
  // declarations & assignments
  if ((m = new RegExp(`^(?:const\\s+|final\\s+|static\\s+)*(${TYPES})(\\s*\\[\\s*\\])?\\s+(.+?);?$`).exec(b))) {
    const type = m[1];
    const tw = { int: 'whole numbers', float: 'decimal numbers', double: 'decimal numbers (very precise)', char: 'one character', bool: 'true/false', boolean: 'true/false', string: 'text', String: 'text', long: 'big whole numbers', 'long long': 'very big whole numbers', var: 'a type the compiler works out', auto: 'a type the compiler works out' }[type] || type;
    const names = splitTop(m[3]).map((p) => p.trim());
    const parts = names.map((p) => {
      const v = /^\**\s*([A-Za-z_]\w*)\s*(\[\s*([^\]]*)\])?\s*(?:=\s*(.+))?$/.exec(p);
      if (!v) return code(p);
      if (v[2]) return `${code(v[1])}: an array of ${v[3] ? `<b>${esc(v[3])}</b> boxes` : 'boxes'} (indexes 0 to ${/^\d+$/.test(v[3]) ? +v[3] - 1 : 'size − 1'})${v[4] ? `, filled with ${code(v[4])}` : ''}`;
      return `${code(v[1])}${v[4] ? ` starts as ${code(v[4])}` : ' — no value yet' + (lang === 'c' || lang === 'cpp' ? ' (it holds garbage until you give it one)' : '')}`;
    });
    return out(`<b>Creates ${names.length === 1 ? 'a variable' : names.length + ' variables'}</b> of type <b>${esc(type)}${m[2] ? '[]' : ''}</b> (for ${tw}).`, parts);
  }
  if (lang === 'js' && (m = /^(let|const|var)\s+(\w+)\s*(?:=\s*(.+?))?;?$/.exec(b))) return out(`<b>Creates the variable</b> ${code(m[2])}${m[3] ? ` with the value ${code(m[3])}` : ''}${m[1] === 'const' ? ' — const means it can never be changed' : ''}.`);
  if ((m = /^(\w+(?:\[[^\]]*\])?)\s*(\+\+|--)\s*;?$/.exec(b)) || (m = /^(\+\+|--)\s*(\w+)\s*;?$/.exec(b))) { const v = m[1].startsWith('+') || m[1].startsWith('-') ? m[2] : m[1]; const up = b.includes('++'); return out(`${up ? 'Adds 1 to' : 'Subtracts 1 from'} ${code(v)}.`); }
  if ((m = /^([\w.[\]]+)\s*([+\-*/%])=\s*(.+?);?$/.exec(b))) {
    const L = code(m[1]), R = code(text.replace(/^[^=]*=\s*/, '').replace(/;\s*$/, ''));
    const say = { '+': `Adds ${R} to ${L}`, '-': `Subtracts ${R} from ${L}`, '*': `Multiplies ${L} by ${R}`, '/': `Divides ${L} by ${R}`, '%': `Replaces ${L} with the remainder of ${L} ÷ ${R}` }[m[2]];
    return out(`${say}. It is short for ${code(`${m[1]} = ${m[1]} ${m[2]} ${text.replace(/^[^=]*=\s*/, '').replace(/;\s*$/, '')}`)}.`);
  }
  if ((m = /^([\w.[\]]+)\s*=(?!=)\s*(.+?);?$/.exec(b))) {
    const rhs = text.replace(/^[^=]*=\s*/, '').replace(/;\s*$/, '');
    return out(`Works out ${code(rhs)} and <b>stores</b> the result in ${code(m[1])} (the old value is replaced).${/[^/]\/[^/]/.test(rhs) && lang !== 'python' && lang !== 'js' ? ' Note: if both sides of / are whole numbers, the decimals are cut off.' : ''}`);
  }
  if ((m = /^(\w+)\s*\((.*)\)\s*;?$/.exec(b))) return out(`<b>Calls</b> the function ${code(m[1])}${m[2].trim() ? ` and gives it ${code(m[2].trim())}` : ''}.`);
  return out('This line is part of the program logic. Ask me about a specific word in it and I will explain it.');
}
function splitShift(s) { return s.split('<<').map((x) => x.trim()).filter(Boolean); }

// ------------------------------------------------------------------ the program, step by step
export function walkthrough(src, lang, max = 14) {
  const raw = src.split('\n');
  const b = blank(src, lang).split('\n');
  const steps = [];
  for (let i = 0; i < raw.length && steps.length < max; i++) {
    const t = b[i].trim();
    if (!t || /^[{}]+;?$/.test(t) || /^#include|^using|^import|^from\s/.test(t) || /^(public\s+)?class\b|static\s+void\s+[Mm]ain|int\s+main\s*\(/.test(t) || /^return\s+0\s*;/.test(t)) continue;
    const e = explainLine(src, lang, i + 1);
    steps.push({ line: i + 1, text: raw[i].trim(), what: e.what });
  }
  return steps;
}

// ------------------------------------------------------------------ logic review (no error message, but wrong)
export function review(src, lang) {
  const { vars, blocks, lines, raw } = parse(src, lang);
  const out = [];
  const add = (f) => { if (!out.some((o) => o.id === f.id && o.line === f.line)) out.push(f); };
  const isNum = (t) => /^(int|long|short|unsigned int|long long|byte)$/.test(t || '');
  const isDec = (t) => /^(float|double|decimal)$/.test(t || '');
  const body = (bl) => lines.slice(bl.line, bl.end).join('\n'); // the lines after the header

  for (const bl of blocks) {
    // 1. ; right after if/for/while: the "block" is empty
    if (bl.semicolon && ['if', 'for', 'while'].includes(bl.kind)) {
      add({ id: 'semicolon-after', line: bl.line, sev: 'high', title: `A ; right after the ${bl.kind}`, hint: `Look at the very end of line ${bl.line}. What does a ; do in ${lang === 'js' ? 'JavaScript' : 'this language'}?`, why: `The ; ends the ${bl.kind} statement immediately, so the block under it is not connected to it. ${bl.kind === 'if' ? 'That block will run every time, whether the condition is true or not.' : 'The loop repeats an empty statement, and the block below runs only once.'}`, fix: `Remove the ; after the ${bl.kind === 'if' ? 'condition' : 'loop header'}.` });
    }
    // 2. while loop that never changes its condition
    if (bl.kind === 'while') {
      const names = [...new Set((bl.cond.match(/[A-Za-z_]\w*/g) || []).filter((w) => !/^(true|false|True|False|and|or|not|null|None|len|strlen|size|length)$/.test(w)))];
      const inside = body(bl);
      const changes = (v) => new RegExp(`\\b${v}\\b\\s*(=(?!=)|\\+\\+|--|\\+=|-=|\\*=|//=|/=|%=|\\*\\*=)|(\\+\\+|--)\\s*${v}\\b|scanf\\s*\\([^)]*&\\s*${v}\\b|cin\\s*>>[^;]*\\b${v}\\b|\\b${v}\\s*=\\s*.*input|\\bbreak\\b|\\breturn\\b|\\b${v}\\.(append|pop|push|add|remove)`).test(inside);
      if (names.length && !/^(true|1|True)$/.test(bl.cond.trim()) && !names.some(changes)) {
        add({ id: 'loop-never-changes', line: bl.line, sev: 'high', title: 'This loop may never stop', hint: `Look at the condition on line ${bl.line}: ${bl.cond}. Inside the loop, which line changes ${names.join(' or ')}?`, why: `The loop keeps going while ${bl.cond} is true. Nothing inside the loop changes ${names.join(' or ')}, so if the condition is true once, it stays true forever.`, fix: `Inside the loop, change ${names[0]} so that one day the condition becomes false (for example ${names[0]}++ or reading a new value).` });
      }
    }
    // 3. for loop counting the wrong way
    if (bl.kind === 'for' && lang !== 'python') {
      const m = /^[^;]*;\s*(\w+)\s*(<|<=|>|>=)\s*[^;]+;\s*(.*)$/.exec(bl.cond);
      if (m) {
        const step = m[3];
        const up = new RegExp(`${m[1]}\\s*\\+\\+|\\+\\+\\s*${m[1]}|${m[1]}\\s*\\+=`).test(step), down = new RegExp(`${m[1]}\\s*--|--\\s*${m[1]}|${m[1]}\\s*-=`).test(step);
        if ((up && /^>/.test(m[2])) || (down && /^</.test(m[2]))) add({ id: 'loop-wrong-direction', line: bl.line, sev: 'high', title: 'The loop counts the wrong way', hint: `On line ${bl.line}, does ${m[1]} move towards the end of the loop or away from it?`, why: `${m[1]} ${up ? 'goes up' : 'goes down'}, but the condition ${m[1]} ${m[2]} … waits for it to ${up ? 'go down' : 'go up'}. Either the loop never runs, or it never stops.`, fix: up ? `Use ${m[1]}-- to count down, or change the condition to ${m[1]} < …` : `Use ${m[1]}++ to count up, or change the condition to ${m[1]} > …` });
      }
      // 4. off by one: i <= size with array[i]
      const mm = /^\s*(?:int\s+|let\s+|var\s+)?(\w+)\s*=\s*0\s*;\s*\1\s*<=\s*(\w+)\s*;/.exec(bl.cond);
      if (mm) {
        const arr = [...vars.entries()].find(([, v]) => v.array && (v.size === mm[2] || (v.size && v.size === mm[2])));
        const used = new RegExp(`\\b\\w+\\s*\\[\\s*${mm[1]}\\s*\\]`).test(body(bl)) || new RegExp(`\\b\\w+\\s*\\[\\s*${mm[1]}\\s*\\]`).test(lines[bl.line - 1]);
        if (used && (arr || /length|Length|size/.test(mm[2]))) add({ id: 'off-by-one', line: bl.line, sev: 'high', title: 'The loop goes one step too far', hint: `An array of ${mm[2]} elements: what is the index of the LAST element?`, why: `Indexes start at 0, so the last one is ${mm[2]} − 1. With ${mm[1]} <= ${mm[2]}, the last round reads one position past the end of the array.`, fix: `Use ${mm[1]} < ${mm[2]} instead of ${mm[1]} <= ${mm[2]}.` });
      }
      const ml = /^\s*(?:int\s+|let\s+|var\s+)?(\w+)\s*=\s*0\s*;\s*\1\s*<=\s*\w+\.(length|Length)\b/.exec(bl.cond) || /^\s*(?:int\s+|let\s+|var\s+)?(\w+)\s*=\s*0\s*;\s*\1\s*<=\s*\w+\.(length|size)\(\)/.exec(bl.cond);
      if (ml) add({ id: 'off-by-one', line: bl.line, sev: 'high', title: 'The loop goes one step too far', hint: 'If an array has 5 elements, what is the index of the last one?', why: 'Indexes go from 0 to length − 1. With <= length, the last round reads past the end and the program crashes.', fix: 'Use < instead of <=.' });
    }
    // 5. = instead of == inside if/while (C, C++ only compile with a warning; JS not at all)
    if ((bl.kind === 'if' || bl.kind === 'while') && /(^|[^=!<>])=($|[^=])/.test(bl.cond) && (lang === 'c' || lang === 'cpp' || lang === 'js')) {
      add({ id: 'assign-in-if', line: bl.line, sev: 'high', title: 'A single = inside the condition', hint: `On line ${bl.line}, are you comparing two values, or storing one?`, why: '= stores a value (x = 5 makes x five). In a condition, that is almost always true, so the block runs every time.', fix: `Use == to compare${lang === 'js' ? ' (=== in JavaScript)' : ''}.` });
    }
    // 6. switch without break
    if (bl.kind === 'switch' && lang !== 'python') {
      const seg = raw.slice(bl.line, bl.end);
      let lastCase = -1, hasBreak = true;
      seg.forEach((l, k) => {
        if (/^\s*(case\b|default\s*:)/.test(l)) {
          if (lastCase >= 0 && !hasBreak && seg.slice(lastCase + 1, k).some((x) => x.trim() && !/^\s*(case|\/\/)/.test(x))) add({ id: 'switch-no-break', line: bl.line + lastCase + 1, sev: 'mid', title: 'A case without break', hint: `What happens after the code of the case on line ${bl.line + lastCase + 1} has run?`, why: 'Without break, the program "falls through" and also runs the next case.', fix: 'End each case with break; (unless you really want it to continue).' });
          lastCase = k; hasBreak = false;
        }
        if (/\b(break|return|continue)\b/.test(l)) hasBreak = true;
      });
    }
  }

  // 7. integer division stored in a decimal variable / printed as average
  lines.forEach((l, i) => {
    if (lang === 'python' || lang === 'js') return;
    const m = /(?:^|[;{\s(])(?:(float|double|decimal)\s+)?([A-Za-z_]\w*)\s*=\s*\(?\s*([A-Za-z_]\w*)\s*\)?\s*\/\s*\(?\s*([A-Za-z_]\w*|\d+)\s*\)?\s*;/.exec(l);
    if (!m) return;
    const target = m[1] || (vars.get(m[2]) || {}).type, a = vars.get(m[3]), b2 = /^\d+$/.test(m[4]) ? { type: 'int' } : vars.get(m[4]);
    if (isDec(target) && a && b2 && isNum(a.type) && isNum(b2.type)) add({ id: 'int-division', line: i + 1, sev: 'high', title: 'Integer division — the decimals are lost', hint: `On line ${i + 1}, what is 7 / 2 when both numbers are int?`, why: `${m[3]} and ${m[4]} are both whole numbers, so ${m[3]} / ${m[4]} is calculated as a whole number first (7 / 2 = 3), and only then stored in ${m[2]}. The .5 is already gone.`, fix: `Make one side a decimal: (double) ${m[3]} / ${m[4]}.` });
  });

  // 8. sum/total used before getting a value (C/C++)
  if (lang === 'c' || lang === 'cpp') {
    for (const [name, v] of vars) {
      if (v.init || v.array) continue;
      const after = lines.slice(v.line - 1);
      const firstUse = after.findIndex((l, k) => new RegExp(`\\b${name}\\s*(\\+=|-=|\\*=|/=|\\+\\+|--)|\\b${name}\\s*=\\s*[^=;]*\\b${name}\\b|[+\\-*/]\\s*${name}\\b`).test(k === 0 ? l.slice(l.indexOf(name) + name.length) : l));
      const firstSet = after.findIndex((l, k) => new RegExp(`\\b${name}\\s*=(?!=)(?![^;]*\\b${name}\\b)|scanf\\s*\\([^)]*&\\s*${name}\\b|cin\\s*>>[^;]*\\b${name}\\b`).test(k === 0 ? l.slice(l.indexOf(name)) : l));
      if (firstUse >= 0 && (firstSet < 0 || firstSet > firstUse)) add({ id: 'uninit', line: v.line + firstUse, sev: 'high', title: `${name} is used before it has a value`, hint: `What number is inside ${name} the very first time line ${v.line + firstUse} runs?`, why: `${name} was created on line ${v.line} without a starting value. In C/C++ it then holds random leftover memory ("garbage"), so the result is unpredictable.`, fix: `Give it a starting value where you create it, e.g. ${v.type} ${name} = 0;` });
    }
  }

  // 9. Python: input() is text, used in maths or compared with a number
  if (lang === 'python') {
    for (const [name, v] of vars) {
      if (v.type !== 'text (from input)') continue;
      const k = lines.findIndex((l, i) => i >= v.line && (new RegExp(`\\b${name}\\s*([<>]=?|[-*/%])\\s*\\d|\\d\\s*([<>]=?|[-*/%+])\\s*${name}\\b|\\b${name}\\s*\\+\\s*\\d|range\\s*\\(\\s*${name}\\b`).test(l)));
      if (k >= 0) add({ id: 'py-input-text', line: k + 1, sev: 'high', title: `${name} is text, not a number`, hint: `What type of value does input() give you — a number or text?`, why: `input() always returns text. "5" + 1 or "5" > 3 does not work like maths — Python stops with a TypeError.`, fix: `Convert it where you read it: ${name} = int(input(...)) (or float(...) for decimals).` });
    }
  }
  // 10. JavaScript: prompt() is text, + joins instead of adding
  if (lang === 'js') {
    for (const [name, v] of vars) {
      if (!/prompt\s*\(/.test(raw[v.line - 1]) || /Number|parseInt|parseFloat|\+\s*prompt/.test(raw[v.line - 1])) continue;
      const k = lines.findIndex((l, i) => i >= v.line && new RegExp(`\\b${name}\\s*\\+\\s*[\\w(]|[\\w)]\\s*\\+\\s*${name}\\b`).test(l) && !/["'`]/.test(raw[i].split(name)[0].slice(-3)));
      if (k >= 0) add({ id: 'js-prompt-text', line: k + 1, sev: 'high', title: `${name} is text, so + joins instead of adding`, hint: 'What is "2" + "3" in JavaScript?', why: 'prompt() gives back text. With text, + glues the pieces together: "2" + "3" = "23".', fix: `Convert it: let ${name} = Number(prompt(...));` });
    }
  }
  // 11. Java: comparing Strings with ==
  if (lang === 'java') {
    for (const bl of blocks) {
      const m = /(\w+)\s*==\s*"|"\s*==\s*(\w+)/.exec(bl.cond);
      if (m && (vars.get(m[1] || m[2]) || {}).type === 'String') add({ id: 'java-string-eq', line: bl.line, sev: 'high', title: 'Comparing Strings with ==', hint: 'How do you check if two Strings contain the same text in Java?', why: '== checks whether two Strings are the same object in memory, not whether the letters match. It is often false even when the text looks identical.', fix: `Use ${m[1] || m[2]}.equals("…") instead.` });
    }
  }
  // 12. C: comparing a char array with ==
  if (lang === 'c') {
    for (const bl of blocks) {
      const m = /(\w+)\s*==\s*"/.exec(bl.cond);
      if (m && (vars.get(m[1]) || {}).array) add({ id: 'c-string-eq', line: bl.line, sev: 'high', title: 'Comparing strings with ==', hint: 'Which function from string.h compares two strings?', why: '== compares the addresses of the two strings, not the letters, so it is almost never true.', fix: `Use strcmp(${m[1]}, "…") == 0 and add #include <string.h>.` });
    }
  }
  // 13. max/min starting at 0
  for (const [name, v] of vars) {
    if (/^(max|maximum|largest|biggest|min|minimum|smallest)$/i.test(name) && v.init && /^\s*0\s*$/.test(v.value || '')) {
      const isMin = /^(min|minimum|smallest)$/i.test(name);
      add({ id: 'max-zero', line: v.line, sev: 'mid', title: `${name} starts at 0`, hint: isMin ? 'If every number is bigger than 0 (5, 8, 3), will your min ever change from 0?' : 'What if every number is negative, like -5, -2, -9?', why: `${name} should start as the first real value. Starting at 0 gives a wrong answer when ${isMin ? 'all numbers are bigger than 0' : 'all numbers are negative'}.`, fix: `Start with the first element: ${name} = (the first number you read / array[0]).` });
    }
  }
  // 14. variable never used
  for (const [name, v] of vars) {
    if (v.array || name.length < 2 || /^(args|scanner|sc|input|_)$/.test(name)) continue;
    const uses = lines.join('\n').match(new RegExp(`\\b${name}\\b`, 'g')) || [];
    if (uses.length === 1) add({ id: 'unused', line: v.line, sev: 'low', title: `${name} is never used`, hint: `You created ${name} on line ${v.line}. Where else does it appear?`, why: 'A variable that is created but never used is usually a sign that something is missing — or it can simply be deleted.', fix: `Use ${name} where you meant to, or remove it.` });
  }
  const order = { high: 0, mid: 1, low: 2 };
  return out.sort((a, b) => order[a.sev] - order[b.sev] || a.line - b.line);
}

// A one-line summary of the program (for "what does my program do?")
export function summary(src, lang) {
  const { vars, blocks } = parse(src, lang);
  const b = blank(src, lang);
  const ins = (b.match({ c: /\bscanf\s*\(/g, cpp: /\bcin\s*>>/g, csharp: /Console\.ReadLine\s*\(/g, java: /\.next\w*\s*\(/g, python: /\binput\s*\(/g, js: /\bprompt\s*\(/g }[lang]) || []).length;
  const outs = (b.match({ c: /\bprintf\s*\(|\bputs\s*\(/g, cpp: /\bcout\s*<</g, csharp: /Console\.Write/g, java: /System\.out\.print/g, python: /\bprint\s*\(/g, js: /console\.log\s*\(/g }[lang]) || []).length;
  const loops = blocks.filter((x) => x.kind === 'for' || x.kind === 'while' || x.kind === 'do').length;
  const ifs = blocks.filter((x) => x.kind === 'if' || x.kind === 'elif').length;
  return { ins, outs, loops, ifs, vars: vars.size };
}
