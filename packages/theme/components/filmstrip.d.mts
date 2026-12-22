export function bindFilmstrip(row: HTMLElement, select: (value: string) => void): () => void;
export function connectFilmstrip(
  root: HTMLElement,
  onValueChange?: (value: string) => void,
): () => void;
