export type DurationOptions = {
  locale?: string;
  unitDisplay?: 'short' | 'long';
};

export function formatDuration(
  seconds: number,
  options?: DurationOptions,
): { dateTime: string; label: string };
