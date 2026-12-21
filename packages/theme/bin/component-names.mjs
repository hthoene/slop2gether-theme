export const componentNameHelp =
  'Use a catalog name or its CSS class, such as TextField, s2g-text-field or .s2g-text-field.';

export function normalizeComponentName(query) {
  return query.toLowerCase().replace(/[\s-]+/g, '');
}

export function lookupComponent(components, query) {
  const target = normalizeComponentName(query);
  const named = components.find(({ name }) => name.toLowerCase() === target);
  if (named) return named;

  const input = query.trim().toLowerCase();
  const selector = input.startsWith('.') ? input : `.${input}`;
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
