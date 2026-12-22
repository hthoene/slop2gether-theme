function calendarInfo(value, timeZone) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZoneName: 'shortOffset',
  }).formatToParts(value);
  const part = (type) => parts.find((item) => item.type === type).value;
  // Compare calendar dates on a uniform scale, including days with 23 or 25 hours.
  const midnight = new Date(0).setUTCFullYear(+part('year'), +part('month') - 1, +part('day'));
  return { day: midnight / 86400000, offset: part('timeZoneName').replace('GMT', 'UTC') };
}

export function formatWorldClock(
  value,
  places,
  { locale = 'en-GB', referenceTimeZone = 'UTC' } = {},
) {
  const reference = calendarInfo(value, referenceTimeZone);
  return places.map(({ name, timeZone }) => {
    const { day, offset } = calendarInfo(value, timeZone);
    const date = new Intl.DateTimeFormat(locale, {
      timeZone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(value);
    const time = new Intl.DateTimeFormat(locale, {
      timeZone,
      hourCycle: 'h23',
      hour: '2-digit',
      minute: '2-digit',
    }).format(value);
    return { name, timeZone, date, time, offset, dayChange: day - reference.day };
  });
}
