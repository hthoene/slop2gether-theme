/** A small repeatable sequence, so each wall keeps its own stones. */
export function sequence(seed: number) {
  let value = seed * 48271;
  return () => {
    value = (value * 16807 + 11) % 2147483647;
    return value / 2147483647;
  };
}

const stones = ['#8f8b82', '#a39f95', '#77736b', '#b3aea2', '#86827c', '#99958a'];

function stone(x: number, y: number, width: number, height: number, random: () => number) {
  const nudge = (size: number) => (random() - 0.5) * size;
  const points = [
    [x + 1 + random() * 3, y + 1 + nudge(2)],
    [x + width / 2, y + nudge(3)],
    [x + width - 1 - random() * 3, y + 1 + nudge(2)],
    [x + width - 0.5, y + height - 1.5],
    [x + 0.5, y + height - 1.5],
  ];
  const fill = stones[Math.floor(random() * stones.length)];
  const path = points.map((point) => point.map(Math.round).join(' ')).join('L');
  return `<path fill="${fill}" d="M${path}z"/>`;
}

const shade = (x: number, y: number, width: number, height: number) =>
  `<path fill="#5d5b53" d="M${Math.round(x)} ${Math.round(y)}h${Math.ceil(width)}v${height}h-${Math.ceil(width)}z"/>`;

function hills(random: () => number, height: number, fill: string) {
  let path = `M0 ${height}`;
  for (let x = 60; x <= 480; x += 60) path += `L${x} ${Math.round(height - 22 + random() * 44)}`;
  return `<path fill="${fill}" d="${path}V320H0z"/>`;
}

const cache = new Map<number, string>();

/** Draws a fallen stretch of dry stone wall in place of a photo. */
export function samplePicture(seed: number) {
  const known = cache.get(seed);
  if (known) return known;
  const random = sequence(seed);
  const middle = 190 + random() * 110;
  const half = 48 + random() * 40;
  let wall = '';
  for (let row = 0; row < 8; row++) {
    const y = 226 - row * 17;
    for (let x = -8; x < 480;) {
      const width = 18 + random() * 26;
      const slope = half * (0.35 + row * 0.13);
      const standing = Math.abs(x + width / 2 - middle) > slope || row < 1;
      if (standing) wall += shade(x, y + 3, width, 15) + stone(x, y, width, 17, random);
      x += width;
    }
  }
  for (let x = -6; x < 480; x += 15) {
    const top = 86 + random() * 5;
    if (Math.abs(x + 7 - middle) < half * 1.45) continue;
    wall += shade(x, 98, 15, 12) + stone(x, top, 14.5, 109 - top, random);
  }
  for (let index = 0; index < 22; index++) {
    const size = 13 + random() * 16;
    const spread = (random() + random() - 1) * half * 1.8;
    wall += stone(middle + spread - size / 2, 226 + random() * 48, size, size * 0.7, random);
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" width="480" height="320">' +
    '<path fill="#cfd5d3" d="M0 0h480v320H0z"/>' +
    hills(random, 92, '#a7b0a4') +
    hills(random, 124, '#8b9983') +
    '<path fill="#5d5b53" d="M0 238h480v8H0z"/><path fill="#76875f" d="M0 243h480v77H0z"/>' +
    `${wall}</svg>`;
  const picture = 'data:image/svg+xml,' + encodeURIComponent(svg);
  cache.set(seed, picture);
  return picture;
}

export async function readPicture(file: File) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 900 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.7);
}
