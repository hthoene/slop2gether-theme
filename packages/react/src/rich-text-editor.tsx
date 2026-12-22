'use client';

import { EditorState, Plugin } from 'prosemirror-state';
import { Decoration, DecorationSet, EditorView } from 'prosemirror-view';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { classes, type ControlProps } from './control.js';
import { useFieldMessages, type FieldErrors } from './field-messages.js';
import {
  commands,
  editingPlugins,
  readFormat,
  shortcuts,
  type RichTextAction,
  type RichTextFormat,
} from './rich-text-commands.js';
import { useEditorActions, type RichTextEditorActions } from './rich-text-actions.js';
import { useCaretMargins, useKeyboardDock } from './rich-text-dock.js';
import { linkRangePlugin, useLinkEditor, type LinkLabels } from './rich-text-link.js';
import { listsFromPaste } from './rich-text-paste.js';
import { highlightPlugin, refreshHighlights, type RichTextHighlight } from './rich-text-ranges.js';
import { completeHref, formatRichText, parseRichText, schema } from './rich-text-schema.js';
import { Toolbar, type ToolbarGroup } from './toolbar.js';
import { keyboardShortcutTexts } from './keyboard-shortcut.js';
import { useTexts } from './language.js';
import { keyCap, type KeyLabels } from './shortcut-hint.js';

export { richTextToText } from './rich-text-ranges.js';
export type { RichTextRange, RichTextHighlight } from './rich-text-ranges.js';
export type { RichTextEditorActions } from './rich-text-actions.js';

export type RichTextEditorLabels = Record<RichTextAction, string> &
  LinkLabels & {
    toolbar: string;
    textStyle: string;
    emphasis: string;
    blocks: string;
    history: string;
  };

export const richTextEditorTexts: RichTextEditorLabels = {
  toolbar: 'Formatting',
  textStyle: 'Text style',
  heading: 'Heading',
  subheading: 'Subheading',
  emphasis: 'Emphasis and links',
  bold: 'Bold',
  italic: 'Italic',
  link: 'Link',
  blocks: 'Lists and quotation',
  bulleted: 'Bulleted list',
  numbered: 'Numbered list',
  quotation: 'Quotation',
  history: 'History',
  undo: 'Undo',
  redo: 'Redo',
  linkAddress: 'Link address',
  linkText: 'Text (optional)',
  addLink: 'Add link',
  saveLink: 'Save link',
  openLink: 'Open link',
  removeLink: 'Remove link',
  invalidLink: 'Enter a web address such as example.com or an email address.',
};

const icons: Record<RichTextAction, string> = {
  heading: 'M4 5v14M13 5v14M4 12h9M17 11l3-2v10',
  subheading: 'M4 5v14M13 5v14M4 12h9M17 11.5c0-3 4.5-3 4.5 0 0 2.5-4.5 4-4.5 7.5h4.5',
  bold: 'M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z',
  italic: 'M10 4h8M6 20h8M14 4l-4 16',
  link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
  bulleted: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01',
  numbered: 'M10 6h11M10 12h11M10 18h11M3 5l2-1v6M3 15c0-2 3-2 3 0 0 1.5-3 2.5-3 5h3',
  quotation: 'M10 7H4v6h6V7c0 5-1 8-5 10M20 7h-6v6h6V7c0 5-1 8-5 10',
  undo: 'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3',
  redo: 'M16 4l5 5-5 5M21 9H10a6 6 0 0 0 0 12h3',
};

const groups: { id: 'textStyle' | 'emphasis' | 'blocks' | 'history'; items: RichTextAction[] }[] = [
  { id: 'textStyle', items: ['heading', 'subheading'] },
  { id: 'emphasis', items: ['bold', 'italic', 'link'] },
  { id: 'blocks', items: ['bulleted', 'numbered', 'quotation'] },
  { id: 'history', items: ['undo', 'redo'] },
];

export type RichTextEditorProps = Omit<
  ControlProps<'div'>,
  'children' | 'defaultValue' | 'dangerouslySetInnerHTML' | 'placeholder'
> & {
  label: string;
  value: string;
  onValueChange?: (value: string) => void;
  labels?: Partial<RichTextEditorLabels>;
  placeholder?: string;
  hint?: string;
  error?: FieldErrors;
  readOnly?: boolean;
  disabled?: boolean;
  required?: boolean;
  variant?: 'field' | 'page';
  heading?: ReactNode;
  highlights?: readonly RichTextHighlight[];
  actions?: Ref<RichTextEditorActions>;
};

type EditorOptions = Pick<
  RichTextEditorProps,
  'value' | 'onValueChange' | 'placeholder' | 'highlights'
> & {
  editable: boolean;
  disabled: boolean;
  bar: RefObject<HTMLDivElement | null>;
};

function shortcutText(action: RichTextAction, apple: boolean, keyCaps: KeyLabels) {
  const keys = shortcuts[action]
    .split('-')
    .map((key) => (key.length === 1 ? key.toUpperCase() : key));
  if (!apple) {
    return keys.map((key) => keyCap(key === 'Mod' ? 'Ctrl' : key, keyCaps)).join('+');
  }
  const symbols: Record<string, string> = { Mod: '⌘', Alt: '⌥', Shift: '⇧' };
  return keys.map((key) => symbols[key] ?? key).join('');
}

function placeholderPlugin(read: () => string | undefined) {
  return new Plugin({
    props: {
      decorations({ doc }) {
        const placeholder = read();
        const first = doc.firstChild!;
        if (
          !placeholder ||
          doc.childCount > 1 ||
          first.type !== schema.nodes.paragraph ||
          first.content.size
        )
          return null;
        const empty = Decoration.node(0, first.nodeSize, { 'data-placeholder': placeholder });
        return DecorationSet.create(doc, [empty]);
      },
    },
  });
}

// Pasting an address over selected text links the text.
function pasteLink(view: EditorView, event: ClipboardEvent) {
  const { from, to, empty } = view.state.selection;
  const text = event.clipboardData?.getData('text/plain').trim() ?? '';
  if (empty || !/^https?:\/\/\S+$/i.test(text)) return false;
  const href = completeHref(text);
  if (!href) return false;
  view.dispatch(view.state.tr.addMark(from, to, schema.marks.link.create({ href })));
  return true;
}

// A disabled editor keeps its links readable without making them reachable.
const lockedLinks = {
  link() {
    const dom = document.createElement('a');
    dom.setAttribute('role', 'link');
    dom.setAttribute('aria-disabled', 'true');
    return { dom };
  },
};

const sameFormat = (a: RichTextFormat | undefined, b: RichTextFormat) =>
  a && (Object.keys(b) as (keyof RichTextFormat)[]).every((key) => a[key] === b[key]);

function useEditor(
  { value, editable, disabled, bar, ...options }: EditorOptions,
  view: RefObject<EditorView | null>,
  editLink: () => void,
) {
  const textbox = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<RichTextFormat>();
  const { placeholder, highlights } = options;
  const latest = useRef({ ...options, editable, disabled, editLink });
  const current = useRef(value);
  const margins = useCaretMargins(bar);

  function createState(html: string) {
    const plugins = [
      ...editingPlugins(() => latest.current.editLink()),
      linkRangePlugin(),
      highlightPlugin(() => latest.current.highlights),
      placeholderPlugin(() => latest.current.placeholder),
    ];
    return EditorState.create({ doc: parseRichText(html), plugins });
  }
  function readState(state: EditorState) {
    const next = readFormat(state);
    setFormat((previous) => (sameFormat(previous, next) ? previous : next));
  }

  useLayoutEffect(() => {
    latest.current = { ...options, editable, disabled, editLink };
  });

  useLayoutEffect(() => {
    const editor = new EditorView(
      { mount: textbox.current! },
      {
        ...margins,
        state: createState(current.current),
        editable: () => latest.current.editable,
        markViews: latest.current.disabled ? lockedLinks : {},
        handlePaste: pasteLink,
        transformPastedHTML: listsFromPaste,
        dispatchTransaction(transaction) {
          const state = editor.state.apply(transaction);
          editor.updateState(state);
          readState(state);
          if (!transaction.docChanged) return;
          const html = formatRichText(state.doc);
          if (html === current.current) return;
          current.current = html;
          latest.current.onValueChange?.(html);
        },
      },
    );
    view.current = editor;
    readState(editor.state);
    return () => {
      view.current = null;
      editor.destroy();
    };
    // The view reads later props through refs.
  }, []);

  useLayoutEffect(() => {
    view.current?.setProps({ markViews: disabled ? lockedLinks : {} });
  }, [view, editable, disabled, placeholder]);

  useLayoutEffect(() => {
    if (value === current.current) return;
    current.current = value;
    const state = createState(value);
    view.current!.updateState(state);
    readState(state);
  }, [value]);

  useLayoutEffect(() => {
    const { state, dispatch } = view.current!;
    dispatch(state.tr.setMeta(...refreshHighlights));
  }, [view, highlights]);

  return { textbox, format };
}

function useApplePlatform() {
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(/^(Mac|iP)/.test(navigator.platform)), []);
  return apple;
}

export const RichTextEditor = forwardRef<HTMLDivElement, RichTextEditorProps>(
  function RichTextEditor(
    {
      label,
      value,
      onValueChange,
      labels,
      placeholder,
      hint,
      error,
      readOnly = false,
      disabled = false,
      required,
      variant = 'field',
      heading,
      highlights,
      actions,
      id,
      className,
      'aria-describedby': describedBy,
      ...props
    },
    ref,
  ) {
    const text = useTexts('RichTextEditor', richTextEditorTexts, labels);
    const { keyCaps } = useTexts('KeyboardShortcut', keyboardShortcutTexts);
    const root = useRef<HTMLDivElement>(null);
    const bar = useRef<HTMLDivElement>(null);
    const view = useRef<EditorView>(null);
    const apple = useApplePlatform();
    const messages = useFieldMessages({ 'aria-describedby': describedBy }, hint, error);
    const textId = id ?? messages.baseId;
    const editable = !readOnly && !disabled;
    const link = useLinkEditor(view, text);
    const { textbox, format } = useEditor(
      { value, onValueChange, placeholder, highlights, editable, disabled, bar },
      view,
      link.edit,
    );
    useKeyboardDock(root, bar, view, editable);
    useEditorActions(actions, view, bar);
    useImperativeHandle(ref, () => textbox.current!, [textbox]);

    function run(action: RichTextAction, fromKeyboard: boolean) {
      const editor = view.current!;
      if (action === 'link') return link.edit();
      commands[action](editor.state, editor.dispatch, editor);
      // Keep keyboard focus in the toolbar so several formats can follow each other.
      if (!fromKeyboard) editor.focus();
    }

    function toolbarItem(action: RichTextAction): ToolbarGroup['items'][number] {
      const isHistory = action === 'undo' || action === 'redo';
      const available = { bold: format?.canBold, undo: format?.canUndo, redo: format?.canRedo };
      return {
        id: action,
        label: text[action],
        shortcut: shortcutText(action, apple, keyCaps),
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d={icons[action]} />
          </svg>
        ),
        iconOnly: true,
        pressed: isHistory ? undefined : Boolean(format?.[action]),
        disabled: disabled || (action in available && !available[action as keyof typeof available]),
        onClick: (event) => run(action, event.detail === 0),
      };
    }

    return (
      <div
        {...props}
        ref={root}
        className={classes('s2g-form-field s2g-rich-text-editor', className)}
        data-variant={variant}
      >
        <label id={textId + '-label'} onClick={() => !disabled && textbox.current!.focus()}>
          {label}
        </label>
        <div className="s2g-rich-text-frame">
          {!readOnly && (
            <div className="s2g-rich-text-toolbar">
              <Toolbar
                ref={bar}
                label={text.toolbar}
                aria-controls={textId}
                groups={groups.map((group) => ({
                  id: group.id,
                  label: text[group.id],
                  items: group.items.map(toolbarItem),
                }))}
                // Keep the selection and the on-screen keyboard when a button is pressed.
                onMouseDown={(event) => event.preventDefault()}
              />
            </div>
          )}
          <div className="s2g-rich-text-content">
            {heading && <div className="s2g-rich-text-heading">{heading}</div>}
            <div
              ref={textbox}
              id={textId}
              className="s2g-prose"
              role="textbox"
              aria-multiline="true"
              aria-labelledby={textId + '-label'}
              {...messages.attributes}
              aria-placeholder={placeholder}
              aria-readonly={readOnly || undefined}
              aria-disabled={disabled || undefined}
              aria-required={required}
              tabIndex={disabled ? undefined : 0}
              onKeyDown={(event) => {
                if (event.key !== 'F10' || !event.altKey || !editable) return;
                event.preventDefault();
                bar.current!.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
              }}
            />
          </div>
        </div>
        {messages.hint}
        {messages.error}
        {link.panel}
      </div>
    );
  },
);
