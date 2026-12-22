import {
  DOMParser,
  DOMSerializer,
  Schema,
  type Mark,
  type Node as TextNode,
} from 'prosemirror-model';

const safeProtocols = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export function safeHref(source: string) {
  // Browsers ignore control characters in a scheme. Remove them before checking it.
  const href = source.replace(/\p{Cc}/gu, '').trim();
  if (!href) return null;
  try {
    const { protocol } = new URL(href, 'https://relative.invalid');
    return safeProtocols.has(protocol) ? href : null;
  } catch {
    return null;
  }
}

export function completeHref(input: string) {
  const text = input.trim();
  if (/^[^\s:/?#@]+@[^\s:/?#@]+\.[^\s:/?#@]+$/.test(text)) return safeHref('mailto:' + text);
  if (/^(?:[\p{L}\p{N}-]+\.)+\p{L}{2,}(?::\d+)?(?:[/?#]|$)/u.test(text))
    return safeHref('https://' + text);
  if (/^(?:[a-z][a-z\d+.-]*:|[/?#]|\.{1,2}\/)/i.test(text)) return safeHref(text);
  return null;
}

const isStrong = (mark: Mark) => mark.type.name === 'bold';
const isEmphasis = (mark: Mark) => mark.type.name === 'italic';

export const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: {
      group: 'block flow',
      content: 'inline*',
      parseDOM: [{ tag: 'p' }],
      toDOM: () => ['p', 0],
    },
    heading: {
      group: 'block',
      content: 'inline*',
      marks: 'italic link',
      defining: true,
      parseDOM: [{ tag: 'h1' }, { tag: 'h2' }],
      toDOM: () => ['h2', 0],
    },
    subheading: {
      group: 'block',
      content: 'inline*',
      marks: 'italic link',
      defining: true,
      parseDOM: ['h3', 'h4', 'h5', 'h6'].map((tag) => ({ tag })),
      toDOM: () => ['h3', 0],
    },
    quotation: {
      group: 'block',
      content: 'flow+',
      defining: true,
      parseDOM: [{ tag: 'blockquote' }],
      toDOM: () => ['blockquote', 0],
    },
    bulleted: {
      group: 'block flow',
      content: 'item+',
      parseDOM: [{ tag: 'ul' }],
      toDOM: () => ['ul', 0],
    },
    numbered: {
      group: 'block flow',
      content: 'item+',
      attrs: { start: { default: 1, validate: 'number' } },
      parseDOM: [{ tag: 'ol', getAttrs: (list) => ({ start: (list as HTMLOListElement).start }) }],
      toDOM: ({ attrs }) => ['ol', attrs.start === 1 ? {} : { start: Number(attrs.start) }, 0],
    },
    item: {
      content: 'paragraph flow*',
      defining: true,
      parseDOM: [{ tag: 'li' }],
      toDOM: () => ['li', 0],
    },
    text: { group: 'inline' },
    lineBreak: {
      group: 'inline',
      inline: true,
      selectable: false,
      parseDOM: [{ tag: 'br' }],
      toDOM: () => ['br'],
      leafText: () => '\n',
    },
  },
  marks: {
    link: {
      attrs: { href: { validate: 'string' } },
      inclusive: false,
      parseDOM: [
        {
          tag: 'a[href]',
          getAttrs(link) {
            const href = safeHref(link.getAttribute('href')!);
            return href === null ? false : { href };
          },
        },
      ],
      toDOM: ({ attrs }) => ['a', { href: safeHref(String(attrs.href)) ?? '#' }, 0],
    },
    italic: {
      parseDOM: [
        { tag: 'i' },
        { tag: 'em' },
        { style: 'font-style=italic' },
        { style: 'font-style=normal', clearMark: isEmphasis },
      ],
      toDOM: () => ['em', 0],
    },
    bold: {
      parseDOM: [
        { tag: 'strong' },
        // Some editors wrap everything they copy in <b style="font-weight: normal">.
        {
          tag: 'b',
          getAttrs: (node) => (/^(normal|400)$/.test(node.style.fontWeight) ? false : null),
        },
        { style: 'font-weight=400', clearMark: isStrong },
        { style: 'font-weight=normal', clearMark: isStrong },
        {
          style: 'font-weight',
          getAttrs: (weight) => (/^(bold(er)?|[6-9]\d\d)$/.test(weight) ? null : false),
        },
      ],
      toDOM: () => ['strong', 0],
    },
  },
});

const parser = DOMParser.fromSchema(schema);
const serializer = DOMSerializer.fromSchema(schema);

export function parseRichText(html: string) {
  // The parsed document stays detached, so its scripts, images and handlers never load or run.
  return parser.parse(new window.DOMParser().parseFromString(html, 'text/html').body);
}

export function formatRichText(doc: TextNode) {
  const output = document.implementation.createHTMLDocument().createElement('div');
  serializer.serializeFragment(doc.content, { document: output.ownerDocument }, output);
  const blocks = output.querySelectorAll('p, h2, h3, li, ul, ol, blockquote');
  for (const block of Array.from(blocks).reverse()) {
    if (!block.textContent?.trim()) block.remove();
  }
  for (const paragraph of output.querySelectorAll('li > p:first-child')) {
    const siblings = Array.from(paragraph.parentElement!.children);
    if (siblings.filter((node) => node.localName === 'p').length === 1)
      paragraph.replaceWith(...paragraph.childNodes);
  }
  return output.innerHTML;
}
