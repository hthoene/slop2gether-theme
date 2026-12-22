export { formatFileSize } from './file-size.mjs';

export const fileInputTexts: {
  clearAllLabel: string;
  duplicateHint: string;
  removeLabel: (name: string) => string;
  fileCountError: (count: number, limit: number) => string;
};
export function connectFileInput(
  field: HTMLInputElement,
  options?: Partial<typeof fileInputTexts> & { maxFiles?: number; dropLabel?: string },
): () => void;
export function getFileCountError(
  count: number,
  maxFiles?: number,
  message?: string | ((count: number, limit: number) => string),
): string;
export function getDuplicateFileIndices(files: Iterable<File>): Set<number>;
export function pasteFileSelection(
  field: HTMLInputElement,
  event: Pick<ClipboardEvent, 'clipboardData' | 'defaultPrevented' | 'preventDefault'>,
): void;
export function clearFileSelection(
  field: HTMLInputElement,
  options?: { allowSingle?: boolean },
): void;
