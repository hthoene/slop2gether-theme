import { isValidPage, type PageCorners } from '@slop2gether/react';

function fit(width: number, height: number, limit: number) {
  const scale = Math.min(1, limit / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export async function readPhoto(file: File) {
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = reject;
      image.src = url;
    });
    const { naturalWidth: width, naturalHeight: height } = image;
    // Keep the full camera frame out of the scan buffers.
    if (!width || !height || width * height > 50_000_000) throw new Error('Unsupported size');
    const canvas = document.createElement('canvas');
    Object.assign(canvas, fit(width, height, 1600));
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return context.getImageData(0, 0, canvas.width, canvas.height);
  } finally {
    URL.revokeObjectURL(url);
    image.removeAttribute('src');
  }
}

export function pageSize(photo: ImageData, corners: PageCorners) {
  // Estimate the original proportions from opposite edges in pixels, not percentages.
  const [top, right, bottom, left] = corners.map(({ x, y }, index) => {
    const next = corners[(index + 1) % 4];
    return Math.hypot((next.x - x) * photo.width, (next.y - y) * photo.height) / 100;
  });
  return fit((top + bottom) / 2, (left + right) / 2, 1200);
}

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

// Quarter turns copy whole pixels from the unrotated page, so repeated turns stay lossless.
export function drawTurned(page: HTMLCanvasElement, target: HTMLCanvasElement, turns: number) {
  const { width, height } = page;
  const context = target.getContext('2d')!;
  context.save();
  if (turns === 1) context.setTransform(0, 1, -1, 0, height, 0);
  if (turns === 2) context.setTransform(-1, 0, 0, -1, width, height);
  if (turns === 3) context.setTransform(0, -1, 1, 0, 0, width);
  context.imageSmoothingEnabled = false;
  context.globalCompositeOperation = 'copy';
  context.drawImage(page, 0, 0);
  context.restore();
}
