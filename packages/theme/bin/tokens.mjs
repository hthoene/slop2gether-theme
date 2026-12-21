import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

function* declarations(file) {
  const path = join(import.meta.dirname, '..', file);
  const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];

  for (const [, statement, delimiter] of css.matchAll(/([^{};]*)([{};])/g)) {
    const text = statement.trim().replace(/\s+/g, ' ');
    if (delimiter === '{') {
      blocks.push(text);
    } else if (delimiter === '}') {
      blocks.pop();
    } else {
      const match = text.match(/^([\w-]+):\s*(.+)$/);
      if (match) yield { property: match[1], value: match[2], blocks };
    }
  }
}

export function themeTokens() {
  const tokens = new Map();
  for (const [file, scope] of [
    ['tokens.css', 'Shared'],
    ['modes/keynote.css', 'Keynote'],
    ['modes/daylight.css', 'Daylight'],
  ]) {
    for (const { property: name, value, blocks } of declarations(file)) {
      if (!name.startsWith('--s2g-')) continue;
      const conditions = blocks.filter((block) => block.startsWith('@'));
      if (!tokens.has(name)) tokens.set(name, []);
      tokens.get(name).push({ scope, conditions, value });
    }
  }
  return tokens;
}

// Stop at the closing parenthesis of var(), keeping nested CSS functions intact.
function fallback(text, start) {
  let depth = 1;
  for (let i = start; i < text.length; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')') depth--;
    if (!depth) return text.slice(start, i).trim();
  }
}

export function componentTokens({ name: scope, spec }, catalog) {
  const source = readFileSync(join(catalog, spec), 'utf8');
  const documented = new Set(source.match(/--s2g-[\w-]+/g));
  const theme = themeTokens();
  const referenced = new Set();
  const local = new Map();

  function record(name, value, blocks) {
    if (theme.has(name)) {
      referenced.add(name);
      return;
    }
    if (!documented.has(name)) return;
    if (!local.has(name)) local.set(name, []);
    if (!value) return;
    const values = local.get(name);
    const conditions = blocks.filter((block, index) => index > 0 || block.startsWith('@'));
    const entry = { scope, conditions, value };
    if (!values.some((item) => isDeepStrictEqual(item, entry))) values.push(entry);
  }

  const file = join('components', spec.replace(/\.md$/, '.css'));
  for (const { property, value, blocks } of declarations(file)) {
    if (property.startsWith('--s2g-')) record(property, value, blocks);
    for (const match of value.matchAll(/var\(\s*(--s2g-[\w-]+)\s*(,?)/g)) {
      const start = match.index + match[0].length;
      record(match[1], match[2] ? fallback(value, start) : undefined, blocks);
    }
  }

  return [
    ...Array.from(local, ([name, values]) => ({ name, values })),
    ...Array.from(referenced, (name) => ({ name, values: theme.get(name) })),
  ];
}
