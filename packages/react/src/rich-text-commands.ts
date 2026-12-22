import { autoJoin, baseKeymap, toggleMark } from 'prosemirror-commands';
import { closeHistory, history, redo, redoDepth, undo, undoDepth } from 'prosemirror-history';
import { keymap } from 'prosemirror-keymap';
import type { MarkType, NodeType, ResolvedPos } from 'prosemirror-model';
import {
  liftListItem,
  sinkListItem,
  splitListItem,
  wrapRangeInList,
} from 'prosemirror-schema-list';
import { TextSelection, type Command, type EditorState, type Transaction } from 'prosemirror-state';
import { findWrapping, liftTarget } from 'prosemirror-transform';
import { schema } from './rich-text-schema.js';

const { nodes, marks } = schema;

export type RichTextFormat = Record<
  | 'heading'
  | 'subheading'
  | 'bold'
  | 'italic'
  | 'link'
  | 'bulleted'
  | 'numbered'
  | 'quotation'
  | 'canBold'
  | 'canUndo'
  | 'canRedo',
  boolean
>;

function hasMark(state: EditorState, type: MarkType) {
  const { from, to, empty, $from } = state.selection;
  if (empty) return Boolean(type.isInSet(state.storedMarks ?? $from.marks()));
  let found = false;
  let all = true;
  state.doc.nodesBetween(from, to, (node, _, parent) => {
    if (!node.isText || !parent?.type.allowsMarkType(type)) return;
    found = true;
    all &&= Boolean(type.isInSet(node.marks));
  });
  return found && all;
}

function nearestList($pos: ResolvedPos) {
  for (let depth = $pos.depth; depth > 0; depth--) {
    const { type } = $pos.node(depth);
    if (type === nodes.bulleted || type === nodes.numbered) return { type, depth };
  }
}

function inQuotation($pos: ResolvedPos) {
  return $pos.depth > 0 && $pos.node(1).type === nodes.quotation;
}

export function linkAt($pos: ResolvedPos) {
  const { node, index } = $pos.parent.childBefore($pos.parentOffset);
  const mark = node && marks.link.isInSet(node.marks);
  if (!mark) return;
  let first = index;
  let last = index + 1;
  while (first > 0 && mark.isInSet($pos.parent.child(first - 1).marks)) first--;
  while (last < $pos.parent.childCount && mark.isInSet($pos.parent.child(last).marks)) last++;
  return {
    from: $pos.posAtIndex(first),
    to: $pos.posAtIndex(last),
    href: String(mark.attrs.href),
  };
}

// Selecting everything starts outside the first block. Use the text inside instead.
function insideText(state: EditorState) {
  const { $from, $to } = state.selection;
  if ($from.parent.inlineContent) return state;
  return state.apply(state.tr.setSelection(TextSelection.between($from, $to)));
}

export function readFormat(current: EditorState): RichTextFormat {
  const state = insideText(current);
  const { $from, from, to, empty } = state.selection;
  const block = $from.parent.type;
  const list = nearestList($from)?.type;
  return {
    heading: block === nodes.heading,
    subheading: block === nodes.subheading,
    bold: hasMark(state, marks.bold),
    italic: hasMark(state, marks.italic),
    link: empty ? Boolean(linkAt($from)) : state.doc.rangeHasMark(from, to, marks.link),
    bulleted: list === nodes.bulleted,
    numbered: list === nodes.numbered,
    quotation: inQuotation($from),
    canBold: toggleMark(marks.bold)(state),
    canUndo: undoDepth(state) > 0,
    canRedo: redoDepth(state) > 0,
  };
}

function outermostItemEnd($pos: ResolvedPos) {
  for (let depth = 1; depth <= $pos.depth; depth++) {
    if ($pos.node(depth).type === nodes.item) return $pos.end(depth);
  }
  return $pos.pos;
}

// A list item cannot stay without its first paragraph. Move everything after it out first.
function liftBlocks(tr: Transaction) {
  const starts: number[] = [];
  tr.doc.nodesBetween(tr.selection.from, outermostItemEnd(tr.selection.$to), (node, pos) => {
    if (node.isTextblock) starts.push(pos + 1);
  });
  const step = tr.mapping.maps.length;
  for (const start of starts.reverse()) {
    for (;;) {
      const range = tr.doc.resolve(tr.mapping.slice(step).map(start)).blockRange();
      const target = range && liftTarget(range);
      if (!range || target == null) break;
      tr.lift(range, target);
    }
  }
}

function toggleHeading(type: NodeType): Command {
  return (state, dispatch) => {
    const { tr } = state;
    const active = tr.selection.$from.parent.type === type;
    liftBlocks(tr);
    const { from, to } = tr.selection;
    tr.setBlockType(from, to, active ? nodes.paragraph : type);
    dispatch?.(tr.scrollIntoView());
    return true;
  };
}

function wrapSelection(tr: Transaction, wrap: (tr: Transaction) => boolean) {
  const { from, to } = tr.selection;
  tr.setBlockType(from, to, nodes.paragraph);
  if (wrap(tr)) return true;
  liftBlocks(tr);
  return wrap(tr);
}

function toggleList(type: NodeType): Command {
  const toggle: Command = (state, dispatch) => {
    const { $from, $to } = state.selection;
    const current = nearestList($from);
    if (current && current.depth <= $from.sharedDepth($to.pos)) {
      if (current.type === type) return liftListItem(nodes.item)(state, dispatch);
      dispatch?.(state.tr.setNodeMarkup($from.before(current.depth), type).scrollIntoView());
      return true;
    }
    const { tr } = state;
    const wrapped = wrapSelection(tr, ({ selection }) => {
      const range = selection.$from.blockRange(selection.$to);
      return Boolean(range && wrapRangeInList(tr, range, type));
    });
    if (wrapped) dispatch?.(tr.scrollIntoView());
    return wrapped;
  };
  return autoJoin(toggle, [type.name]);
}

const toggleQuotation: Command = (state, dispatch) => {
  const { tr } = state;
  const { $from, $to } = state.selection;
  if (inQuotation($from)) {
    const range = $from.blockRange($to, (node) => node.type === nodes.quotation);
    const target = range && liftTarget(range);
    if (range && target != null) tr.lift(range, target);
    else liftBlocks(tr);
    dispatch?.(tr.scrollIntoView());
    return true;
  }
  const wrapped = wrapSelection(tr, ({ selection }) => {
    const range = selection.$from.blockRange(selection.$to, (node) => node.type === nodes.doc);
    const wrapping = range && findWrapping(range, nodes.quotation);
    if (range && wrapping) tr.wrap(range, wrapping);
    return Boolean(wrapping);
  });
  if (wrapped) dispatch?.(tr.scrollIntoView());
  return wrapped;
};

const paragraph: Command = (state, dispatch) => {
  const { tr } = state;
  liftBlocks(tr);
  tr.setBlockType(tr.selection.from, tr.selection.to, nodes.paragraph);
  dispatch?.(tr.scrollIntoView());
  return true;
};

const lineBreak: Command = (state, dispatch) => {
  dispatch?.(state.tr.replaceSelectionWith(nodes.lineBreak.create()).scrollIntoView());
  return true;
};

const markOptions = { removeWhenPresent: false };

// Undo each format on its own, even right after typing or another format.
function format(command: Command): Command {
  return (state, dispatch, view) =>
    command(insideText(state), dispatch && ((tr) => dispatch(closeHistory(tr))), view);
}

export const commands = {
  heading: format(toggleHeading(nodes.heading)),
  subheading: format(toggleHeading(nodes.subheading)),
  bold: format(toggleMark(marks.bold, null, markOptions)),
  italic: format(toggleMark(marks.italic, null, markOptions)),
  bulleted: format(toggleList(nodes.bulleted)),
  numbered: format(toggleList(nodes.numbered)),
  quotation: format(toggleQuotation),
  undo,
  redo,
};

export const shortcuts = {
  heading: 'Mod-Alt-1',
  subheading: 'Mod-Alt-2',
  bold: 'Mod-b',
  italic: 'Mod-i',
  link: 'Mod-k',
  bulleted: 'Mod-Shift-8',
  numbered: 'Mod-Shift-7',
  quotation: 'Mod-Shift-9',
  undo: 'Mod-z',
  redo: 'Mod-Shift-z',
};

export type RichTextAction = keyof typeof shortcuts;

export function editingPlugins(editLink: () => void) {
  // Claim unavailable shortcuts too. An exhausted redo would otherwise fall back to Mod-z.
  const claim =
    (command: Command): Command =>
    (...args) => {
      command(...args);
      return true;
    };
  const actions = Object.entries(commands).map(([action, command]) => [
    shortcuts[action as RichTextAction],
    claim(command),
  ]);
  return [
    history(),
    keymap({
      ...Object.fromEntries(actions),
      [shortcuts.link]: () => {
        editLink();
        return true;
      },
      'Mod-y': claim(redo),
      'Mod-Alt-0': format(paragraph),
      'Shift-Enter': lineBreak,
      Enter: splitListItem(nodes.item),
      Tab: sinkListItem(nodes.item),
      'Shift-Tab': (state, dispatch) => {
        const list = nearestList(state.selection.$from);
        // Leave the editor from a top-level item instead of removing its list formatting.
        return Boolean(list && list.depth > 2) && liftListItem(nodes.item)(state, dispatch);
      },
    }),
    keymap(baseKeymap),
  ];
}
