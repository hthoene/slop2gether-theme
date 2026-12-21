export function connectExpandableText(root: HTMLElement): () => void;
export function observeExpandableText(
  text: HTMLParagraphElement,
  onOverflowChange: (overflows: boolean) => void,
): () => void;
