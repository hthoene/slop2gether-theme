export type TimestampOptions = {
  locale?: string;
  timeZone?: string;
  relative?: boolean;
  now?: number;
};

export function formatTimestamp(
  value: string | number | Date,
  options?: TimestampOptions,
): { dateTime: string; absolute: string; label?: string; nextUpdate?: number };
