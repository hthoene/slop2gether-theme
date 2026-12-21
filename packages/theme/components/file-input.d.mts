export function formatFileSize(bytes: number, locale?: string): string;
export function getFileCountError(count: number, maxFiles?: number, message?: string): string;
export function getDuplicateFileIndices(files: Iterable<File>): Set<number>;
export function pasteFileSelection(
  field: HTMLInputElement,
  event: Pick<ClipboardEvent, 'clipboardData' | 'defaultPrevented' | 'preventDefault'>,
): void;
export function clearFileSelection(
  field: HTMLInputElement,
  options?: { allowSingle?: boolean },
): void;
