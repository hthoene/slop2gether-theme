/* global AbortController, document, DOMPoint, Path2D */

const pen = 8;
const ink = '#1c1c1c';
const fontSize = 96;
const font = `600 ${fontSize}px "Mona Sans", system-ui, sans-serif`;

export const signatureSize = Object.freeze({ width: 1000, height: 500 });
export const emptySignature = Object.freeze({
  method: 'draw',
  strokes: Object.freeze([]),
  name: '',
});

export function isSignatureEmpty({ method, strokes, name }) {
  return method === 'type' ? !name.trim() : !strokes.length;
}

export function serializeSignature(value) {
  if (isSignatureEmpty(value)) return '';
  const { method, strokes, name } = value;
  return JSON.stringify(method === 'type' ? { method, name: name.trim() } : { method, strokes });
}

function isStroke(stroke) {
  return (
    Array.isArray(stroke) &&
    stroke.length > 0 &&
    stroke.every(
      (point) =>
        Array.isArray(point) &&
        (point.length === 2 || point.length === 3) &&
        point.every((number) => Number.isFinite(number)),
    )
  );
}

export function parseSignature(text) {
  let saved;
  try {
    saved = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof saved?.name === 'string' && saved.method === 'type') {
    return { method: 'type', strokes: [], name: saved.name };
  }
  if (saved?.method === 'draw' && Array.isArray(saved.strokes) && saved.strokes.every(isStroke)) {
    return { method: 'draw', strokes: saved.strokes, name: '' };
  }
  return null;
}

const round = (number) => Math.round(number * 10) / 10;

function penWidth(from, to) {
  if (from[2] === undefined || to[2] === undefined) return pen;
  // Half steps keep neighbouring segments in one path without a visible jump in width.
  return Math.round(pen * (0.4 + 0.6 * (from[2] + to[2])) * 2) / 2;
}

function strokePaths(points) {
  const [first] = points;
  const start = `M${first[0]} ${first[1]}`;
  if (points.length === 1) return [{ d: start + 'h.01', width: penWidth(first, first) }];
  const paths = [];
  let place = start;
  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1];
    const to = points[index];
    // Each sample bends a curve that joins the midpoints on either side.
    const end = index === points.length - 1 ? to : [0, 1].map((i) => round((from[i] + to[i]) / 2));
    const move =
      index === 1 ? `L${end[0]} ${end[1]}` : `Q${from[0]} ${from[1]} ${end[0]} ${end[1]}`;
    const width = penWidth(from, to);
    const last = paths.at(-1);
    if (last?.width === width) last.d += move;
    else paths.push({ d: place + move, width });
    place = `M${end[0]} ${end[1]}`;
  }
  return paths;
}

export function signaturePaths(strokes) {
  return strokes.flatMap(strokePaths);
}

// Crop to the ink but keep a floor so a dot or a short stroke is not blown up.
export function signatureBounds(strokes) {
  const points = strokes.flat();
  if (!points.length) return { x: 0, y: 0, ...signatureSize };
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of points) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  const width = Math.max(400, right - left + 4 * pen);
  const height = Math.max(160, bottom - top + 4 * pen);
  return {
    x: round((left + right - width) / 2),
    y: round((top + bottom - height) / 2),
    width: round(width),
    height: round(height),
  };
}

function typedBounds(name) {
  const context = globalThis.document?.createElement('canvas').getContext('2d');
  if (context) context.font = font;
  const width = context?.measureText(name).width ?? name.length * fontSize * 0.7;
  return { x: 0, y: 0, width: Math.ceil(width) + 4 * pen, height: 160 };
}

const escapeXml = (text) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

export function signatureSvg(value, { color = ink, background } = {}) {
  if (isSignatureEmpty(value)) return '';
  const name = value.name.trim();
  const typed = value.method === 'type';
  const { x, y, width, height } = typed ? typedBounds(name) : signatureBounds(value.strokes);
  const paint = escapeXml(color);
  const mark = typed
    ? `<text x="${width / 2}" y="112" text-anchor="middle" fill="${paint}" font-size="${fontSize}" ` +
      `font-weight="600" font-family="'Mona Sans', system-ui, sans-serif">${escapeXml(name)}</text>`
    : `<g fill="none" stroke="${paint}" stroke-linecap="round" stroke-linejoin="round">` +
      signaturePaths(value.strokes)
        .map(({ d, width }) => `<path d="${d}" stroke-width="${width}"/>`)
        .join('') +
      '</g>';
  const sheet = background
    ? `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${escapeXml(background)}"/>`
    : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" ` +
    `width="${width}" height="${height}">${sheet}${mark}</svg>`
  );
}

export async function signaturePng(value, { width = 1200, color = ink, background } = {}) {
  if (isSignatureEmpty(value)) return null;
  const typed = value.method === 'type';
  const name = value.name.trim();
  if (typed) await document.fonts.load(font, name).catch(() => undefined);
  const box = typed ? typedBounds(name) : signatureBounds(value.strokes);
  const scale = width / box.width;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round(box.height * scale);
  const context = canvas.getContext('2d');
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.scale(scale, scale);
  context.translate(-box.x, -box.y);
  context.fillStyle = context.strokeStyle = color;
  if (typed) {
    context.font = font;
    context.textAlign = 'center';
    context.fillText(name, box.width / 2, 112);
  } else {
    context.lineCap = context.lineJoin = 'round';
    for (const { d, width } of signaturePaths(value.strokes)) {
      context.lineWidth = width;
      context.stroke(new Path2D(d));
    }
  }
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function renderSignature(group, strokes) {
  group.replaceChildren(
    ...signaturePaths(strokes).map(({ d, width }) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.setAttribute('stroke-width', width);
      return path;
    }),
  );
}

function penReader(pad) {
  const box = pad.getBoundingClientRect();
  const matrix = pad.getScreenCTM().inverse();
  return ({ clientX, clientY, pointerType, pressure }) => {
    if (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom) {
      return;
    }
    const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(matrix);
    // Fingers and mice report a constant. Only a pen measures how hard it is pressed.
    return pointerType === 'pen' && pressure
      ? [round(x), round(y), Math.round(pressure * 100) / 100]
      : [round(x), round(y)];
  };
}

/** Draw into `[data-live]` and hand over the strokes of each finished movement. */
export function connectSignaturePad(pad, onStrokes) {
  const live = pad.querySelector('[data-live]');
  const listeners = new AbortController();
  let active;

  function extend(events) {
    const read = penReader(pad);
    const { strokes } = active;
    for (const event of events) {
      const point = read(event);
      // Ink ends at the edge. Coming back starts a new stroke instead of a line across the gap.
      if (!point) {
        if (strokes.at(-1).length) strokes.push([]);
        continue;
      }
      const stroke = strokes.at(-1);
      const last = stroke.at(-1);
      if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) >= 3) stroke.push(point);
    }
    renderSignature(
      live,
      strokes.filter(({ length }) => length),
    );
  }

  function release() {
    const strokes = active.strokes.filter(({ length }) => length);
    active = undefined;
    live.replaceChildren();
    pad.removeAttribute('data-drawing');
    if (strokes.length) onStrokes(strokes);
  }

  const on = (type, handler, options) =>
    pad.addEventListener(type, handler, { ...options, signal: listeners.signal });

  on('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    // A resting palm often lands before the pen. Drop its mark and follow the pen.
    if (active && (event.pointerType !== 'pen' || active.type === 'pen')) return;
    active = { id: event.pointerId, type: event.pointerType, strokes: [[]] };
    pad.setPointerCapture(event.pointerId);
    pad.setAttribute('data-drawing', '');
    extend([event]);
  });
  on('pointermove', (event) => {
    if (active?.id !== event.pointerId) return;
    const events = event.getCoalescedEvents?.() ?? [];
    extend(events.length ? events : [event]);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    on(type, (event) => {
      if (active?.id === event.pointerId) release();
    });
  }
  // Safari starts its back swipe from touch events even when touch-action is none.
  on('touchstart', (event) => event.preventDefault(), { passive: false });

  return () => {
    listeners.abort();
    active = undefined;
    live.replaceChildren();
    pad.removeAttribute('data-drawing');
  };
}
