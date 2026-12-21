function escapeTerm(term) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightPattern(query) {
  if (typeof query === 'string') return new RegExp(`(${escapeTerm(query)})`, 'iu');

  const terms = [...new Set(query)].filter(Boolean).sort((a, b) => b.length - a.length);
  if (!terms.length) return /(?!)/iu;
  return new RegExp(`(${terms.map(escapeTerm).join('|')})`, 'iu');
}

export function splitHighlights(text, query) {
  if (!query) return [{ text, match: false }];

  const pattern = highlightPattern(query);
  if (typeof query === 'string') {
    return text.split(pattern).map((part, index) => ({ text: part, match: index % 2 === 1 }));
  }

  // Look ahead at every position so a later term can extend the longest match at an earlier start.
  const overlaps = new RegExp(`(?=${pattern.source})`, 'giu');
  const parts = [];
  let start = 0;
  let end = 0;
  for (const match of text.matchAll(overlaps)) {
    if (match.index >= end) {
      if (end > start) parts.push({ text: text.slice(start, end), match: true });
      parts.push({ text: text.slice(end, match.index), match: false });
      start = match.index;
    }
    end = Math.max(end, match.index + match[1].length);
  }
  if (end > start) parts.push({ text: text.slice(start, end), match: true });
  parts.push({ text: text.slice(end), match: false });
  return parts;
}
