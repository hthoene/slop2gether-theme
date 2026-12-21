import { readFileSync } from 'node:fs';

const query = process.argv.slice(2).join(' ').trim().toLowerCase();
if (!query || query === '--help' || query === '-h') {
  console.log('Usage: node tools/find-token.mjs <token name or words>');
  console.log('Example: node tools/find-token.mjs border control');
  process.exit(query ? 0 : 2);
}

const tokens = new Map();

function readTokens(file, scope) {
  const path = new URL(`../packages/theme/${file}`, import.meta.url);
  const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];

  for (const [, statement, delimiter] of css.matchAll(/([^{};]*)([{};])/g)) {
    const text = statement.trim().replace(/\s+/g, ' ');
    if (delimiter === '{') {
      blocks.push(text);
    } else if (delimiter === '}') {
      blocks.pop();
    } else {
      const match = text.match(/^(--s2g-[\w-]+):\s*(.+)$/);
      if (!match) continue;
      const [, name, value] = match;
      const conditions = blocks.filter((block) => block.startsWith('@'));
      const label = [scope, ...conditions].join(' ');
      if (!tokens.has(name)) tokens.set(name, []);
      tokens.get(name).push(`${label}: ${value}`);
    }
  }
}

readTokens('tokens.css', 'Shared');
readTokens('modes/keynote.css', 'Keynote');
readTokens('modes/daylight.css', 'Daylight');

const terms = query.split(/\s+/);
const target = '--s2g-' + query.replace(/^--s2g-/, '').replace(/\s+/g, '-');
const matches = [...tokens.keys()]
  .filter((name) => terms.every((term) => name.toLowerCase().includes(term)))
  .sort((a, b) => Number(b === target) - Number(a === target));

if (!matches.length) {
  console.error('No matching tokens. Try fewer words or a token name.');
  process.exitCode = 1;
}

for (const name of matches) {
  console.log([name, ...tokens.get(name)].join('\t'));
}
