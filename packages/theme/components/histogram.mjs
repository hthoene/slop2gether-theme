export function brightnessBins(data) {
  const bins = Array(96).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const luma = 0.213 * data[i] + 0.715 * data[i + 1] + 0.072 * data[i + 2];
    bins[Math.floor((luma / 256) * bins.length)] += data[i + 3] / 255;
  }
  return bins;
}

export function histogramHeights(bins, scale = 'linear') {
  const counts = bins.map((count) => (Number.isFinite(count) && count > 0 ? count : 0));
  const peak = counts.reduce((max, count) => Math.max(max, count), 0);
  return counts.map((count) => {
    if (!peak) return 0;
    return scale === 'log' ? Math.log1p(count) / Math.log1p(peak) : count / peak;
  });
}

export function histogramPath(bins, scale = 'linear') {
  const heights = histogramHeights(bins, scale);
  if (!heights.some(Boolean)) return '';
  let path = 'M0 100';
  for (const height of heights) {
    path += `V${Math.round((1 - height) * 10000) / 100}h1`;
  }
  return path + 'V100Z';
}
