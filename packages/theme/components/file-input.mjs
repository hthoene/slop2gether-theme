export { formatFileSize } from './file-size.mjs';

export const fileInputTexts = {
  fileCountError: (count, limit) =>
    `You selected ${count} files. Remove ${count - limit} to meet the limit of ${limit}.`,
};

export function getFileCountError(count, maxFiles, message) {
  if (!Number.isInteger(maxFiles) || maxFiles < 1 || count <= maxFiles) return '';
  const text = message || fileInputTexts.fileCountError;
  return typeof text === 'function' ? text(count, maxFiles) : text;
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

function notifySelection(field) {
  const { Event } = field.ownerDocument.defaultView;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

export function pasteFileSelection(field, event) {
  if (event.defaultPrevented || !field.matches('input[type="file"]:enabled:focus')) return;
  const files = event.clipboardData?.files;
  if (!files?.length) return;

  const { DataTransfer } = field.ownerDocument.defaultView;
  const transfer = new DataTransfer();
  for (const file of files) {
    transfer.items.add(file);
    if (!field.multiple) break;
  }
  event.preventDefault();
  field.files = transfer.files;
  notifySelection(field);
}

export function clearFileSelection(field, { allowSingle = false } = {}) {
  if (!field.multiple && !allowSingle) return;
  if (!field.files?.length || field.matches(':disabled')) return;
  field.value = '';
  field.focus();
  notifySelection(field);
}
