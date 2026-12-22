export type DrawingToolKind = 'pencil' | 'ink' | 'wash' | 'eraser';
export type DrawingShape = 'free' | 'line' | 'rectangle' | 'ellipse';

export type DrawingStroke = {
  readonly tool: DrawingToolKind;
  /** Any CSS color. Has no effect for the eraser. */
  readonly color: string;
  /** Width in drawing units. */
  readonly size: number;
  /** From 0 to 1. */
  readonly opacity: number;
  /** x, y and pressure from 0 to 1 for each point, all in one list. */
  readonly points: readonly number[];
  /** Joins the points with straight lines instead of curves. */
  readonly sharp?: boolean;
};

export type DrawingLayer = {
  readonly id: string;
  readonly label: string;
  readonly hidden?: boolean;
  readonly locked?: boolean;
  readonly opacity?: number;
  readonly strokes: readonly DrawingStroke[];
};

export type Drawing = {
  readonly width: number;
  readonly height: number;
  /** The first layer lies on top. */
  readonly layers: readonly DrawingLayer[];
};

export type DrawingToolSettings = {
  readonly color: string;
  readonly size: number;
  readonly opacity: number;
};

export type DrawingToolset = {
  readonly active: DrawingToolKind;
  readonly shape: DrawingShape;
  readonly settings: Readonly<Record<DrawingToolKind, DrawingToolSettings>>;
};

/** `auto` lets fingers draw until a pen is used. After that they move the view. */
export type DrawingFingers = 'auto' | 'draw' | 'move';

export type DrawingSurfaceOptions = {
  drawing: Drawing;
  tools: DrawingToolset;
  /** The layer to draw on. The top layer by default. */
  layerId?: string;
  fingers?: DrawingFingers;
  /** Runs once per finished stroke. Add it to the drawing and call `update`. */
  onStroke: (stroke: DrawingStroke, layerId: string) => void;
  onDrawingChange?: (drawing: boolean) => void;
  /** Runs when someone tries to draw on a hidden or locked layer. */
  onBlocked?: (reason: 'hidden' | 'locked', layer: DrawingLayer) => void;
  /** Runs once when a pen touches the surface for the first time. */
  onPen?: () => void;
  /** Runs after a tap with two fingers. */
  onUndo?: () => void;
  /** Runs after a tap with three fingers. */
  onRedo?: () => void;
};

export type DrawingPaper = {
  /** CSS color of the paper. Transparent by default. */
  background?: string;
};

export const drawingToolKinds: readonly DrawingToolKind[];
export const defaultDrawingTools: DrawingToolset;
export function createDrawing(options: { width: number; height: number; label?: string }): Drawing;
export function isDrawingEmpty(drawing: Drawing): boolean;
export function addStrokes(
  drawing: Drawing,
  strokes: readonly DrawingStroke[],
  layerId?: string,
): Drawing;
export function serializeDrawing(drawing: Drawing): string;
export function parseDrawing(text: string): Drawing | null;
/** Paints all visible layers in drawing units. Scale the context first for another size. */
export function paintDrawing(context: CanvasRenderingContext2D, drawing: Drawing): void;
export function drawingPng(
  drawing: Drawing,
  options?: DrawingPaper & {
    /** Pixels. Twice the drawing's width by default. */
    width?: number;
    /** Paints a picture or ruled lines below the strokes, in drawing units. */
    under?: (context: CanvasRenderingContext2D) => void;
  },
): Promise<Blob>;
export function drawingSvg(
  drawing: Drawing,
  options?: DrawingPaper & {
    /** SVG markup below the strokes, in drawing units. */
    under?: string;
  },
): string;
export function connectDrawingSurface(
  root: HTMLElement,
  options: DrawingSurfaceOptions,
): {
  update: (options: Partial<DrawingSurfaceOptions>) => void;
  /** Call after the surface moved or changed its scale on the screen. */
  refresh: () => void;
  destroy: () => void;
};
