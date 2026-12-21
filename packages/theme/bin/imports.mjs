import console from 'node:console';
import process from 'node:process';
import { formatComponentImports } from './format-imports.mjs';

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
    process.exitCode = 1;
    return;
  }

  const imports = formatComponentImports(selected);
  console.log(json ? JSON.stringify(imports) : `${imports.css}\n\n${imports.react}`);
}
