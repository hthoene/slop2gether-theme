'use client';

import type { Extension } from '@codemirror/state';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from 'react';
import type { CodeView, CodeViewOptions } from './code-editor-core.js';
import type { CodeLanguage } from './code-languages.js';
import { classes, type ControlProps } from './control.js';
import { useFieldMessages, type FieldErrors } from './field-messages.js';
import { useTexts } from './language.js';

export type { CodeLanguage };

export const codeEditorTexts = {
  keyboardHint: 'Tab indents. Press Escape, then Tab to move on.',
  suggestions: 'Suggestions',
  error: 'Error',
  warning: 'Warning',
  info: 'Note',
  searchOptions: 'Search options',
  matchCase: 'Match case',
  matchCaseSign: 'Aa',
  wholeWords: 'Whole words',
  regularExpression: 'Regular expression',
  closeSearch: 'Close search',
  /** The editor replaces `$` with the number of matches or the line. */
  replacedMatches: 'Replaced $ matches',
  replacedOnLine: 'Replaced match on line $',
  currentMatch: 'Current match',
  onLine: 'on line',
  selectionDeleted: 'Selection deleted',
  foldedCode: 'Folded code',
  unfold: 'Show folded code',
  foldedLines: 'Folded lines',
  unfoldedLines: 'Unfolded lines',
  /** Between two line numbers, as in “Folded lines 3 to 9”. */
  lineRangeTo: 'to',
  controlCharacter: 'Control character',
};

export type CodeEditorTexts = typeof codeEditorTexts;

/** Lines and columns count from 1. Without an end, the range is a caret position. */
export type CodeRange = { line: number; column?: number; endLine?: number; endColumn?: number };

export type CodeProblem = CodeRange & {
  message: string;
  severity?: 'error' | 'warning' | 'info';
  /** Where the message comes from, such as the name of a checker. */
  source?: string;
};

export type CodeCompletion = {
  label: string;
  /** A short addition behind the label. */
  detail?: string;
  /** An explanation beside the list. */
  info?: string;
  /** Text to insert instead of the label. `${name}` marks a place to fill in. */
  insert?: string;
};

export type CodeCompletionRequest = {
  /** The line up to the caret. */
  before: string;
  /** The word that ends at the caret. */
  word: string;
  line: number;
  /** The person asked with Ctrl+Space. Otherwise they are typing. */
  explicit: boolean;
};

/** `replace` is the text before the caret that a suggestion replaces, by default the word. */
type CodeCompletions =
  readonly CodeCompletion[] | { items: readonly CodeCompletion[]; replace?: string };

export type CodeSelection = { line: number; column: number; selected: number; carets: number };

export type CodeEditorCommand =
  | 'focus'
  | 'undo'
  | 'redo'
  | 'selectAll'
  | 'toggleComment'
  | 'search'
  | 'suggest'
  | 'nextProblem'
  | 'previousProblem'
  | 'foldAll'
  | 'unfoldAll';

export type CodeEditorActions = {
  run: (command: CodeEditorCommand) => void;
  /** Select a range, scroll to it and move the focus there. */
  select: (range: CodeRange) => void;
};

export type CodeEditorProps = Omit<
  ControlProps<'div'>,
  'children' | 'defaultValue' | 'dangerouslySetInnerHTML' | 'placeholder'
> & {
  label: string;
  value: string;
  onValueChange?: (value: string) => void;
  /** A built-in language or a function that loads a CodeMirror language. */
  language?: CodeLanguage | (() => Promise<Extension>);
  problems?: readonly CodeProblem[];
  completions?:
    | readonly CodeCompletion[]
    | ((request: CodeCompletionRequest) => CodeCompletions | Promise<CodeCompletions>);
  onSelectionChange?: (selection: CodeSelection) => void;
  lineNumbers?: boolean;
  wrap?: boolean;
  tabSize?: number;
  insertSpaces?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  hint?: string;
  error?: FieldErrors;
  variant?: 'field' | 'page';
  labels?: Partial<CodeEditorTexts>;
  actions?: Ref<CodeEditorActions>;
};

type Core = typeof import('./code-editor-core.js');

let core: Promise<Core> | undefined;

function loadCore() {
  core ??= import('./code-editor-core.js').catch((error: unknown) => {
    core = undefined;
    throw error;
  });
  return core;
}

type Loaded = CodeView & Pick<Core, 'CodeSearch'>;

/** Continue at the same place when the editor takes over from the plain text field. */
function takeOver(plain: HTMLTextAreaElement | null, { view }: CodeView) {
  if (!plain || plain !== document.activeElement) return;
  const { selectionStart: anchor, selectionEnd: head } = plain;
  view.dispatch({ selection: { anchor, head } });
  view.focus();
}

function useCodeView(
  options: Omit<CodeViewOptions, 'onSearch'>,
  plain: RefObject<HTMLTextAreaElement | null>,
) {
  const host = useRef<HTMLDivElement>(null);
  const popups = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<Loaded>();
  // A new object for each change renders the search again with the current matches.
  const [searching, setSearching] = useState<object>();
  const waiting = useRef<((view: CodeView) => void)[]>([]);
  const current = useRef<CodeView>(undefined);
  const all = {
    ...options,
    onSearch: (open: boolean) => setSearching(open ? {} : undefined),
  };
  const latest = useRef(all);

  useLayoutEffect(() => {
    latest.current = all;
    current.current?.update(all);
  });

  useEffect(() => {
    let active = true;
    loadCore().then(
      ({ createCodeView, CodeSearch }) => {
        if (!active) return;
        const view = createCodeView(host.current!, popups.current!, latest.current);
        current.current = view;
        takeOver(plain.current, view);
        setLoaded({ ...view, CodeSearch });
        for (const action of waiting.current.splice(0)) action(view);
      },
      // The plain text field remains and keeps working.
      () => undefined,
    );
    return () => {
      active = false;
      current.current?.destroy();
      current.current = undefined;
      setLoaded(undefined);
      setSearching(undefined);
    };
  }, [plain]);

  function act(action: (view: CodeView) => void) {
    if (current.current) action(current.current);
    else waiting.current.push(action);
  }
  return { host, popups, loaded, searching, act };
}

/** Show the way out to people who entered with the keyboard, until they start to type. */
function useKeyboardEntry() {
  const [entered, setEntered] = useState(false);
  return {
    'data-entered': entered || undefined,
    onKeyUp: (key: string) => setEntered(key === 'Tab'),
    onLeave: () => setEntered(false),
  };
}

export const CodeEditor = forwardRef<HTMLDivElement, CodeEditorProps>(function CodeEditor(
  {
    label,
    value,
    onValueChange,
    language,
    problems,
    completions,
    onSelectionChange,
    lineNumbers = true,
    wrap = false,
    tabSize = 2,
    insertSpaces = true,
    readOnly = false,
    placeholder,
    hint,
    error,
    variant = 'field',
    labels,
    actions,
    id,
    className,
    style,
    'aria-describedby': describedBy,
    onKeyUp,
    onBlur,
    ...props
  },
  ref,
) {
  const texts = useTexts('CodeEditor', codeEditorTexts, labels);
  const plain = useRef<HTMLTextAreaElement>(null);
  const messages = useFieldMessages({ 'aria-describedby': describedBy }, hint, error);
  const textId = id ?? messages.baseId;
  const labelId = textId + '-label';
  const keysId = textId + '-keys';
  const { onKeyUp: handleKey, onLeave, ...entry } = useKeyboardEntry();
  const failed = problems?.some(({ severity = 'error' }) => severity === 'error');
  const description = [messages.attributes['aria-describedby'], !readOnly && keysId];
  const describedByAll = description.filter(Boolean).join(' ');
  const invalid = messages.attributes['aria-invalid'] || failed ? 'true' : 'false';

  const attributes = useMemo(
    () => ({
      id: textId,
      'aria-labelledby': labelId,
      'aria-invalid': invalid,
      ...(describedByAll && { 'aria-describedby': describedByAll }),
      ...(readOnly && { 'aria-readonly': 'true', tabindex: '0' }),
    }),
    [textId, labelId, describedByAll, invalid, readOnly],
  );
  const appearance: ControlProps<'div'>['style'] = { ...style, '--s2g-code-tab-size': tabSize };
  const { host, popups, loaded, searching, act } = useCodeView(
    {
      ...{ value, language, problems, completions, onSelectionChange, lineNumbers, wrap },
      ...{ tabSize, insertSpaces, readOnly, placeholder, attributes, texts },
      onChange: (next) => onValueChange?.(next),
    },
    plain,
  );
  useImperativeHandle(actions, () => ({
    run: (command) => act((view) => view.run(command)),
    select: (range) => act((view) => view.select(range)),
  }));

  return (
    <div
      {...props}
      {...entry}
      ref={ref}
      className={classes('s2g-form-field s2g-code-editor', className)}
      style={appearance}
      data-variant={variant}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        handleKey(event.key);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        onLeave();
      }}
    >
      <label id={labelId} onClick={() => act((view) => view.run('focus'))}>
        {label}
      </label>
      <div className="s2g-code-frame">
        {loaded && searching && <loaded.CodeSearch view={loaded.view} texts={texts} />}
        <div className="s2g-code-host" ref={host} dir="ltr" />
        {!loaded && (
          <textarea
            ref={plain}
            className="s2g-code-plain"
            dir="ltr"
            id={textId}
            aria-labelledby={labelId}
            aria-describedby={describedByAll || undefined}
            aria-invalid={invalid === 'true' || undefined}
            value={value}
            onChange={(event) => onValueChange?.(event.currentTarget.value)}
            readOnly={readOnly}
            placeholder={placeholder}
            rows={value.split('\n').length}
            wrap={wrap ? 'soft' : 'off'}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
        )}
        {!readOnly && (
          <span className="s2g-code-keys" id={keysId}>
            {texts.keyboardHint}
          </span>
        )}
        <div popover="manual" className="s2g-code-popups" ref={popups} />
      </div>
      {messages.hint}
      {messages.error}
    </div>
  );
});
