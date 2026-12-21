type TreeItem = {
  id: string;
  label: string;
  children?: readonly TreeItem[];
};

export function filterTree(
  items: readonly TreeItem[],
  query: string,
): { matches: Set<string>; branches: Set<string> } | undefined;
