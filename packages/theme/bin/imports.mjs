import console from 'node:console';
import process from 'node:process';
import { formatComponentImports } from './format-imports.mjs';

export function printComponentImports(command, components) {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--help') || args.includes('-h')) {
    const print = args.length ? console.log : console.error;
    print(`Usage: ${command} <ComponentName> [ComponentName ...]`);
    print(`Example: ${command} Button TextField`);
    process.exitCode = args.length ? 0 : 2;
    return;
  }

  const remaining = new Set(args);
  const selected = components.filter(({ name }) => remaining.delete(name));

  if (remaining.size) {
    console.error(
      `Unknown component names: ${[...remaining].join(', ')}. Use exact catalog names.`,
    );
    process.exitCode = 1;
    return;
  }

  const { css, react } = formatComponentImports(selected);
  console.log(`${css}\n\n${react}`);
}
