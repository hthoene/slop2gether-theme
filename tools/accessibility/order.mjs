/** Provided by index.mjs. */
const rules = globalThis.componentRules ?? [];
const seen = new Set();
const reported = new Set();
const opposites = { ':disabled': ':enabled', ':read-write': ':read-only', ':valid': ':invalid' };
const excludes = (a, b) =>
  a.required.some((state) => b.required.includes(opposites[state])) ||
  b.required.some((state) => a.required.includes(opposites[state]));

/** Tell whether a rule applies whenever two others do. */
function appliesWith({ file, line, conditional, open, required }, ...pair) {
  const together = pair.some((rule) => rule.file === file && rule.line === line);
  const states = pair.flatMap((rule) => rule.required);
  return !open && (!conditional || together) && required.every((state) => states.includes(state));
}

/** List properties two rules of the same element set differently with the same specificity. */
function contested(a, b, others) {
  if (a.file === b.file || a.weight !== b.weight || a.pseudoElement !== b.pseudoElement) return [];
  if (excludes(a, b)) return [];
  const settled = (name) =>
    others.some(
      (other) =>
        other.weight > a.weight &&
        other.pseudoElement === a.pseudoElement &&
        name in other.values &&
        appliesWith(other, a, b),
    );
  return Object.keys(a.values).filter(
    (name) => name in b.values && a.values[name] !== b.values[name] && !settled(name),
  );
}

function matchingRules() {
  const matches = new Map();
  for (const rule of rules) {
    for (const element of document.querySelectorAll(rule.match)) {
      if (!matches.has(element)) matches.set(element, []);
      matches.get(element).push(rule);
    }
  }
  return matches;
}

/** Find elements whose look depends on which of two component stylesheets loads last. */
export function orderConflicts() {
  const conflicts = [];
  for (const [element, matching] of matchingRules()) {
    const place = ({ file, line }) => `${file}:${line}`;
    const key = matching.map(place).join();
    if (seen.has(key)) continue;
    seen.add(key);
    for (const [index, a] of matching.entries()) {
      for (const b of matching.slice(index + 1)) {
        const pair = `${place(a)} and ${place(b)}`;
        const names = reported.has(pair) ? [] : contested(a, b, matching);
        if (!names.length) continue;
        reported.add(pair);
        conflicts.push({ element, detail: `${pair} both set ${names.join(', ')}.` });
      }
    }
  }
  return conflicts;
}
