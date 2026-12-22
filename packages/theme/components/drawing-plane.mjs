/* global clearTimeout, performance, setTimeout */
import { createCanvas, overlaps, paintLayers, paintStroke, strokeShape } from './drawing-paint.mjs';
import { strokeBounds } from './drawing-ink.mjs';

/** Painting time before the page gets its turn. */
const slice = 9;

function pixelLimit(view) {
  // Tablets and phones cap the memory of all canvases together.
  return view.matchMedia('(pointer: coarse)').matches ? 6e6 : 12e6;
}

/** The part of the drawing worth painting and how many pixels each unit gets. */
function chooseArea(root, { width, height }) {
  const view = root.ownerDocument.defaultView;
  const box = root.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const limit = pixelLimit(view);
  const zoom = box.width / width;
  const scale = zoom * view.devicePixelRatio;
  if (width * height * scale ** 2 <= limit) return { x: 0, y: 0, width, height, scale, zoom };
  const frame = root.closest('.s2g-zoomable-canvas-viewport')?.getBoundingClientRect() ?? {
    left: 0,
    top: 0,
    width: view.innerWidth,
    height: view.innerHeight,
  };
  const [marginX, marginY] = [frame.width * 0.12, frame.height * 0.12];
  const cut = (value, max) => Math.max(0, Math.min(max, value));
  const x = cut((frame.left - marginX - box.left) / zoom, width);
  const y = cut((frame.top - marginY - box.top) / zoom, height);
  const right = cut((frame.left + frame.width + marginX - box.left) / zoom, width);
  const bottom = cut((frame.top + frame.height + marginY - box.top) / zoom, height);
  if (right <= x || bottom <= y) return;
  const area = { x, y, width: right - x, height: bottom - y };
  const fitting = Math.min(scale, Math.sqrt(limit / (area.width * area.height)));
  return { ...area, scale: fitting, zoom, partial: true };
}

function covers(plane, area) {
  if (area.scale > plane.scale * 1.02 || area.scale < plane.scale * 0.55) return false;
  // Half of the margin may be used up before the next piece has to be painted.
  const spare = area.partial ? 0.05 : 0;
  const [slackX, slackY] = [area.width * spare, area.height * spare];
  return (
    plane.x <= area.x + slackX &&
    plane.y <= area.y + slackY &&
    plane.x + plane.width >= area.x + area.width - slackX &&
    plane.y + plane.height >= area.y + area.height - slackY
  );
}

const boundsOf = ({ x, y, width, height }) => ({
  left: x,
  top: y,
  right: x + width,
  bottom: y + height,
});

/** The end of a stroke still bends with every new point. Everything before stays as it is. */
function changedArea(before, after) {
  const from = before.points;
  const to = after.points;
  let same = 0;
  while (same < from.length && from[same] === to[same]) same++;
  const start = Math.max(0, Math.floor(same / 3) - 4) * 3;
  const [a, b] = [before, after].map((stroke) =>
    strokeBounds({ ...stroke, points: stroke.points.slice(start) }),
  );
  return {
    left: Math.min(a.left, b.left),
    top: Math.min(a.top, b.top),
    right: Math.max(a.right, b.right),
    bottom: Math.max(a.bottom, b.bottom),
  };
}

function clipPixels(context, box) {
  const transform = context.getTransform();
  context.resetTransform();
  context.beginPath();
  context.rect(...box);
  context.clip();
  context.setTransform(transform);
}

const parts = ['below', 'active', 'above'];

/**
 * Keeps the drawing as pixels: everything below the current layer, that layer and everything
 * above. A new stroke then only repaints its own surroundings, however long the drawing is.
 */
export function createPlane(root) {
  let plane;
  let drawing;
  let layerId;
  let timer;
  let job = 0;
  let paused = false;
  let waiting = false;

  const indexOf = ({ layers }, id) => {
    const index = layers.findIndex((layer) => layer.id === id);
    return index < 0 ? 0 : index;
  };

  function prepare(area, empty) {
    const width = Math.max(1, Math.ceil(area.width * area.scale));
    const height = Math.max(1, Math.ceil(area.height * area.scale));
    const contexts = {};
    for (const part of [...parts, 'rest']) {
      const canvas = createCanvas(empty[part] ? 1 : width, empty[part] ? 1 : height);
      canvas.dataset.part = part;
      canvas.setAttribute('aria-hidden', 'true');
      const { style } = canvas;
      style.left = `${(area.x / drawing.width) * 100}%`;
      style.top = `${(area.y / drawing.height) * 100}%`;
      style.width = `${(width / area.scale / drawing.width) * 100}%`;
      style.height = `${(height / area.scale / drawing.height) * 100}%`;
      contexts[part] = canvas.getContext('2d');
      contexts[part].setTransform(
        area.scale,
        0,
        0,
        area.scale,
        -area.x * area.scale,
        -area.y * area.scale,
      );
    }
    return { ...area, pixels: { width, height }, contexts };
  }

  function* paint(next, layers, index) {
    const area = boundsOf(next);
    const { below, active, above, rest } = next.contexts;
    yield* paintLayers(below, layers.slice(index + 1), area);
    yield* paintLayers(rest, [{ ...layers[index], opacity: 1, hidden: false }], area);
    active.save();
    active.resetTransform();
    active.drawImage(rest.canvas, 0, 0);
    active.restore();
    yield* paintLayers(above, layers.slice(0, index), area);
  }

  function release(old) {
    for (const { canvas } of Object.values(old?.contexts ?? {})) {
      canvas.remove();
      // Safari frees the memory only when the canvas shrinks.
      canvas.width = 0;
    }
  }

  function showLayer(target = plane) {
    if (!target) return;
    const layer = drawing.layers[indexOf(drawing, layerId)];
    const { style } = target.contexts.active.canvas;
    style.opacity = layer.opacity ?? 1;
    style.visibility = layer.hidden ? 'hidden' : '';
  }

  /** Paints everything again in small steps. The previous pixels stay visible meanwhile. */
  function rebuild() {
    clearTimeout(timer);
    const current = ++job;
    if (paused) {
      waiting = true;
      return;
    }
    const area = chooseArea(root, drawing);
    if (!area) return;
    const index = indexOf(drawing, layerId);
    const { layers } = drawing;
    const next = prepare(area, { below: index === layers.length - 1, above: index === 0 });
    const steps = paint(next, layers, index);
    function run() {
      if (current !== job) return release(next);
      const until = performance.now() + slice;
      while (!steps.next().done) {
        if (performance.now() < until) continue;
        timer = setTimeout(run);
        // A cancelled timer would leave the canvases behind.
        next.discard = () => release(next);
        pending = next;
        return;
      }
      pending = undefined;
      const old = plane;
      plane = next;
      showLayer(next);
      root.prepend(...parts.map((part) => next.contexts[part].canvas));
      release(old);
    }
    pending?.discard?.();
    run();
  }
  let pending;

  /** Clears an area in whole pixels and paints the strokes that reach into it. */
  function repair(area, strokes) {
    const { rest } = plane.contexts;
    const box = toPixels(area);
    if (!box) return;
    rest.save();
    clipPixels(rest, box);
    rest.save();
    rest.resetTransform();
    rest.clearRect(...box);
    rest.restore();
    for (const stroke of strokes) {
      if (overlaps(strokeShape(stroke).bounds, area)) paintStroke(rest, stroke);
    }
    rest.restore();
  }

  function toPixels({ left, top, right, bottom }) {
    const { x, y, scale, pixels } = plane;
    const from = [Math.floor((left - x) * scale) - 1, Math.floor((top - y) * scale) - 1];
    const to = [Math.ceil((right - x) * scale) + 1, Math.ceil((bottom - y) * scale) + 1];
    const start = from.map((value) => Math.max(0, value));
    const end = [Math.min(pixels.width, to[0]), Math.min(pixels.height, to[1])];
    if (end[0] <= start[0] || end[1] <= start[1]) return;
    return [...start, end[0] - start[0], end[1] - start[1]];
  }

  /** Copies the finished layer back over an area of the visible one. */
  function restore(area) {
    const box = plane && toPixels(area);
    if (!box) return;
    const { active, rest } = plane.contexts;
    active.save();
    active.resetTransform();
    active.clearRect(...box);
    active.drawImage(rest.canvas, ...box, ...box);
    active.restore();
  }

  /** Paints only what differs between two versions of the current layer. */
  function patch(before, after) {
    let start = 0;
    while (start < before.length && before[start] === after[start]) start++;
    let end = 0;
    const most = Math.min(before.length, after.length) - start;
    while (end < most && before.at(-1 - end) === after.at(-1 - end)) end++;
    const changed = [
      ...before.slice(start, before.length - end),
      ...after.slice(start, after.length - end),
    ];
    if (!changed.length) return true;
    if (changed.length > 60) return false;
    const areas = changed.map((stroke) => strokeShape(stroke).bounds);
    const area = {
      left: Math.min(...areas.map(({ left }) => left)),
      top: Math.min(...areas.map(({ top }) => top)),
      right: Math.max(...areas.map(({ right }) => right)),
      bottom: Math.max(...areas.map(({ bottom }) => bottom)),
    };
    if (start === before.length) {
      for (const stroke of changed) paintStroke(plane.contexts.rest, stroke);
    } else {
      repair(area, after);
    }
    restore(area);
    return true;
  }

  function sameSurroundings(next, id) {
    const index = indexOf(drawing, layerId);
    if (next.layers.length !== drawing.layers.length || indexOf(next, id) !== index) return false;
    if (next.width !== drawing.width || next.height !== drawing.height) return false;
    return next.layers.every((layer, i) => {
      const old = drawing.layers[i];
      if (i === index) return layer.id === old.id;
      return (
        layer.strokes === old.strokes &&
        !layer.hidden === !old.hidden &&
        (layer.opacity ?? 1) === (old.opacity ?? 1)
      );
    });
  }

  return {
    update(next, id) {
      const before = drawing;
      const beforeId = layerId;
      const quick = plane && before && sameSurroundings(next, id);
      [drawing, layerId] = [next, id];
      if (!quick) return rebuild();
      showLayer();
      const strokes = ({ layers }, key) => layers[indexOf({ layers }, key)].strokes;
      if (!patch(strokes(before, beforeId), strokes(next, id)) || pending || waiting) rebuild();
    },
    /** Paints sharper pixels or another part once the view has come to rest. */
    refresh(delay = 120) {
      clearTimeout(timer);
      const area = drawing && chooseArea(root, drawing);
      if (!area) return;
      if (!pending && plane && covers(plane, area)) return;
      timer = setTimeout(rebuild, plane ? delay : 0);
    },
    /** Holds back other work while a stroke is being drawn. */
    pause() {
      paused = true;
      if (pending) waiting = true;
    },
    resume() {
      paused = false;
      if (waiting) timer = setTimeout(rebuild, 60);
      waiting = false;
    },
    /** Shows a stroke that is not part of the drawing yet. Pass on what the last call returned. */
    preview(stroke, previous) {
      const { bounds } = strokeShape(stroke);
      if (!plane) return;
      const area = previous ? changedArea(previous.stroke, stroke) : bounds;
      const box = toPixels(area);
      if (previous) restore(area);
      if (box) {
        const { active } = plane.contexts;
        active.save();
        clipPixels(active, box);
        paintStroke(active, stroke);
        active.restore();
      }
      return { stroke, bounds };
    },
    restore,
    destroy() {
      clearTimeout(timer);
      job++;
      release(pending);
      release(plane);
      plane = pending = undefined;
    },
  };
}
