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

function isoWeekNumbers(first, offset, weeks, locale) {
  const label = new Intl.DisplayNames(locale, { type: 'dateTimeField' }).of('weekOfYear');
  const number = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const rows = weeks.map((week, row) => {
    if (!week.some(Boolean)) return null;
    // The first Thursday in January belongs to ISO week 1.
    const thursday = shift(first, row * 7 + 3 - offset);
    const january = new Date(thursday);
    january.setUTCMonth(0, 1);
    const days = (thursday - january) / 86_400_000;
    const text = number.format(1 + Math.floor(days / 7));
    const year = number.format(thursday.getUTCFullYear());
    return {
      text,
      label: `${label} ${text}, ${year}`,
      year: thursday.getUTCFullYear() === first.getUTCFullYear() ? undefined : year,
    };
  });
  return { label, rows };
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

function pageStart(start) {
  return Math.min(9999 - 8, Math.max(1, start));
}

function monthChoices(
  current,
  format,
  clamp,
  year = current.getUTCFullYear(),
  start = pageStart(year - 4),
) {
  const firstYear = Number(clamp('0001-01-01').slice(0, 4));
  const lastYear = Number(clamp('9999-12-31').slice(0, 4));
  const yearLabel = format({ year: 'numeric' });
  const full = format({ year: 'numeric', month: 'long' });
  const short = format({ month: 'short' });
  const offset = (year) => (year - current.getUTCFullYear()) * 12;
  const label = (year) => yearLabel.format(shift(current, 0, offset(year)));

  function page(step) {
    const target = year + step;
    const value = Math.min(lastYear, Math.max(firstYear, target));
    const disabled = step < 0 ? start <= firstYear : start + 8 >= lastYear;
    return { label: label(value), disabled, value, start: pageStart(start + step) };
  }
  const years = Array.from({ length: 9 }, (_, i) => {
    const value = start + i;
    const text = label(value);
    const disabled = value < firstYear || value > lastYear;
    return { value, text, label: text, disabled, active: value === year };
  });
  const target = new Date(clamp(iso(shift(current, 0, offset(year)))));
  const months = Array.from({ length: 12 }, (_, i) => {
    const date = shift(current, 0, offset(year) + i - current.getUTCMonth());
    const value = clamp(iso(date));
    return {
      value,
      text: short.format(date),
      label: full.format(date),
      disabled: value.slice(0, 7) !== iso(date).slice(0, 7),
      active: i === target.getUTCMonth(),
    };
  });
  return { label: label(year), start, previous: page(-9), next: page(9), years, months };
}

export function calendarMonth(cursor, options = {}) {
  const { locale, weekStartsOn, min = '0001-01-01', max = '9999-12-31' } = options;
  const format = (fields) =>
    new Intl.DateTimeFormat(locale, { ...fields, calendar: 'gregory', timeZone: 'UTC' });
  const month = format({ month: 'long', year: 'numeric' });
  const start = weekStartsOn ?? firstWeekday(month.resolvedOptions().locale);
  const clamp = (date) => (date < min ? min : date > max ? max : date);
  const today = options.today ?? localCalendarDate();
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

  const offset = column(first);
  const grid = monthGrid(first, offset, format, clamp);
  if (options.showWeekNumbers && start === 1) {
    grid.weekNumbers = isoWeekNumbers(first, offset, grid.weeks, locale);
  }
  return {
    active,
    label: month.format(current),
    today: { date: today, disabled: today !== clamp(today) },
    previous: adjacent(-1),
    next: adjacent(1),
    move,
    choices: (year, start) => monthChoices(current, format, clamp, year, start),
    ...grid,
  };
}

function isDayCount(days) {
  return Number.isInteger(days) && days > 0;
}

export const calendarTexts = {
  dayCount(days, preview) {
    const count = days === 1 ? '1 calendar day' : `${days} calendar days`;
    return preview ? `Preview · ${count}` : count;
  },
  weekHeading: 'W',
};

export const formatDayCount = calendarTexts.dayCount;

const dayMs = 86_400_000;

export function calendarRangeDays({ start, end }) {
  if (!start || !end) return;
  const days = (Date.parse(end) - Date.parse(start)) / dayMs + 1;
  return isDayCount(days) ? days : undefined;
}

export function nextCalendarRange(range, date, isDateDisabled, limits) {
  return calendarRangeDetails(range, date, isDateDisabled, limits).range;
}

export function calendarRangeDetails(range, date, isDateDisabled, { minDays, maxDays } = {}) {
  if (isDateDisabled?.(date)) return { range };
  const restart = { range: { start: date, end: '' } };
  if (!range.start || range.end) return restart;
  const [start, end] = date < range.start ? [date, range.start] : [range.start, date];
  if (minDays !== undefined || maxDays !== undefined) {
    const days = calendarRangeDays({ start, end });
    if (days === undefined) return restart;
    if (isDayCount(minDays) && days < minDays) return { ...restart, limit: 'tooShort' };
    if (isDayCount(maxDays) && days > maxDays) return { ...restart, limit: 'tooLong' };
  }
  if (isDateDisabled) {
    const first = Date.parse(range.start);
    const distance = Date.parse(date) - first;
    const direction = Math.sign(distance);
    for (let offset = dayMs; offset < Math.abs(distance); offset += dayMs) {
      const disabledDate = iso(new Date(first + direction * offset));
      if (isDateDisabled(disabledDate)) return { ...restart, disabledDate };
    }
  }
  return { range: { start, end } };
}

export function calendarRangePart({ start, end }, date) {
  if (date === start) return !end || start === end ? 'single' : 'start';
  if (date === end) return 'end';
  if (start < date && date < end) return 'middle';
}
