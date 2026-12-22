import { createContext } from 'react';

type Point = { x: number; y: number };
type Size = { width: number; height: number };

export type CanvasView = {
  view: Point & { scale: number };
  bounds: Size;
  fitScale: number;
  fit: () => void;
  /** Places an artwork point at an offset from the viewport center. */
  show: (target: Point, scale: number, at?: Point) => void;
};

/** Lets overlays inside the artwork read and change the current view. */
export const CanvasViewContext = createContext<CanvasView | null>(null);
