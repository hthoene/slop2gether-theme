export const drawingToolKinds = Object.freeze(['pencil', 'ink', 'wash', 'eraser']);

/** Starting values. Every tool keeps its own color, size and opacity. */
export const defaultDrawingTools = Object.freeze({
  active: 'pencil',
  shape: 'free',
  settings: Object.freeze({
    pencil: Object.freeze({ color: '#3f3c39', size: 4, opacity: 0.85 }),
    ink: Object.freeze({ color: '#1d1c1f', size: 5, opacity: 1 }),
    wash: Object.freeze({ color: '#c08a3e', size: 44, opacity: 0.35 }),
    eraser: Object.freeze({ color: '#ffffff', size: 36, opacity: 1 }),
  }),
});

export function createDrawing({ width, height, label = 'Layer 1' }) {
  return { width, height, layers: [{ id: 'layer-1', label, strokes: [] }] };
}

export const isDrawingEmpty = ({ layers }) => layers.every(({ strokes }) => !strokes.length);

/** Adds strokes to a layer, by default to the one on top. */
export function addStrokes(drawing, strokes, layerId = drawing.layers[0]?.id) {
  const layers = drawing.layers.map((layer) =>
    layer.id === layerId ? { ...layer, strokes: [...layer.strokes, ...strokes] } : layer,
  );
  return { ...drawing, layers };
}

export const serializeDrawing = ({ width, height, layers }) =>
  JSON.stringify({ version: 1, width, height, layers });

const isObject = (value) => typeof value === 'object' && value !== null;
const isShare = (value) => Number.isFinite(value) && value >= 0 && value <= 1;
const isLength = (value) => Number.isFinite(value) && value > 0;

function isStroke(value) {
  return (
    isObject(value) &&
    drawingToolKinds.includes(value.tool) &&
    typeof value.color === 'string' &&
    isLength(value.size) &&
    isShare(value.opacity) &&
    Array.isArray(value.points) &&
    value.points.length > 0 &&
    value.points.length % 3 === 0 &&
    value.points.every((number) => Number.isFinite(number))
  );
}

function isLayer(value) {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.label === 'string' &&
    (value.opacity === undefined || isShare(value.opacity)) &&
    Array.isArray(value.strokes) &&
    value.strokes.every(isStroke)
  );
}

/** Reads a saved drawing. Returns null for anything else, including a newer version. */
export function parseDrawing(text) {
  let saved;
  try {
    saved = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(saved) || saved.version !== 1) return null;
  const { width, height, layers } = saved;
  if (!isLength(width) || !isLength(height)) return null;
  if (!Array.isArray(layers) || !layers.length || !layers.every(isLayer)) return null;
  if (new Set(layers.map(({ id }) => id)).size !== layers.length) return null;
  return { width, height, layers };
}
