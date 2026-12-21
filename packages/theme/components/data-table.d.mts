export function connectColumnResize(
  handle: HTMLElement,
  onWidthChange?: (width: number) => void,
): () => void;

export function connectStickyColumnHeaders(table: HTMLTableElement): () => void;
