export function getRangeSliderBounds(options: {
  lower: number;
  upper: number;
  min?: number;
  max?: number;
  step?: number | 'any';
  minSpan?: number;
}): {
  lower: number;
  upper: number;
  lowerMax: number;
  upperMin: number;
  minSpan: number;
};
