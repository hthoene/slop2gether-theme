import { drawingPng, drawingSvg } from '@slop2gether/react';
import { tints, type Page } from './burl-book';
import { rulingInk, rulingPath, rulingWidth } from './burl-paper';
import { loadPhoto } from './burl-storage';

async function photoOf({ photo }: Page) {
  if (!photo) return;
  if (photo.own) {
    const saved = await loadPhoto(photo.source).catch(() => undefined);
    if (!saved) throw new Error('The photo of this page is no longer on this device.');
    return saved;
  }
  const response = await fetch(photo.source);
  if (!response.ok) throw new Error('The photo of this page could not be loaded.');
  return response.blob();
}

async function pictureOf(page: Page) {
  const { width, height } = page.drawing;
  const photo = await photoOf(page);
  const bitmap = photo && (await createImageBitmap(photo));
  const lines = rulingPath(page.paper, width, height);
  return drawingPng(page.drawing, {
    background: tints[page.paper.tint].color,
    under(context) {
      context.lineWidth = rulingWidth(page.paper);
      context.lineCap = 'round';
      context.strokeStyle = rulingInk.color;
      context.globalAlpha = rulingInk.opacity;
      context.stroke(new Path2D(lines));
      context.globalAlpha = page.photo?.opacity ?? 1;
      if (bitmap) context.drawImage(bitmap, 0, 0, width, height);
    },
  });
}

const dataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

async function vectorOf(page: Page) {
  const { width, height } = page.drawing;
  const photo = await photoOf(page);
  const lines = rulingPath(page.paper, width, height);
  const ruling =
    lines &&
    `<path d="${lines}" stroke="${rulingInk.color}" stroke-opacity="${rulingInk.opacity}" ` +
      `stroke-width="${rulingWidth(page.paper)}" stroke-linecap="round"/>`;
  const image =
    photo &&
    `<image href="${await dataUrl(photo)}" width="${width}" height="${height}" ` +
      `opacity="${page.photo!.opacity}"/>`;
  const markup = drawingSvg(page.drawing, {
    background: tints[page.paper.tint].color,
    under: `${ruling}${image ?? ''}`,
  });
  return new Blob([markup], { type: 'image/svg+xml' });
}

const fileName = (name: string, type: string) =>
  `${name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'page'}.${type}`;

export async function pageFile(page: Page, type: 'png' | 'svg') {
  const blob = await (type === 'png' ? pictureOf : vectorOf)(page);
  return new File([blob], fileName(page.name, type), { type: blob.type });
}

export function download(file: File) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

const probe = () => new File([''], 'page.png', { type: 'image/png' });
export const canShare = () => !!navigator.canShare?.({ files: [probe()] });
