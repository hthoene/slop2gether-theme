import { connectFieldFormat, findFieldFormat, getFieldText } from './formatted-field.mjs';
import { replaceFieldValue } from './formatted-field.mjs';
import { findTexts } from './language.mjs';

export const numberFieldTexts = {
  invalidFormat: (example) => `Enter a number, such as ${example}.`,
};

const localized = new WeakSet();
const updates = new WeakMap();

// Limits, steps and their messages come from the browser's own number input.
function nativeCopy(input) {
  const copy = input.ownerDocument.createElement('input');
  for (const name of ['min', 'max', 'step', 'value']) {
    if (input.hasAttribute(name)) copy.setAttribute(name, input.getAttribute(name));
  }
  copy.type = 'number';
  copy.value = input.value;
  return copy;
}

export function canStepNumber(input, direction) {
  const copy = nativeCopy(input);
  const current = copy.valueAsNumber;
  copy[direction]();
  if (input.value === '') return copy.value !== '';
  return direction === 'stepUp' ? copy.valueAsNumber > current : copy.valueAsNumber < current;
}

export function stepNumber(input, direction) {
  if (input.readOnly || input.matches(':disabled')) return;
  const copy = nativeCopy(input);
  copy[direction]();
  if (copy.value === input.value) return;
  if (localized.has(input)) replaceFieldValue(input, copy.value);
  else input[direction]();
  const { Event } = input.ownerDocument.defaultView;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Phone keyboards for decimals have no minus sign, so they need a minimum of zero or more. */
export function numberKeyboard({ min, step }) {
  if (min == null || min === '' || Number(min) < 0) return;
  return Number.isInteger(Number(step || 1)) ? 'numeric' : 'decimal';
}

/**
 * Browsers read `type="number"` in their own language. Typing 1,75 into a German page can end up
 * as 175, so a text input takes over once the language is known.
 */
export function connectNumberFormat(
  input,
  format = findFieldFormat('number', input),
  message,
  typed,
) {
  if (input.type === 'number') input.type = 'text';
  const disconnect = connectFieldFormat(input, format, typed);
  Object.defineProperty(input, 'valueAsNumber', {
    configurable: true,
    get: () => (input.value === '' ? NaN : Number(input.value)),
  });
  localized.add(input);

  function validate() {
    const texts = findTexts(input, 'NumberField', numberFieldTexts);
    const { value } = input;
    const invalid = !value && getFieldText(input);
    const describe = message ?? texts.invalidFormat;
    input.setCustomValidity(
      invalid ? describe(format.example) : value ? nativeCopy(input).validationMessage : '',
    );
    if (value) input.setAttribute('aria-valuenow', value);
    else input.removeAttribute('aria-valuenow');
    const text = value && format.group ? format.group(value) : getFieldText(input);
    input.setAttribute('aria-valuetext', text);
  }
  function step(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const { value } = input;
    stepNumber(input, event.key === 'ArrowUp' ? 'stepUp' : 'stepDown');
    if (value === input.value) return;
    const { Event } = input.ownerDocument.defaultView;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const reset = () => input.ownerDocument.defaultView.setTimeout(validate);
  const { form } = input;
  validate();
  input.addEventListener('input', validate);
  input.addEventListener('keydown', step);
  form?.addEventListener('reset', reset);
  return {
    validate,
    disconnect() {
      input.removeEventListener('input', validate);
      input.removeEventListener('keydown', step);
      form?.removeEventListener('reset', reset);
      localized.delete(input);
      delete input.valueAsNumber;
      disconnect();
      input.setCustomValidity('');
    },
  };
}

/**
 * Connects the step buttons, if there are any. Inside an element with `lang`, numbers follow that
 * language and `data-s2g-number-format="grouped"` adds thousands separators.
 */
export function connectNumberField(input, decrease, increase) {
  const language = input.closest('[lang]:not([lang=""])');
  const connection = language && connectNumberFormat(input);
  if (connection && !input.inputMode) input.inputMode = numberKeyboard(input) ?? '';

  function sync() {
    if (!decrease || !increase) return;
    decrease.disabled = increase.disabled = input.readOnly || input.disabled;
    decrease.ariaDisabled = String(!canStepNumber(input, 'stepDown'));
    increase.ariaDisabled = String(!canStepNumber(input, 'stepUp'));
  }
  const reset = () => input.ownerDocument.defaultView.setTimeout(sync);
  const { form } = input;
  if (connection) input.setAttribute('role', 'spinbutton');
  if (decrease) decrease.onclick = () => stepNumber(input, 'stepDown');
  if (increase) increase.onclick = () => stepNumber(input, 'stepUp');
  input.addEventListener('input', sync);
  form?.addEventListener('reset', reset);
  updates.set(input, () => {
    connection?.validate();
    sync();
  });
  sync();
  return () => {
    input.removeEventListener('input', sync);
    form?.removeEventListener('reset', reset);
    if (decrease) decrease.onclick = null;
    if (increase) increase.onclick = null;
    updates.delete(input);
    if (!connection) return;
    connection.disconnect();
    input.type = 'number';
    input.removeAttribute('role');
  };
}

/** Call after changing the value, limits, step or editability in a script. */
export function updateNumberField(input) {
  updates.get(input)?.();
}
