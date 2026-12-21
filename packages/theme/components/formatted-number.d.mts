type NumberValue = number | bigint | null;

export type FormattedNumberValue = NumberValue | readonly [start: NumberValue, end: NumberValue];

export function formatNumber(
  value: FormattedNumberValue,
  locale?: string,
  options?: Intl.NumberFormatOptions,
  missingLabel?: string,
): string;
