// Small tools shared by all languages.

// Find "text" "text" mistakes like:  scanf("%s" name);  -> a comma is missing.
// Works by walking the code and remembering when we are inside brackets.
export function findMissingCommas(code, { quotes = ['"'], lineComment = '//', blockComments = true, skipHashLines = true } = {}) {
  const out = [];
  const lines = code.split('\n');
  let depth = 0;
  let inBlock = false;
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    if (skipHashLines && /^\s*#/.test(line)) continue;
    let i = 0;
    while (i < line.length) {
      const ch = line[i];
      if (inBlock) {
        if (line.startsWith('*/', i)) { inBlock = false; i += 2; } else i++;
        continue;
      }
      if (blockComments && line.startsWith('/*', i)) { inBlock = true; i += 2; continue; }
      if (lineComment && line.startsWith(lineComment, i)) break;
      if (quotes.includes(ch)) {
        const start = i;
        i++;
        while (i < line.length && line[i] !== ch) { if (line[i] === '\\') i++; i++; }
        if (i >= line.length) break; // unclosed string: other checks report it
        const endQuote = i;
        i++;
        if (depth > 0) {
          let j = i;
          while (j < line.length && (line[j] === ' ' || line[j] === '\t')) j++;
          if (/[A-Za-z_&*]/.test(line[j] || '')) {
            const word = /^[&*]?[A-Za-z_]\w*/.exec(line.slice(j))[0];
            // "%d" in ... (Python "in") or C++ string literal suffixes are fine
            if (!/^(in|and|or|not|if|else|for|is)$/.test(word)) {
              out.push({ line: li + 1, col: endQuote + 2, text: line.slice(start, endQuote + 1), word, wordCol: j + 1 });
            }
          }
        }
        continue;
      }
      if (ch === '(' || ch === '[') depth++;
      else if ((ch === ')' || ch === ']') && depth > 0) depth--;
      i++;
    }
  }
  return out;
}

// Given a 1-based line/col, find where the "word" there ends (for nicer boxes).
export function tokenEnd(lineText, col) {
  const rest = lineText.slice(col - 1);
  const m = /^(<[\w./]+>|\w+|"[^"]*"?|'[^']*'?|==|!=|<=|>=|\+\+|--|&&|\|\||\S)/.exec(rest);
  return col + (m ? m[0].length : 1);
}

export function shorten(s, n = 24) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

// Find a name in the code that looks almost like `name` (a likely typo).
const KEYWORDS = new Set(['if', 'else', 'for', 'while', 'return', 'int', 'char', 'float', 'double', 'void', 'def', 'let', 'const', 'var', 'in', 'and', 'or', 'not', 'True', 'False', 'None', 'function', 'import', 'from', 'print', 'include', 'main']);
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
export function closestName(name, code, extra = []) {
  const words = new Set([...(code.match(/[A-Za-z_]\w*/g) || []), ...extra]);
  let best = '', bestD = 3;
  for (const w of words) {
    if (w === name || (KEYWORDS.has(w) && !extra.includes(w))) continue;
    const dd = distance(name.toLowerCase(), w.toLowerCase());
    if (dd < bestD || (dd === bestD && w.length === name.length)) { best = w; bestD = dd; }
  }
  return bestD <= Math.max(1, Math.floor(name.length / 3)) ? best : '';
}
