// Writes and reads dates, times and numbers in the notation of a language.

const utc = { timeZone: 'UTC' };
const isoDate = { locale: undefined, format: 'YYYY-MM-DD' };
const exactTime = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.(\d{1,3}))?)?$/;
const exactNumber = /^-?(\d+(\.\d+)?|\.\d+)(e[-+]?\d+)?$/i;
const noPeriod = ' --';
const formats = new Map();

export function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(value);
}

/** Milliseconds since midnight, or null for anything but a complete 24-hour time. */
export function parseTime(text) {
  const match = exactTime.exec(text);
  if (!match) return null;
  const [, hours, minutes, seconds = '0', fraction = ''] = match;
  return ((+hours * 60 + +minutes) * 60 + +seconds) * 1000 + Number(fraction.padEnd(3, '0'));
}

function escape(text) {
  return text.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&');
}

function choice(texts) {
  return `(?:${texts
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join('|')})`;
}

function tidy(text) {
  return text
    .replace(/\p{Bidi_Control}/gu, '')
    .replace(/\p{White_Space}+/gu, ' ')
    .trim();
}

function compact(text) {
  return tidy(text).replaceAll(' ', '').toLowerCase();
}

function digitsOf(locale = 'en') {
  const all = new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210);
  const own = [...all].reverse();
  return {
    toLocal: (text) => text.replace(/\d/g, (digit) => own[digit]),
    toLatin: (text) =>
      text.replace(/\p{Nd}/gu, (digit) => (own.includes(digit) ? own.indexOf(digit) : digit)),
  };
}

function find(parts, type) {
  return parts.find((part) => part.type === type)?.value ?? '';
}

function patternParts(pattern) {
  const types = { D: 'day', M: 'month', Y: 'year' };
  const parts = (pattern.match(/D+|M+|Y+|[^DMY]+/g) ?? []).map((value) => ({
    type: types[value[0]] ?? 'literal',
    value,
  }));
  const order = parts.filter(({ type }) => type !== 'literal').map(({ value }) => value);
  if (!/^(DD?,MM?,YYYY|MM?,DD?,YYYY|YYYY,MM?,DD?)$/.test(order.join())) {
    throw new RangeError(`Use DD, MM and YYYY once each in the date format "${pattern}".`);
  }
  return parts;
}

function dateParts({ locale, format }) {
  if (format) return patternParts(format);
  return new Intl.DateTimeFormat(locale, {
    ...utc,
    calendar: 'gregory',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(Date.UTC(2006, 0, 2));
}

/** Letters of the placeholder, such as TT.MM.JJJJ. Scripts without capitals use whole words. */
function dateLetters(locale = 'en') {
  const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
  return (type, width) => {
    const name = names.of(type);
    const [letter] = name;
    const capital = letter.toLocaleUpperCase(locale);
    return capital === letter.toLocaleLowerCase(locale) ? name : capital.repeat(width);
  };
}

function dateFormat({ locale, format }) {
  const { toLocal, toLatin } = digitsOf(locale);
  const letters = dateLetters(locale);
  const parts = dateParts({ locale, format });
  const order = parts.filter(({ type }) => /^(day|month|year)$/.test(type));
  const width = Object.fromEntries(order.map(({ type, value }) => [type, value.length]));
  const last = parts.length - 1;
  const pattern = parts.map(({ type, value }, index) => {
    if (width[type]) return `(\\d{${type === 'year' ? 4 : '1,2'}})`;
    const literal = escape(compact(value));
    return index === last ? `(?:${literal})?` : literal;
  });
  const typed = new RegExp(`^${pattern.join('')}$`);

  function toDate(values) {
    const { day, month, year } = Object.fromEntries(order.map(({ type }, i) => [type, values[i]]));
    const date = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
    return isCalendarDate(date) ? date : undefined;
  }

  // Eight digits count only when they can't also be read with the year first.
  function readDigits(text) {
    let start = 0;
    const own = toDate(
      order.map(({ type }) => text.slice(start, (start += type === 'year' ? 4 : 2))),
    );
    const iso = text.replace(/(....)(..)(..)/, '$1-$2-$3');
    if (own && isCalendarDate(iso) && own !== iso) return;
    return own;
  }

  function show(date) {
    if (!isCalendarDate(date)) return date;
    const [year, month, day] = date.split('-');
    const values = { year, month, day };
    return parts
      .map(({ type, value }) => {
        if (!width[type]) return value;
        return toLocal(width[type] === 1 ? String(Number(values[type])) : values[type]);
      })
      .join('');
  }

  const label = parts
    .map(({ type, value }) => (width[type] ? letters(type, value.length) : value))
    .join('');
  return {
    label,
    placeholder: label,
    example: show('2027-12-24'),
    show,
    read(text) {
      const entry = compact(toLatin(text));
      if (isCalendarDate(entry)) return entry;
      if (/^\d{8}$/.test(entry)) return readDigits(entry);
      const match = typed.exec(entry);
      return match ? toDate(match.slice(1)) : undefined;
    },
    isExact: isCalendarDate,
  };
}

function timeSettings({ locale, format }) {
  const base = locale ?? (format === '12' ? 'en-US' : 'en-GB');
  const cycle = new Intl.DateTimeFormat(base, { hour: 'numeric' }).resolvedOptions().hourCycle;
  const twelve = format ? format === '12' : /h1[12]/.test(cycle);
  return { base, twelve };
}

/** Reads 9:30, 9.30, 930 or 9 pm. A 12-hour time needs its period unless the hour decides. */
function timeReader({ literals, am, pm, toLatin }) {
  const separator = choice([...new Set([':', '.', ...literals.map(compact).filter(Boolean)])]);
  const periods = { am: ['am', 'a.m.', 'a'], pm: ['pm', 'p.m.', 'p'] };
  if (am) periods.am.push(compact(am));
  if (pm) periods.pm.push(compact(pm));
  const period = choice([...periods.am, ...periods.pm]);
  const joined = new RegExp(`^(${period})?(\\d{1,2})(\\d\\d)(${period})?$`);
  const typed = new RegExp(
    `^(${period})?(\\d{1,2})(?:${separator}(\\d\\d)` +
      `(?:${separator}(\\d\\d)(?:[.,](\\d{1,3}))?)?)?(${period})?${separator}?$`,
  );

  return function parse(text) {
    const match = typed.exec(compact(toLatin(text)).replace(joined, '$1$2:$3$4'));
    if (!match || (match[1] && match[6])) return {};
    const [, before, first, minute, second, fraction, after] = match;
    const half = before ?? after;
    let hour = Number(first);
    if (half ? hour < 1 || hour > 12 : !minute) return {};
    if (half) hour = (hour % 12) + (periods.pm.includes(half) ? 12 : 0);
    else if (am && hour >= 1 && hour <= 12) return { missesPeriod: minute < '60' };
    const parts = [String(hour).padStart(2, '0'), minute ?? '00', second].filter(Boolean);
    const time = parts.join(':') + (fraction ? `.${fraction}` : '');
    return parseTime(time) === null ? {} : { value: time };
  };
}

function timeFormat({ locale, format }) {
  const { base, twelve } = timeSettings({ locale, format });
  const { toLocal, toLatin } = digitsOf(base);
  const options = {
    ...utc,
    hour: twelve ? 'numeric' : '2-digit',
    hourCycle: twelve ? 'h12' : 'h23',
  };
  const minutes = new Intl.DateTimeFormat(base, { ...options, minute: '2-digit' });
  const exact = new Intl.DateTimeFormat(base, {
    ...options,
    minute: '2-digit',
    second: '2-digit',
  });
  const hours = new Intl.DateTimeFormat(base, options);
  const [am, pm] = (twelve ? [9, 21] : []).map((hour) =>
    tidy(find(minutes.formatToParts(hour * 3600000), 'dayPeriod')),
  );
  const parts = minutes.formatToParts(0);
  const literals = [...parts, ...exact.formatToParts(0)]
    .filter(({ type }) => type === 'literal')
    .map(({ value }) => value);
  const parse = timeReader({ literals, am, pm, toLatin });

  function show(value) {
    if (value.endsWith(noPeriod)) return value.slice(0, -noPeriod.length);
    const time = parseTime(value);
    if (time === null) return value;
    const [, , , seconds, fraction] = exactTime.exec(value);
    const shown = (seconds ? exact : minutes).formatToParts(time).map((part) => {
      if (part.type !== 'second' || !fraction) return part.value;
      return `${part.value}.${toLocal(fraction)}`;
    });
    return shown.join('').replace(/\p{White_Space}+/gu, ' ');
  }

  const describe = (dayPeriod) => {
    const names = { hour: 'HH', minute: 'MM', dayPeriod };
    return parts.map(({ type, value }) => names[type] ?? value.replace(/\s+/gu, ' ')).join('');
  };
  return {
    label: describe(`${am}/${pm}`),
    placeholder: describe(am),
    example: show('09:30'),
    direction: /\p{Script=Arabic}|\p{Script=Hebrew}/u.test(am) ? 'rtl' : 'ltr',
    separator: twelve ? undefined : tidy(literals[0] ?? ':'),
    am,
    pm,
    show,
    showHour: (hour) => {
      const text = hours.formatToParts(hour * 3600000);
      return twelve ? tidy(text.map(({ value }) => value).join('')) : find(text, 'hour');
    },
    read: (text) => parse(text).value,
    /** Marks 9:30 without AM or PM, so nobody mistakes it for a 24-hour time. */
    draft: (text) => (parse(text).missesPeriod ? text + noPeriod : text),
    missesPeriod: (value) => value.endsWith(noPeriod),
    isExact: (text) => parseTime(text) !== null,
  };
}

function numberFormat({ locale = 'en', format }) {
  const { toLocal, toLatin } = digitsOf(locale);
  const grouped = new Intl.NumberFormat(locale);
  const parts = grouped.formatToParts(-1234567.5);
  const decimal = find(parts, 'decimal');
  const plain = (text) => tidy(toLatin(text)).replace(/['’]/g, '’').replace(/[−–]/g, '-');
  const separator = escape(plain(find(parts, 'group')) || ' ');
  const [, second] = parts.filter(({ type }) => type === 'integer');
  const middle = second?.value.length === 2 ? '2,3' : '3';
  const whole = `\\d{1,3}(?:${separator}\\d{${middle}})*${separator}\\d{3}|\\d+`;
  const typed = new RegExp(`^([-+]?)(${whole}|)(?:${escape(decimal)}(\\d*))?$`);

  function show(value) {
    return exactNumber.test(value) ? toLocal(value.replace('.', decimal)) : value;
  }
  function group(value) {
    const [, sign, integer, fraction] = /^(-?)([1-9]\d*)((?:\.\d+)?)$/.exec(value) ?? [];
    return integer ? sign + grouped.format(BigInt(integer)) + show(fraction) : show(value);
  }

  return {
    example: show('1234.5'),
    show,
    group: format === 'grouped' ? group : undefined,
    read(text) {
      const [, sign, integer, fraction] = typed.exec(plain(text)) ?? [];
      if (!integer && !fraction) return;
      const digits = integer.replace(/\D/g, '') || '0';
      return (sign === '-' ? '-' : '') + digits + (fraction ? `.${fraction}` : '');
    },
    draft: () => '',
    isExact: (text) => exactNumber.test(text),
  };
}

const kinds = { date: dateFormat, time: timeFormat, number: numberFormat };
const plainFormats = {
  date: isoDate,
  time: { locale: undefined, format: '24' },
  number: { locale: undefined },
};

/** The notation of a language or of an own format. Without either, the plain value is shown. */
export function getFieldFormat(kind, { locale, format } = {}) {
  const key = [kind, locale, format].join('|');
  if (!formats.has(key)) {
    const settings =
      locale || format ? { locale: locale || undefined, format } : plainFormats[kind];
    formats.set(key, kinds[kind](settings));
  }
  return formats.get(key);
}
