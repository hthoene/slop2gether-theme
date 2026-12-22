import { parseTime } from './field-format.mjs';
import {
  connectNotation,
  findFieldFormat,
  getFieldText,
  replaceFieldValue,
} from './formatted-field.mjs';
import { findTexts } from './language.mjs';
import { connectPopover } from './popover.mjs';

export const timeFieldTexts = {
  invalidFormat: (format, example) => `Enter a time as ${format}, such as ${example}.`,
  missingPeriod: (am, pm) => `Add ${am} or ${pm} to the time.`,
  min: (min) => `Choose a time at or after ${min}.`,
  max: (max) => `Choose a time at or before ${max}.`,
  range: (min, max) => `Choose a time from ${min} to ${max}.`,
  step: (seconds) => `Choose a time in ${seconds}-second steps.`,
  unavailable: 'This time is unavailable. Choose another time.',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  milliseconds: 'ms',
  confirm: (time) => `Set ${time}`,
  empty: 'No times available.',
};

const fieldValidation = new WeakMap();
const hour = 3600000;
const minute = 60000;
const second = 1000;
const day = 24 * hour;
const units = [hour, minute, second, 1];

export function isSameTime(left, right) {
  const time = parseTime(left);
  return time !== null && time === parseTime(right);
}

export function isTimeRangeReversed(start, end) {
  return getTimeRangeState({ start, end }) === 'orderError';
}

export function getTimeRangeState(range) {
  return getTimeRangeDetails(range).state;
}

function durationLimits({ minMinutes, maxMinutes }) {
  return {
    minimum: Number.isInteger(minMinutes) && minMinutes > 0 ? minMinutes * minute : 0,
    maximum: Number.isInteger(maxMinutes) && maxMinutes > 0 ? maxMinutes * minute : day - 1,
  };
}

export function getTimeRangeDetails(range) {
  const { start, end, allowOvernight, stepBase, disabledTimes } = range;
  const from = parseTime(start);
  const to = parseTime(end);
  if (from === null || to === null) return { state: null, durationMs: null };
  const overnight = to < from;
  if (overnight && !allowOvernight) return { state: 'orderError', durationMs: null };
  const duration = to - from + (overnight ? day : 0);
  const { minimum, maximum } = durationLimits(range);
  if (duration < minimum) {
    return { state: 'tooShort', durationMs: null };
  }
  if (duration > maximum) {
    return { state: 'tooLong', durationMs: null };
  }

  const blocks = disabledBlocks(disabledTimes?.join(' '));
  function available(time, base) {
    return timeConstraints(range, base, blocks).nearest(time) === time;
  }
  const valid = available(from, stepBase?.start) && available(to, stepBase?.end);
  if (valid && range.checkInteriorTimes) {
    // With both endpoints available, the first conflict starts inside the range.
    const first =
      blocks.find(([start]) => start > from && (overnight || start < to)) ??
      (overnight && blocks.find(([start]) => start < to));
    if (first) {
      const [time] = first;
      return {
        state: 'disabledTime',
        durationMs: null,
        disabledTime: formatExact(time),
        disabledReason: sharedReason({ blocks }, time, time, range.disabledReason),
      };
    }
  }
  if (!valid) return { state: null, durationMs: null };
  return { state: overnight ? 'overnight' : null, durationMs: duration };
}

export function getTimeRangeSuggestion(range) {
  const missing = range.start === '' ? 'start' : 'end';
  if (range[missing] !== '') return;
  const anchor = parseTime(missing === 'start' ? range.end : range.start);
  if (anchor === null) return;

  const { minimum, maximum } = durationLimits(range);
  const { nearest } = optionConstraints({ ...range, stepBase: range.stepBase?.[missing] });
  const forward = missing === 'end';
  const low = forward ? anchor + minimum : anchor - maximum;
  const high = forward ? anchor + maximum : anchor - minimum;

  // Shift only the search window across midnight. The step grid restarts each day.
  for (const offset of range.allowOvernight ? [0, forward ? day : -day] : [0]) {
    const time = nearest((forward ? low : high) - offset, low - offset, high - offset);
    if (time === null) continue;
    const value = formatExact(time);
    // A blocked interior in the shortest range also blocks every longer range.
    const { durationMs } = getTimeRangeDetails({ ...range, [missing]: value });
    return durationMs === null ? undefined : value;
  }
}

function digits(value, width = 2) {
  return String(value).padStart(width, '0');
}

function format(time, precision) {
  const hours = digits(Math.floor(time / hour));
  const minutes = digits(Math.floor((time % hour) / minute));
  const seconds = digits(Math.floor((time % minute) / second));
  const fraction = precision === 1 ? '.' + digits(time % second, 3) : '';
  return hours + ':' + minutes + (precision < minute ? ':' + seconds + fraction : '');
}

function formatExact(time) {
  return format(time, time % second ? 1 : time % minute ? second : minute);
}

function disabledBlocks(exclusions) {
  if (!exclusions) return [];
  const blocks = [];
  for (const token of exclusions.split(/\s+/)) {
    const [from, to, extra] = token.split('-');
    const start = parseTime(from);
    if (start === null || extra !== undefined) continue;
    const end = to === undefined ? start + 1 : parseTime(to);
    if (end === null || end === start) continue;
    if (end < start) {
      blocks.push([start, day, token]);
      if (end > 0) blocks.push([0, end, token]);
    } else blocks.push([start, end, token]);
  }
  return blocks.sort(([a], [b]) => a - b);
}

function availableRanges(ranges, blocks) {
  if (!blocks.length) return ranges;
  const available = [];
  for (const [low, high] of ranges) {
    let cursor = low;
    for (const [start, end] of blocks) {
      if (start > high) break;
      if (start > cursor) available.push([cursor, start - 1]);
      cursor = Math.max(cursor, end);
    }
    if (cursor <= high) available.push([cursor, high]);
  }
  return available;
}

function constraints(input) {
  return timeConstraints(
    input,
    input.dataset.s2gStepBase ?? input.defaultValue,
    disabledBlocks(input.dataset.s2gDisabledTimes),
  );
}

function timeConstraints(input, stepBase, blocks) {
  const min = parseTime(input.min) ?? 0;
  const max = parseTime(input.max) ?? day - 1;
  const ranges =
    min <= max
      ? [[min, max]]
      : [
          [min, day - 1],
          [0, max],
        ];
  const available = availableRanges(ranges, blocks);
  const base = parseTime(input.min) ?? parseTime(stepBase) ?? 0;
  const step = input.step === 'any' ? 1 : Math.round(Number(input.step) * second) || minute;
  const stride = step > 0 && Number.isFinite(step) ? step : minute;

  // Intersect a column option with the step grid, including ranges across midnight.
  function nearest(target, start = 0, end = day - 1, intervals = available) {
    let best = null;
    for (const [low, high] of intervals) {
      const first = Math.ceil((Math.max(start, low) - base) / stride);
      const last = Math.floor((Math.min(end, high) - base) / stride);
      if (first > last) continue;
      const index = Math.max(first, Math.min(last, Math.round((target - base) / stride)));
      const value = base + index * stride;
      if (best === null || Math.abs(target - value) < Math.abs(target - best)) best = value;
    }
    return best;
  }

  return { ranges, nearest, min, stride, blocks };
}

function sharedReason({ blocks, nearest, ranges }, start, end, reasonFor) {
  if (!reasonFor) return;
  let shared;
  for (const [from, to, token] of blocks) {
    if (from > end) break;
    if (to <= start) continue;
    // Interior conflicts include instants between steps, so they omit the grid.
    if (nearest?.(start, Math.max(start, from), Math.min(end, to - 1), ranges) === null) continue;
    const reason = reasonFor(token)?.trim();
    if (!reason || (shared && shared !== reason)) return;
    shared = reason;
  }
  return shared;
}

function formatError(value, { label, example, am, pm, missesPeriod }, messages, texts) {
  if (missesPeriod(value)) {
    return messages?.missingPeriod?.(am, pm)?.trim() || texts.missingPeriod(am, pm);
  }
  const own = messages?.invalidFormat;
  const message = typeof own === 'function' ? own(label, example) : own;
  return message?.trim() || texts.invalidFormat(label, example);
}

function timeError(value, field, limits, messages, disabledReason) {
  const { min, max } = field;
  const texts = findTexts(field, 'TimeField', timeFieldTexts);
  const format = findFieldFormat('time', field);
  const { show } = format;
  const { ranges, nearest, stride } = limits;
  if (!value) return '';
  const time = parseTime(value);
  if (time === null) {
    return formatError(value, format, messages, texts);
  }
  if (!ranges.some(([low, high]) => time >= low && time <= high)) {
    if (!max) return messages?.min?.(min, show(min))?.trim() || texts.min(show(min));
    if (!min) return messages?.max?.(max, show(max))?.trim() || texts.max(show(max));
    return (
      messages?.range?.(min, max, show(min), show(max))?.trim() || texts.range(show(min), show(max))
    );
  }
  if (time !== nearest(time, time, time, ranges)) {
    const seconds = stride / second;
    return messages?.step?.(seconds)?.trim() || texts.step(seconds);
  }
  if (time !== nearest(time)) {
    return (
      sharedReason(limits, time, time, disabledReason) ||
      messages?.unavailable?.trim() ||
      texts.unavailable
    );
  }
  return '';
}

export function validateTime(
  input,
  validationError = input.dataset.s2gTimeError ?? '',
  messages = fieldValidation.get(input)?.validationMessages,
  disabledReason = fieldValidation.get(input)?.disabledReason,
) {
  const error = timeError(input.value, input, constraints(input), messages, disabledReason);
  input.setCustomValidity(error || validationError);
}

function optionConstraints(options) {
  return timeConstraints(
    options,
    options.stepBase,
    disabledBlocks(options.disabledTimes?.join(' ')),
  );
}

export function getTimeError(value, options, messages) {
  return timeError(value, options, optionConstraints(options), messages, options.disabledReason);
}

export function isTimeAvailable(value, options) {
  const time = parseTime(value);
  return time !== null && optionConstraints(options).nearest(time) === time;
}

export function commitTime(input, value) {
  if (input.readOnly || input.matches(':disabled') || input.value === value) return;
  replaceFieldValue(input, value);
  const Event = input.ownerDocument.defaultView.Event;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function navigate(event) {
  const list = event.currentTarget;
  const button = event.target;
  let next = {
    ArrowDown: button.nextElementSibling,
    ArrowUp: button.previousElementSibling,
    Home: list.firstElementChild,
    End: list.lastElementChild,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const forward = event.key === 'ArrowDown' || event.key === 'Home';
  while (next?.disabled) next = forward ? next.nextElementSibling : next.previousElementSibling;
  next?.focus();
  next?.click();
}

function createColumn(doc, label) {
  const column = doc.createElement('div');
  const heading = doc.createElement('span');
  heading.textContent = label;
  const list = doc.createElement('div');
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', label);
  list.onkeydown = navigate;
  column.append(heading, list);
  return column;
}

function pickerReasons(panel, limits, disabledReason) {
  const { blocks } = limits;
  if (!disabledReason || !blocks.length) return;
  const reasons = new Map();
  for (const [, , token] of blocks) {
    if (!reasons.has(token)) reasons.set(token, disabledReason(token)?.trim());
  }
  const explain = createReasonHints(panel, new Set(reasons.values()));

  return (button, start, end) => {
    const shared = sharedReason(limits, start, end, (token) => reasons.get(token));
    if (shared) explain(button, shared);
  };
}

function createReasonHints(panel, reasons) {
  const hints = panel.ownerDocument.createElement('small');
  hints.ariaHidden = 'true';
  const labels = new Map();
  for (const reason of reasons) {
    if (!reason) continue;
    const hint = panel.ownerDocument.createElement('span');
    hint.textContent = reason;
    hint.dataset.active = 'false';
    hints.append(hint);
    labels.set(reason, hint);
  }
  if (labels.size) panel.firstElementChild.after(hints);

  let active;
  let focused;
  function show(hint) {
    if (active) active.dataset.active = 'false';
    active = hint;
    if (active) active.dataset.active = 'true';
  }
  return (button, reason) => {
    const hint = labels.get(reason);
    button.disabled = false;
    button.ariaDisabled = 'true';
    button.ariaDescription = reason;
    button.onfocus = () => {
      focused = hint;
      button.parentElement.querySelector('[aria-pressed=true]').tabIndex = -1;
      button.tabIndex = 0;
      show(hint);
    };
    button.onblur = () => {
      focused = undefined;
      button.tabIndex = -1;
      button.parentElement.querySelector('[aria-pressed=true]').tabIndex = 0;
      show();
    };
    button.onpointerenter = (event) => {
      if (event.pointerType !== 'touch') show(hint);
    };
    button.onpointerleave = () => show(focused);
    button.onclick = () => button.focus({ preventScroll: true });
  };
}

function populate(list, index, time, { nearest, ranges }, { choose, explain, showHour }) {
  const unit = units[index];
  const cycle = units[index - 1] ?? day;
  const base = time - (time % cycle);
  const options = [];
  for (let start = base; start < base + cycle; start += unit) {
    const end = start + unit - 1;
    const disabled = nearest(start, start, end) === null;
    if (disabled && nearest(start, start, end, ranges) === null) continue;
    const button = list.ownerDocument.createElement('button');
    button.type = 'button';
    const number = (start - base) / unit;
    button.value = String(number);
    button.textContent = index ? digits(number, unit === 1 ? 3 : 2) : showHour(number);
    if (disabled) {
      button.disabled = true;
      explain?.(button, start, end);
    } else button.onclick = () => choose(start, index);
    options.push(button);
  }
  list.replaceChildren(...options);
}

function mark(list, selected) {
  for (const button of list.children) {
    const active = Number(button.value) === selected;
    button.tabIndex = active ? 0 : -1;
    button.setAttribute('aria-pressed', String(active));
  }
}

function precision(input, time, stride) {
  if (time % second || input.value.includes('.') || input.min.includes('.')) return 1;
  if (input.step !== 'any' && stride % second) return 1;
  if (time % minute || stride % minute || input.value.length > 5) return second;
  return minute;
}

function centerSelection(list) {
  const button = list.querySelector('[aria-pressed=true]');
  list.scrollTop = button.offsetTop - (list.clientHeight - button.offsetHeight) / 2;
}

function createPicker(panel, last, labels, getPickerPreview) {
  const doc = panel.ownerDocument;
  const texts = findTexts(panel, 'TimeField', timeFieldTexts);
  const columns = doc.createElement('div');
  const headings = [
    labels.hours?.trim() || texts.hours,
    labels.minutes?.trim() || texts.minutes,
    labels.seconds?.trim() || texts.seconds,
    labels.milliseconds?.trim() || texts.milliseconds,
  ];
  const lists = headings.slice(0, units.indexOf(last) + 1).map((label) => {
    const column = createColumn(doc, label);
    columns.append(column);
    return column.lastElementChild;
  });
  const apply = doc.createElement('button');
  apply.type = 'button';
  apply.className = 's2g-button';
  apply.dataset.variant = 'primary';
  panel.replaceChildren(columns, apply);
  const preview = getPickerPreview && doc.createElement('small');
  if (preview) {
    preview.setAttribute('role', 'status');
    panel.insertBefore(preview, apply);
  }
  return { lists, apply, preview };
}

function showPicker(
  input,
  panel,
  labels = {},
  getEmptyPickerTime,
  getPickerPreview,
  disabledReason,
) {
  const texts = findTexts(panel, 'TimeField', timeFieldTexts);
  const limits = constraints(input);
  const { min, nearest, stride } = limits;
  let time = nearest(parseTime(input.value || getEmptyPickerTime?.()) ?? min);
  if (time === null) {
    panel.textContent = labels.empty?.trim() || texts.empty;
    return;
  }
  const last = precision(input, time, stride);
  const { lists, apply, preview } = createPicker(panel, last, labels, getPickerPreview);
  const { show, showHour } = findFieldFormat('time', input);
  const options = { choose, explain: pickerReasons(panel, limits, disabledReason), showHour };
  const selectedTime = () => format(time, Math.min(last, precision(input, time, stride)));

  function choose(start, changed) {
    const unit = units[changed];
    time = nearest(start + (time % unit), start, start + unit - 1);
    render(changed);
  }

  function render(changed) {
    lists.forEach((list, index) => {
      if (index < changed) return;
      if (index > changed) populate(list, index, time, limits, options);
      const cycle = units[index - 1] ?? day;
      mark(list, Math.floor((time % cycle) / units[index]));
      if (index > changed && changed >= 0) centerSelection(list);
    });
    const value = selectedTime();
    if (preview) preview.textContent = getPickerPreview(value, show(value));
    apply.textContent = labels.confirm?.(value, show(value)).trim() || texts.confirm(show(value));
  }
  apply.onclick = () => {
    panel.hidePopover();
    commitTime(input, selectedTime());
  };
  render(-1);
  panel.ownerDocument.defaultView.requestAnimationFrame(() => {
    if (panel.matches(':popover-open')) lists.forEach(centerSelection);
  });
}

function stepTime(input, event) {
  if (input.readOnly || event.isComposing || event.defaultPrevented) return;
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  const { min, nearest, stride, ranges } = constraints(input);
  const current = parseTime(input.value);
  const up = event.key === 'ArrowUp';
  const delta = input.step === 'any' ? second : 1;
  let next = nearest(min);
  if (current !== null) {
    const wraps = ranges.length > 1;
    const max = ranges.at(-1)[1];
    if (up) {
      next = nearest(current + delta, current + delta, wraps && current >= min ? day - 1 : max);
      if (next === null && wraps && current >= min) next = nearest(0, 0, max);
    } else {
      next = nearest(current - delta, wraps && current <= max ? 0 : min, current - delta);
      if (next === null && wraps && current <= max) next = nearest(day - 1, min);
    }
  }
  if (next !== null) commitTime(input, format(next, precision(input, next, stride)));
}

/** Adds the separator once the next digit follows, so 0930 becomes 09:30 while typing. */
function separateDigits(input) {
  const { separator } = findFieldFormat('time', input);
  const text = getFieldText(input);
  if (!separator || input.selectionStart !== text.length) return;
  const digits = text.replaceAll(separator, ':');
  const match = /^((?:[01]\d|2[0-3])(?::[0-5]\d)?)\d$/.exec(digits);
  if (match) input.setRangeText(separator, text.length - 1, text.length - 1, 'preserve');
}

export function connectTimeField(
  input,
  trigger,
  panel,
  onEdit,
  pickerLabels,
  validationMessages,
  getEmptyPickerTime,
  getPickerPreview,
  disabledReason,
) {
  const disconnectNotation = connectNotation('time', input);
  const disconnect = connectPopover(trigger, panel);
  fieldValidation.set(input, { validationMessages, disabledReason });
  function open(event) {
    if (event.newState !== 'open') return;
    if (input.readOnly || input.matches(':disabled')) return event.preventDefault();
    showPicker(input, panel, pickerLabels, getEmptyPickerTime, getPickerPreview, disabledReason);
  }
  const step = (event) => stepTime(input, event);
  function update() {
    validateTime(input);
    onEdit?.(input.value);
  }
  function edit(event) {
    if (!event.isComposing && event.inputType === 'insertText') separateDigits(input);
    update();
  }
  const reset = () =>
    input.ownerDocument.defaultView.setTimeout(() => {
      if (panel.matches(':popover-open')) panel.hidePopover();
      update();
    });
  const form = input.form;
  update();
  panel.addEventListener('beforetoggle', open);
  input.addEventListener('input', edit);
  input.addEventListener('keydown', step);
  form?.addEventListener('reset', reset);
  return () => {
    disconnect();
    fieldValidation.delete(input);
    input.setCustomValidity('');
    disconnectNotation?.();
    panel.removeEventListener('beforetoggle', open);
    input.removeEventListener('input', edit);
    input.removeEventListener('keydown', step);
    form?.removeEventListener('reset', reset);
  };
}
