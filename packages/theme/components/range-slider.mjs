function decimalPlaces(value) {
  const [digits, exponent = 0] = String(value).split('e');
  return (digits.split('.')[1]?.length ?? 0) - Number(exponent);
}

export function getRangeSliderBounds({ lower, upper, min = 0, max = 100, step = 1, minSpan = 0 }) {
  if (!Number.isFinite(minSpan) || minSpan <= 0) {
    return { lower, upper, lowerMax: upper, upperMin: lower, minSpan: 0 };
  }

  // Count whole steps in decimal units so 0.07 / 0.01 never rounds up to eight steps.
  const places = Math.max(0, ...[min, max, lower, upper, minSpan, step].map(decimalPlaces));
  const scale = 10 ** places;
  const units = (value) => Math.round(value * scale);
  const stride = step === 'any' ? 1 : units(step > 0 ? step : 1);
  const start = units(min);
  const index = (value) => Math.round((units(value) - start) / stride);
  const valueAt = (position) => (start + position * stride) / scale;
  const last = Math.floor((units(max) - start) / stride);
  const gap = Math.min(last, Math.ceil(units(minSpan) / stride));
  const low = Math.max(0, Math.min(index(lower), last - gap));
  const high = Math.min(last, Math.max(index(upper), low + gap));

  return {
    lower: valueAt(low),
    upper: valueAt(high),
    lowerMax: valueAt(high - gap),
    upperMin: valueAt(low + gap),
    minSpan: (gap * stride) / scale,
  };
}
