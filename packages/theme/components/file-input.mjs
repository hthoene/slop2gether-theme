import { formatNumber } from './formatted-number.mjs';

const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'];

export function formatFileSize(bytes, locale) {
  let value = bytes;
  let index = 0;
  while (value >= 1000 && index < units.length - 1) {
    value /= 1000;
    index++;
  }

  return formatNumber(value, locale, {
    style: 'unit',
    unit: units[index],
    unitDisplay: index === 0 ? 'long' : 'short',
    maximumFractionDigits: 2,
  });
}

export function getFileCountError(count, maxFiles, message) {
  if (!Number.isInteger(maxFiles) || maxFiles < 1 || count <= maxFiles) return '';
  return (
    message ||
    `You selected ${count} files. Remove ${count - maxFiles} to meet the limit of ${maxFiles}.`
  );
}

export function getDuplicateFileIndices(files) {
  const first = new Map();
  const duplicates = new Set();
  let index = 0;
  for (const file of files) {
    const key = `${file.size}:${file.lastModified}:${file.name}`;
    if (first.has(key)) {
      duplicates.add(first.get(key));
      duplicates.add(index);
    } else {
      first.set(key, index);
    }
    index++;
  }
  return duplicates;
}

export function clearFileSelection(field, { allowSingle = false } = {}) {
  if (!field.multiple && !allowSingle) return;
  if (!field.files?.length || field.matches(':disabled')) return;
  field.value = '';
  field.focus();
  const { Event } = field.ownerDocument.defaultView;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}
