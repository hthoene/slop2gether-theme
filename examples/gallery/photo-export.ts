import { photoCropRect, type PhotoCropValue } from '@slop2gether/react';
import { photoFilter } from './photo-tools';

type Adjustments = Record<string, number>;

// Apply the same CSS filter sequence on browsers without Canvas 2D filter support.
function adjustPixels(context: CanvasRenderingContext2D, values: Adjustments) {
  const { width, height } = context.canvas;
  const pixels = context.getImageData(0, 0, width, height);
  const { data } = pixels;
  const light = 1 + values.brightness / 100;
  const contrast = 1 + values.contrast / 100;
  const saturation = 1 + values.saturate / 100;
  const tone = (value: number) =>
    Math.min(255, Math.max(0, (Math.min(255, value * light) - 127.5) * contrast + 127.5));

  for (let i = 0; i < data.length; i += 4) {
    const red = tone(data[i]);
    const green = tone(data[i + 1]);
    const blue = tone(data[i + 2]);
    const gray = 0.213 * red + 0.715 * green + 0.072 * blue;
    data[i] = gray + (red - gray) * saturation;
    data[i + 1] = gray + (green - gray) * saturation;
    data[i + 2] = gray + (blue - gray) * saturation;
  }
  context.putImageData(pixels, 0, 0);
}

export function downloadCrop(
  image: HTMLImageElement,
  crop: PhotoCropValue,
  filename: string,
  values?: Adjustments,
) {
  const { naturalWidth: width, naturalHeight: height } = image;
  const rect = photoCropRect(width, height, crop);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(rect.width);
  canvas.height = Math.round(rect.height);
  const context = canvas.getContext('2d')!;
  context.scale(canvas.width / rect.width, canvas.height / rect.height);
  context.translate(
    rect.maxX / 2 - rect.x + rect.width / 2,
    rect.maxY / 2 - rect.y + rect.height / 2,
  );
  context.rotate((crop.rotation * Math.PI) / 180);
  const supportsFilter = 'filter' in context;
  if (values && supportsFilter) context.filter = photoFilter(values);
  context.drawImage(image, -width / 2, -height / 2);
  if (values && !supportsFilter) adjustPixels(context, values);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
}
