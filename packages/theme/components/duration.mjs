import { formatNumber } from './formatted-number.mjs';

export function formatDuration(seconds, { locale, unitDisplay = 'short' } = {}) {
  if (!Number.isSafeInteger(seconds) || seconds < 0) {
    throw new RangeError('Duration requires a non-negative safe integer in seconds.');
  }

  const parts = [];
  const add = (value, unit) => {
    parts.push(formatNumber(value, locale, { style: 'unit', unit, unitDisplay }));
  };
  if (seconds >= 3600) add(Math.floor(seconds / 3600), 'hour');
  const minutes = Math.floor(seconds / 60) % 60;
  if (minutes) add(minutes, 'minute');
  if (seconds % 60) add(seconds % 60, 'second');
  if (!parts.length) add(0, 'second');

  const list = new Intl.ListFormat(locale, { type: 'unit', style: unitDisplay });
  return { dateTime: `PT${seconds}S`, label: list.format(parts) };
}
