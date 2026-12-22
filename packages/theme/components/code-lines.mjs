const aliases = {
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  htm: 'html',
  md: 'markdown',
  yml: 'yaml',
};

export const codeLanguages = [
  'javascript',
  'jsx',
  'typescript',
  'tsx',
  'css',
  'html',
  'json',
  'markdown',
  'yaml',
];

/** The supported language behind a name or file extension. */
export function findCodeLanguage(name = '') {
  const key = name.toLowerCase();
  return codeLanguages.find((language) => language === key || language === aliases[key]);
}

export function codeLines(text, { startLine = 1, highlightLines = [] } = {}) {
  const lines = text.split(/(?<=\n|\r(?!\n))/);
  const valid = Number.isSafeInteger(startLine) && startLine > 0;
  const first = valid && startLine <= Number.MAX_SAFE_INTEGER - lines.length + 1 ? startLine : 1;
  return lines.map((line, index) => {
    const number = first + index;
    const highlighted = highlightLines.some((target) =>
      typeof target === 'number' ? target === number : target[0] <= number && number <= target[1],
    );
    return { text: line, number, highlighted };
  });
}

/** Call the result with consecutive pieces of the text to divide each one by color. */
export function syntaxSplitter(syntax) {
  let position = 0;
  let index = 0;
  return (text) => {
    const start = position;
    const end = start + text.length;
    const parts = [];
    while (position < end) {
      while (syntax[index]?.to <= position) index++;
      const { from = end, to = end, className } = syntax[index] ?? {};
      const colored = from <= position;
      const next = Math.min(end, colored ? to : from);
      const part = text.slice(position - start, next - start);
      parts.push(colored ? { text: part, className } : { text: part });
      position = next;
    }
    return parts;
  };
}
