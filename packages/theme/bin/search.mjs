import console from 'node:console';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

function readQuery(command, usage, example, allowExamples = false) {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const index = allowExamples ? args.indexOf('--example') : -1;
  let format;
  if (index !== -1) {
    format = args.splice(index, 2)[1];
    if (!['html', 'react'].includes(format) || args.includes('--example')) {
      console.error('Use --example once with html or react and a component name.');
      process.exit(2);
    }
  }
  const query = args
    .filter((arg) => arg !== '--json')
    .join(' ')
    .trim()
    .toLowerCase();
  if (!query || query === '--help' || query === '-h') {
    const print = (json || format) && !query ? console.error : console.log;
    print(`Usage: ${command} [--json] <${usage}>`);
    print(`Example: ${command} ${example}`);
    if (allowExamples) {
      print(`Usage: ${command} [--json] --example <html|react> <ComponentName>`);
      print(`Example: ${command} --example react Button`);
    }
    process.exit(query ? 0 : 2);
  }
  return { query, json, format };
}

function printMatches(matches, json, noMatches, format) {
  if (!matches.length) {
    console.error(noMatches);
    process.exitCode = 1;
  }
  if (json) {
    console.log(JSON.stringify(matches));
    return;
  }
  for (const match of matches) console.log(format(match));
}

export function readExamples(path) {
  const source = readFileSync(path, 'utf8');
  const examples = { html: [], react: [] };
  for (const [, tag, code] of source.matchAll(/^```(\w+)\r?\n([\s\S]*?)^```\r?$/gm)) {
    if (!code.trim()) continue;
    if (tag === 'html') examples.html.push(code.trimEnd());
    if (tag === 'tsx') examples.react.push(code.trimEnd());
  }
  return examples;
}

function printExamples(component, format, json, root) {
  if (!component) {
    printMatches([], json, 'Unknown component. Use a single catalog name such as Button.');
    return;
  }
  const { name, spec } = component;
  let examples;
  try {
    examples = readExamples(join(root, spec))[format];
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    printMatches([], json, `Missing catalog file for ${name}: ${spec}`);
    return;
  }
  const label = format === 'html' ? 'HTML' : 'React';
  printMatches(
    examples.length ? [{ ...component, examples }] : [],
    json,
    `No ${label} examples for ${name} in ${spec}.`,
    (match) => match.examples.join('\n\n'),
  );
}

export function findComponent(command, components, catalog, root = '.') {
  const { query, json, format } = readQuery(command, 'name or purpose', 'choose several', true);
  const terms = query.split(/\s+/);
  const target = query.replace(/[\s-]+/g, '');

  function describe({ name, selector, spec, useWhen }) {
    return { name, selector, spec: join(catalog, spec), useWhen };
  }

  if (format) {
    const component = components.find(({ name }) => name.toLowerCase() === target);
    printExamples(component && describe(component), format, json, root);
    return;
  }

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
    .sort((a, b) => rank(a) - rank(b))
    .map(describe);

  printMatches(
    matches,
    json,
    'No matching components. Try fewer words or a component name.',
    ({ name, selector, spec, useWhen }) => [name, selector, spec, useWhen].join('\t'),
  );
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
      if (!tokens.has(name)) tokens.set(name, []);
      tokens.get(name).push({ scope, conditions, value });
    }
  }
}

export function findToken(command) {
  const { query, json } = readQuery(command, 'token name or words', 'border control');
  const tokens = new Map();
  readTokens(tokens, 'tokens.css', 'Shared');
  readTokens(tokens, 'modes/keynote.css', 'Keynote');
  readTokens(tokens, 'modes/daylight.css', 'Daylight');

  const terms = query.split(/\s+/);
  const target = '--s2g-' + query.replace(/^--s2g-/, '').replace(/\s+/g, '-');
  const matches = [...tokens.keys()]
    .filter((name) => terms.every((term) => name.toLowerCase().includes(term)))
    .sort((a, b) => Number(b === target) - Number(a === target))
    .map((name) => ({ name, values: tokens.get(name) }));

  printMatches(
    matches,
    json,
    'No matching tokens. Try fewer words or a token name.',
    ({ name, values }) => {
      const labels = values.map(
        ({ scope, conditions, value }) => `${[scope, ...conditions].join(' ')}: ${value}`,
      );
      return [name, ...labels].join('\t');
    },
  );
}
