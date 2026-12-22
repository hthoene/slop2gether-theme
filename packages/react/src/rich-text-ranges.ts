import { Plugin, PluginKey } from 'prosemirror-state';
import type { Node as TextNode } from 'prosemirror-model';
import { Decoration, DecorationSet } from 'prosemirror-view';
import { parseRichText } from './rich-text-schema.js';

export type RichTextRange = { from: number; to: number };
export type RichTextHighlight = RichTextRange & { active?: boolean };

type TextIndex = { text: string; positions: number[] };

function readBlock(block: TextNode, start: number) {
  const characters: string[] = [];
  const positions: number[] = [];
  const last = () => characters.at(-1) ?? '\n';
  const add = (character: string, position: number) => {
    characters.push(character);
    positions.push(position);
  };
  const trim = () => {
    if (last() !== ' ') return;
    characters.pop();
    positions.pop();
  };

  block.forEach((node, offset) => {
    if (!node.isText) {
      trim();
      return add('\n', start + offset);
    }
    for (const [i, character] of node.text!.split('').entries()) {
      if (!/[ \t\r\n\f]/.test(character)) add(character, start + offset + i);
      else if (last() !== ' ' && last() !== '\n') add(' ', start + offset + i);
    }
  });
  trim();
  return { text: characters.join(''), positions };
}

const indexes = new WeakMap<TextNode, TextIndex>();

// Match the text of the HTML value. It has no blank blocks and collapses white space.
function readIndex(doc: TextNode) {
  const known = indexes.get(doc);
  if (known) return known;
  const lines: string[] = [];
  const positions: number[] = [];
  doc.descendants((block, position) => {
    if (!block.isTextblock) return true;
    if (!block.textContent.trim()) return false;
    const line = readBlock(block, position + 1);
    if (lines.length) positions.push(position);
    lines.push(line.text);
    for (const place of line.positions) positions.push(place);
    return false;
  });
  const index = { text: lines.join('\n'), positions };
  indexes.set(doc, index);
  return index;
}

export function richTextToText(value: string) {
  return readIndex(parseRichText(value)).text;
}

export function toDocument(doc: TextNode, { from, to }: RichTextRange) {
  const { positions } = readIndex(doc);
  if (from < 0 || to <= from || to > positions.length) return;
  return { from: positions[from], to: positions[to - 1] + 1 };
}

export function fromDocument(doc: TextNode, { from, to }: RichTextRange): RichTextRange {
  const { positions } = readIndex(doc);
  const before = (end: number) => positions.filter((position) => position < end).length;
  return { from: before(from), to: before(to) };
}

const highlights = new PluginKey<DecorationSet>('highlights');

export const refreshHighlights = [highlights, true] as const;

export function highlightPlugin(read: () => readonly RichTextHighlight[] | undefined) {
  function decorate(doc: TextNode) {
    const marks = (read() ?? []).flatMap((highlight) => {
      const range = toDocument(doc, highlight);
      const attributes = { nodeName: 'mark', 'data-active': String(Boolean(highlight.active)) };
      return range ? [Decoration.inline(range.from, range.to, attributes)] : [];
    });
    return DecorationSet.create(doc, marks);
  }
  return new Plugin<DecorationSet>({
    key: highlights,
    state: {
      init: (_, { doc }) => decorate(doc),
      apply: (transaction, marks) =>
        transaction.getMeta(highlights)
          ? decorate(transaction.doc)
          : marks.map(transaction.mapping, transaction.doc),
    },
    props: { decorations: (state) => highlights.getState(state) },
  });
}
