export const toneFields = [
  { id: 'exposure', label: 'Exposure', group: 'Light', min: -3, max: 3, step: 0.1 },
  { id: 'contrast', label: 'Contrast', group: 'Light', min: -100, max: 100, step: 1 },
  { id: 'highlights', label: 'Highlights', group: 'Light', min: -100, max: 100, step: 1 },
  { id: 'shadows', label: 'Shadows', group: 'Light', min: -100, max: 100, step: 1 },
  { id: 'temperature', label: 'Warmth', group: 'Color', min: -100, max: 100, step: 1 },
  { id: 'tint', label: 'Tint', group: 'Color', min: -100, max: 100, step: 1 },
  { id: 'saturation', label: 'Saturation', group: 'Color', min: -100, max: 100, step: 1 },
] as const;

export type ToneKey = (typeof toneFields)[number]['id'];
export type Tone = Record<ToneKey, number>;

export const neutralTone: Tone = {
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  temperature: 0,
  tint: 0,
  saturation: 0,
};

export function isNeutral(tone: Tone) {
  return toneFields.every(({ id }) => tone[id] === 0);
}

export function formatTone(id: ToneKey, value: number) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  const size = Math.abs(value);
  return sign + (id === 'exposure' ? size.toFixed(1) + ' EV' : size);
}

function smooth(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

function decode(value: number) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function encode(value: number) {
  return value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
}

/** Exposure and white balance scale linear light. The remaining curves shape the encoded value. */
function toneCurve(tone: Tone, gain: number) {
  const contrast = 1 + tone.contrast / (tone.contrast > 0 ? 125 : 200);
  const highlights = tone.highlights / 100;
  const shadows = tone.shadows / 100;
  const scale = gain * 2 ** tone.exposure;
  return Uint8ClampedArray.from({ length: 256 }, (_, input) => {
    let value = scale === 1 ? input / 255 : encode(decode(input / 255) * scale);
    // Pull bright values back before clipping so that recovery still finds detail there.
    const bright = smooth((value - 0.4) / 0.6);
    value += highlights * bright * (highlights < 0 ? (value - 0.4) * 0.55 : 0.18);
    const dark = Math.max(0, 1 - value / 0.6);
    value += shadows * value * dark * dark * (shadows > 0 ? 1.5 : 0.9);
    return ((value - 0.46) * contrast + 0.46) * 255;
  });
}

export function applyTone(data: Uint8ClampedArray, tone: Tone) {
  if (isNeutral(tone)) return;
  const warmth = tone.temperature / 100;
  const red = toneCurve(tone, 2 ** (warmth * 0.4));
  const green = toneCurve(tone, 2 ** (tone.tint / -300));
  const blue = toneCurve(tone, 2 ** (warmth * -0.5));
  const saturation = 1 + tone.saturation / 100;
  for (let i = 0; i < data.length; i += 4) {
    const r = red[data[i]];
    const g = green[data[i + 1]];
    const b = blue[data[i + 2]];
    if (saturation === 1) {
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    } else {
      const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      data[i] = gray + (r - gray) * saturation;
      data[i + 1] = gray + (g - gray) * saturation;
      data[i + 2] = gray + (b - gray) * saturation;
    }
  }
}
