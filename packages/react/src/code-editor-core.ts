import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completeFromList,
  completionKeymap,
  snippetCompletion,
  startCompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentLess,
  indentMore,
  redo,
  selectAll,
  toggleComment,
  undo,
} from '@codemirror/commands';
import {
  bracketMatching,
  codeFolding,
  foldAll,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
  syntaxTree,
  unfoldAll,
} from '@codemirror/language';
import {
  SearchQuery,
  getSearchQuery,
  highlightSelectionMatches,
  openSearchPanel,
  search,
  searchKeymap,
  searchPanelOpen,
  setSearchQuery,
} from '@codemirror/search';
import {
  Compartment,
  EditorSelection,
  EditorState,
  countColumn,
  type Extension,
} from '@codemirror/state';
import {
  EditorView,
  drawSelection,
  dropCursor,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  placeholder,
  rectangularSelection,
  tooltips,
  type Command,
} from '@codemirror/view';
import { tagHighlighter, tags } from '@lezer/highlight';
import type {
  CodeCompletion,
  CodeEditorCommand,
  CodeEditorProps,
  CodeEditorTexts,
  CodeRange,
} from './code-editor.js';
import { codeLanguages } from './code-languages.js';
import {
  findRange,
  nextProblem,
  previousProblem,
  problemGutter,
  problemSupport,
  updateProblems,
} from './code-problems.js';

export { CodeSearch } from './code-search.js';

export type CodeViewOptions = Pick<
  CodeEditorProps,
  | 'completions'
  | 'insertSpaces'
  | 'language'
  | 'lineNumbers'
  | 'onSelectionChange'
  | 'placeholder'
  | 'problems'
  | 'readOnly'
  | 'tabSize'
  | 'value'
  | 'wrap'
> & {
  attributes: Record<string, string>;
  texts: CodeEditorTexts;
  onChange: (value: string) => void;
  onSearch: (open: boolean) => void;
};

const syntax = tagHighlighter([
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword], class: 's2g-syntax-keyword' },
  { tag: [tags.self, tags.null, tags.bool, tags.atom], class: 's2g-syntax-keyword' },
  { tag: [tags.string, tags.regexp, tags.special(tags.string)], class: 's2g-syntax-string' },
  { tag: [tags.number, tags.unit, tags.color], class: 's2g-syntax-number' },
  { tag: [tags.comment, tags.meta], class: 's2g-syntax-comment' },
  { tag: [tags.propertyName, tags.attributeName], class: 's2g-syntax-property' },
  { tag: [tags.typeName, tags.className, tags.tagName], class: 's2g-syntax-type' },
  { tag: tags.punctuation, class: 's2g-syntax-punctuation' },
  { tag: tags.heading, class: 's2g-syntax-heading' },
  { tag: tags.strong, class: 's2g-syntax-strong' },
  { tag: tags.emphasis, class: 's2g-syntax-emphasis' },
  { tag: [tags.link, tags.url], class: 's2g-syntax-link' },
  { tag: tags.invalid, class: 's2g-syntax-invalid' },
]);

function toCompletion({ insert, ...completion }: CodeCompletion): Completion {
  return insert === undefined ? completion : snippetCompletion(insert, completion);
}

/** Suggestions from the project. They appear beside those of the language. */
function projectCompletions(read: () => CodeEditorProps['completions']) {
  return async (context: CompletionContext): Promise<CompletionResult | null> => {
    const completions = read();
    if (!completions) return null;
    if (typeof completions !== 'function') {
      const { name } = syntaxTree(context.state).resolveInner(context.pos, -1);
      if (/(String|Comment)$/.test(name)) return null;
      return completeFromList(completions.map(toCompletion))(context);
    }
    const line = context.state.doc.lineAt(context.pos);
    const before = line.text.slice(0, context.pos - line.from);
    const word = /[\p{L}\p{N}_$]*$/u.exec(before)![0];
    const { explicit } = context;
    const result = await completions({ before, word, line: line.number, explicit });
    const { items, replace = word } = 'items' in result ? result : { items: result };
    if (!items.length || context.aborted) return null;
    return { from: context.pos - replace.length, options: items.map(toCompletion) };
  };
}

const indent: Command = (view) => {
  const { state } = view;
  if (state.selection.ranges.some((range) => !range.empty)) return indentMore(view);
  const unit = state.facet(indentUnit);
  view.dispatch(
    state.changeByRange(({ head }) => {
      const line = state.doc.lineAt(head);
      const column = countColumn(line.text.slice(0, head - line.from), state.tabSize);
      const insert = unit === '\t' ? unit : ' '.repeat(unit.length - (column % unit.length));
      return {
        changes: { from: head, insert },
        range: EditorSelection.cursor(head + insert.length),
      };
    }),
  );
  return true;
};

const openSearch: Command = (view) => {
  const input = view.dom
    .closest('.s2g-code-editor')
    ?.querySelector<HTMLInputElement>('.s2g-code-search input');
  if (!input) return openSearchPanel(view);
  const { from, to } = view.state.selection.main;
  const text = view.state.sliceDoc(from, to);
  if (text && !text.includes('\n')) {
    const { caseSensitive, regexp, wholeWord, replace } = getSearchQuery(view.state);
    const query = { search: text, replace, caseSensitive, regexp, wholeWord, literal: true };
    view.dispatch({ effects: setSearchQuery.of(new SearchQuery(query)) });
  }
  input.focus();
  input.select();
  return true;
};

const commands: Record<Exclude<CodeEditorCommand, 'focus'>, Command> = {
  undo,
  redo,
  selectAll,
  toggleComment,
  search: openSearch,
  suggest: startCompletion,
  nextProblem,
  previousProblem,
  foldAll,
  unfoldAll,
};

const keys = keymap.of([
  { key: 'Tab', run: acceptCompletion },
  { key: 'Tab', run: indent, shift: indentLess },
  { key: 'F8', run: nextProblem, shift: previousProblem },
  ...closeBracketsKeymap,
  ...completionKeymap,
  { key: 'Mod-f', run: openSearch },
  // Going to a line would open the only dialog that cannot follow the theme.
  ...searchKeymap.filter(({ key }) => key !== 'Mod-Alt-g' && key !== 'Mod-f'),
  ...historyKeymap,
  ...foldKeymap,
  ...defaultKeymap,
]);

function foldMarker(open: boolean) {
  const marker = document.createElement('span');
  marker.className = 's2g-code-fold';
  marker.dataset.open = String(open);
  return marker;
}

/** Everything that props can change without losing the history. */
function settings(options: CodeViewOptions): Extension {
  const { tabSize = 2, insertSpaces = true, readOnly = false, texts } = options;
  return [
    EditorState.phrases.of({
      Completions: texts.suggestions,
      'Selection deleted': texts.selectionDeleted,
      'Folded lines': texts.foldedLines,
      'Unfolded lines': texts.unfoldedLines,
      to: texts.lineRangeTo,
      'folded code': texts.foldedCode,
      unfold: texts.unfold,
      'replaced match on line $': texts.replacedOnLine,
      'replaced $ matches': texts.replacedMatches,
      'current match': texts.currentMatch,
      'on line': texts.onLine,
      'Control character': texts.controlCharacter,
      's2g-error': texts.error,
      's2g-warning': texts.warning,
      's2g-info': texts.info,
    }),
    EditorState.readOnly.of(readOnly),
    EditorView.editable.of(!readOnly),
    EditorView.contentAttributes.of(options.attributes),
    EditorState.tabSize.of(tabSize),
    indentUnit.of(insertSpaces ? ' '.repeat(tabSize) : '\t'),
    options.wrap ? EditorView.lineWrapping : [],
    options.placeholder ? placeholder(options.placeholder) : [],
    options.problems ? problemGutter : [],
    options.lineNumbers === false ? [] : [lineNumbers(), highlightActiveLineGutter()],
    foldGutter({ markerDOM: foldMarker }),
  ];
}

/** Keep suggestions and messages above everything else, also in scrolling or clipped areas. */
function showPopups(popups: HTMLElement) {
  const observer = new MutationObserver(() => {
    const filled = Boolean(popups.querySelector('.cm-tooltip'));
    if (filled !== popups.matches(':popover-open')) popups.togglePopover(filled);
  });
  observer.observe(popups, { childList: true, subtree: true });
  return () => observer.disconnect();
}

/** Texts and attributes arrive as new objects with each render. */
function differs(a: unknown, b: unknown) {
  if (a === b || !a || !b || typeof a !== 'object' || typeof b !== 'object') return a !== b;
  const [before, after] = [Object.entries(a), Object.entries(b)];
  return (
    before.length !== after.length ||
    after.some(([key, value]) => (a as Record<string, unknown>)[key] !== value)
  );
}

const toLines = (text: string) => text.replace(/\r\n?/g, '\n');

/** Replace only what differs, so that the caret, folds and history stay. */
function difference(before: string, after: string) {
  const shorter = Math.min(before.length, after.length);
  let from = 0;
  while (from < shorter && before[from] === after[from]) from++;
  let end = 0;
  while (end < shorter - from && before.at(-1 - end) === after.at(-1 - end)) end++;
  return { from, to: before.length - end, insert: after.slice(from, after.length - end) };
}

export function createCodeView(host: HTMLElement, popups: HTMLElement, initial: CodeViewOptions) {
  let options = initial;
  let current = initial.value;
  let requested: CodeViewOptions['language'];
  const config = new Compartment();
  const language = new Compartment();
  const stopPopups = showPopups(popups);

  function report(view: EditorView) {
    const { doc, selection } = view.state;
    const line = doc.lineAt(selection.main.head);
    const selected = selection.ranges.reduce((sum, { from, to }) => sum + to - from, 0);
    options.onSelectionChange?.({
      line: line.number,
      column: selection.main.head - line.from + 1,
      selected,
      carets: selection.ranges.length,
    });
  }

  const autocomplete = projectCompletions(() => options.completions);
  const view = new EditorView({
    parent: host,
    state: EditorState.create({
      doc: toLines(current),
      extensions: [
        config.of(settings(options)),
        language.of([]),
        history(),
        drawSelection(),
        dropCursor(),
        rectangularSelection(),
        EditorState.allowMultipleSelections.of(true),
        highlightActiveLine(),
        highlightSpecialChars(),
        highlightSelectionMatches(),
        bracketMatching(),
        closeBrackets(),
        codeFolding(),
        indentOnInput(),
        syntaxHighlighting(syntax),
        problemSupport,
        autocompletion({ icons: false }),
        EditorState.languageData.of(() => [{ autocomplete }]),
        search({
          // React renders the search. This hidden panel only follows whether it is open.
          createPanel: () => ({
            dom: document.createElement('div'),
            mount: () => options.onSearch(true),
            destroy: () => options.onSearch(false),
          }),
        }),
        tooltips({ parent: popups }),
        keys,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const text = update.state.doc.toString();
            if (text !== toLines(current)) {
              current = current.includes('\r\n') ? text.replaceAll('\n', '\r\n') : text;
              options.onChange(current);
            }
          }
          if (update.docChanged || update.selectionSet) report(update.view);
          const { startState, state } = update;
          const found = update.docChanged || update.selectionSet;
          if (
            searchPanelOpen(state) &&
            (found || getSearchQuery(startState) !== getSearchQuery(state))
          )
            options.onSearch(true);
        }),
      ],
    }),
  });

  function loadLanguage() {
    if (options.language === requested) return;
    const name = options.language;
    requested = name;
    const load = typeof name === 'string' ? codeLanguages[name] : name;
    const apply = (extension: Extension) => {
      if (requested === name) view.dispatch({ effects: language.reconfigure(extension) });
    };
    if (!load) return apply([]);
    // The text stays editable without colors when a language cannot load.
    load().then(apply, () => {
      apply([]);
      requested = undefined;
    });
  }

  loadLanguage();
  if (options.problems) updateProblems(view, options.problems);

  return {
    view,
    update(next: CodeViewOptions) {
      const before = options;
      options = next;
      const { value, problems } = next;
      if (value !== current) {
        current = value;
        view.dispatch({ changes: difference(view.state.doc.toString(), toLines(value)) });
      }
      const changed = (Object.keys(next) as (keyof CodeViewOptions)[]).some(
        (key) =>
          !/^(on|value|problems|completions|language)/.test(key) && differs(before[key], next[key]),
      );
      if (changed || !problems !== !before.problems) {
        view.dispatch({ effects: config.reconfigure(settings(next)) });
      }
      if (problems !== before.problems) updateProblems(view, problems ?? []);
      loadLanguage();
    },
    run(command: CodeEditorCommand) {
      view.focus();
      if (command !== 'focus') commands[command](view);
    },
    select(range: CodeRange) {
      const { from, to } = findRange(view.state, range);
      view.dispatch({
        selection: { anchor: from, head: to },
        effects: EditorView.scrollIntoView(from, { y: 'center' }),
      });
      view.focus();
    },
    destroy() {
      stopPopups();
      view.destroy();
    },
  };
}

export type CodeView = ReturnType<typeof createCodeView>;
