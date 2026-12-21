import console from 'node:console';
import process from 'node:process';
import { formatComponentImports } from './format-imports.mjs';
import { suggestComponentNames } from './suggest-component-names.mjs';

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
      const suggestion = suggestComponentNames(unknown, components);
      if (suggestion) console.error(`${unknown}: ${suggestion}`);
    }
    process.exitCode = 1;
    return;
  }

  const { css, react } = formatComponentImports(selected);
  const blocks = cssOnly ? { css } : reactOnly ? { react } : { css, react };
  console.log(json ? JSON.stringify(blocks) : Object.values(blocks).join('\n\n'));
}
