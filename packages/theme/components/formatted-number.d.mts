export type FormattedNumberValue =
  number | bigint | readonly [start: number | bigint, end: number | bigint];

export function formatNumber(
  value: FormattedNumberValue,
  locale?: string,
  options?: Intl.NumberFormatOptions,
): string;
