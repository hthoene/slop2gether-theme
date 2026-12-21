export type TimestampOptions = {
  locale?: string;
  timeZone?: string;
  compact?: boolean;
  relative?: boolean;
  relativeStyle?: Intl.RelativeTimeFormatOptions['style'];
  now?: number;
};

export function formatTimestamp(
  value: string | number | Date,
  options?: TimestampOptions,
): { dateTime: string; absolute: string; label?: string; nextUpdate?: number };
