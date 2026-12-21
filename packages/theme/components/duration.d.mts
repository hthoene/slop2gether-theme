export type DurationOptions = {
  locale?: string;
  unitDisplay?: 'short' | 'long' | 'digital';
};

export function formatDuration(
  seconds: number,
  options?: DurationOptions,
): { dateTime: string; label: string; spokenLabel?: string };
