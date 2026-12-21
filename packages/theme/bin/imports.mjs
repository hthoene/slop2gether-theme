import console from 'node:console';
import process from 'node:process';
import { formatComponentImports } from './format-imports.mjs';

function isOneEditAway(input, name) {
  if (Math.abs(input.length - name.length) > 1) return false;
  let index = 0;
  while (index < input.length && input[index] === name[index]) index++;

  if (input.length < name.length) return input.slice(index) === name.slice(index + 1);
  if (input.length > name.length) return input.slice(index + 1) === name.slice(index);
  if (input.slice(index + 1) === name.slice(index + 1)) return true;
  return (
    input[index] === name[index + 1] &&
    input[index + 1] === name[index] &&
    input.slice(index + 2) === name.slice(index + 2)
  );
}

function suggestNames(unknown, components) {
  const input = unknown.toLowerCase();
  const matches = [];
  for (const { name } of components) {
    const candidate = name.toLowerCase();
    if (input === candidate) return [name];
    if (isOneEditAway(input, candidate)) matches.push(name);
  }
  return matches;
}

export function printComponentImports(command, components) {
  const remaining = new Set(process.argv.slice(2));
  const json = remaining.delete('--json');
  const cssOnly = remaining.delete('--css');
  const reactOnly = remaining.delete('--react');
  const help = remaining.has('--help') || remaining.has('-h');
  if (help || !remaining.size || (cssOnly && reactOnly)) {
    const print = help ? console.log : console.error;
    print(`Usage: ${command} [--css | --react] [--json] <ComponentName> [ComponentName ...]`);
    print('Choose --css or --react for a single block. Omit both to print both blocks.');
    print(`Example: ${command} Button TextField`);
    process.exitCode = help ? 0 : 2;
    return;
  }

  const selected = components.filter(({ name }) => remaining.delete(name));

  if (remaining.size) {
    console.error(
      `Unknown component names: ${[...remaining].join(', ')}. Use exact catalog names.`,
    );
    for (const unknown of remaining) {
      const suggestions = suggestNames(unknown, components);
      if (suggestions.length) {
        console.error(`${unknown}: Did you mean ${suggestions.join(' or ')}?`);
      }
    }
    process.exitCode = 1;
    return;
  }

  const { css, react } = formatComponentImports(selected);
  const blocks = cssOnly ? { css } : reactOnly ? { react } : { css, react };
  console.log(json ? JSON.stringify(blocks) : Object.values(blocks).join('\n\n'));
}
