export function formatFileSize(
  bytes: number | null | undefined,
  locale?: string,
  options?: { binary?: boolean; showBytes?: boolean; missingLabel?: string },
): string;
