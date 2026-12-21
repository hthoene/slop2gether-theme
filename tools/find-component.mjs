import { components } from './components.mjs';

const query = process.argv.slice(2).join(' ').trim().toLowerCase();
if (!query || query === '--help' || query === '-h') {
  console.log('Usage: node tools/find-component.mjs <name or purpose>');
  console.log('Example: node tools/find-component.mjs choose several');
  process.exit(query ? 0 : 2);
}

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
  console.log(`${name}\t${selector}\tcatalog/${spec}\t${useWhen}`);
}
