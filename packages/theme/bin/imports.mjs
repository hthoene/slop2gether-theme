import console from 'node:console';
import process from 'node:process';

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
  const css = ["@import '@slop2gether/theme/base.css';"];
  const react = [];
  for (const { name, spec } of components) {
    if (!remaining.delete(name)) continue;
    const slug = spec.replace(/\.md$/, '');
    css.push(`@import '@slop2gether/theme/components/${slug}.css';`);
    react.push(`import { ${name} } from '@slop2gether/react/${slug}';`);
  }

  if (remaining.size) {
    console.error(
      `Unknown component names: ${[...remaining].join(', ')}. Use exact catalog names.`,
    );
    process.exitCode = 1;
    return;
  }

  console.log([...css, '', ...react].join('\n'));
}
