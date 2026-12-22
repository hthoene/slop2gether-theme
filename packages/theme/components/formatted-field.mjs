// Shows a date, time or number the way a language writes it. As in a native date input, `value`
// stays independent of the language: YYYY-MM-DD, a 24-hour time or a plain number.
import { getFieldFormat } from './field-format.mjs';

const fields = new WeakMap();

function isLocale(locale) {
  try {
    return Intl.getCanonicalLocales(locale).length > 0;
  } catch {
    return false;
  }
}

/** The format of a connected input, of `locale` and `format` options or of the closest `lang`. */
export function findFieldFormat(kind, source) {
  const connected = fields.get(source)?.format;
  if (connected) return connected;
  if (typeof source?.format === 'object') return source.format;
  if (!source?.closest) return getFieldFormat(kind, source);
  const lang = source.closest('[lang]')?.lang;
  return getFieldFormat(kind, {
    locale: lang && isLocale(lang) ? lang : undefined,
    format: source
      .closest(`[data-s2g-${kind}-format]`)
      ?.getAttribute(`data-s2g-${kind}-format`)
      .trim(),
  });
}

/** What the visitor sees and edits. `input.value` holds the plain value instead. */
export function getFieldText(input) {
  return fields.get(input)?.read() ?? input.value;
}

/** Writes like typing does, so React and other listeners notice the change. */
export function replaceFieldValue(input, value) {
  const text = fields.get(input)?.format.show(value) ?? value;
  input.setRangeText(text, 0, getFieldText(input).length, 'end');
}

function submitPlainValue(input, format, { formData }) {
  const { name } = input;
  const entries = formData.getAll(name);
  const index = entries.indexOf(getFieldText(input));
  if (!name || index < 0) return;
  entries[index] = input.value;
  formData.delete(name);
  for (const entry of entries) formData.append(name, entry);
}

export function connectFieldFormat(input, format) {
  fields.get(input)?.disconnect();
  const view = input.ownerDocument.defaultView;
  const native = Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, 'value');
  // React tracks changes through a property of its own, which has to keep working underneath.
  const tracked = Object.getOwnPropertyDescriptor(input, 'value');
  const below = tracked ?? native;
  const { form } = input;
  const read = () => native.get.call(input);
  // Attributes and scripts provide plain values. Only typed text is read in the shown format.
  let typed = false;

  function getValue() {
    const text = read();
    if (!text || (!typed && format.isExact(text))) return text;
    return format.read(text) ?? format.draft?.(text) ?? text;
  }
  function setValue(value) {
    const text = String(value ?? '');
    typed = false;
    below.set.call(input, text);
    native.set.call(input, format.show(text));
  }
  const edit = () => {
    typed = true;
  };
  const tidyText = () => {
    const text = read();
    const shown = format.show(getValue());
    if (text && shown && text !== shown) native.set.call(input, shown);
  };
  const reset = () => {
    typed = false;
    view.setTimeout(tidyText);
  };
  const submit = (event) => submitPlainValue(input, format, event);

  const plain = getValue();
  Object.defineProperty(input, 'value', {
    configurable: true,
    enumerable: true,
    get: getValue,
    set: setValue,
  });
  native.set.call(input, format.show(plain));
  input.addEventListener('input', edit, true);
  input.addEventListener('blur', tidyText);
  form?.addEventListener('reset', reset);
  form?.addEventListener('formdata', submit);

  function disconnect() {
    const text = read();
    const value = getValue();
    if (tracked) Object.defineProperty(input, 'value', tracked);
    else delete input.value;
    native.set.call(input, format.isExact(value) ? value : text);
    input.removeEventListener('input', edit, true);
    input.removeEventListener('blur', tidyText);
    form?.removeEventListener('reset', reset);
    form?.removeEventListener('formdata', submit);
    fields.delete(input);
  }
  fields.set(input, { format, read, disconnect });
  return disconnect;
}

/** Leaves an input alone that React has connected with the format it also renders on the server. */
export function connectNotation(kind, input) {
  if (fields.has(input)) return;
  const format = findFieldFormat(kind, input);
  const disconnect = connectFieldFormat(input, format);
  const setsPlaceholder = format.placeholder && !input.hasAttribute('placeholder');
  if (setsPlaceholder) input.placeholder = format.placeholder;
  return () => {
    disconnect();
    if (setsPlaceholder) input.removeAttribute('placeholder');
  };
}
