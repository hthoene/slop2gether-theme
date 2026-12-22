import { isValidPage, type PageCorners } from '@slop2gether/react';

// Project the unit square onto the four points in photo pixels.
function projection(corners: PageCorners, photo: HTMLCanvasElement) {
  const [a, b, c, d] = corners.map(({ x, y }) => ({
    x: (x * photo.width) / 100,
    y: (y * photo.height) / 100,
  }));
  const dx = a.x - b.x + c.x - d.x;
  const dy = a.y - b.y + c.y - d.y;
  const det = (b.x - c.x) * (d.y - c.y) - (b.y - c.y) * (d.x - c.x);
  const g = (dx * (d.y - c.y) - dy * (d.x - c.x)) / det;
  const h = (dy * (b.x - c.x) - dx * (b.y - c.y)) / det;
  return [
    b.x * (1 + g) - a.x,
    d.x * (1 + h) - a.x,
    a.x,
    b.y * (1 + g) - a.y,
    d.y * (1 + h) - a.y,
    a.y,
    g,
    h,
    1,
  ];
}

// Homogeneous coordinates divide out the determinant.
function inverse([a, b, c, d, e, f, g, h, i]: number[]) {
  return [
    e * i - f * h,
    c * h - b * i,
    b * f - c * e,
    f * g - d * i,
    a * i - c * g,
    c * d - a * f,
    d * h - e * g,
    b * g - a * h,
    a * e - b * d,
  ];
}

function sample(source: ImageData, x: number, y: number, target: ImageData, offset: number) {
  const { width, height, data } = source;
  const left = Math.floor(x);
  const top = Math.floor(y);
  const dx = x - left;
  const dy = y - top;
  const a = 4 * (top * width + left);
  const b = left + 1 < width ? a + 4 : a;
  const row = top + 1 < height ? 4 * width : 0;
  for (let channel = 0; channel < 4; channel++) {
    const l = a + channel;
    const r = b + channel;
    const upper = data[l] * (1 - dx) + data[r] * dx;
    const lower = data[l + row] * (1 - dx) + data[r + row] * dx;
    target.data[offset + channel] = upper * (1 - dy) + lower * dy;
  }
}

export function projectPage(
  photo: HTMLCanvasElement,
  page: HTMLCanvasElement,
  corners: PageCorners,
  target: 'photo' | 'page',
) {
  if (!isValidPage(corners)) return;
  const scan = target === 'page';
  const matrix = projection(corners, photo);
  const [a, b, c, d, e, f, g, h, i] = scan ? matrix : inverse(matrix);
  const source = scan ? photo : page;
  const dest = scan ? page : photo;
  const context = dest.getContext('2d')!;
  const pixels = (canvas: HTMLCanvasElement) =>
    canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
  const input = pixels(source);
  const image = pixels(dest);

  // Sample backwards from destination pixel centres to avoid holes along sloping edges.
  for (let y = 0; y < dest.height; y++) {
    const v = (y + 0.5) / (scan ? page.height : 1);
    for (let x = 0; x < dest.width; x++) {
      const u = (x + 0.5) / (scan ? page.width : 1);
      const w = g * u + h * v + i;
      const sx = ((a * u + b * v + c) / w) * (scan ? 1 : page.width);
      const sy = ((d * u + e * v + f) / w) * (scan ? 1 : page.height);
      if (sx >= 0 && sx < source.width && sy >= 0 && sy < source.height) {
        sample(
          input,
          Math.max(0, sx - 0.5),
          Math.max(0, sy - 0.5),
          image,
          4 * (y * dest.width + x),
        );
      }
    }
  }
  context.putImageData(image, 0, 0);
}
