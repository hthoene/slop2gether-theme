'use client';

import {
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import {
  addStrokes,
  connectDrawingSurface,
  type Drawing,
  type DrawingFingers,
  type DrawingStroke,
  type DrawingSurfaceOptions,
  type DrawingToolset,
} from '@slop2gether/theme/components/drawing-surface.mjs';
import { CanvasViewContext } from './canvas-view.js';
import { classes, type ControlProps } from './control.js';

export {
  addStrokes,
  createDrawing,
  defaultDrawingTools,
  drawingPng,
  drawingSvg,
  drawingToolKinds,
  isDrawingEmpty,
  paintDrawing,
  parseDrawing,
  serializeDrawing,
} from '@slop2gether/theme/components/drawing-surface.mjs';
export type {
  Drawing,
  DrawingFingers,
  DrawingLayer,
  DrawingPaper,
  DrawingShape,
  DrawingStroke,
  DrawingToolKind,
  DrawingToolset,
  DrawingToolSettings,
} from '@slop2gether/theme/components/drawing-surface.mjs';
export { useDrawingHistory } from './drawing-history.js';
export { DrawingImage, type DrawingImageProps } from './drawing-image.js';
export {
  DrawingTools,
  drawingToolsTexts,
  type DrawingColor,
  type DrawingToolsProps,
} from './drawing-tools.js';

export type DrawingSurfaceProps = Omit<ControlProps<'div'>, 'children' | 'onChange' | 'role'> &
  Pick<DrawingSurfaceOptions, 'onDrawingChange' | 'onBlocked' | 'onPen' | 'onUndo' | 'onRedo'> & {
    /** Says what the drawing shows. Screen readers cannot read the strokes. */
    label: string;
    drawing: Drawing;
    /** Runs once for each finished stroke with the new drawing. */
    onChange: (drawing: Drawing, stroke: DrawingStroke) => void;
    tools: DrawingToolset;
    /** The layer to draw on. The top layer by default. */
    layerId?: string;
    fingers?: DrawingFingers;
  };

/** Fills a positioned parent of the same proportions, such as the artwork of a ZoomableCanvas. */
export const DrawingSurface = forwardRef<HTMLDivElement, DrawingSurfaceProps>(
  function DrawingSurface(
    {
      label,
      drawing,
      onChange,
      tools,
      layerId,
      fingers = 'auto',
      onDrawingChange,
      onBlocked,
      onPen,
      onUndo,
      onRedo,
      className,
      ...props
    },
    ref,
  ) {
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const surface = useRef<ReturnType<typeof connectDrawingSurface>>(undefined);
    const view = useContext(CanvasViewContext)?.view;
    const options: DrawingSurfaceOptions = {
      drawing,
      tools,
      layerId,
      fingers,
      onStroke: (stroke, layer) => onChange(addStrokes(drawing, [stroke], layer), stroke),
      onDrawingChange,
      onBlocked,
      onPen,
      onUndo,
      onRedo,
    };
    const latest = useRef(options);

    useLayoutEffect(() => {
      latest.current = options;
      surface.current?.update(options);
    });

    useEffect(() => {
      const connected = connectDrawingSurface(root.current!, latest.current);
      surface.current = connected;
      return () => {
        surface.current = undefined;
        connected.destroy();
      };
    }, []);

    useEffect(() => surface.current?.refresh(), [view?.x, view?.y, view?.scale]);

    const layer = drawing.layers.find(({ id }) => id === layerId) ?? drawing.layers[0];
    return (
      <div
        {...props}
        ref={root}
        className={classes('s2g-drawing-surface', className)}
        role="img"
        aria-label={label}
        data-locked={layer.hidden || layer.locked || undefined}
      />
    );
  },
);
