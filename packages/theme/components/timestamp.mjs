// Promote a rounded count of 60 seconds, 60 minutes or 24 hours to the next unit.
const units = [
  ['day', 86_400_000, 23.5 * 3_600_000],
  ['hour', 3_600_000, 59.5 * 60_000],
  ['minute', 60_000, 59.5 * 1000],
  ['second', 1000, 500],
];

export function formatTimestamp(
  value,
  { locale, timeZone, compact, relative, relativeStyle, now = Date.now() } = {},
) {
  const date = new Date(value);
  // A plain calendar date has no time or zone to show.
  if (!relative && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const dateStyle = compact ? 'short' : 'medium';
    const absolute = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', dateStyle }).format(date);
    return { dateTime: value, absolute };
  }
  const dateTime = date.toISOString();
  const absolute = new Intl.DateTimeFormat(locale, {
    timeZone,
    dateStyle: 'medium',
    timeStyle: 'long',
  }).format(date);
  if (!relative) {
    if (!compact) return { dateTime, absolute };
    const label = new Intl.DateTimeFormat(locale, {
      timeZone,
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(date);
    return { dateTime, absolute, label };
  }

  const delta = date.getTime() - now;
  const [unit, duration, threshold] =
    units.find(([, , minimum]) => Math.abs(delta) >= minimum) ?? units.at(-1);
  const count = Math.sign(delta) * Math.round(Math.abs(delta) / duration);
  const label = new Intl.RelativeTimeFormat(locale, {
    style: relativeStyle,
    numeric: count === 0 ? 'auto' : 'always',
  }).format(count, unit);

  // A single future unit switches back to smaller units just below its threshold.
  const boundary = count === 1 ? threshold : (count - 0.5) * duration;
  const nextUpdate = date.getTime() - boundary + (count > 0 ? 1 : 0);
  return { dateTime, absolute, label, nextUpdate };
}
