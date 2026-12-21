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
  if (!remaining.size || remaining.has('--help') || remaining.has('-h')) {
    const print = remaining.size ? console.log : console.error;
    print(`Usage: ${command} [--json] <ComponentName> [ComponentName ...]`);
    print(`Example: ${command} Button TextField`);
    process.exitCode = remaining.size ? 0 : 2;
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

  const imports = formatComponentImports(selected);
  console.log(json ? JSON.stringify(imports) : `${imports.css}\n\n${imports.react}`);
}
