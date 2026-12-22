import { useEffect, useRef, useState } from 'react';
import { brightnessBins, Histogram, type PhotoCropValue } from '@slop2gether/react';
import type { Edit, Photo } from './lunar-proofs';
import { adjustPixels, loadPhoto, sampleCrop } from './photo-export';

function describeBrightness(bins: number[]) {
  const total = bins.reduce((sum, count) => sum + count, 0);
  if (!total) return 'No visible pixels.';
  const share = (end: number) => {
    const count = bins.slice(0, end).reduce((sum, value) => sum + value, 0);
    return Math.round((100 * count) / total);
  };
  const shadows = share(bins.length / 3);
  const highlights = 100 - share((bins.length * 2) / 3);
  const midtones = 100 - shadows - highlights;
  return `About ${shadows}% shadows, ${midtones}% midtones and ${highlights}% highlights.`;
}

function useBrightness(src: string, { crop, values }: Edit) {
  const [image, setImage] = useState<HTMLImageElement>();
  const [bins, setBins] = useState<number[] | null>();
  const sample = useRef<{ crop: PhotoCropValue; pixels: Uint8ClampedArray } | null>(null);

  useEffect(() => {
    let active = true;
    void loadPhoto(src).then(
      (image) => {
        if (!active) return;
        sample.current = null;
        setImage(image);
      },
      () => {
        if (active) setBins(null);
      },
    );
    return () => {
      active = false;
    };
  }, [src]);

  useEffect(() => {
    if (!image) return;
    const frame = requestAnimationFrame(() => {
      try {
        if (sample.current?.crop !== crop) {
          sample.current = { crop, pixels: sampleCrop(image, crop) };
        }
        const data = sample.current.pixels.slice();
        adjustPixels(data, values);
        setBins(brightnessBins(data));
      } catch {
        setBins(null);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [image, crop, values]);

  return bins;
}

export function ProofHistogram({ photo, edit }: { photo: Photo; edit: Edit }) {
  const bins = useBrightness(photo.src, edit);
  const summary = bins ? describeBrightness(bins) : bins === null ? 'Unavailable.' : 'Loading.';
  return (
    <Histogram
      bins={bins ?? []}
      scale="log"
      label={`${photo.title} brightness from black to white. ${summary}`}
      startLabel="Black"
      endLabel="White"
    />
  );
}
