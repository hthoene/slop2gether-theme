/* Whole seconds as 0:07 or 1:02:07. A longer total adds the hour to every time. */
export function mediaClock(seconds, total = seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const pad = (value) => String(value).padStart(2, '0');
  const rest = `${Math.floor(whole / 60) % 60}:${pad(whole % 60)}`;
  if (total < 3600) return rest;
  return `${Math.floor(whole / 3600)}:${rest.padStart(5, '0')}`;
}
