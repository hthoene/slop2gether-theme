'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { paintDrawing, type Drawing } from '@slop2gether/theme/components/drawing-surface.mjs';
import { classes, type ControlProps } from './control.js';

export type DrawingImageProps = Omit<ControlProps<'canvas'>, 'children' | 'width' | 'height'> & {
  drawing: Drawing;
  /** Describes the drawing. Without it, the image counts as decoration. */
  label?: string;
};

/** A drawing that cannot be changed, painted sharply at the size it is shown. */
export const DrawingImage = forwardRef<HTMLCanvasElement, DrawingImageProps>(function DrawingImage(
  { drawing, label, className, style, ...props },
  ref,
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useImperativeHandle(ref, () => canvas.current!, []);

  useEffect(() => {
    const node = canvas.current!;
    let painted = 0;
    function paint() {
      const width = Math.round(node.clientWidth * window.devicePixelRatio);
      if (!width || width === painted) return;
      painted = width;
      node.width = width;
      node.height = Math.round((width * drawing.height) / drawing.width);
      const context = node.getContext('2d')!;
      context.scale(width / drawing.width, width / drawing.width);
      paintDrawing(context, drawing);
    }
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(node);
    return () => observer.disconnect();
  }, [drawing]);

  return (
    <canvas
      {...props}
      ref={canvas}
      className={classes('s2g-drawing-image', className)}
      style={{ aspectRatio: `${drawing.width} / ${drawing.height}`, ...style }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
});
