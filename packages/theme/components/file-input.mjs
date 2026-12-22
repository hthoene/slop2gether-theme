import { formatFileSize } from './file-size.mjs';
import { findLocale, findTexts } from './language.mjs';

export { formatFileSize };

export const fileInputTexts = {
  clearAllLabel: 'Clear all files',
  duplicateHint: 'Possible duplicate',
  removeLabel: (name) => `Remove ${name}`,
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

function removeFile(field, list, index) {
  if (field.matches(':disabled')) return;
  const { DataTransfer } = field.ownerDocument.defaultView;
  const remaining = new DataTransfer();
  Array.from(field.files).forEach((file, position) => {
    if (position !== index) remaining.items.add(file);
  });
  field.files = remaining.files;
  notifySelection(field);
  const buttons = list.querySelectorAll('button');
  (buttons[index] ?? buttons[index - 1] ?? field).focus();
}

function createElement(field, tag, className, text) {
  const element = field.ownerDocument.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createPreview(field, file) {
  const { URL } = field.ownerDocument.defaultView;
  const image = createElement(field, 'img');
  image.alt = '';
  image.onerror = () => {
    URL.revokeObjectURL(image.src);
    image.remove();
  };
  image.src = URL.createObjectURL(file);
  return image;
}

function createFileRow(field, file, index, isDuplicate, { texts, locale, remove }) {
  const row = createElement(field, 'li');
  if (file.type.startsWith('image/')) row.append(createPreview(field, file));
  const details = createElement(field, 'span');
  const size = formatFileSize(file.size, locale);
  details.append(
    createElement(field, 'bdi', '', file.name),
    ' ',
    createElement(field, 'bdi', 's2g-file-size', size),
  );
  row.append(details);
  const button = createElement(field, 'button', 's2g-button', '×');
  button.classList.add('s2g-icon-button');
  button.type = 'button';
  button.disabled = field.matches(':disabled');
  button.setAttribute('aria-label', texts.removeLabel(file.name));
  button.addEventListener('click', () => remove(index));
  if (isDuplicate) {
    const hint = createElement(field, 'span', 's2g-file-duplicate', texts.duplicateHint);
    hint.id = `${field.id || field.name}-duplicate-${index}`;
    details.append(hint);
    button.setAttribute('aria-describedby', hint.id);
  }
  row.append(button);
  return row;
}

function connectDropZone(field, label, signal) {
  const prompt = createElement(field, 'span', 's2g-file-drop', label);
  prompt.id = `${field.id || field.name}-drop`;
  field.after(prompt);
  field.addEventListener(
    'dragenter',
    (event) => {
      if (event.dataTransfer.types.includes('Files')) field.dataset.dragging = '';
    },
    { signal },
  );
  for (const type of ['dragleave', 'drop']) {
    field.addEventListener(type, () => delete field.dataset.dragging, { signal });
  }
  return prompt;
}

/** List, preview, paste and remove files. Returns a function that disconnects the field. */
export function connectFileInput(field, { maxFiles, dropLabel, ...labels } = {}) {
  const { AbortController, URL, setTimeout } = field.ownerDocument.defaultView;
  const controller = new AbortController();
  const { signal } = controller;
  const own = Object.entries(labels).filter(([, text]) => text !== undefined);
  const texts = {
    ...findTexts(field, 'FileInput', fileInputTexts),
    ...Object.fromEntries(own),
  };
  const locale = findLocale(field);
  const description = field.getAttribute('aria-describedby');
  const prompt = dropLabel && connectDropZone(field, dropLabel, signal);
  const status = createElement(field, 'span', 's2g-file-error');
  status.id = `${field.id || field.name}-count`;
  status.setAttribute('role', 'status');
  const list = createElement(field, 'ul');
  list.setAttribute('role', 'list');
  list.setAttribute('aria-live', 'polite');
  const clear = createElement(field, 'button', 's2g-button', texts.clearAllLabel);
  clear.type = 'button';
  clear.addEventListener('click', () => clearFileSelection(field));
  (prompt || field).after(status, list);
  const ids = [prompt?.id, description, status.id].filter(Boolean);
  field.setAttribute('aria-describedby', ids.join(' '));

  function releasePreviews() {
    for (const image of list.querySelectorAll('img')) URL.revokeObjectURL(image.src);
  }

  function update() {
    const files = Array.from(field.files);
    const message = getFileCountError(files.length, maxFiles, texts.fileCountError);
    status.textContent = message;
    field.setCustomValidity(message);
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    clear.disabled = field.matches(':disabled');
    if (field.multiple && files.length) list.before(clear);
    else clear.remove();
    releasePreviews();
    const duplicates = getDuplicateFileIndices(files);
    const remove = (index) => removeFile(field, list, index);
    const row = (file, index) =>
      createFileRow(field, file, index, duplicates.has(index), { texts, locale, remove });
    list.replaceChildren(...files.map(row));
  }

  field.addEventListener('paste', (event) => pasteFileSelection(field, event), { signal });
  field.addEventListener('change', update, { signal });
  field.form?.addEventListener('reset', () => setTimeout(update), { signal });
  update();

  return () => {
    controller.abort();
    releasePreviews();
    for (const element of [prompt, status, clear, list]) element?.remove();
    field.setCustomValidity('');
    field.removeAttribute('aria-invalid');
    delete field.dataset.dragging;
    if (description === null) field.removeAttribute('aria-describedby');
    else field.setAttribute('aria-describedby', description);
  };
}
