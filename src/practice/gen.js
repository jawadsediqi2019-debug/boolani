// Code Practice — one lesson program, six languages.
// A lesson's program is written once as small "blocks" (read, say, if, for …). This file turns the
// blocks into real C, C++, C#, Java, Python and JavaScript, either as the full answer for a step or
// as the starter code (earlier steps done, a "✏️ Step N" marker where the student writes next).

// ---------------- the blocks (used by lessons.js) ----------------
export const read = (type, name, prompt = '') => ({ k: 'read', type, name, prompt });
export const say = (tpl) => ({ k: 'say', tpl, nl: true });   // print a line; {expr} inside is replaced by its value
export const out = (tpl) => ({ k: 'say', tpl, nl: false });  // print without going to a new line
export const nl = () => ({ k: 'nl' });
export const let_ = (type, name, expr) => ({ k: 'let', type, name, expr });
export const set = (name, expr) => ({ k: 'set', name, expr });
export const add = (name, expr) => ({ k: 'add', name, expr });
export const inc = (name) => ({ k: 'inc', name });
export const dec = (name) => ({ k: 'dec', name });
export const If = (cond, body, ...more) => ({ k: 'if', parts: [{ cond, body }, ...more] });
export const Elif = (cond, body) => ({ cond, body });
export const Else = (body) => ({ cond: null, body });
export const For = (v, from, to, body, o = {}) => ({ k: 'for', v, from, to, body, step: o.step || 1, down: !!o.down, lt: !!o.lt });
export const While = (cond, body) => ({ k: 'while', cond, body });
export const DoWhile = (body, cond) => ({ k: 'do', body, cond });
export const Switch = (expr, cases, deflt) => ({ k: 'switch', expr, cases: cases.map(([v, body, s]) => ({ v, body, s })), deflt });
export const Default = (body) => body;
export const Break = () => ({ k: 'break' });
export const Arr = (type, name, size) => ({ k: 'arr', type, name, size });
export const ArrLit = (type, name, vals) => ({ k: 'arrlit', type, name, vals });
export const Func = (ret, name, params, body) => ({ k: 'func', ret, name, params, body });
export const Ret = (expr) => ({ k: 'ret', expr });
export const Call = (expr) => ({ k: 'call', expr });
export const Note = (text) => ({ k: 'note', text });
export const Blank = () => ({ k: 'blank' });
// S(2, a, b) — these blocks are written by the student in step 2.
export function S(step, ...nodes) { for (const n of nodes) n.s = step; return nodes.length === 1 ? nodes[0] : nodes; }
// One case of a switch that appears in a given step.
export const Case = (v, body, s) => [v, body, s];

const flat = (list) => (list || []).flat(Infinity).filter(Boolean);

// ---------------- languages ----------------
export const LANGS = ['c', 'cpp', 'csharp', 'java', 'python', 'js'];
const IND = '    ';
const CTYPE = { int: 'int', double: 'double', char: 'char', string: 'string', bool: 'bool' };

// Expression helpers --------------------------------------------------------
const IDENT = /[A-Za-z_]\w*/g;
function exprType(e, vars, funcs) {
  e = String(e);
  if (/\(double\)/.test(e) || /\d\.\d/.test(e)) return 'double';
  const str = e.replace(/"[^"]*"|'[^']*'/g, ' ');
  const names = (str.match(IDENT) || []).filter((n) => !['true', 'false'].includes(n));
  let t = 'int';
  for (const n of names) {
    const vt = vars[n] || funcs[n];
    if (vt === 'double') return 'double';
  }
  const simple = str.trim().match(/^([A-Za-z_]\w*)(\[[^\]]+\])?$/);
  if (simple) {
    const vt = vars[simple[1]] || funcs[simple[1]];
    if (vt === 'string' || vt === 'char') t = vt;
  }
  if (/^'.'$/.test(e.trim())) t = 'char';
  return t;
}
const isSimple = (e) => /^[A-Za-z_]\w*(\[[^\]]+\])?$|^-?\d+(\.\d+)?$|^[A-Za-z_]\w*\([^()]*\)$/.test(String(e).trim());

function pyExpr(e, type) {
  let s = String(e).replace(/\(double\)\s*/g, '');
  s = s.replace(/&&/g, 'and').replace(/\|\|/g, 'or').replace(/!(?!=)\s*/g, 'not ');
  s = s.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False');
  if (type === 'int') s = s.replace(/(^|[^/])\/(?!\/)/g, '$1//');
  return s;
}
function jsExpr(e, type) {
  let s = String(e).replace(/\(double\)\s*/g, '');
  s = s.replace(/===?/g, '===').replace(/!==?/g, '!==');
  if (type === 'int') s = s.replace(/([\w\]\)]+|\([^()]*\)) \/ ([\w[\]]+|\([^()]*\))/g, 'Math.trunc($1 / $2)');
  return s;
}

// Split "Sum = {a + b}!" into literal text and expressions.
function parts(tpl) {
  const res = [];
  const re = /\{([^{}]+)\}/g;
  let last = 0, m;
  while ((m = re.exec(tpl))) {
    if (m.index > last) res.push({ t: tpl.slice(last, m.index) });
    res.push({ e: m[1].trim() });
    last = re.lastIndex;
  }
  if (last < tpl.length) res.push({ t: tpl.slice(last) });
  return res;
}
const cStr = (s) => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

// ---------------- the generator ----------------
class Gen {
  constructor(lang) {
    this.lang = lang;
    this.vars = {};
    this.funcs = {};
    this.usesRead = false;
    this.usesDouble = false;
  }
  get py() { return this.lang === 'python'; }
  get cs() { return this.lang === 'csharp'; }
  tE(e) { return exprType(e, this.vars, this.funcs); }
  ex(e) {
    const t = this.tE(e);
    if (this.py) return pyExpr(e, t);
    if (this.lang === 'js') return jsExpr(e, t);
    return String(e);
  }
  type(t) {
    if (this.lang === 'java' && t === 'string') return 'String';
    if (this.lang === 'java' && t === 'bool') return 'boolean';
    return CTYPE[t] || t;
  }
  comment(text) { return (this.py ? '# ' : '// ') + text; }
  todo(mode, text) {
    this.todos = (this.todos || 0) + 1;
    return this.comment(this.todos === 1 ? `✏️ Step ${mode.k}: write your code here` : `✏️ Step ${mode.k}: and here`);
  }

  // Text for one print statement.
  print(tpl, newline) {
    const L = this.lang;
    const ps = parts(tpl);
    const typed = ps.map((p) => (p.e ? { ...p, ty: this.tE(p.e) } : p));
    if (typed.some((p) => p.ty === 'double')) this.usesDouble = true;
    if (L === 'c') {
      const FMT = { int: '%d', double: '%.2f', char: '%c', string: '%s' };
      let f = '', args = [];
      for (const p of typed) {
        if (p.t !== undefined) f += p.t.replace(/%/g, '%%');
        else { f += FMT[p.ty] || '%d'; args.push(p.e); }
      }
      if (newline) f += '\n';
      return `printf(${cStr(f).replace(/\n/g, '\\n')}${args.length ? ', ' + args.join(', ') : ''});`;
    }
    if (L === 'cpp') {
      const segs = typed.map((p) => (p.t !== undefined ? cStr(p.t) : /[<>=&|?]/.test(p.e) ? `(${p.e})` : p.e));
      if (newline) segs.push('endl');
      return `cout << ${segs.join(' << ') || '""'};`;
    }
    if (L === 'csharp') {
      const fn = newline ? 'Console.WriteLine' : 'Console.Write';
      if (!typed.some((p) => p.e)) return `${fn}(${cStr(tpl)});`;
      if (typed.length === 1 && typed[0].ty !== 'double') return `${fn}(${typed[0].e});`;
      const body = typed.map((p) => (p.t !== undefined ? p.t.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\{/g, '{{').replace(/\}/g, '}}')
        : `{${/[?:]/.test(p.e) ? `(${p.e})` : p.e}${p.ty === 'double' ? ':F2' : ''}}`)).join('');
      return `${fn}($"${body}");`;
    }
    if (L === 'java') {
      const fn = newline ? 'System.out.println' : 'System.out.print';
      const segs = typed.map((p) => {
        if (p.t !== undefined) return cStr(p.t);
        if (p.ty === 'double') return `String.format("%.2f", ${p.e})`;
        return /[-+*/%<>=&|?]/.test(p.e) && typed.length > 1 ? `(${p.e})` : p.e;
      });
      // Two numbers next to each other at the start would be ADDED — keep it a text join.
      if (typed.length > 1 && typed[0].e && typed[1].e) segs.unshift('""');
      return `${fn}(${segs.join(' + ')});`;
    }
    if (L === 'python') {
      const end = newline ? '' : ', end=""';
      if (!typed.some((p) => p.e)) return `print(${pyStr(tpl)}${end})`;
      if (typed.length === 1 && typed[0].ty !== 'double') return `print(${pyExpr(typed[0].e, typed[0].ty)}${end})`;
      const body = typed.map((p) => (p.t !== undefined ? p.t.replace(/\{/g, '{{').replace(/\}/g, '}}').replace(/\\/g, '\\\\').replace(/"/g, '\\"')
        : `{${pyExpr(p.e, p.ty)}${p.ty === 'double' ? ':.2f' : ''}}`)).join('');
      return `print(f"${body}"${end})`;
    }
    // JavaScript
    const fn = newline ? 'console.log' : 'process.stdout.write';
    if (!typed.some((p) => p.e)) return `${fn}(${cStr(tpl)});`;
    if (typed.length === 1 && typed[0].ty !== 'double' && newline) return `${fn}(${jsExpr(typed[0].e, typed[0].ty)});`;
    const body = typed.map((p) => {
      if (p.t !== undefined) return p.t.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
      const e = jsExpr(p.e, p.ty);
      return p.ty === 'double' ? `\${${isSimple(p.e) ? e : `(${e})`}.toFixed(2)}` : `\${${e}}`;
    }).join('');
    return `${fn}(\`${body}\`);`;
  }

  // ----- statements -----
  // mode: { k: step, starter: bool, todo: text }
  block(nodes, depth, mode, inherited) {
    const lines = [];
    let todoOpen = false;
    const pad = IND.repeat(depth);
    for (const n of flat(nodes)) {
      const s = n.s ?? inherited;
      if (s > mode.k) { continue; }
      if (mode.starter && s === mode.k) {
        if (!todoOpen) lines.push(pad + this.todo(mode, n.todo));
        todoOpen = true;
        continue;
      }
      todoOpen = false;
      lines.push(...this.stmt(n, depth, mode, s));
    }
    return lines;
  }
  body(nodes, depth, mode, s) {
    const b = this.block(nodes, depth, mode, s);
    if (this.py && !b.some((l) => !/^\s*#/.test(l))) b.push(IND.repeat(depth) + 'pass');
    return b;
  }
  open(head, depth) {
    const pad = IND.repeat(depth);
    if (this.py) return [pad + head + ':'];
    if (this.cs) return [pad + head, pad + '{'];
    return [pad + head + ' {'];
  }
  close(depth) { return this.py ? [] : [IND.repeat(depth) + '}']; }

  stmt(n, depth, mode, s) {
    const L = this.lang, pad = IND.repeat(depth), py = this.py;
    const semi = py ? '' : ';';
    switch (n.k) {
      case 'note': return [pad + this.comment(n.text)];
      case 'blank': return [''];
      case 'say': return [pad + this.print(n.tpl, n.nl)];
      case 'nl': return [pad + ({ c: 'printf("\\n");', cpp: 'cout << endl;', csharp: 'Console.WriteLine();', java: 'System.out.println();', python: 'print()', js: 'console.log();' })[L]];
      case 'break': return [pad + 'break' + semi];
      case 'call': return [pad + this.ex(n.expr) + semi];
      case 'ret': return [pad + 'return ' + this.ex(n.expr) + semi];
      case 'set': return [pad + `${n.name} = ${this.ex(n.expr)}${semi}`];
      case 'add': return [pad + `${n.name} += ${this.ex(n.expr)}${semi}`];
      case 'inc': return [pad + (py ? `${n.name} += 1` : `${n.name}++;`)];
      case 'dec': return [pad + (py ? `${n.name} -= 1` : `${n.name}--;`)];
      case 'let': {
        this.vars[n.name] = n.type;
        if (n.type === 'double') this.usesDouble = true;
        if (py) return n.expr === undefined ? [] : [pad + `${n.name} = ${this.ex(n.expr)}`];
        if (L === 'js') return [pad + `let ${n.name}${n.expr === undefined ? '' : ' = ' + this.ex(n.expr)};`];
        return [pad + `${this.type(n.type)} ${n.name}${n.expr === undefined ? '' : ' = ' + this.ex(n.expr)};`];
      }
      case 'arr': {
        this.vars[n.name] = n.type;
        const T = this.type(n.type);
        if (py) return [pad + `${n.name} = [0] * ${n.size}`];
        if (L === 'js') return [pad + `let ${n.name} = new Array(${n.size}).fill(0);`];
        if (L === 'c' || L === 'cpp') return [pad + `${T} ${n.name}[${n.size}];`];
        return [pad + `${T}[] ${n.name} = new ${T}[${n.size}];`];
      }
      case 'arrlit': {
        this.vars[n.name] = n.type;
        const v = n.vals.join(', ');
        if (py) return [pad + `${n.name} = [${v}]`];
        if (L === 'js') return [pad + `let ${n.name} = [${v}];`];
        if (L === 'c' || L === 'cpp') return [pad + `${this.type(n.type)} ${n.name}[] = {${v}};`];
        return [pad + `${this.type(n.type)}[] ${n.name} = {${v}};`];
      }
      case 'read': return this.read(n, pad);
      case 'if': {
        const lines = [];
        let first = true, missing = false;
        for (const p of n.parts) {
          const ps = p.s ?? s;
          if (ps > mode.k) continue;
          if (mode.starter && ps === mode.k) { missing = true; continue; }
          let head;
          if (first) head = py ? `if ${this.ex(p.cond)}` : `if (${this.ex(p.cond)})`;
          else if (p.cond) head = py ? `elif ${this.ex(p.cond)}` : `else if (${this.ex(p.cond)})`;
          else head = 'else';
          if (!first && !py && !this.cs) { lines[lines.length - 1] = lines[lines.length - 1] + ' ' + head + ' {'; }
          else lines.push(...this.open(head, depth));
          lines.push(...this.body(p.body, depth + 1, mode, ps));
          lines.push(...this.close(depth));
          first = false;
        }
        if (missing) lines.push(pad + this.todo(mode, n.todo));
        return lines;
      }
      case 'for': {
        const { v } = n;
        const from = this.ex(n.from), to = this.ex(n.to);
        let head;
        if (py) {
          if (n.lt) head = String(n.from) === '0' && n.step === 1 ? `for ${v} in range(${to})` : `for ${v} in range(${from}, ${to}${n.step !== 1 ? ', ' + n.step : ''})`;
          else if (n.down) head = `for ${v} in range(${from}, ${/^\d+$/.test(to) ? Number(to) - 1 : to + ' - 1'}, -${n.step})`;
          else {
            const end = /^\d+$/.test(to) ? String(Number(to) + 1) : `${to} + 1`;
            head = `for ${v} in range(${from}, ${end}${n.step !== 1 ? ', ' + n.step : ''})`;
          }
        } else {
          const decl = L === 'js' ? 'let' : 'int';
          const cmp = n.down ? '>=' : n.lt ? '<' : '<=';
          const upd = n.step === 1 ? (n.down ? `${v}--` : `${v}++`) : `${v} ${n.down ? '-=' : '+='} ${n.step}`;
          head = `for (${decl} ${v} = ${from}; ${v} ${cmp} ${to}; ${upd})`;
        }
        this.vars[v] = 'int';
        return [...this.open(head, depth), ...this.body(n.body, depth + 1, mode, s), ...this.close(depth)];
      }
      case 'while': {
        const head = py ? `while ${this.ex(n.cond)}` : `while (${this.ex(n.cond)})`;
        return [...this.open(head, depth), ...this.body(n.body, depth + 1, mode, s), ...this.close(depth)];
      }
      case 'do': {
        if (py) {
          return ['' + pad + 'while True:', ...this.body(n.body, depth + 1, mode, s), IND.repeat(depth + 1) + `if ${pyExpr(negate(n.cond), 'int')}:`, IND.repeat(depth + 2) + 'break'];
        }
        const head = this.cs ? [pad + 'do', pad + '{'] : [pad + 'do {'];
        return [...head, ...this.body(n.body, depth + 1, mode, s), pad + `} while (${this.ex(n.cond)});`];
      }
      case 'switch': {
        const lines = [];
        if (py) {
          // Python has no switch: the same idea is an if / elif chain.
          let first = true, missing = false;
          for (const c of n.cases) {
            const cs = c.s ?? s;
            if (cs > mode.k) continue;
            if (mode.starter && cs === mode.k) { missing = true; continue; }
            lines.push(pad + `${first ? 'if' : 'elif'} ${this.ex(n.expr)} == ${c.v}:`);
            lines.push(...this.body(c.body, depth + 1, mode, cs));
            first = false;
          }
          if (n.deflt) {
            const ds = n.deflt.s ?? n.deflt[0]?.s ?? s;
            if (ds <= mode.k) {
              if (mode.starter && ds === mode.k) missing = true;
              else { lines.push(pad + 'else:'); lines.push(...this.body(n.deflt, depth + 1, mode, ds)); }
            }
          }
          if (missing) lines.push(pad + this.todo(mode, n.todo));
          return lines;
        }
        lines.push(...this.open(`switch (${this.ex(n.expr)})`, depth));
        let missing = false;
        const p1 = IND.repeat(depth + 1), p2 = IND.repeat(depth + 2);
        for (const c of n.cases) {
          const cs = c.s ?? s;
          if (cs > mode.k) continue;
          if (mode.starter && cs === mode.k) { missing = true; continue; }
          lines.push(p1 + `case ${c.v}:`);
          lines.push(...this.block(c.body, depth + 2, mode, cs));
          lines.push(p2 + 'break;');
        }
        if (n.deflt) {
          const ds = n.deflt[0]?.s ?? s;
          if (ds <= mode.k) {
            if (mode.starter && ds === mode.k) missing = true;
            else {
              lines.push(p1 + 'default:');
              lines.push(...this.block(n.deflt, depth + 2, mode, ds));
              if (this.cs) lines.push(p2 + 'break;');
            }
          }
        }
        if (missing) lines.push(p1 + this.todo(mode, n.todo));
        lines.push(...this.close(depth));
        return lines;
      }
      default: throw new Error('unknown block ' + n.k);
    }
  }

  read(n, pad) {
    const L = this.lang;
    const isElem = n.name.includes('[');
    const base = n.name.replace(/\[.*$/, '');
    const declared = isElem || this.vars[n.name] !== undefined;
    const type = isElem ? this.vars[base] : n.type;
    if (!isElem) this.vars[n.name] = n.type;
    if (type === 'double') this.usesDouble = true;
    this.usesRead = true;
    const lines = [];
    const prompt = n.prompt;
    if (L === 'python') {
      const conv = { int: 'int', double: 'float' }[type];
      const call = `input(${prompt ? pyStr(prompt) : ''})`;
      return [pad + `${n.name} = ${conv ? `${conv}(${call})` : call}`];
    }
    if (L === 'js') {
      const call = `prompt(${prompt ? cStr(prompt.replace(/\s+$/, '')) : ''})`;
      const v = type === 'int' || type === 'double' ? `Number(${call})` : call;
      return [pad + `${declared ? '' : 'let '}${n.name} = ${v};`];
    }
    if (L === 'csharp') {
      if (prompt) lines.push(pad + `Console.Write(${cStr(prompt)});`);
      const v = { int: 'int.Parse(Console.ReadLine())', double: 'double.Parse(Console.ReadLine())', char: 'Console.ReadLine()[0]', string: 'Console.ReadLine()' }[type];
      lines.push(pad + `${declared ? '' : this.type(type) + ' '}${n.name} = ${v};`);
      return lines;
    }
    if (L === 'java') {
      if (prompt) lines.push(pad + `System.out.print(${cStr(prompt)});`);
      const v = { int: 'sc.nextInt()', double: 'sc.nextDouble()', char: 'sc.next().charAt(0)', string: 'sc.next()' }[type];
      lines.push(pad + `${declared ? '' : this.type(type) + ' '}${n.name} = ${v};`);
      return lines;
    }
    if (L === 'cpp') {
      if (!declared) lines.push(pad + `${this.type(type)} ${n.name};`);
      if (prompt) lines.push(pad + `cout << ${cStr(prompt)};`);
      lines.push(pad + `cin >> ${n.name};`);
      return lines;
    }
    // C
    if (!declared) lines.push(pad + (type === 'string' ? `char ${n.name}[50];` : `${type} ${n.name};`));
    if (prompt) lines.push(pad + `printf(${cStr(prompt)});`);
    const fmt = { int: '"%d"', double: '"%lf"', char: '" %c"', string: '"%s"' }[type];
    lines.push(pad + `scanf(${fmt}, ${type === 'string' ? n.name : '&' + n.name});`);
    return lines;
  }

  func(f, mode) {
    const L = this.lang;
    const saved = this.vars;
    this.vars = {};
    for (const [t, p] of f.params) this.vars[p] = t;
    this.funcs[f.name] = f.ret;
    const ps = f.params.map(([t, p]) => (this.py || L === 'js' ? p : L === 'c' && t === 'string' ? `char ${p}[]` : `${this.type(t)} ${p}`)).join(', ');
    const s = f.s ?? 0;
    let head;
    if (this.py) head = `def ${f.name}(${ps})`;
    else if (L === 'js') head = `function ${f.name}(${ps})`;
    else if (L === 'c' || L === 'cpp') head = `${this.type(f.ret)} ${f.name}(${ps})`;
    else head = `static ${this.type(f.ret)} ${f.name}(${ps})`;
    const depth = L === 'csharp' || L === 'java' ? 1 : 0;
    const lines = [...this.open(head, depth), ...this.body(f.body, depth + 1, mode, s), ...this.close(depth)];
    this.vars = saved;
    return lines;
  }

  program(nodes, mode) {
    const L = this.lang;
    const all = flat(nodes);
    const funcs = all.filter((n) => n.k === 'func');
    const main = all.filter((n) => n.k !== 'func');
    // functions first (so main knows them)
    const fl = [];
    let todoDone = false;
    for (const f of funcs) {
      const s = f.s ?? 0;
      if (s > mode.k) { this.funcs[f.name] = f.ret; continue; }
      if (mode.starter && s === mode.k) {
        this.funcs[f.name] = f.ret;
        if (!todoDone) fl.push((L === 'csharp' || L === 'java' ? IND : '') + this.todo(mode, f.todo), '');
        todoDone = true;
        continue;
      }
      fl.push(...this.func(f, mode), '');
    }
    const depth = L === 'csharp' || L === 'java' ? 2 : L === 'python' || L === 'js' ? 0 : 1;
    let body = this.block(main, depth, mode, 0);
    if (L === 'python' || L === 'js') {
      return [...fl, ...body].join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
    }
    if (L === 'c') {
      return `#include <stdio.h>\n\n${fl.join('\n')}${fl.length ? '\n' : ''}int main() {\n${body.join('\n')}\n    return 0;\n}\n`.replace(/\n{3,}/g, '\n\n');
    }
    if (L === 'cpp') {
      if (this.usesDouble && /cout/.test(body.join('\n') + fl.join('\n'))) body = ['    cout << fixed << setprecision(2);', ...body];
      return `#include <iostream>\n${this.usesDouble ? '#include <iomanip>\n' : ''}using namespace std;\n\n${fl.join('\n')}${fl.length ? '\n' : ''}int main() {\n${body.join('\n')}\n    return 0;\n}\n`.replace(/\n{3,}/g, '\n\n');
    }
    if (L === 'csharp') {
      return `using System;\n\nclass Program\n{\n${fl.join('\n')}${fl.length ? '\n' : ''}    static void Main()\n    {\n${body.join('\n')}\n    }\n}\n`.replace(/\n{3,}/g, '\n\n');
    }
    // Java
    const scanner = this.usesRead ? '        Scanner sc = new Scanner(System.in);\n' : '';
    return `${this.usesRead ? 'import java.util.Scanner;\n\n' : ''}public class Main {\n${fl.join('\n')}${fl.length ? '\n' : ''}    public static void main(String[] args) {\n${scanner}${body.join('\n')}\n    }\n}\n`.replace(/\n{3,}/g, '\n\n');
  }
}

const pyStr = (s) => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

// "guess != secret" → "guess == secret" (for Python's version of do … while)
function negate(cond) {
  const m = String(cond).match(/^\s*([^<>=!&|]+?)\s*(==|!=|<=|>=|<|>)\s*([^<>=!&|]+?)\s*$/);
  if (!m) return `!(${cond})`;
  const inv = { '==': '!=', '!=': '==', '<': '>=', '>': '<=', '<=': '>', '>=': '<' }[m[2]];
  return `${m[1]} ${inv} ${m[3]}`;
}

// Public: the full answer after step k, or the starter for step k.
export function codeFor(lang, program, k, { starter = false, todo = '' } = {}) {
  const g = new Gen(lang);
  // pass 1 on everything so a variable's type is known even when its line is hidden
  const scan = new Gen(lang);
  try { scan.program(program, { k: 99, starter: false }); } catch { /* ignore */ }
  g.funcs = { ...scan.funcs };
  return g.program(program, { k, starter, todo });
}

// A small snippet (no main) for the "How it looks" box.
export function snippet(lang, nodes) {
  const g = new Gen(lang);
  const all = flat(nodes);
  const funcs = all.filter((n) => n.k === 'func').map((f) => g.func({ ...f, s: 0 }, { k: 99 }).map((l) => (lang === 'csharp' || lang === 'java' ? l.slice(4) : l)));
  const main = g.block(all.filter((n) => n.k !== 'func'), 0, { k: 99 }, 0);
  return [...funcs.flatMap((f) => [...f, '']), ...main].join('\n').trim();
}
