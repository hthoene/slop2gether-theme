import { createHighlightMatcher } from './highlight.mjs';

export function filterTree(items, query, mode = 'name', options) {
  const term = query.trim();
  if (!term) return;

  const terms = mode === 'path' ? term.split(/\s+/u) : undefined;
  const matcher = createHighlightMatcher(terms ?? term, options);
  const matches = new Set();
  const branches = new Set();

  function visit(nodes, remaining) {
    let found = false;
    for (const item of nodes) {
      const missing = remaining?.filter((word) => !word.test(item.label));
      if (!missing?.length && matcher.test(item.label)) {
        matches.add(item.id);
        found = true;
      }
      if (item.children && visit(item.children, missing)) {
        branches.add(item.id);
        found = true;
      }
    }
    return found;
  }

  visit(
    items,
    terms?.map((word) => createHighlightMatcher(word, options)),
  );
  return terms ? { matches, branches, terms } : { matches, branches };
}

export function treeBranchIds(items) {
  const branches = new Set();

  function visit(nodes) {
    for (const item of nodes) {
      if (!item.children?.length) continue;
      branches.add(item.id);
      visit(item.children);
    }
  }

  visit(items);
  return branches;
}
