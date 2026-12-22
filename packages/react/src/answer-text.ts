/** Inline content of an answer. HTML in the text stays text. */
export type AnswerInline =
  | string
  | { type: 'strong' | 'em'; content: AnswerInline[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; content: AnswerInline[] }
  | { type: 'cited'; source: string; content: AnswerInline[] };

export type AnswerBlock =
  | { type: 'paragraph'; content: AnswerInline[] }
  | { type: 'heading'; level: number; content: AnswerInline[] }
  | { type: 'list'; start?: number; items: AnswerBlock[][] }
  | { type: 'quote'; blocks: AnswerBlock[] }
  | { type: 'code'; language: string; text: string }
  | {
      type: 'table';
      head: AnswerInline[][];
      rows: AnswerInline[][][];
      align: (undefined | 'center' | 'end')[];
      /** Shares of the table width, taken from the first lines so that later rows keep them. */
      widths: number[];
    }
  | { type: 'rule' };

type Parsed = { node?: AnswerInline; end: number };

const safeLink = /^(https?:|mailto:|#)/i;

/** Text nested deeper than this stays as it is, so that no answer can exhaust the stack. */
const deepest = 24;

function linkNode(label: string, target: string, depth: number): AnswerInline[] {
  const content = parseInline(label, false, depth);
  if (target.startsWith('source:')) return [{ type: 'cited', source: target.slice(7), content }];
  return safeLink.test(target) ? [{ type: 'link', href: target, content }] : content;
}

function closing(text: string, from: number, [start, end]: string) {
  let depth = 0;
  for (let index = from; index < text.length; index++) {
    if (text[index] === '\\') index++;
    else if (text[index] === start) depth++;
    else if (text[index] === end && --depth === 0) return index;
  }
  return -1;
}

function readLink(
  text: string,
  from: number,
  open: boolean,
  depth: number,
): { nodes: AnswerInline[]; end: number } {
  const label = closing(text, from, '[]');
  if (label < 0) {
    // The rest of the label has not arrived. Show it as plain text until the target is known.
    if (open) return { nodes: parseInline(text.slice(from + 1), open, depth), end: text.length };
    return { nodes: ['['], end: from + 1 };
  }
  const inner = text.slice(from + 1, label);
  if (text[label + 1] === '(') {
    const end = closing(text, label + 1, '()');
    if (end > 0) {
      const target = text.slice(label + 2, end).trim();
      return { nodes: linkNode(inner, target, depth), end: end + 1 };
    }
    if (open) return { nodes: parseInline(inner, false, depth), end: text.length };
  }
  if (open && label === text.length - 1)
    return { nodes: parseInline(inner, false, depth), end: text.length };
  return { nodes: ['[', ...parseInline(inner, false, depth), ']'], end: label + 1 };
}

function readCode(text: string, from: number, open: boolean): Parsed {
  const fence = /^`+/.exec(text.slice(from))![0];
  const start = from + fence.length;
  const end = text.indexOf(fence, start);
  if (end >= 0) {
    return { node: { type: 'code', text: text.slice(start, end) }, end: end + fence.length };
  }
  if (!open) return { node: fence, end: start };
  const rest = text.slice(start);
  return { node: rest ? { type: 'code', text: rest } : undefined, end: text.length };
}

const word = /[\p{L}\p{N}]/u;

function closingMark(text: string, mark: string, from: number) {
  let end = text.indexOf(mark, from);
  while (end >= 0) {
    const before = text[end - 1];
    const after = text[end + mark.length] ?? '';
    const longer = mark.length === 1 && (after === mark || before === mark);
    if (/\S/.test(before) && !longer && !(mark[0] === '_' && word.test(after))) return end;
    end = text.indexOf(mark, end + mark.length + (longer ? 1 : 0));
  }
  return -1;
}

function readEmphasis(text: string, from: number, open: boolean, depth: number): Parsed {
  const mark = text[from + 1] === text[from] ? text[from].repeat(2) : text[from];
  const start = from + mark.length;
  const next = text[start];
  const literal = { node: mark, end: start };
  if (next === undefined) return open ? { end: start } : literal;
  if (/\s/.test(next) || (mark[0] === '_' && word.test(text[from - 1] ?? ''))) return literal;
  const end = closingMark(text, mark, start);
  if (end < 0 && !open) return literal;
  // Drop the first half of a closing mark that is still arriving.
  const inner = end < 0 ? text.slice(start).replace(/[*_]$/, '') : text.slice(start, end);
  const type = mark.length === 2 ? 'strong' : 'em';
  return {
    node: { type, content: parseInline(inner, end < 0, depth) },
    end: end < 0 ? text.length : end + mark.length,
  };
}

/** With `open`, unfinished marks at the end count as closed and unfinished links as text. */
function parseInline(text: string, open: boolean, depth = 0): AnswerInline[] {
  if (depth > deepest) return [text];
  const nodes: AnswerInline[] = [];
  function add(node?: AnswerInline) {
    const last = nodes.at(-1);
    if (typeof node === 'string' && typeof last === 'string') nodes[nodes.length - 1] = last + node;
    else if (node) nodes.push(node);
  }
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === '\\' && /[\\`*_[\](){}#+\-.!|>~]/.test(text[index + 1] ?? '')) {
      add(text[index + 1]);
      index += 2;
    } else if (char === '[') {
      const link = readLink(text, index, open, depth + 1);
      link.nodes.forEach(add);
      index = link.end;
    } else if (char === '`' || char === '*' || char === '_') {
      const read = char === '`' ? readCode : readEmphasis;
      const part = read(text, index, open, depth + 1);
      add(part.node);
      index = part.end;
    } else {
      const plain = /^[^\\[`*_]+/.exec(text.slice(index))?.[0] ?? char;
      add(plain);
      index += plain.length;
    }
  }
  return nodes;
}

const fence = /^\s{0,3}(`{3,}|~{3,})\s*([^`]*)$/;
const heading = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*$/;
const item = /^(\s*)([-*+]|\d{1,9}[.)])(\s+)(.*)$/;
const rule = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const quote = /^\s{0,3}>\s?/;
const delimiter = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
/** Last lines that can still turn into something else. */
const undecided = /^\s*([-*+_=]{1,3}|#{1,6}|\d{1,9}[.)]?|`{1,2}|~{1,2}|`{3,}.*|~{3,}.*|\|.*)\s*$/;

function cells(line: string) {
  const parts = line
    .trim()
    .replace(/^\|/, '')
    .split(/(?<!\\)\|/);
  if (!parts.at(-1)?.trim()) parts.pop();
  return parts.map((part) => part.trim());
}

function shares(rows: string[][], columns: number) {
  return Array.from({ length: columns }, (_, column) => {
    const texts = rows.map((row) => (row[column] ?? '').replace(/\]\([^)]*\)|[*_`[\]]/g, ''));
    const longestWord = Math.max(
      ...texts.flatMap((text) => text.split(/\s+/)).map((w) => w.length),
    );
    // Later rows often have longer words, but rarely longer numbers.
    const least = /\p{L}/u.test(texts.at(-1)!) ? 8 : 5;
    return Math.max(
      least,
      longestWord + 1,
      Math.min(28, Math.max(...texts.map((text) => text.length))),
    );
  });
}

function table(lines: string[], open: boolean): AnswerBlock | undefined {
  const head = cells(lines[0]);
  const align = cells(lines[1]).map((mark) => {
    if (!mark.endsWith(':')) return undefined;
    return mark.startsWith(':') ? ('center' as const) : ('end' as const);
  });
  const rows = lines.slice(2).map(cells);
  // The first row sets the column widths, so wait for it.
  if (open && !rows.length) return;
  const inline = (row: string[]) => head.map((_, index) => parseInline(row[index] ?? '', false));
  return {
    type: 'table',
    head: inline(head),
    rows: rows.map(inline),
    align,
    widths: shares([head, ...rows.slice(0, 1)], head.length),
  };
}

type Reader = { lines: string[]; index: number; open: boolean; depth: number };

const isOpen = ({ lines, index, open }: Reader) => open && index >= lines.length;

function readFence(reader: Reader, mark: RegExpExecArray): AnswerBlock {
  const { lines } = reader;
  const text: string[] = [];
  reader.index++;
  while (reader.index < lines.length) {
    const line = lines[reader.index++];
    if (line.trim().startsWith(mark[1]) && !line.trim().slice(mark[1].length).trim()) break;
    text.push(line);
  }
  return { type: 'code', language: mark[2].trim().split(/\s/)[0], text: text.join('\n') };
}

function readList(reader: Reader, first: RegExpExecArray): AnswerBlock {
  const { lines } = reader;
  const ordered = /\d/.test(first[2]);
  const depth = first[1].length;
  const items: string[][] = [];
  while (reader.index < lines.length) {
    const line = lines[reader.index];
    const mark = item.exec(line);
    const next = lines[reader.index + 1];
    if (mark && mark[1].length <= depth + 1) {
      if (/\d/.test(mark[2]) !== ordered || rule.test(line)) break;
      items.push([mark[4]]);
    } else if (!line.trim()) {
      const further = item.exec(next ?? '');
      if (!further && !/^\s{2,}\S/.test(next ?? '')) break;
      items.at(-1)!.push('');
    } else if (/^\s{2,}/.test(line)) {
      items.at(-1)!.push(line.replace(new RegExp(`^\\s{1,${depth + first[2].length + 1}}`), ''));
    } else if (heading.test(line) || fence.test(line) || quote.test(line)) {
      break;
    } else {
      items.at(-1)!.push(line);
    }
    reader.index++;
  }
  const open = isOpen(reader);
  return {
    type: 'list',
    start: ordered ? Number.parseInt(first[2], 10) : undefined,
    items: items.map((item, index) =>
      parseLines(item, open && index === items.length - 1, reader.depth + 1),
    ),
  };
}

function readWhile(reader: Reader, matches: (line: string) => boolean) {
  const start = reader.index;
  while (reader.index < reader.lines.length && matches(reader.lines[reader.index])) reader.index++;
  return reader.lines.slice(start, reader.index);
}

const startsBlock = (line: string) =>
  !line.trim() ||
  [fence, heading, item, rule, quote].some((pattern) => pattern.test(line)) ||
  /^\s*\|/.test(line);

function readBlock(reader: Reader): AnswerBlock | undefined {
  const { lines } = reader;
  const line = lines[reader.index];
  const code = fence.exec(line);
  if (code) return readFence(reader, code);
  const title = heading.exec(line);
  if (title) {
    reader.index++;
    return {
      type: 'heading',
      level: title[1].length,
      content: parseInline(title[2], isOpen(reader)),
    };
  }
  if (rule.test(line)) {
    reader.index++;
    return { type: 'rule' };
  }
  const list = item.exec(line);
  if (list) return readList(reader, list);
  if (quote.test(line)) {
    const quoted = readWhile(reader, (next) => quote.test(next));
    const inner = quoted.map((next) => next.replace(quote, ''));
    return { type: 'quote', blocks: parseLines(inner, isOpen(reader), reader.depth + 1) };
  }
  if (line.includes('|') && delimiter.test(lines[reader.index + 1] ?? '')) {
    const rows = readWhile(reader, (next) => Boolean(next.trim()) && next.includes('|'));
    return table(rows, isOpen(reader));
  }
  const text = [line, ...(reader.index++, readWhile(reader, (next) => !startsBlock(next)))];
  // A lone table heading waits for the line that confirms it.
  if (isOpen(reader) && text.length === 1 && /^\s*\|/.test(line)) return;
  return {
    type: 'paragraph',
    content: parseInline(text.map((part) => part.trim()).join('\n'), isOpen(reader)),
  };
}

function parseLines(lines: string[], open: boolean, depth = 0): AnswerBlock[] {
  if (depth > deepest) return [{ type: 'paragraph', content: [lines.join('\n')] }];
  const reader = { lines, index: 0, open, depth };
  const blocks: AnswerBlock[] = [];
  while (reader.index < lines.length) {
    if (!lines[reader.index].trim()) {
      reader.index++;
      continue;
    }
    const block = readBlock(reader);
    if (block) blocks.push(block);
  }
  return blocks;
}

/** Read Markdown as blocks. With `open`, the text may stop anywhere and still render cleanly. */
export function parseAnswer(text: string, open = false): AnswerBlock[] {
  const lines = text.split(/\r\n?|\n/);
  if (open && undecided.test(lines.at(-1)!)) lines.pop();
  // Without trailing blank lines the last block still counts as unfinished.
  while (open && lines.length && !lines.at(-1)!.trim()) lines.pop();
  return parseLines(lines, open);
}

function inlineText(content: readonly AnswerInline[]): string {
  return content
    .map((node) => {
      if (typeof node === 'string') return node;
      return node.type === 'code' ? node.text : inlineText(node.content);
    })
    .join('');
}

export type AnswerSummaries = {
  table: (rows: number, columns: number) => string;
  code: (lines: number) => string;
};

/** The answer as plain sentences. Tables and code are only named, so that they are read in place. */
export function plainAnswer(blocks: readonly AnswerBlock[], summaries: AnswerSummaries): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'paragraph':
        case 'heading':
          return inlineText(block.content);
        case 'list':
          return block.items.map((entry) => plainAnswer(entry, summaries)).join('\n');
        case 'quote':
          return plainAnswer(block.blocks, summaries);
        case 'table':
          return summaries.table(block.rows.length, block.head.length);
        case 'code':
          return summaries.code(block.text.split('\n').length);
        default:
          return '';
      }
    })
    .filter(Boolean)
    .join('\n');
}

/** Source ids in reading order. The position is the number shown in the text. */
export function citedSources(blocks: readonly AnswerBlock[]): string[] {
  const found = new Set<string>();
  function visit(content: readonly AnswerInline[]) {
    for (const node of content) {
      if (typeof node === 'string' || node.type === 'code') continue;
      visit(node.content);
      if (node.type === 'cited' && node.source) found.add(node.source);
    }
  }
  function walk(list: readonly AnswerBlock[]) {
    for (const block of list) {
      if ('content' in block) visit(block.content);
      else if (block.type === 'list') block.items.forEach(walk);
      else if (block.type === 'quote') walk(block.blocks);
      else if (block.type === 'table') [block.head, ...block.rows].flat().forEach(visit);
    }
  }
  walk(blocks);
  return [...found];
}
