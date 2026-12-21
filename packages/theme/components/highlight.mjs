export function highlightPattern(query) {
  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(${literal})`, 'iu');
}

export function splitHighlights(text, query) {
  if (!query) return [{ text, match: false }];

  return text
    .split(highlightPattern(query))
    .map((part, index) => ({ text: part, match: index % 2 === 1 }));
}
