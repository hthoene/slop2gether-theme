import console from 'node:console';
import process from 'node:process';
import {
  componentNameHelp,
  lookupComponent,
  normalizeComponentName,
  suggestComponentNames,
} from './component-names.mjs';
import { formatComponentImports } from './format-imports.mjs';

export function printComponentImports(command, components) {
  const remaining = new Set(process.argv.slice(2));
  const json = remaining.delete('--json');
  const cssOnly = remaining.delete('--css');
  const reactOnly = remaining.delete('--react');
  const includeProps = remaining.delete('--with-props');
  const includeBase = !remaining.delete('--no-base');
  const help = remaining.has('--help') || remaining.has('-h');
  if (help || !remaining.size || (cssOnly && reactOnly)) {
    const print = help ? console.log : console.error;
    print(
      `Usage: ${command} [--css | --react] [--no-base] [--with-props] [--json] ` +
        '<ComponentName> [ComponentName ...]',
    );
    print('Choose --css or --react for a single block. Omit both to print both blocks.');
    print('Use --no-base if your project already loads base.css.');
    print('Use --with-props to include TypeScript props types in React imports.');
    print(componentNameHelp);
    print(`Example: ${command} Button TextField`);
    process.exitCode = help ? 0 : 2;
    return;
  }

  const requested = new Set();
  const unknownNames = [];
  for (const input of remaining) {
    const component = !input.startsWith('-') && lookupComponent(components, input);
    if (component) requested.add(component);
    else unknownNames.push(input);
  }

  if (unknownNames.length) {
    console.error(`Unknown component names: ${unknownNames.join(', ')}. Use exact catalog names.`);
    for (const unknown of unknownNames) {
      const suggestion = suggestComponentNames(normalizeComponentName(unknown), components);
      if (suggestion) console.error(`${unknown}: ${suggestion}`);
    }
    process.exitCode = 1;
    return;
  }

  const selected = components.filter((component) => requested.has(component));
  const { css, react } = formatComponentImports(selected, includeBase, includeProps);
  const blocks = cssOnly ? { css } : reactOnly ? { react } : { css, react };
  console.log(json ? JSON.stringify(blocks) : Object.values(blocks).join('\n\n'));
}
