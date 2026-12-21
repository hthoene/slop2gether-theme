import { componentImportPaths } from './format-imports.mjs';

export const componentNameHelp =
  'Use a catalog name (TextField), React props type (TextFieldProps) or CSS class ' +
  '(s2g-text-field or .s2g-text-field).\n' +
  'Exact import paths also work, such as @slop2gether/theme/components/text-field.css ' +
  'or @slop2gether/react/text-field.';

export function normalizeComponentName(query) {
  return query.toLowerCase().replace(/[\s-]+/g, '');
}

export function lookupPropsComponent(components, query) {
  const type = query.toLowerCase();
  if (!type.endsWith('props')) return;
  const matches = components.filter(({ name }) => `${name}Props`.toLowerCase() === type);
  if (matches.length === 1) return matches[0];
}

export function lookupComponent(components, query) {
  const input = query.trim();
  if (input.startsWith('@')) {
    return components.find(({ spec }) => {
      const { css, react } = componentImportPaths(spec);
      return input === css || input === react;
    });
  }

  const target = normalizeComponentName(query);
  const named = components.find(({ name }) => name.toLowerCase() === target);
  if (named) return named;

  const byProps = lookupPropsComponent(components, input);
  if (byProps) return byProps;

  const selector = (input.startsWith('.') ? input : `.${input}`).toLowerCase();
  const matches = components.filter((component) => component.selector.toLowerCase() === selector);
  if (matches.length === 1) return matches[0];
}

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

export function suggestComponentNames(unknown, components) {
  const input = unknown.toLowerCase();
  const matches = [];
  for (const { name } of components) {
    const candidate = name.toLowerCase();
    if (input === candidate) return `Did you mean ${name}?`;
    if (isOneEditAway(input, candidate)) matches.push(name);
  }
  if (matches.length) return `Did you mean ${matches.join(' or ')}?`;
}
