// The code editor (CodeMirror 6) and Boo's red boxes inside it.
import { EditorState, StateEffect, StateField, Compartment, RangeSetBuilder } from '@codemirror/state';
import {
  EditorView, Decoration, WidgetType, keymap, lineNumbers, highlightActiveLine, placeholder,
  highlightActiveLineGutter, drawSelection, highlightSpecialChars, rectangularSelection,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab, undo, redo, undoDepth, redoDepth } from '@codemirror/commands';
import { bracketMatching, indentOnInput, syntaxHighlighting, HighlightStyle, StreamLanguage, indentUnit, indentRange } from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap, completeAnyWord, acceptCompletion, completionStatus } from '@codemirror/autocomplete';
import { COMPLETIONS } from './examples.js';
import { search, searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { tags as t } from '@lezer/highlight';

// Syntax colors for each language load only when that language is opened (smaller first download).
const LANG_LOADERS = {
  c: () => import('@codemirror/lang-cpp').then((m) => m.cpp()),
  cpp: () => import('@codemirror/lang-cpp').then((m) => m.cpp()),
  python: () => import('@codemirror/lang-python').then((m) => m.python()),
  js: () => import('@codemirror/lang-javascript').then((m) => m.javascript()),
  java: () => import('@codemirror/lang-java').then((m) => m.java()),
  csharp: () => import('@codemirror/legacy-modes/mode/clike').then((m) => StreamLanguage.define(m.csharp)),
};
const langReady = {}, langLoading = {};
function loadLanguage(id) {
  if (!LANG_LOADERS[id]) return Promise.resolve([]);
  if (!langLoading[id]) langLoading[id] = LANG_LOADERS[id]().then((ext) => (langReady[id] = ext), () => { delete langLoading[id]; return []; });
  return langLoading[id];
}
const languageFor = (id) => langReady[id] || null;

// Colors: a calm, professional dark theme (in the spirit of VS Code, tuned for Boolani).
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword], color: '#c792ea' },
  { tag: [t.typeName, t.standard(t.typeName), t.className], color: '#4ec9b0' },
  { tag: [t.string, t.special(t.string), t.character], color: '#ce9178' },
  { tag: [t.number, t.bool, t.null], color: '#b5cea8' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#8089ad', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#dcdcaa' },
  { tag: [t.processingInstruction, t.meta], color: '#c586c0' },
  { tag: [t.operator], color: '#d4d4d4' },
  { tag: [t.punctuation, t.bracket], color: '#a9b1c7' },
  { tag: [t.variableName, t.propertyName], color: '#9cdcfe' },
  { tag: t.definition(t.variableName), color: '#9cdcfe' },
]);

const theme = EditorView.theme({
  '&': { height: '100%', fontSize: 'var(--code-size, 15px)', backgroundColor: 'transparent', color: '#d4d7e3' },
  '.cm-scroller': { fontFamily: '"JetBrains Mono", ui-monospace, monospace', lineHeight: '1.6' },
  '.cm-content': { padding: '10px 0 40px', caretColor: '#58c4ff' },
  '.cm-gutters': { backgroundColor: 'transparent', border: 'none', color: '#4a5068', paddingLeft: '6px' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 14px 0 8px', minWidth: '30px' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#c6cbe0' },
  '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,0.035)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03), inset 0 -1px 0 rgba(255,255,255,0.03)' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#58c4ff', borderLeftWidth: '2px' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(56,139,253,0.3) !important' },
  '.cm-tooltip.cm-tooltip-autocomplete': { background: '#161a24', border: '1px solid #2a3040', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 12px 30px -10px rgba(0,0,0,.8)' },
  '.cm-tooltip-autocomplete > ul > li': { padding: '3px 10px', fontFamily: '"JetBrains Mono", monospace' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { background: '#1f4a7a', color: '#fff' },
  '.cm-matchingBracket': { backgroundColor: 'rgba(255,255,255,0.08)', outline: '1px solid rgba(200,210,230,0.35)' },
}, { dark: true });

// ---------------- Boo's boxes ----------------
const setProblemsEffect = StateEffect.define();
let whyHandler = () => {};
let whyLabel = 'Why?';

class InsertWidget extends WidgetType {
  constructor(text, kind, joined) { super(); this.text = text; this.kind = kind; this.joined = joined; }
  eq(o) { return o.text === this.text && o.kind === this.kind && o.joined === this.joined; }
  toDOM() {
    const box = document.createElement('span');
    box.className = `cm-boo-box ${this.kind} ins-box${this.joined ? ' joined' : ''}`;
    const ins = document.createElement('span');
    ins.className = 'cm-boo-ins';
    ins.textContent = this.text.replace(/ /g, '\u00a0');
    box.appendChild(ins);
    return box;
  }
  ignoreEvent() { return false; }
}

class WhyWidget extends WidgetType {
  constructor(index, kind, label) { super(); this.index = index; this.kind = kind; this.label = label; }
  eq(o) { return o.index === this.index && o.kind === this.kind && o.label === this.label; }
  toDOM() {
    const b = document.createElement('button');
    b.className = `cm-boo-why ${this.kind}`;
    b.innerHTML = `<span>${this.label}</span><i class="pk-ico"></i>`;
    b.onmousedown = (e) => { e.preventDefault(); e.stopPropagation(); whyHandler(this.index); };
    return b;
  }
  ignoreEvent() { return true; }
}

export function posOf(doc, line, col) {
  const ln = doc.line(Math.min(Math.max(1, line), doc.lines));
  return ln.from + Math.min(Math.max(0, col - 1), ln.length);
}

function buildDecorations(state, { problems, showWhy }) {
  const doc = state.doc;
  const items = [];
  const seenLines = new Set();
  problems.forEach((p, index) => {
    const kind = p.severity === 'warning' ? 'warn' : 'err';
    const line = doc.line(Math.min(Math.max(1, p.line), doc.lines));
    items.push({ from: line.from, to: line.from, deco: Decoration.line({ class: `cm-boo-line ${kind}` }) });
    const fix = p.fix;
    if (fix) {
      const from = posOf(doc, fix.line, fix.col);
      const to = posOf(doc, fix.endLine, fix.endCol);
      if (to > from) items.push({ from, to, deco: Decoration.mark({ class: `cm-boo-box ${kind} del-box${fix.text ? ' has-ins' : ''}` }) });
      if (fix.text) items.push({ from: to, to: to, deco: Decoration.widget({ widget: new InsertWidget(fix.text, kind, to > from), side: 1 }) });
    } else {
      let from = posOf(doc, p.line, p.col);
      let to = posOf(doc, p.endLine || p.line, p.endCol || p.col + 1);
      if (to <= from) { if (from < line.to) to = from + 1; else if (from > line.from) from -= 1; }
      if (to > from) items.push({ from, to, deco: Decoration.mark({ class: `cm-boo-box ${kind}` }) });
    }
    if (showWhy && !seenLines.has(line.number)) {
      seenLines.add(line.number);
      items.push({ from: line.to, to: line.to, deco: Decoration.widget({ widget: new WhyWidget(index, kind, whyLabel), side: 2 }) });
    }
  });
  items.sort((a, b) => a.from - b.from || (a.deco.startSide - b.deco.startSide));
  const builder = new RangeSetBuilder();
  for (const it of items) {
    try { builder.add(it.from, it.to, it.deco); } catch { /* overlapping order issue: skip */ }
  }
  return builder.finish();
}

const problemField = StateField.define({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects) if (e.is(setProblemsEffect)) return buildDecorations(tr.state, e.value);
    return tr.docChanged ? deco.map(tr.changes) : deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// ---------------- Code Practice: Piraki waits in the code where the student should write ----------------
const setGuideEffect = StateEffect.define();
export const MARK_RX = /^\s*(?:\/\/|#)\s*✏️\s*Step\s+(\d+)/;
class GuideWidget extends WidgetType {
  constructor(g) { super(); this.g = g; }
  eq(o) { return o.g === this.g; }
  toDOM() {
    const g = this.g;
    const box = document.createElement('div');
    if (!g.open) {
      // small: only Piraki and "Want help?"
      box.className = 'cm-pk-wrap';
      box.innerHTML = `<button class="cm-pk-mini" data-pk="open" title="Piraki can help with step ${g.step}"><span class="pk-face"></span><span>${g.mini || 'Want help?'}</span></button>`;
    } else {
      box.className = 'cm-pk-guide';
      box.innerHTML = `<span class="pk-face"></span><div class="pk-body">
      <div class="pk-say"><b>Step ${g.step}</b><span></span></div>
      ${g.piece ? `<div class="pk-piece-h">${g.pieceTitle}</div><pre class="pk-piece"></pre>` : ''}
      <div class="pk-btns">${g.canPiece ? `<button class="pk-b" data-pk="piece">🧩 ${g.pieceLabel}</button>` : ''}<button class="pk-b go" data-pk="check">✓ Check</button></div></div>
      <button class="pk-min" data-pk="close" title="Make Piraki small">–</button>`;
    }
    box.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pk]');
      if (b && g.on) g.on(b.dataset.pk);
    });
    if (!g.open) return box;
    box.querySelector('.pk-say span').innerHTML = g.say;
    if (g.piece) box.querySelector('.pk-piece').textContent = g.piece;
    return box;
  }
  ignoreEvent() { return true; }
}
function guideDecos(state, g) {
  if (!g) return Decoration.none;
  const doc = state.doc;
  for (let i = 1; i <= doc.lines; i++) {
    const l = doc.line(i);
    const m = MARK_RX.exec(l.text);
    if (m && Number(m[1]) === g.step) {
      return Decoration.set([Decoration.widget({ widget: new GuideWidget(g), block: true, side: -1 }).range(l.from),
        Decoration.line({ class: 'cm-pk-line' }).range(l.from)]);
    }
  }
  return Decoration.none;
}
const guideField = StateField.define({
  create: () => ({ g: null, deco: Decoration.none }),
  update(v, tr) {
    let g = v.g;
    for (const e of tr.effects) if (e.is(setGuideEffect)) g = e.value;
    if (g !== v.g || tr.docChanged) return { g, deco: guideDecos(tr.state, g) };
    return v;
  },
  provide: (f) => EditorView.decorations.from(f, (v) => v.deco),
});

// Word suggestions: the language's common words + every word already in the code.
let langId = null;
function wordSource(ctx) {
  const word = ctx.matchBefore(/[\w.]+/);
  if (!word || (word.from === word.to && !ctx.explicit) || (word.to - word.from < 2 && !ctx.explicit)) return null;
  const list = (COMPLETIONS[langId] || []).map((w) => ({ label: w, type: 'keyword', boost: 1 }));
  return { from: word.from, options: list, validFor: /^[\w.]*$/ };
}

export function createEditor(parent, { onChange, onWhy, onRun, onCursor = () => {} }) {
  whyHandler = onWhy;
  const langComp = new Compartment();
  const phComp = new Compartment();
  let currentLang = [];
  let currentPh = [];
  const makeExtensions = () => [
        lineNumbers(), highlightActiveLineGutter(), highlightSpecialChars(), history(), drawSelection(),
        indentOnInput(), bracketMatching(), closeBrackets(), rectangularSelection(), highlightActiveLine(),
        indentUnit.of('    '), highlightSelectionMatches(), EditorView.contentAttributes.of({ 'aria-label': 'Code editor', 'aria-multiline': 'true' }), search({ top: true }),
        autocompletion({ override: [wordSource, completeAnyWord], activateOnTyping: true, maxRenderedOptions: 8, icons: false }),
        keymap.of([
          ...completionKeymap.filter((k) => k.key !== 'Enter'),
          { key: 'Tab', run: (v) => (completionStatus(v.state) === 'active' ? acceptCompletion(v) : false) },
          { key: 'Mod-Enter', run: () => { onRun(); return true; } },
          ...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab,
        ]),
        syntaxHighlighting(highlight), theme, langComp.of(currentLang), phComp.of(currentPh), problemField, guideField,
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChange(u.state.doc.toString());
          if (u.docChanged || u.selectionSet) {
            const head = u.state.selection.main.head;
            const line = u.state.doc.lineAt(head);
            onCursor(line.number, head - line.from + 1);
          }
        }),
        EditorView.editorAttributes.of({ dir: 'ltr' }),
        EditorView.contentAttributes.of({ spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off', dir: 'ltr' }),
  ];
  const view = new EditorView({ parent, state: EditorState.create({ doc: '', extensions: makeExtensions() }) });
  let guide = null;

  return {
    view,
    getCode: () => view.state.doc.toString(),
    // fresh = true: a brand new editor state, so Undo cannot go back to another language's code.
    setCode(code, fresh = false) {
      if (fresh) { view.setState(EditorState.create({ doc: code, extensions: makeExtensions() })); if (guide) view.dispatch({ effects: setGuideEffect.of(guide) }); onChange(code); return; }
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, effects: setProblemsEffect.of({ problems: [], showWhy: false }) });
    },
    setPlaceholder(text) { currentPh = placeholder(text); view.dispatch({ effects: phComp.reconfigure(currentPh) }); },
    undo() { undo(view); view.focus(); },
    redo() { redo(view); view.focus(); },
    canUndo: () => undoDepth(view.state) > 0,
    canRedo: () => redoDepth(view.state) > 0,
    // Put the cursor on the first empty line inside the starter code (where students start typing).
    cursorToStart() {
      const doc = view.state.doc;
      for (let i = 1; i <= doc.lines; i++) {
        const l = doc.line(i);
        if (l.text.trim() === '' && i > 1 && /\{\s*$/.test(doc.line(i - 1).text)) {
          view.dispatch({ selection: { anchor: l.to } });
          return;
        }
      }
      view.dispatch({ selection: { anchor: doc.length } });
    },
    // Fix the indentation of the whole program (not for Python: its spaces ARE the code).
    tidy() {
      const changes = indentRange(view.state, 0, view.state.doc.length);
      if (!changes.empty) view.dispatch({ changes });
      view.focus();
      return !changes.empty;
    },
    setLanguage(id) {
      langId = id;
      currentLang = languageFor(id) || [];
      view.dispatch({ effects: langComp.reconfigure(currentLang) });
      if (!languageFor(id)) loadLanguage(id).then((ext) => { if (langId === id) { currentLang = ext; view.dispatch({ effects: langComp.reconfigure(ext) }); } });
    },
    // showWhy: the little "Why?" tabs only appear after Run. While typing, only the red boxes show.
    setProblems(problems, label, showWhy = false) {
      whyLabel = label || whyLabel;
      view.dispatch({ effects: setProblemsEffect.of({ problems, showWhy }) });
    },
    applyFix(p) {
      if (!p.fix) return false;
      const doc = view.state.doc;
      const from = posOf(doc, p.fix.line, p.fix.col);
      const to = posOf(doc, p.fix.endLine, p.fix.endCol);
      view.dispatch({ changes: { from, to, insert: p.fix.text }, selection: { anchor: from + p.fix.text.length }, scrollIntoView: true });
      view.focus();
      return true;
    },
    reveal(p) {
      const pos = posOf(view.state.doc, p.line, p.col);
      view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
    },
    lineText(n) {
      const doc = view.state.doc;
      return n >= 1 && n <= doc.lines ? doc.line(n).text : '';
    },
    focus: () => view.focus(),
    // Type text at the cursor (phone symbol bar).
    insert(text) { view.dispatch(view.state.replaceSelection(text)); view.dispatch({ scrollIntoView: true }); view.focus(); },
    // Code Practice: show Piraki's instruction box above the "✏️ Step N" line (null = hide).
    setGuide(g) { guide = g; view.dispatch({ effects: setGuideEffect.of(g) }); },
    // Put the cursor at the end of the step's marker line and bring it into view.
    gotoMarker(step) {
      const doc = view.state.doc;
      for (let i = 1; i <= doc.lines; i++) {
        const l = doc.line(i);
        const m = MARK_RX.exec(l.text);
        if (m && Number(m[1]) === step) {
          view.dispatch({ selection: { anchor: l.to }, effects: EditorView.scrollIntoView(l.from, { y: 'center' }) });
          view.focus();
          return true;
        }
      }
      return false;
    },
  };
}
