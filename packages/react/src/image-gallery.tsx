'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import { bindImageGallery } from '@slop2gether/theme/components/image-gallery.mjs';
import { classes, type ControlProps } from './control.js';
import { Button } from './button.js';
import { Dialog } from './dialog.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';

export const imageGalleryTexts = {
  openLabel: 'Enlarge image',
  closeLabel: 'Close',
  startLabel: 'Start',
  pauseLabel: 'Pause',
};

export type ImageGalleryItem = {
  src: string;
  thumbnailSrc?: string;
  alt: string;
  caption?: string;
};

export type ImageGalleryProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  images: readonly ImageGalleryItem[];
  openLabel?: string;
  closeLabel?: string;
  autoPlayInterval?: number;
  startLabel?: string;
  pauseLabel?: string;
};

type ViewProps = Pick<ImageGalleryProps, 'images' | 'openLabel'> & { index: number };

function View({ images, index, openLabel }: ViewProps) {
  const image = images[index];
  return (
    <div className="s2g-image-gallery-view">
      <div className="s2g-image-gallery-frame">
        <img src={image.src} alt={image.alt} />
        {openLabel && (
          <IconButton label={openLabel} aria-haspopup="dialog">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" />
            </svg>
          </IconButton>
        )}
      </div>
      <div role="status" aria-atomic="true">
        <span>{image.caption || image.alt}</span>
        <span>
          {index + 1} / {images.length}
        </span>
      </div>
      <div className="s2g-image-gallery-thumbnails">
        {images.map((item, i) => (
          <button
            key={item.src}
            type="button"
            aria-label={item.caption || item.alt}
            aria-current={i === index || undefined}
            tabIndex={i === index ? 0 : -1}
          >
            <img src={item.thumbnailSrc || item.src} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

function useGallery(images: readonly ImageGalleryItem[], autoPlayInterval = 0) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const empty = images.length === 0;
  const interval =
    images.length > 1 && Number.isFinite(autoPlayInterval) ? Math.max(0, autoPlayInterval) : 0;
  useEffect(() => {
    if (dialog.current) return bindImageGallery(dialog.current.parentElement!, setSelected);
  }, [empty, interval]);

  return { dialog, interval, index: Math.min(selected, images.length - 1) };
}

export const ImageGallery = forwardRef<HTMLDivElement, ImageGalleryProps>(function ImageGallery(
  {
    label,
    images,
    openLabel,
    closeLabel,
    autoPlayInterval,
    startLabel,
    pauseLabel,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('ImageGallery', imageGalleryTexts, {
    openLabel,
    closeLabel,
    startLabel,
    pauseLabel,
  });
  const { dialog, interval, index } = useGallery(images, autoPlayInterval);
  if (!images.length) return null;
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      ref={ref}
      className={classes('s2g-image-gallery', className)}
    >
      {interval > 0 && (
        <div className="s2g-image-gallery-playback">
          <span>{label}</span>
          <Button data-interval={interval}>
            <span>{texts.startLabel}</span>
            <span>{texts.pauseLabel}</span>
          </Button>
        </div>
      )}
      <View images={images} index={index} openLabel={texts.openLabel} />
      <Dialog ref={dialog} aria-label={label}>
        <div className="s2g-dialog-header">
          <span className="s2g-dialog-title">{label}</span>
          <IconButton label={texts.closeLabel} data-close="">
            <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M5 5l14 14M5 19 19 5" />
            </svg>
          </IconButton>
        </div>
        <View images={images} index={index} />
      </Dialog>
    </div>
  );
});
