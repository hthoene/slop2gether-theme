export function formatNumber(value, locale, options) {
  return new Intl.NumberFormat(locale, options).format(value);
}
