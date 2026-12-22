import {
  calendarMonth,
  calendarRangeDays,
  calendarRangePart,
  calendarTexts,
  localCalendarDate,
} from './calendar.mjs';
import { connectCalendarNavigation } from './calendar-navigation.mjs';
import { isCalendarDate } from './field-format.mjs';
import { connectNotation, findFieldFormat, replaceFieldValue } from './formatted-field.mjs';
import { findLocale, findTexts } from './language.mjs';
import { connectPopover } from './popover.mjs';

export { isCalendarDate };

export const dateFieldTexts = {
  pickerLabel: (field) => `Open calendar for ${field}`,
  closeLabel: 'Close calendar',
  invalidFormat: (format, example) => `Enter a valid date as ${format}, such as ${example}.`,
  min: (min) => `Choose a date on or after ${min}.`,
  max: (max) => `Choose a date on or before ${max}.`,
  step: (days, base) => `Choose a date in steps of ${days} days from ${base}.`,
  unavailable: 'This date is unavailable. Choose another date.',
};

const fieldRules = new WeakMap();

function dateConstraints(input, messages) {
  const texts = findTexts(input, 'DateField', dateFieldTexts);
  const { label, example, show } = findFieldFormat('date', input);
  const min = isCalendarDate(input.min) ? input.min : undefined;
  const max = isCalendarDate(input.max) ? input.max : undefined;
  const base = min ?? (isCalendarDate(input.defaultValue) ? input.defaultValue : '1970-01-01');
  const step = Number(input.step);
  function error(date) {
    if (!date) return '';
    if (!isCalendarDate(date)) {
      const own = messages?.invalidFormat;
      const message = typeof own === 'function' ? own(label, example) : own;
      return message?.trim() || texts.invalidFormat(label, example);
    }
    if (min && date < min) {
      return messages?.min?.(min, show(min))?.trim() || texts.min(show(min));
    }
    if (max && date > max) {
      return messages?.max?.(max, show(max))?.trim() || texts.max(show(max));
    }
    const days = (Date.parse(date) - Date.parse(base)) / 86400000;
    if (step > 0 && days % step !== 0) {
      return messages?.step?.(step, base, show(base))?.trim() || texts.step(step, show(base));
    }
    return '';
  }
  return { min, max, error };
}

export function getDateLimits(
  input,
  isDateDisabled = fieldRules.get(input)?.isDateDisabled,
  messages = fieldRules.get(input)?.validationMessages,
  disabledReason = fieldRules.get(input)?.disabledReason,
) {
  const { min, max, error: limitError } = dateConstraints(input, messages);
  function error(date) {
    const issue = limitError(date);
    if (issue || !date) return issue;
    if (isDateDisabled?.(date)) {
      return (
        disabledReason?.(date)?.trim() ||
        messages?.unavailable?.trim() ||
        findTexts(input, 'DateField', dateFieldTexts).unavailable
      );
    }
    return '';
  }
  return { min, max, error };
}

export function selectDate(input, date, panel) {
  if (typeof date !== 'string' || input.matches(':disabled, :read-only')) return;
  if (getDateLimits(input).error(date)) return;
  panel?.hidePopover();
  if (input.value === date) return;
  replaceFieldValue(input, date);
  const { Event } = input.ownerDocument.defaultView;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function addHeading(row, scope, { text, label, year }) {
  const th = row.ownerDocument.createElement('th');
  th.scope = scope;
  th.ariaLabel = label;
  th.textContent = text;
  if (year) {
    const span = row.ownerDocument.createElement('span');
    span.textContent = year;
    th.append(span);
  }
  row.append(th);
  return th;
}

function addEvent(list, day, description) {
  const doc = list.ownerDocument;
  const entry = doc.createElement('div');
  const date = doc.createElement('dt');
  date.ariaLabel = day.label;
  date.textContent = day.text;
  const details = doc.createElement('dd');
  details.textContent = description;
  entry.append(date, details);
  list.append(entry);
}

function validRange(date, range, error) {
  if (!range) return;
  const { start, end } = range;
  if (!start || !end || start > end || error(start) || error(end)) return;
  if (date === start || date === end) return range;
}

function rangeSummary(input, { start, end }) {
  const { show } = findFieldFormat('date', input);
  const summary = input.ownerDocument.createElement('output');
  summary.dir = 'ltr';
  const current = input.ownerDocument.createElement('strong');
  current.textContent = show(input.value);
  if (start === end) summary.append(current);
  else if (input.value === start) summary.append(current, ' – ', show(end));
  else summary.append(show(start), ' – ', current);
  return summary;
}

function showConflict(button, message) {
  const marker = button.getAttribute('aria-description');
  button.dataset.event = String(!!marker);
  button.setAttribute('aria-description', marker ? `${marker} · ${message}` : message);
  return () => {
    if (marker) button.setAttribute('aria-description', marker);
    else button.removeAttribute('aria-description');
    delete button.dataset.event;
  };
}

function previewDetails(input, date, options, error) {
  const { getRangePreview, dayCount, rangeConflict, disabledReason, rangeLimitMessages } = options;
  const candidate = date && getRangePreview(date);
  if (!candidate) return {};
  const blocked = candidate.disabledDate;
  if (blocked) {
    if (!rangeConflict || error(date)) return {};
    const reason = disabledReason?.(blocked)?.trim() || undefined;
    const { show } = findFieldFormat('date', input);
    return { conflict: rangeConflict(blocked, reason, show(blocked)).trim() };
  }
  const range = validRange(date, candidate, error);
  if (!range) return {};
  if (candidate.limit) return { conflict: rangeLimitMessages?.[candidate.limit]?.trim() };
  const format =
    typeof dayCount === 'function'
      ? dayCount
      : findTexts(input, 'Calendar', calendarTexts).dayCount;
  const days = dayCount ? calendarRangeDays(range) : undefined;
  return { range, count: days === undefined ? '' : format(days, true) };
}

function connectDayFeedback(input, { cells, reasons, preview }, options, error, output) {
  const showConflicts = options.rangeConflict || options.rangeLimitMessages;
  let hovered;
  let focused;
  let clearConflict;
  function show(date) {
    for (const [day, hint] of reasons) hint.dataset.active = String(day === date);
    if (!preview) return;
    clearConflict?.();
    const { range, count, conflict } = previewDetails(input, date, options, error);
    if (output) output.textContent = conflict || count || '';
    clearConflict = conflict
      ? showConflict(cells.get(date).firstElementChild, conflict)
      : undefined;
    for (const [day, cell] of cells) {
      const part = range && calendarRangePart(range, day);
      if (part) cell.dataset.preview = part;
      else delete cell.dataset.preview;
    }
  }
  for (const [date, cell] of cells) {
    const button = cell.firstElementChild;
    button.onfocus = () => {
      focused = date;
      show(date);
    };
    button.onblur = () => {
      focused = undefined;
      show(showConflicts || reasons.has(hovered) ? hovered : undefined);
    };
    cell.onpointermove = (event) => {
      if (event.pointerType === 'touch' || hovered === date) return;
      hovered = date;
      show(date);
    };
    cell.onpointerleave = () => {
      if (hovered !== date) return;
      hovered = undefined;
      show(showConflicts || reasons.has(focused) ? focused : undefined);
    };
  }
}

function describeDay(button, day, blocked, { dayMarker, disabledReason }, events, reasons) {
  const marker = dayMarker?.(day.date)?.trim();
  const reason = blocked && disabledReason?.(day.date)?.trim();
  if (marker && events) addEvent(events, day, marker);
  if (reason) {
    const hint = button.ownerDocument.createElement('span');
    hint.textContent = `${day.text} · ${reason}`;
    hint.dataset.active = 'false';
    reasons.set(day.date, hint);
    button.dataset.event = String(!!marker);
  }
  const description = [marker, reason].filter(Boolean).join(' · ');
  if (description) button.setAttribute('aria-description', description);
  return reason;
}

function dayGrid(input, panel, month, browse, options, range) {
  const { dayMarker, showEventList, getRangePreview, disabledReason } = options;
  const { isDateDisabled, validationMessages } = fieldRules.get(input);
  const { error: limitError } = dateConstraints(input, validationMessages);
  const preview = !input.value && !!getRangePreview;
  const reasons = new Map();
  const cells = preview || disabledReason ? new Map() : null;
  const events = showEventList && dayMarker ? input.ownerDocument.createElement('dl') : null;
  const table = input.ownerDocument.createElement('table');
  table.role = 'grid';
  table.ariaLabel = month.label;
  if (range) table.ariaMultiSelectable = 'true';
  const header = table.createTHead().insertRow();
  if (month.weekNumbers) {
    const heading = addHeading(header, 'col', {
      text: options.weekHeading || findTexts(input, 'Calendar', calendarTexts).weekHeading,
      label: month.weekNumbers.label,
    });
    heading.dataset.weekNumber = '';
  }
  for (const day of month.weekdays) addHeading(header, 'col', day);
  const body = table.createTBody();
  for (const [index, week] of month.weeks.entries()) {
    const row = body.insertRow();
    if (month.weekNumbers) {
      const number = month.weekNumbers.rows[index];
      if (number) addHeading(row, 'row', number);
      else row.insertCell();
    }
    for (const day of week) {
      const cell = row.insertCell();
      if (!day) continue;
      const button = input.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = day.text;
      button.ariaLabel = day.label;
      const limited = Boolean(limitError(day.date));
      const blocked = !limited && isDateDisabled?.(day.date);
      const reason = describeDay(button, day, blocked, options, events, reasons);
      button.disabled = day.outside;
      const unavailable = limited || !!blocked;
      button.ariaDisabled = String(unavailable);
      button.tabIndex = day.date === month.active ? 0 : -1;
      if (day.date === month.today.date) button.ariaCurrent = 'date';
      const part = range && calendarRangePart(range, day.date);
      if (part) cell.dataset.range = part;
      cell.ariaSelected = String(range ? !!part : !unavailable && day.date === input.value);
      button.onclick = () => {
        if (reason) browse(day.date, true);
        else if (!unavailable) selectDate(input, day.date, panel);
      };
      button.onkeydown = (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const date = month.move(event.key, button.matches(':dir(rtl)'), event.shiftKey);
        if (!date) return;
        event.preventDefault();
        browse(date, true);
      };
      cell.append(button);
      cells?.set(day.date, cell);
    }
  }
  return { table, events, cells, reasons, preview };
}

function renderCalendar(input, panel, calendarOptions = {}) {
  const { weekStartsOn, showWeekNumbers, todayLabel } = calendarOptions;
  const calendar = input.ownerDocument.createElement('div');
  calendar.className = 's2g-calendar';
  calendar.innerHTML = `
    <div>
      <button type="button"></button>
      <button type="button" aria-expanded="false">
        <strong aria-live="polite" aria-atomic="true"></strong>
      </button>
      <button type="button"></button>
    </div>`;
  const header = calendar.firstElementChild;
  const [previous, , next] = header.children;
  for (const button of [previous, next]) {
    button.innerHTML = `
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="m6 3 5 5-5 5" />
      </svg>`;
  }
  const { getRangePreview, dayCount, rangeConflict, rangeLimitMessages } = calendarOptions;
  const showConflicts = rangeConflict || rangeLimitMessages;
  const output =
    !input.value && getRangePreview && (dayCount || showConflicts)
      ? input.ownerDocument.createElement('output')
      : null;
  if (output) {
    output.setAttribute('aria-atomic', 'true');
    if (showConflicts) output.dataset.rangeConflict = '';
    calendar.append(output);
  }
  const todayButton = todayLabel ? input.ownerDocument.createElement('button') : null;
  if (todayButton) {
    todayButton.type = 'button';
    todayButton.textContent = todayLabel;
    calendar.append(todayButton);
  }
  let disconnect;
  const { min, max, error } = getDateLimits(input);
  const range = validRange(input.value, calendarOptions.getRange?.(), error);
  if (range) calendar.prepend(rangeSummary(input, range));
  const options = {
    min,
    max,
    locale: input.lang || findLocale(input),
    weekStartsOn,
    showWeekNumbers,
  };
  calendar.lang = new Intl.DateTimeFormat(options.locale).resolvedOptions().locale;

  function browse(cursor, focus) {
    const month = calendarMonth(cursor, options);
    disconnect?.();
    disconnect = connectCalendarNavigation(header, month, browse, todayButton);
    const grid = dayGrid(input, panel, month, browse, calendarOptions, range);
    const { table, events, reasons } = grid;
    calendar.querySelector('table')?.remove();
    calendar.querySelector('p')?.remove();
    calendar.querySelector('dl')?.remove();
    header.after(table);
    if (output) output.textContent = '';
    if (reasons.size) {
      const hints = input.ownerDocument.createElement('p');
      hints.ariaHidden = 'true';
      hints.append(...reasons.values());
      table.after(hints);
    }
    if (grid.preview || reasons.size)
      connectDayFeedback(input, grid, calendarOptions, error, output);
    if (events?.childElementCount) {
      events.ariaLabel = month.label;
      events.tabIndex = 0;
      calendar.append(events);
    }
    const active = table.querySelector('[tabindex="0"]');
    if (focus) active.focus();
    else active.autofocus = true;
  }
  const fallback = input.value ? undefined : calendarOptions.getEmptyFocusDate?.();
  const cursor = isCalendarDate(input.value) ? input.value : localCalendarDate();
  browse(fallback && !error(fallback) ? fallback : cursor, false);
  panel.append(calendar);
}

function createPicker(input, pickerLabel, closeLabel) {
  const name = input.labels[0]?.textContent.trim() || input.ariaLabel || '';
  const texts = findTexts(input, 'DateField', dateFieldTexts);
  const describe = pickerLabel ?? texts.pickerLabel;
  const label = typeof describe === 'function' ? describe(name) : describe;
  const doc = input.ownerDocument;
  const trigger = doc.createElement('button');
  const panel = doc.createElement('div');
  if (input.lang) {
    trigger.lang = input.lang;
    panel.lang = input.lang;
  }
  trigger.type = 'button';
  trigger.ariaHasPopup = 'dialog';
  trigger.ariaLabel = label;
  trigger.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
      <path d="M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2 M14 14h2 M8 17h2"/>
    </svg>`;
  panel.className = 's2g-popover';
  panel.popover = 'auto';
  panel.role = 'dialog';
  panel.ariaLabel = label;
  panel.innerHTML = `
    <div class="s2g-date-heading">
      <strong></strong>
      <button type="button">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      </button>
    </div>`;
  panel.querySelector('strong').textContent = name;
  const close = panel.querySelector('button');
  close.ariaLabel = closeLabel?.trim() || texts.closeLabel;
  close.onclick = () => panel.hidePopover();
  trigger.popoverTargetElement = panel;
  input.after(trigger, panel);
  return { trigger, panel };
}

export function validateDateField(input, error = input.dataset.s2gDateError ?? '') {
  input.setCustomValidity(getDateLimits(input).error(input.value) || error);
}

export function connectDateField(input, pickerLabel, isDateDisabled, calendarOptions) {
  fieldRules.set(input, {
    isDateDisabled,
    get validationMessages() {
      return calendarOptions?.validationMessages;
    },
    get disabledReason() {
      return calendarOptions?.disabledReason;
    },
  });
  const disconnectNotation = connectNotation('date', input);
  const { trigger, panel } = createPicker(input, pickerLabel, calendarOptions?.closeLabel);
  const form = input.form;
  function validate() {
    validateDateField(input);
  }
  function reset() {
    input.ownerDocument.defaultView.setTimeout(validate);
  }
  function open(event) {
    if (event.newState !== 'open') return;
    panel.querySelector('.s2g-calendar')?.remove();
    if (input.matches(':disabled, :read-only')) return event.preventDefault();
    renderCalendar(input, panel, calendarOptions);
  }
  function revealDay() {
    if (panel.matches(':popover-open')) {
      panel.querySelector('[tabindex="0"]')?.scrollIntoView({ block: 'nearest' });
    }
  }
  function shortcut(event) {
    if (input.matches(':disabled, :read-only')) return;
    if (event.key === 'ArrowDown' && event.altKey && !event.isComposing) {
      event.preventDefault();
      trigger.click();
    }
  }
  validate();
  input.addEventListener('input', validate);
  input.addEventListener('keydown', shortcut);
  form?.addEventListener('reset', reset);
  panel.addEventListener('beforetoggle', open);
  panel.addEventListener('toggle', revealDay);
  const disconnect = connectPopover(trigger, panel, input);
  return () => {
    input.removeEventListener('input', validate);
    input.removeEventListener('keydown', shortcut);
    form?.removeEventListener('reset', reset);
    disconnect();
    fieldRules.delete(input);
    trigger.remove();
    panel.remove();
    disconnectNotation?.();
    input.setCustomValidity('');
  };
}
