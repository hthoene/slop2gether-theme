function decimalPlaces(value) {
  const [digits, exponent = 0] = String(value).split('e');
  return (digits.split('.')[1]?.length ?? 0) - Number(exponent);
}

export function getRangeSliderBounds({
  lower,
  upper,
  min = 0,
  max = 100,
  step = 1,
  minSpan = 0,
  maxSpan,
}) {
  const minimum = Number.isFinite(minSpan) && minSpan > 0 ? minSpan : 0;
  const limited = Number.isFinite(maxSpan) && maxSpan >= 0;
  if (!minimum && !limited) {
    return {
      lower,
      upper,
      lowerMin: min,
      lowerMax: upper,
      upperMin: lower,
      upperMax: max,
      minSpan: 0,
    };
  }

  // Count whole steps in decimal units so 0.07 / 0.01 never rounds up to eight steps.
  const values = [min, max, lower, upper, minimum, step];
  if (limited) values.push(maxSpan);
  const places = Math.max(0, ...values.map(decimalPlaces));
  const scale = 10 ** places;
  const units = (value) => Math.round(value * scale);
  const stride = step === 'any' ? 1 : units(step > 0 ? step : 1);
  const start = units(min);
  const index = (value) => Math.round((units(value) - start) / stride);
  const valueAt = (position) => (start + position * stride) / scale;
  const last = Math.floor((units(max) - start) / stride);
  const gap = Math.min(last, Math.ceil(units(minimum) / stride));
  const limit = limited ? Math.max(gap, Math.floor(units(maxSpan) / stride)) : last;
  const low = Math.max(0, Math.min(index(lower), last - gap));
  const high = Math.min(last, low + limit, Math.max(index(upper), low + gap));

  return {
    lower: valueAt(low),
    upper: valueAt(high),
    lowerMin: valueAt(Math.max(0, high - limit)),
    lowerMax: valueAt(high - gap),
    upperMin: valueAt(low + gap),
    upperMax: limited ? valueAt(Math.min(last, low + limit)) : max,
    minSpan: (gap * stride) / scale,
  };
}
