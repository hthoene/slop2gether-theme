function isMissing(value) {
  return value === null || value === undefined || Number.isNaN(value);
}

export function formatNumber(value, locale, options, missingLabel = 'No data') {
  if (Array.isArray(value) ? isMissing(value[0]) || isMissing(value[1]) : isMissing(value)) {
    return missingLabel;
  }

  const formatter = new Intl.NumberFormat(locale, options);
  return Array.isArray(value) ? formatter.formatRange(value[0], value[1]) : formatter.format(value);
}
