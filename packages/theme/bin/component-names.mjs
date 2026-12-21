export function normalizeComponentName(query) {
  return query.toLowerCase().replace(/[\s-]+/g, '');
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
