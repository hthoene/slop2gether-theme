import console from 'node:console';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

function readQuery(command, usage, example) {
  const query = process.argv.slice(2).join(' ').trim().toLowerCase();
  if (!query || query === '--help' || query === '-h') {
    console.log(`Usage: ${command} <${usage}>`);
    console.log(`Example: ${command} ${example}`);
    process.exit(query ? 0 : 2);
  }
  return query;
}

export function findComponent(command, components, catalog) {
  const query = readQuery(command, 'name or purpose', 'choose several');
  const terms = query.split(/\s+/);
  const target = query.replace(/[\s-]+/g, '');

  function rank({ name }) {
    const lower = name.toLowerCase();
    if (lower === target) return 0;
    return terms.every((term) => lower.includes(term)) ? 1 : 2;
  }

  const matches = components
    .filter(({ name, selector, useWhen }) => {
      const text = `${name} ${selector} ${useWhen}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .sort((a, b) => rank(a) - rank(b));

  if (!matches.length) {
    console.error('No matching components. Try fewer words or a component name.');
    process.exitCode = 1;
  }

  for (const { name, selector, spec, useWhen } of matches) {
    console.log(`${name}\t${selector}\t${join(catalog, spec)}\t${useWhen}`);
  }
}

function readTokens(tokens, file, scope) {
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

export function findToken(command) {
  const query = readQuery(command, 'token name or words', 'border control');
  const tokens = new Map();
  readTokens(tokens, 'tokens.css', 'Shared');
  readTokens(tokens, 'modes/keynote.css', 'Keynote');
  readTokens(tokens, 'modes/daylight.css', 'Daylight');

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
}
