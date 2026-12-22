function calendarInfo(value, timeZone) {
  // eslint-disable-next-line language/replaceable-texts -- These parts are only parsed.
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
  { locale = 'en-GB', referenceTimeZone = 'UTC', durationMinutes } = {},
) {
  if (
    durationMinutes !== undefined &&
    (!Number.isSafeInteger(durationMinutes) || durationMinutes < 1)
  ) {
    throw new RangeError('WorldClock requires a positive whole number of minutes.');
  }
  const reference = calendarInfo(value, referenceTimeZone);
  const end =
    durationMinutes === undefined ? undefined : new Date(+value + durationMinutes * 60_000);
  return places.map(({ name, timeZone }) => {
    const date = new Intl.DateTimeFormat(locale, {
      timeZone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const time = new Intl.DateTimeFormat(locale, {
      timeZone,
      hourCycle: 'h23',
      hour: '2-digit',
      minute: '2-digit',
    });
    function local(at) {
      const { day, offset } = calendarInfo(at, timeZone);
      return {
        date: date.format(at),
        time: time.format(at),
        offset,
        dayChange: day - reference.day,
      };
    }

    const start = { name, timeZone, ...local(value) };
    return end ? { ...start, end: { ...local(end), dateTime: end.toISOString() } } : start;
  });
}
