export function localCalendarDate(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function firstWeekday(locale) {
  const language = new Intl.Locale(locale);
  const info = language.getWeekInfo?.() ?? language.weekInfo;
  return (info?.firstDay ?? 1) % 7;
}

function shift(date, days, months = 0) {
  const target = new Date(date);
  if (months) {
    const day = target.getUTCDate();
    target.setUTCMonth(target.getUTCMonth() + months, 1);
    const end = new Date(target);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
    target.setUTCDate(Math.min(day, end.getUTCDate()));
  }
  target.setUTCDate(target.getUTCDate() + days);
  return target;
}

function iso(date) {
  if (date.getUTCFullYear() < 1) return '0001-01-01';
  if (date.getUTCFullYear() > 9999) return '9999-12-31';
  return date.toISOString().slice(0, 10);
}

function monthGrid(first, offset, format, clamp) {
  const weekday = format({ weekday: 'narrow' });
  const fullWeekday = format({ weekday: 'long' });
  const number = format({ day: 'numeric' });
  const fullDate = format({ dateStyle: 'full' });
  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const day = shift(first, index - offset);
    return { text: weekday.format(day), label: fullWeekday.format(day) };
  });
  const weeks = Array.from({ length: 6 }, (_, week) =>
    weekdays.map((_, column) => {
      const day = shift(first, week * 7 + column - offset);
      if (day.getUTCMonth() !== first.getUTCMonth()) return null;
      const date = iso(day);
      return {
        date,
        outside: date !== clamp(date),
        text: number.format(day),
        label: fullDate.format(day),
      };
    }),
  );
  return { weekdays, weeks };
}

export function calendarMonth(cursor, options = {}) {
  const { locale, weekStartsOn, min = '0001-01-01', max = '9999-12-31' } = options;
  const format = (fields) =>
    new Intl.DateTimeFormat(locale, { ...fields, calendar: 'gregory', timeZone: 'UTC' });
  const month = format({ month: 'long', year: 'numeric' });
  const start = weekStartsOn ?? firstWeekday(month.resolvedOptions().locale);
  const clamp = (date) => (date < min ? min : date > max ? max : date);
  const active = clamp(cursor);
  const current = new Date(active);
  const first = new Date(current);
  first.setUTCDate(1);
  const column = (day) => (day.getUTCDay() - start + 7) % 7;

  function adjacent(step) {
    const target = shift(current, 0, step);
    const date = clamp(iso(target));
    return { label: month.format(target), date, disabled: date.slice(0, 7) === active.slice(0, 7) };
  }

  function move(key, rtl = false, shiftKey = false) {
    if (key === 'PageUp' || key === 'PageDown') {
      const step = key === 'PageUp' ? -1 : 1;
      return clamp(iso(shift(current, 0, step * (shiftKey ? 12 : 1))));
    }
    const days = {
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -column(current),
      End: 6 - column(current),
    };
    if (Object.hasOwn(days, key)) return clamp(iso(shift(current, days[key])));
  }

  return {
    active,
    label: month.format(current),
    previous: adjacent(-1),
    next: adjacent(1),
    move,
    ...monthGrid(first, column(first), format, clamp),
  };
}

export function nextCalendarRange(range, date, isDateDisabled) {
  if (isDateDisabled?.(date)) return range;
  const restart = { start: date, end: '' };
  if (!range.start || range.end) return restart;
  const [start, end] = date < range.start ? [date, range.start] : [range.start, date];
  if (isDateDisabled) {
    const day = new Date(start);
    const stop = Date.parse(end);
    while (day.setUTCDate(day.getUTCDate() + 1) < stop) {
      if (isDateDisabled(iso(day))) return restart;
    }
  }
  return { start, end };
}

export function calendarRangePart({ start, end }, date) {
  if (date === start) return !end || start === end ? 'single' : 'start';
  if (date === end) return 'end';
  if (start < date && date < end) return 'middle';
}
