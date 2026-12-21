import { formatNumber } from './formatted-number.mjs';

const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'];

export function formatFileSize(bytes, locale, { showBytes = false } = {}) {
  let value = bytes;
  let index = 0;
  while (value >= 1000 && index < units.length - 1) {
    value /= 1000;
    index++;
  }

  const compact = formatNumber(value, locale, {
    style: 'unit',
    unit: units[index],
    unitDisplay: index === 0 ? 'long' : 'short',
    maximumFractionDigits: 2,
  });
  if (!showBytes || index === 0) return compact;

  const exact = formatNumber(bytes, locale, { style: 'unit', unit: 'byte', unitDisplay: 'long' });
  return `${compact} (${exact})`;
}
