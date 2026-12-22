import {
  RangeSet,
  RangeValue,
  StateEffect,
  StateField,
  type EditorState,
  type Extension,
  type Range,
  type Text,
} from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  gutter,
  hoverTooltip,
  showTooltip,
  type Command,
  type Tooltip,
} from '@codemirror/view';
import type { CodeProblem, CodeRange } from './code-editor.js';

type Severity = NonNullable<CodeProblem['severity']>;

const symbols: Record<Severity, string> = {
  error: 'M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM5.5 5.5l5 5m0-5-5 5',
  warning: 'M8 2 1.5 13.5h13ZM8 6.5V10m0 1.75v.1',
  info: 'M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM8 7.25V11m0-6.1v.1',
};

/** Lines and columns count from 1. Anything outside the text moves to its nearest edge. */
export function findPosition(doc: Text, line: number, column = 1) {
  const target = doc.line(Math.min(Math.max(1, Math.trunc(line) || 1), doc.lines));
  return Math.min(target.to, target.from + Math.max(0, (Math.trunc(column) || 1) - 1));
}

export function findRange(state: EditorState, range: CodeRange) {
  const from = findPosition(state.doc, range.line, range.column);
  if (range.endLine === undefined && range.endColumn === undefined) return { from, to: from };
  const to = findPosition(state.doc, range.endLine ?? range.line, range.endColumn ?? Infinity);
  return { from: Math.min(from, to), to: Math.max(from, to) };
}

/** Without an end, mark the word at the column or the whole line. */
function markedRange(state: EditorState, problem: CodeProblem) {
  const range = findRange(state, problem);
  if (range.from < range.to) return range;
  const line = state.doc.lineAt(range.from);
  if (problem.column !== undefined) {
    const word = state.wordAt(range.from);
    if (word) return { from: word.from, to: word.to };
    if (range.from < line.to) return { from: range.from, to: range.from + 1 };
    if (range.from > line.from) return { from: range.from - 1, to: range.from };
  }
  const indent = line.text.length - line.text.trimStart().length;
  return { from: line.from + indent, to: line.to };
}

const setProblems = StateEffect.define<readonly CodeProblem[]>();
const showProblem = StateEffect.define<number>();

/** Decorations cannot be empty, so problems on empty lines keep their place in a plain set. */
class ProblemValue extends RangeValue {
  constructor(readonly problem: CodeProblem) {
    super();
  }
}

const problemPlaces = StateField.define<RangeSet<ProblemValue>>({
  create: () => RangeSet.empty,
  update(places, transaction) {
    for (const effect of transaction.effects) {
      if (!effect.is(setProblems)) continue;
      const ranges = effect.value.map((problem) => {
        const { from, to } = markedRange(transaction.state, problem);
        return new ProblemValue(problem).range(from, to);
      });
      return RangeSet.of(ranges, true);
    }
    return places.map(transaction.changes);
  },
});

function underline(state: EditorState) {
  const marks = problemsIn(state)
    .filter(({ from, to }) => from < to)
    .map(({ from, to, problem: { severity = 'error' } }) =>
      Decoration.mark({
        class: 's2g-code-problem',
        attributes: { 'data-severity': severity },
      }).range(from, to),
    );
  return Decoration.set(marks, true);
}

type Found = { from: number; to: number; problem: CodeProblem };

function problemsIn(state: EditorState, from = 0, to = state.doc.length) {
  const found: Found[] = [];
  state.field(problemPlaces).between(from, to, (start, end, { problem }) => {
    found.push({ from: start, to: end, problem });
  });
  return found;
}

function symbol(severity: Severity) {
  const icon = document.createElement('span');
  icon.className = 's2g-code-symbol';
  icon.dataset.severity = severity;
  icon.innerHTML =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" ' +
    `stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[severity]}"/></svg>`;
  return icon;
}

function severityLabel(state: EditorState, severity: Severity = 'error') {
  return state.phrase('s2g-' + severity);
}

function messages(state: EditorState, problems: readonly CodeProblem[]) {
  const dom = document.createElement('div');
  dom.className = 's2g-code-messages';
  for (const { severity = 'error', message, source } of problems) {
    const row = dom.appendChild(document.createElement('div'));
    const icon = row.appendChild(symbol(severity));
    icon.role = 'img';
    icon.ariaLabel = severityLabel(state, severity);
    const text = row.appendChild(document.createElement('span'));
    text.textContent = message;
    if (source) row.appendChild(document.createElement('small')).textContent = source;
  }
  return dom;
}

function tooltipAt(state: EditorState, position: number): Tooltip | null {
  const found = problemsIn(state, position, position);
  if (!found.length) return null;
  const problems = found.map(({ problem }) => problem);
  return {
    pos: Math.min(...found.map(({ from }) => from)),
    end: Math.max(...found.map(({ to }) => to)),
    create: () => ({ dom: messages(state, problems) }),
  };
}

/** Opened with F8 or from the margin. It stays until the caret moves. */
const openProblem = StateField.define<Tooltip | null>({
  create: () => null,
  update(tooltip, transaction) {
    for (const effect of transaction.effects) {
      if (effect.is(showProblem)) return tooltipAt(transaction.state, effect.value);
      if (effect.is(setProblems) && tooltip) return tooltipAt(transaction.state, tooltip.pos);
    }
    return transaction.docChanged || transaction.selection ? null : tooltip;
  },
  provide: (field) => showTooltip.from(field),
});

function reveal(view: EditorView, { from, problem }: Found) {
  const label = severityLabel(view.state, problem.severity);
  view.dispatch({
    selection: { anchor: from },
    effects: [
      showProblem.of(from),
      EditorView.scrollIntoView(from, { y: 'nearest', yMargin: 60 }),
      EditorView.announce.of(`${label}: ${problem.message}`),
    ],
  });
}

function step(direction: 1 | -1): Command {
  return (view) => {
    const found = problemsIn(view.state);
    if (!found.length) return false;
    const { head } = view.state.selection.main;
    const next =
      direction > 0
        ? (found.find(({ from }) => from > head) ?? found[0])
        : (found.filter(({ from }) => from < head).at(-1) ?? found.at(-1)!);
    reveal(view, next);
    view.focus();
    return true;
  };
}

export const nextProblem = step(1);
export const previousProblem = step(-1);

class ProblemMarker extends GutterMarker {
  constructor(readonly severity: Severity) {
    super();
  }
  eq(other: ProblemMarker) {
    return other.severity === this.severity;
  }
  toDOM() {
    return symbol(this.severity);
  }
}

const order: Severity[] = ['error', 'warning', 'info'];

function gutterMarkers({ state }: EditorView) {
  const lines = new Map<number, Severity>();
  for (const { from, problem } of problemsIn(state)) {
    const start = state.doc.lineAt(from).from;
    const severity = problem.severity ?? 'error';
    const known = lines.get(start);
    if (!known || order.indexOf(severity) < order.indexOf(known)) lines.set(start, severity);
  }
  const markers: Range<GutterMarker>[] = [];
  for (const [start, severity] of lines) markers.push(new ProblemMarker(severity).range(start));
  return RangeSet.of(markers, true);
}

export const problemGutter = gutter({
  class: 's2g-code-markers',
  markers: gutterMarkers,
  lineMarkerChange: (update) =>
    update.startState.field(problemPlaces) !== update.state.field(problemPlaces),
  domEventHandlers: {
    mousedown(view, line, event) {
      const [found] = problemsIn(view.state, line.from, line.to);
      if (!found) return false;
      event.preventDefault();
      view.focus();
      reveal(view, found);
      return true;
    },
  },
});

export const problemSupport: Extension = [
  problemPlaces,
  EditorView.decorations.compute([problemPlaces], underline),
  openProblem,
  hoverTooltip((view, position) => tooltipAt(view.state, position)),
];

export function updateProblems(view: EditorView, problems: readonly CodeProblem[]) {
  view.dispatch({ effects: setProblems.of(problems) });
}
