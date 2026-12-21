import { calendarMonth, localCalendarDate } from './calendar.mjs';
import { connectPopover } from './popover.mjs';

export function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(value);
}

function limits(input) {
  const min = isCalendarDate(input.min) ? input.min : undefined;
  const max = isCalendarDate(input.max) ? input.max : undefined;
  const base = min ?? (isCalendarDate(input.defaultValue) ? input.defaultValue : '1970-01-01');
  const step = Number(input.step);
  function error(date) {
    if (!date) return '';
    if (!isCalendarDate(date)) return 'Enter a valid date in YYYY-MM-DD format.';
    if (min && date < min) return `Choose a date on or after ${min}.`;
    if (max && date > max) return `Choose a date on or before ${max}.`;
    const days = (Date.parse(date) - Date.parse(base)) / 86400000;
    if (step > 0 && days % step !== 0) {
      return `Choose a date in steps of ${step} days from ${base}.`;
    }
    return '';
  }
  return { min, max, error };
}

function selectDate(input, panel, date) {
  if (input.matches(':disabled, :read-only') || limits(input).error(date)) return;
  panel.hidePopover();
  if (input.value === date) return;
  input.setRangeText(date, 0, input.value.length, 'end');
  const { Event } = input.ownerDocument.defaultView;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function dayGrid(input, panel, month, browse, error) {
  const table = input.ownerDocument.createElement('table');
  table.role = 'grid';
  table.ariaLabel = month.label;
  const header = table.createTHead().insertRow();
  for (const { text, label } of month.weekdays) {
    const th = input.ownerDocument.createElement('th');
    th.scope = 'col';
    th.ariaLabel = label;
    th.textContent = text;
    header.append(th);
  }
  const body = table.createTBody();
  const today = localCalendarDate();
  for (const week of month.weeks) {
    const row = body.insertRow();
    for (const day of week) {
      const cell = row.insertCell();
      if (!day) continue;
      const button = input.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = day.text;
      button.ariaLabel = day.label;
      button.disabled = day.outside;
      button.ariaDisabled = String(Boolean(error(day.date)));
      button.tabIndex = day.date === month.active ? 0 : -1;
      if (day.date === today) button.ariaCurrent = 'date';
      cell.ariaSelected = String(day.date === input.value);
      button.onclick = () => selectDate(input, panel, day.date);
      button.onkeydown = (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const date = month.move(event.key, button.matches(':dir(rtl)'), event.shiftKey);
        if (!date) return;
        event.preventDefault();
        browse(date, true);
      };
      cell.append(button);
    }
  }
  return table;
}

function renderCalendar(input, panel) {
  const calendar = input.ownerDocument.createElement('div');
  calendar.className = 's2g-calendar';
  calendar.innerHTML = `
    <div>
      <button type="button"></button>
      <strong aria-live="polite" aria-atomic="true"></strong>
      <button type="button"></button>
    </div>`;
  const [previous, next] = calendar.querySelectorAll('button');
  for (const button of [previous, next]) {
    button.innerHTML = `
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="m6 3 5 5-5 5" />
      </svg>`;
  }
  const heading = calendar.querySelector('strong');
  const { min, max, error } = limits(input);
  const options = { min, max, locale: input.lang || undefined };
  calendar.lang = input.lang || new Intl.DateTimeFormat().resolvedOptions().locale;

  function browse(cursor, focus) {
    const month = calendarMonth(cursor, options);
    heading.textContent = month.label;
    for (const [button, target] of [
      [previous, month.previous],
      [next, month.next],
    ]) {
      button.ariaLabel = target.label;
      button.ariaDisabled = String(target.disabled);
      button.onclick = () => !target.disabled && browse(target.date, false);
    }
    const grid = dayGrid(input, panel, month, browse, error);
    calendar.querySelector('table')?.remove();
    calendar.append(grid);
    const active = grid.querySelector('[tabindex="0"]');
    if (focus) active.focus();
    else active.autofocus = true;
  }
  browse(isCalendarDate(input.value) ? input.value : localCalendarDate(), false);
  panel.append(calendar);
}

function createPicker(input, pickerLabel) {
  const name = input.labels[0]?.textContent.trim() || input.ariaLabel || 'Date';
  const label = pickerLabel ?? `Open calendar for ${name}`;
  const doc = input.ownerDocument;
  const trigger = doc.createElement('button');
  const panel = doc.createElement('div');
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
      <button type="button" aria-label="Close calendar">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      </button>
    </div>`;
  panel.querySelector('strong').textContent = name;
  panel.querySelector('button').onclick = () => panel.hidePopover();
  trigger.popoverTargetElement = panel;
  input.after(trigger, panel);
  return { trigger, panel };
}

export function validateDateField(input, error = input.dataset.s2gDateError ?? '') {
  input.setCustomValidity(limits(input).error(input.value) || error);
}

export function connectDateField(input, pickerLabel) {
  const { trigger, panel } = createPicker(input, pickerLabel);
  const form = input.form;
  function validate() {
    validateDateField(input);
  }
  function reset() {
    input.ownerDocument.defaultView.queueMicrotask(validate);
  }
  function open(event) {
    if (event.newState !== 'open') return;
    panel.querySelector('.s2g-calendar')?.remove();
    if (input.matches(':disabled, :read-only')) return event.preventDefault();
    renderCalendar(input, panel);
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
    trigger.remove();
    panel.remove();
    input.setCustomValidity('');
  };
}
