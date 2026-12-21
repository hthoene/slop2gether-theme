export function connectColumnResize(
  handle: HTMLElement,
  onWidthChange?: (width: number) => void,
): () => void;

export function connectStickyTableSections(table: HTMLTableElement): () => void;

export { connectStickyTableSections as connectStickyColumnHeaders };
