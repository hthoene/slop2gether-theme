import { formatNumber } from './formatted-number.mjs';

export function formatDuration(seconds, { locale, unitDisplay: display = 'short' } = {}) {
  if (!Number.isSafeInteger(seconds) || seconds < 0) {
    throw new RangeError('Duration requires a non-negative safe integer in seconds.');
  }

  seconds = Math.abs(seconds);
  const dateTime = `PT${seconds}S`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const remainder = seconds % 60;
  const unitDisplay = display === 'digital' ? 'long' : display;
  const parts = [];
  const add = (value, unit) => {
    parts.push(formatNumber(value, locale, { style: 'unit', unit, unitDisplay }));
  };
  if (hours) add(hours, 'hour');
  if (minutes) add(minutes, 'minute');
  if (remainder || !parts.length) add(remainder, 'second');

  const list = new Intl.ListFormat(locale, { type: 'unit', style: unitDisplay });
  const spokenLabel = list.format(parts);
  if (display !== 'digital') return { dateTime, label: spokenLabel };

  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const fields = hours ? [hours, minutes, remainder] : [minutes, remainder];
  return { dateTime, label: fields.map(digits.format).join(':'), spokenLabel };
}
