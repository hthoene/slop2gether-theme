import { closeHistory, undo } from 'prosemirror-history';
import { TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import { useImperativeHandle, type Ref, type RefObject } from 'react';
import { toolbarInsets } from './rich-text-dock.js';
import { fromDocument, toDocument, type RichTextRange } from './rich-text-ranges.js';

export type RichTextEditorActions = {
  getSelection: () => RichTextRange;
  select: (range: RichTextRange) => void;
  reveal: (range: RichTextRange) => void;
  replace: (ranges: readonly RichTextRange[], text: string) => void;
  undo: () => void;
};

function visibleArea(element: Element) {
  const viewport = window.visualViewport;
  if (element !== document.scrollingElement) return element.getBoundingClientRect();
  const top = viewport?.offsetTop ?? 0;
  return { top, bottom: top + (viewport?.height ?? window.innerHeight) };
}

// ProseMirror only scrolls to the caret of a focused editor. A search field keeps the focus.
function reveal(view: EditorView, bar: HTMLElement | null, range: RichTextRange) {
  const target = toDocument(view.state.doc, range);
  if (!target) return;
  const inset = toolbarInsets(bar);
  let { top, bottom } = view.coordsAtPos(target.from);
  for (let area = view.dom.parentElement; area; area = area.parentElement) {
    const scrollable = /auto|scroll/.test(getComputedStyle(area).overflowY);
    if (!scrollable && area !== document.scrollingElement) continue;
    const visible = visibleArea(area);
    const start = visible.top + inset.top;
    const end = visible.bottom - inset.bottom;
    if (top >= start && bottom <= end) continue;
    const before = area.scrollTop;
    area.scrollBy({ top: top - start - (end - start) / 3, behavior: 'instant' });
    top -= area.scrollTop - before;
    bottom -= area.scrollTop - before;
  }
}

function select(view: EditorView, range: RichTextRange) {
  const target = toDocument(view.state.doc, range);
  view.focus();
  if (!target) return;
  const selection = TextSelection.create(view.state.doc, target.from, target.to);
  view.dispatch(view.state.tr.setSelection(selection).scrollIntoView());
}

function replace(view: EditorView, ranges: readonly RichTextRange[], text: string) {
  const { doc, schema } = view.state;
  const tr = closeHistory(view.state.tr);
  const targets = ranges.flatMap((range) => toDocument(doc, range) ?? []);
  // Start at the end so the earlier positions stay valid.
  for (const { from, to } of targets.sort((a, b) => b.from - a.from)) {
    if (text) tr.replaceWith(from, to, schema.text(text, tr.doc.nodeAt(from)!.marks));
    else tr.delete(from, to);
  }
  if (tr.docChanged) view.dispatch(tr);
}

export function useEditorActions(
  ref: Ref<RichTextEditorActions> | undefined,
  view: RefObject<EditorView | null>,
  bar: RefObject<HTMLElement | null>,
) {
  useImperativeHandle(
    ref,
    () => ({
      getSelection: () => fromDocument(view.current!.state.doc, view.current!.state.selection),
      select: (range) => select(view.current!, range),
      reveal: (range) => reveal(view.current!, bar.current, range),
      replace: (ranges, text) => replace(view.current!, ranges, text),
      undo: () => void undo(view.current!.state, view.current!.dispatch),
    }),
    [view, bar],
  );
}
