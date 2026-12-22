/* global document, DOMMatrix, Path2D */
import {
  grainScale,
  grainSize,
  hasOutline,
  pencilGrain,
  strokeBounds,
  strokePath,
  traceStroke,
} from './drawing-ink.mjs';

const shapes = new WeakMap();

/** Strokes never change after they are drawn, so their outline is worked out once. */
export function strokeShape(stroke) {
  let shape = shapes.get(stroke);
  if (!shape) {
    const path = new Path2D();
    traceStroke(path, stroke);
    shape = { path, bounds: strokeBounds(stroke) };
    shapes.set(stroke, shape);
  }
  return shape;
}

export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const pencils = new Map();

function pencilTile(color) {
  let tile = pencils.get(color);
  if (!tile) {
    tile = createCanvas(grainSize, grainSize);
    const context = tile.getContext('2d');
    context.fillStyle = color;
    for (const [x, y, length, opacity] of pencilGrain()) {
      context.globalAlpha = opacity;
      context.fillRect(x, y, length, 1);
    }
    if (pencils.size > 40) pencils.clear();
    pencils.set(color, tile);
  }
  return tile;
}

function pencilPaint(context, color) {
  const pattern = context.createPattern(pencilTile(color), 'repeat');
  pattern.setTransform(new DOMMatrix([grainScale, 0, 0, grainScale, 0, 0]));
  return pattern;
}

const blending = { eraser: 'destination-out', wash: 'multiply' };

export function paintStroke(context, stroke) {
  const { path } = strokeShape(stroke);
  const { tool, color, size, opacity } = stroke;
  context.globalAlpha = opacity;
  context.globalCompositeOperation = blending[tool] ?? 'source-over';
  if (hasOutline(stroke)) {
    context.fillStyle = tool === 'pencil' ? pencilPaint(context, color) : color;
    context.fill(path);
  } else {
    context.strokeStyle = tool === 'eraser' ? '#000' : color;
    context.lineWidth = size;
    context.lineCap = context.lineJoin = 'round';
    context.stroke(path);
  }
  context.globalAlpha = 1;
  context.globalCompositeOperation = 'source-over';
}

export const overlaps = (a, b) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** Erasing and washes only affect their own layer, so such layers are painted separately first. */
const needsOwnCanvas = ({ opacity = 1, strokes }) =>
  opacity < 1 || strokes.some(({ tool }) => tool in blending);

/** Paints layers bottom up. Pauses after a few strokes so that a caller can share its time. */
export function* paintLayers(context, layers, area) {
  let scratch;
  for (const layer of layers.toReversed()) {
    if (layer.hidden || !layer.strokes.length) continue;
    const { canvas } = context;
    let target = context;
    if (needsOwnCanvas(layer)) {
      scratch ??= createCanvas(canvas.width, canvas.height).getContext('2d');
      target = scratch;
      target.resetTransform();
      target.clearRect(0, 0, canvas.width, canvas.height);
      target.setTransform(context.getTransform());
    }
    let count = 0;
    for (const stroke of layer.strokes) {
      if (area && !overlaps(strokeShape(stroke).bounds, area)) continue;
      paintStroke(target, stroke);
      if (++count % 12 === 0) yield;
    }
    if (target === context) continue;
    context.save();
    context.resetTransform();
    context.globalAlpha = layer.opacity ?? 1;
    context.drawImage(scratch.canvas, 0, 0);
    context.restore();
  }
  if (scratch) scratch.canvas.width = 0;
}

/** Paints a whole drawing in its own units. Scale the context first for another size. */
export function paintDrawing(context, { layers }) {
  for (const pause of paintLayers(context, layers)) void pause;
}

/** Paper and picture to paint below the strokes. */
function paintUnder(context, { width, height }, { background, under }) {
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
  }
  if (!under) return;
  context.save();
  under(context);
  context.restore();
}

export async function drawingPng(drawing, { width = drawing.width * 2, ...options } = {}) {
  const scale = width / drawing.width;
  const canvas = createCanvas(Math.round(width), Math.round(drawing.height * scale));
  const context = canvas.getContext('2d');
  context.scale(scale, scale);
  paintUnder(context, drawing, options);
  paintDrawing(context, drawing);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  canvas.width = 0;
  if (!blob) throw new Error('The picture is too large for this device.');
  return blob;
}

const escapeXml = (text) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

/** One tile per pencil color. All of them share the grain, which is drawn once. */
function grainPatterns(colors) {
  if (!colors.length) return '';
  const rows = new Map();
  for (const [x, y, length, opacity] of pencilGrain()) {
    rows.set(opacity, (rows.get(opacity) ?? '') + `M${x} ${y}h${length}v1h-${length}z`);
  }
  const grain = [...rows].map(([opacity, d]) => `<path opacity="${opacity}" d="${d}"/>`).join('');
  const patterns = colors.map(
    (color, index) =>
      `<pattern id="pencil-${index}" width="${grainSize}" height="${grainSize}" ` +
      `patternUnits="userSpaceOnUse" patternTransform="scale(${grainScale})">` +
      `<use href="#grain" fill="${escapeXml(color)}"/></pattern>`,
  );
  return `<g id="grain">${grain}</g>${patterns.join('')}`;
}

function strokeSvg(stroke, paint) {
  const { size, opacity } = stroke;
  const alpha = opacity < 1 ? ` opacity="${opacity}"` : '';
  const d = strokePath(stroke);
  if (hasOutline(stroke)) return `<path d="${d}" fill="${paint}"${alpha}/>`;
  const blend = stroke.tool === 'wash' ? ' style="mix-blend-mode:multiply"' : '';
  return (
    `<path d="${d}" fill="none" stroke="${paint}" stroke-width="${size}" ` +
    `stroke-linecap="round" stroke-linejoin="round"${alpha}${blend}/>`
  );
}

function layerSvg({ strokes, opacity = 1 }, defs, paints) {
  let body = '';
  let erased = '';
  // A mask hides what earlier strokes left. Later strokes are drawn on top of it again.
  function applyMask() {
    if (!erased) return;
    const id = `erased-${defs.length}`;
    defs.push(
      `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100%" y="-100%" width="300%" ` +
        `height="300%"><rect x="-100%" y="-100%" width="300%" height="300%" fill="#fff"/>` +
        `${erased}</mask>`,
    );
    body = `<g mask="url(#${id})">${body}</g>`;
    erased = '';
  }
  for (const stroke of strokes) {
    if (stroke.tool === 'eraser') {
      if (body) erased += strokeSvg(stroke, '#000');
      continue;
    }
    applyMask();
    body += strokeSvg(stroke, paints(stroke));
  }
  applyMask();
  const alpha = opacity < 1 ? ` opacity="${opacity}"` : '';
  return body && `<g style="isolation:isolate"${alpha}>${body}</g>`;
}

export function drawingSvg(drawing, { background, under = '' } = {}) {
  const { width, height } = drawing;
  const colors = [];
  const defs = [];
  function paints({ tool, color }) {
    if (tool !== 'pencil') return escapeXml(color);
    if (!colors.includes(color)) colors.push(color);
    return `url(#pencil-${colors.indexOf(color)})`;
  }
  const layers = drawing.layers
    .filter(({ hidden }) => !hidden)
    .toReversed()
    .map((layer) => layerSvg(layer, defs, paints))
    .join('');
  const sheet = background
    ? `<rect width="${width}" height="${height}" fill="${escapeXml(background)}"/>`
    : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `width="${width}" height="${height}">` +
    `<defs>${grainPatterns(colors)}${defs.join('')}</defs>${sheet}${under}${layers}</svg>`
  );
}
