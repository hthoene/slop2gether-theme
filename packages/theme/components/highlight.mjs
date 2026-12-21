export function splitHighlights(text, query) {
  if (!query) return [{ text, match: false }];

  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text
    .split(new RegExp(`(${literal})`, 'iu'))
    .map((part, index) => ({ text: part, match: index % 2 === 1 }));
}
