export type TableOfContentsOptions = {
  /** Runs before a plain press changes the address. Cancel the event to keep the address. */
  onNavigate?: (href: string, event: MouseEvent) => void;
};

export function connectTableOfContents(
  root: HTMLElement,
  options?: TableOfContentsOptions,
): () => void;
