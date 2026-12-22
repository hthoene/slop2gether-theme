type Item = { level: number; ordered: boolean; list: string; start: number; content: Element };
type OpenList = Pick<Item, 'level' | 'ordered' | 'list'> & { element: Element };

const styleOf = (element: Element) => element.getAttribute('style') ?? '';

// Word defines each list level in its stylesheet: @list l0:level2 {mso-level-number-format:bullet}
function bulletLevels(document: Document) {
  const bullets = new Map<string, boolean>();
  const css = Array.from(document.querySelectorAll('style'), (style) => style.textContent).join('');
  for (const [, id, level, rules] of css.matchAll(/@list\s+(l\d+):level(\d+)[^{]*\{([^}]*)\}/gi)) {
    const format = /mso-level-number-format:\s*([\w-]+)/i.exec(rules)?.[1];
    bullets.set(`${id} ${level}`, /^(bullet|image|none)$/i.test(format ?? ''));
  }
  return bullets;
}

function readItem(paragraph: Element, bullets: Map<string, boolean>): Item | undefined {
  const [, id, level, group] =
    /mso-list:\s*(l\d+)\s+level(\d+)(?:\s+(lfo\d+))?/i.exec(styleOf(paragraph)) ?? [];
  if (!id) return;
  const markers = Array.from(paragraph.querySelectorAll('[style]')).filter((element) =>
    /mso-list:\s*ignore/i.test(styleOf(element)),
  );
  const marker = markers
    .map((element) => element.textContent)
    .join('')
    .trim();
  for (const element of markers) element.remove();
  // Without a definition, a letter needs punctuation. Word draws its round bullets with an "o".
  const numbered = /^\(?(?:\d+\.)*(?:\d+|[a-z]+[.)])[.)]?$/i.test(marker);
  return {
    level: Number(level),
    ordered: !(bullets.get(`${id} ${level}`) ?? !numbered),
    list: `${id} ${group}`,
    start: Number(/(\d+)\D*$/.exec(marker)?.[1] ?? 1),
    content: paragraph,
  };
}

function openList({ level, ordered, list, start, content }: Item): OpenList {
  const element = content.ownerDocument.createElement(ordered ? 'ol' : 'ul');
  if (ordered && start !== 1) element.setAttribute('start', String(start));
  return { level, ordered, list, element };
}

// Rebuild the nesting. A skipped level opens one list, since every list needs an item around it.
function addItem(open: OpenList[], item: Item) {
  while (open.length > 1 && open.at(-1)!.level > item.level) open.pop();
  let current = open.at(-1);
  if (!current || current.level < item.level) {
    const list = openList(item);
    if (current) current.element.lastElementChild!.append(list.element);
    else item.content.before(list.element);
    open.push(list);
  } else {
    current.level = item.level;
    if (current.ordered !== item.ordered || current.list !== item.list) {
      const list = openList(item);
      current.element.after(list.element);
      open.splice(-1, 1, list);
    }
  }
  current = open.at(-1)!;
  const entry = item.content.ownerDocument.createElement('li');
  entry.append(item.content);
  current.element.append(entry);
}

const isContinuation = (element: Element) =>
  /\bMsoList(Paragraph|Continue)/.test(element.className);

/** Word copies lists as paragraphs with a typed marker. Turn them into list elements. */
export function listsFromPaste(html: string) {
  if (!/mso-list:/i.test(html)) return html;
  // The parsed document stays detached. The editor still applies its own rules to the result.
  const document = new window.DOMParser().parseFromString(html, 'text/html');
  const bullets = bulletLevels(document);
  let open: OpenList[] = [];
  let previous: Element | null = null;
  for (const block of document.body.querySelectorAll('p, h1, h2, h3, h4, h5, h6')) {
    const follows = previous !== null && block.previousElementSibling === previous;
    if (!follows) open = [];
    const item = readItem(block, bullets);
    if (item && block.localName === 'p') {
      addItem(open, item);
      previous = open[0].element;
    } else if (follows && open.length && isContinuation(block)) {
      open.at(-1)!.element.lastElementChild!.append(block);
    } else {
      open = [];
      previous = null;
    }
  }
  return document.body.innerHTML;
}
