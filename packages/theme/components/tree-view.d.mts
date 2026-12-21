type TreeItem = {
  id: string;
  label: string;
  children?: readonly TreeItem[];
};

export function filterTree(
  items: readonly TreeItem[],
  query: string,
  mode?: 'name' | 'path',
): { matches: Set<string>; branches: Set<string>; terms?: readonly string[] } | undefined;

export function treeBranchIds(items: readonly TreeItem[]): Set<string>;
