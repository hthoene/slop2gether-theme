import { formatNumber } from './formatted-number.mjs';

const decimalUnits = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'];
const binaryUnits = ['KiB', 'MiB', 'GiB', 'TiB', 'PiB'];

export function formatFileSize(
  bytes,
  locale,
  { binary = false, showBytes = false, missingLabel = 'No data' } = {},
) {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return missingLabel;

  const base = binary ? 1024 : 1000;
  const units = binary ? binaryUnits : decimalUnits;
  const byteCount = () =>
    formatNumber(bytes, locale, { style: 'unit', unit: 'byte', unitDisplay: 'long' });
  if (bytes < base) return byteCount();

  let value = bytes / base;
  let index = 0;
  while (value >= base && index < units.length - 1) {
    value /= base;
    index++;
  }

  const unit = units[index];
  const compact = binary
    ? `${formatNumber(value, locale, { maximumFractionDigits: 2 })} ${unit}`
    : formatNumber(value, locale, { style: 'unit', unit, maximumFractionDigits: 2 });
  return showBytes ? `${compact} (${byteCount()})` : compact;
}
