export function formatNumber(value, locale, options) {
  const formatter = new Intl.NumberFormat(locale, options);
  return Array.isArray(value) ? formatter.formatRange(value[0], value[1]) : formatter.format(value);
}
