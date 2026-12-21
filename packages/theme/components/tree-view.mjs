export function filterTree(items, query) {
  const term = query.trim().toLocaleLowerCase();
  if (!term) return;

  const matches = new Set();
  const branches = new Set();

  function visit(nodes) {
    let found = false;
    for (const item of nodes) {
      if (item.label.toLocaleLowerCase().includes(term)) {
        matches.add(item.id);
        found = true;
      }
      if (item.children && visit(item.children)) {
        branches.add(item.id);
        found = true;
      }
    }
    return found;
  }

  visit(items);
  return { matches, branches };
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
