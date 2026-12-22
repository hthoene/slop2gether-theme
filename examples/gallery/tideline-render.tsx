import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { photoCropRect } from '@slop2gether/react';
import type { Edit, Photo } from './tideline-photos';
import { applyTone } from './tideline-tone';

declare const cropPhotos: Record<string, string>;

const thumbnailEdge = 480;
const previewEdge = 2048;
const keptPreviews = 10;

// Thumbnails stay in memory. Full previews are large, so only the latest ones are kept.
const thumbnails = new Map<string, HTMLCanvasElement>();
const previews = new Map<string, HTMLCanvasElement>();
const pending = new Map<string, Promise<void>>();

export async function decodePhoto(src: string) {
  const image = new Image();
  image.src = typeof cropPhotos === 'undefined' ? src : (cropPhotos[src] ?? src);
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) throw new Error('Empty image');
  return image;
}

function scaled(image: HTMLImageElement | HTMLCanvasElement, maxEdge: number) {
  const width = 'naturalWidth' in image ? image.naturalWidth : image.width;
  const height = 'naturalHeight' in image ? image.naturalHeight : image.height;
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function keepSource(src: string, image: HTMLImageElement) {
  const preview = scaled(image, previewEdge);
  previews.delete(src);
  previews.set(src, preview);
  if (previews.size > keptPreviews) previews.delete(previews.keys().next().value!);
  if (!thumbnails.has(src)) thumbnails.set(src, scaled(preview, thumbnailEdge));
}

function load(src: string) {
  let task = pending.get(src);
  if (!task) {
    task = decodePhoto(src)
      .then((image) => keepSource(src, image))
      .finally(() => pending.delete(src));
    pending.set(src, task);
  }
  return task;
}

function source(src: string, large: boolean) {
  return large ? (previews.get(src) ?? thumbnails.get(src)) : thumbnails.get(src);
}

export function render(
  image: HTMLImageElement | HTMLCanvasElement,
  { width, height }: Pick<Photo, 'width' | 'height'>,
  { crop, tone }: Edit,
  maxEdge: number,
  canvas = document.createElement('canvas'),
) {
  const rect = photoCropRect(width, height, crop);
  const available = 'naturalWidth' in image ? image.naturalWidth : image.width;
  const longest = Math.max(rect.width, rect.height);
  const scale = Math.min(available / width, maxEdge / longest);
  canvas.width = Math.max(1, Math.round(rect.width * scale));
  canvas.height = Math.max(1, Math.round(rect.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('No canvas available');
  context.imageSmoothingQuality = 'high';
  context.scale(canvas.width / rect.width, canvas.height / rect.height);
  context.translate(
    rect.maxX / 2 - rect.x + rect.width / 2,
    rect.maxY / 2 - rect.y + rect.height / 2,
  );
  context.rotate((crop.rotation * Math.PI) / 180);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  applyTone(pixels.data, tone);
  context.putImageData(pixels, 0, 0);
  return canvas;
}

/** Report when the pixels for a photo are ready and whether reading it failed. */
export function useSource(src: string, large = false) {
  const [state, setState] = useState({ version: 0, failed: '' });
  const ready = large ? previews.has(src) : thumbnails.has(src);
  useEffect(() => {
    if (ready) return;
    let active = true;
    load(src).then(
      () => active && setState(({ version }) => ({ version: version + 1, failed: '' })),
      () => active && setState(({ version }) => ({ version, failed: src })),
    );
    return () => {
      active = false;
    };
  }, [src, ready]);
  return { image: source(src, large), failed: state.failed === src };
}

type DevelopedProps = { photo: Photo; edit: Edit; large?: boolean; alt?: string };

export function Developed({ photo, edit, large = false, alt }: DevelopedProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { image, failed } = useSource(photo.src, large);
  const { crop, tone } = edit;
  const { width, height } = photo;

  useLayoutEffect(() => {
    if (!image || !canvas.current) return;
    render(image, { width, height }, { crop, tone }, Infinity, canvas.current);
  }, [image, width, height, crop, tone]);

  if (failed) {
    return (
      <span className="tideline-unreadable">
        This photo can no longer be read. Open the file again.
      </span>
    );
  }
  return <canvas ref={canvas} {...(alt ? { role: 'img', 'aria-label': alt } : {})} />;
}

/** Sample the developed thumbnail so that the histogram keeps up with a moving slider. */
export function useSample(photo: Photo, edit: Edit) {
  const { image } = useSource(photo.src);
  return useMemo(() => {
    if (!image) return new Uint8ClampedArray();
    const canvas = render(image, photo, edit, 256);
    const { width, height } = canvas;
    return canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
  }, [image, photo, edit]);
}

export function toBlob(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Too large to encode'))),
      type,
      0.92,
    );
  });
}

export function forgetSources(sources: string[]) {
  for (const src of sources) {
    thumbnails.delete(src);
    previews.delete(src);
  }
}
