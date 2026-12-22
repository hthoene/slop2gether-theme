'use client';

import { forwardRef, useEffect, useRef, type PointerEvent } from 'react';
import {
  originalCrop,
  photoCropRect,
  photoCropStyles,
  rotatePhotoCrop,
  type PhotoCropValue,
} from '@slop2gether/theme/components/photo-crop.mjs';
import { classes, type ControlProps } from './control.js';
import { Button } from './button.js';
import { SegmentedControl } from './segmented-control.js';
import { Slider } from './slider.js';
import { useNumbers, useTexts } from './language.js';

export const photoCropTexts = {
  zoom: 'Zoom',
  x: 'Horizontal',
  y: 'Vertical',
  original: 'Original',
  rotate: 'Rotate',
  reset: 'Reset',
  ratio: 'Aspect ratio',
};

export { originalCrop, photoCropRect, rotatePhotoCrop, type PhotoCropValue };

export type PhotoCropProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  src: string;
  alt: string;
  width: number;
  height: number;
  value: PhotoCropValue;
  onValueChange: (value: PhotoCropValue) => void;
  ratios?: readonly { label: string; ratio: number }[];
  labels?: Partial<typeof photoCropTexts>;
};

type FrameProps = Pick<
  PhotoCropProps,
  'src' | 'alt' | 'width' | 'height' | 'value' | 'onValueChange'
> & {
  rect: ReturnType<typeof photoCropRect>;
};

function pan(start: number, distance: number, travel: number) {
  if (!travel) return start;
  return Math.min(100, Math.max(0, Math.round(start - (distance * 100) / travel)));
}

function CropFrame({ src, alt, width, height, value, rect, onValueChange }: FrameProps) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; left: number; top: number; start: PhotoCropValue } | null>(
    null,
  );
  const styles = photoCropStyles(width, value.rotation, rect);
  const movable = rect.maxX > 0 || rect.maxY > 0;

  useEffect(() => {
    if (!movable) return;
    const node = frame.current!;
    // A native fling after panning can consume the next tap on a crop control.
    function preventFling(event: TouchEvent) {
      if (drag.current && event.touches.length === 1 && event.cancelable) {
        event.preventDefault();
      }
    }
    node.addEventListener('touchmove', preventFling, { passive: false });
    return () => node.removeEventListener('touchmove', preventFling);
  }, [movable]);

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!movable || !event.isPrimary || event.button !== 0 || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, left: event.clientX, top: event.clientY, start: value };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current;
    if (!origin || origin.id !== event.pointerId) return;
    const scale = event.currentTarget.getBoundingClientRect().width / rect.width;
    onValueChange({
      ...value,
      x: pan(origin.start.x, event.clientX - origin.left, rect.maxX * scale),
      y: pan(origin.start.y, event.clientY - origin.top, rect.maxY * scale),
    });
  }

  return (
    <div className="s2g-crop-preview">
      <div
        ref={frame}
        className="s2g-crop-frame"
        data-movable={movable}
        style={styles.frame}
        onPointerDown={begin}
        onPointerMove={move}
        onLostPointerCapture={(event) => {
          if (drag.current?.id === event.pointerId) drag.current = null;
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          width={width}
          height={height}
          style={styles.image}
        />
        <span aria-hidden="true" />
      </div>
    </div>
  );
}

const formats = [
  { label: '1:1', ratio: 1 },
  { label: '4:5', ratio: 4 / 5 },
  { label: '16:9', ratio: 16 / 9 },
];

function CropRanges({
  value,
  rect,
  labels,
  onValueChange,
}: Pick<FrameProps, 'value' | 'rect' | 'onValueChange'> & {
  labels: typeof photoCropTexts;
}) {
  const { percent } = useNumbers();
  const fields = [
    { key: 'zoom', label: labels.zoom, min: 100, max: 400 },
    { key: 'x', label: labels.x, disabled: !rect.maxX },
    { key: 'y', label: labels.y, disabled: !rect.maxY },
  ] as const;
  return (
    <div className="s2g-crop-ranges">
      {fields.map(({ key, ...field }) => (
        <Slider
          {...field}
          key={key}
          value={value[key]}
          formatValue={percent}
          onChange={(event) =>
            onValueChange({ ...value, [key]: event.currentTarget.valueAsNumber })
          }
        />
      ))}
    </div>
  );
}

export const PhotoCrop = forwardRef<HTMLDivElement, PhotoCropProps>(function PhotoCrop(
  {
    src,
    alt,
    width,
    height,
    value,
    onValueChange,
    ratios = formats,
    labels: customLabels,
    className,
    ...props
  },
  ref,
) {
  const labels = useTexts('PhotoCrop', photoCropTexts, customLabels);
  const rect = photoCropRect(width, height, value);
  const options = [{ label: labels.original, ratio: 0 }, ...ratios];

  return (
    <div {...props} ref={ref} className={classes('s2g-photo-crop', className)}>
      <CropFrame {...{ src, alt, width, height, value, rect, onValueChange }} />
      <div className="s2g-crop-actions">
        <Button onClick={() => onValueChange(rotatePhotoCrop(value))}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9a9 9 0 0 1 17-1M15 8h6V2M5 13h14v8H5z" />
          </svg>
          <span>{labels.rotate}</span>
        </Button>
        <output dir="ltr">
          <span>
            {Math.round(rect.width)} × {Math.round(rect.height)} px
          </span>{' '}
          <span>{value.rotation}°</span>
        </output>
        <Button onClick={() => onValueChange(originalCrop)}>
          <span>{labels.reset}</span>
        </Button>
      </div>
      <SegmentedControl
        label={labels.ratio}
        value={String(value.ratio)}
        items={options.map(({ label, ratio }) => ({ label, value: String(ratio) }))}
        onValueChange={(ratio) => onValueChange({ ...value, ratio: Number(ratio) })}
      />
      <CropRanges {...{ value, rect, labels, onValueChange }} />
    </div>
  );
});
