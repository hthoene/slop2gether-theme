export function getRangeSliderBounds(options: {
  lower: number;
  upper: number;
  min?: number;
  max?: number;
  step?: number | 'any';
  minSpan?: number;
  maxSpan?: number;
}): {
  lower: number;
  upper: number;
  lowerMin: number;
  lowerMax: number;
  upperMin: number;
  upperMax: number;
  minSpan: number;
};
