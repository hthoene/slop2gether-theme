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
  const { length } = getFieldText(input);
  input.setRangeText(fields.get(input)?.present(value) ?? value, 0, length, 'end');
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

/** Counts the characters before a position that remain once the separators are gone. */
function skipSeparators(text, position, plain) {
  let kept = 0;
  for (let index = 0; index < position; index++) if (text[index] === plain[kept]) kept++;
  return kept;
}

/**
 * Calls `begin` when editing starts and `end` on blur. A press places the caret by what is visible,
 * so the text must not change before the release.
 */
function watchEditing(input, begin, end) {
  const { ownerDocument: page } = input;
  let pressed = false;
  let watching = true;
  const start = () => {
    pressed = false;
    if (input.matches(':focus')) begin();
  };
  const press = () => {
    pressed = !input.matches(':focus');
    page.addEventListener('mouseup', start, { capture: true, once: true });
  };
  // Browsers set the selection for focus() and select() only after this event.
  const focus = () =>
    page.defaultView.queueMicrotask(() => {
      if (watching && !pressed && input.matches(':focus')) begin(true);
    });
  const listeners = { mousedown: press, focus, contextmenu: start, keydown: start, blur: end };
  for (const [type, listener] of Object.entries(listeners)) input.addEventListener(type, listener);
  return () => {
    watching = false;
    page.removeEventListener('mouseup', start, true);
    for (const [type, listener] of Object.entries(listeners)) {
      input.removeEventListener(type, listener);
    }
  };
}

export function connectFieldFormat(input, format, typed = false) {
  fields.get(input)?.disconnect();
  const view = input.ownerDocument.defaultView;
  const native = Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, 'value');
  // React tracks changes through a property of its own, which has to keep working underneath.
  const tracked = Object.getOwnPropertyDescriptor(input, 'value');
  const below = tracked ?? native;
  const { form } = input;
  const read = () => native.get.call(input);
  // Attributes and scripts provide plain values. `typed` marks text to read in the shown format,
  // which includes separators: 1.234 is a thousand in German and little more than one as a value.
  let editing = !format.group || input.matches(':focus');
  let caret;

  function getValue() {
    const text = read();
    if (!text || (!typed && format.isExact(text))) return text;
    return format.read(text) ?? format.draft?.(text) ?? text;
  }
  function present(value) {
    const plain = format.show(value);
    const text = editing ? plain : format.group(value);
    typed = text !== plain;
    caret = undefined;
    return text;
  }
  function setValue(value) {
    const text = String(value ?? '');
    below.set.call(input, text);
    native.set.call(input, present(text));
  }
  const edit = () => {
    typed = true;
  };
  const tidyText = () => {
    const text = read();
    const value = getValue();
    const shown = editing ? format.show(value) : format.group(value);
    if (!text || !shown || text === shown) return;
    native.set.call(input, shown);
    typed ||= !editing;
  };
  function begin(focused) {
    if (editing) return;
    const text = read();
    const { selectionStart, selectionEnd, selectionDirection } = input;
    editing = true;
    tidyText();
    const plain = read();
    if (text === plain) return;
    // Regrouping on blur moved the caret. Return to where it was unless Tab selected everything.
    const kept = focused && selectionStart === selectionEnd ? caret : undefined;
    const [start, end] =
      kept ?? [selectionStart, selectionEnd].map((at) => skipSeparators(text, at, plain));
    input.setSelectionRange(start, end, selectionDirection);
  }
  function end() {
    if (!editing) return;
    editing = false;
    caret = [input.selectionStart, input.selectionEnd];
    tidyText();
  }
  const reset = (event) => {
    const before = typed;
    // Without separators, the text means the same whether or not the reset goes ahead.
    const value = getValue();
    if (format.group && format.isExact(value)) native.set.call(input, format.show(value));
    typed = false;
    view.setTimeout(() => {
      if (event.defaultPrevented) typed = before;
      tidyText();
    });
  };
  const submit = (event) => submitPlainValue(input, format, event);

  const plain = getValue();
  Object.defineProperty(input, 'value', {
    configurable: true,
    enumerable: true,
    get: getValue,
    set: setValue,
  });
  native.set.call(input, present(plain));
  input.addEventListener('input', edit, true);
  if (!format.group) input.addEventListener('blur', tidyText);
  const unwatch = format.group && watchEditing(input, begin, end);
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
    unwatch?.();
    form?.removeEventListener('reset', reset);
    form?.removeEventListener('formdata', submit);
    fields.delete(input);
  }
  fields.set(input, { format, read, present, disconnect });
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
