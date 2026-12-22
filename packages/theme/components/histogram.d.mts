export function brightnessBins(data: Uint8ClampedArray): number[];
export function histogramHeights(bins: readonly number[], scale?: 'linear' | 'log'): number[];
export function histogramPath(bins: readonly number[], scale?: 'linear' | 'log'): string;
