/* global AbortController, clearTimeout, performance, setTimeout */
import { createStroke, createTaps } from './drawing-input.mjs';
import { createPlane } from './drawing-plane.mjs';

export {
  addStrokes,
  createDrawing,
  defaultDrawingTools,
  drawingToolKinds,
  isDrawingEmpty,
  parseDrawing,
  serializeDrawing,
} from './drawing-data.mjs';
export { drawingPng, drawingSvg, paintDrawing } from './drawing-paint.mjs';

/** A hand often rests on the screen a moment before and after the pen. */
const palmTime = 600;
/** A stroke this long is meant. A second finger no longer turns it into a pinch. */
const meantTime = 280;
const meantLength = 24;

/**
 * Draws inside `root`, which has the proportions of the drawing. The application keeps the data
 * and passes it back with `update`. See drawing-surface.d.mts for the options.
 */
export function connectDrawingSurface(root, initial) {
  const listeners = new AbortController();
  const view = root.ownerDocument.defaultView;
  const plane = createPlane(root);
  const cursor = root.ownerDocument.createElement('span');
  cursor.dataset.cursor = '';
  cursor.setAttribute('aria-hidden', 'true');
  root.append(cursor);

  let options = initial;
  let active;
  let shown;
  let frame = 0;
  let settle;
  let penSeen = false;
  let penDown = false;
  let penTime = -Infinity;

  const layerOf = ({ drawing, layerId }) =>
    drawing.layers.find(({ id }) => id === layerId) ?? drawing.layers[0];
  const fingersMove = () =>
    options.fingers === 'move' || (penSeen && (options.fingers ?? 'auto') === 'auto');

  function describe() {
    root.toggleAttribute('data-fingers-move', fingersMove());
    root.dataset.tool = options.tools.active;
  }

  function reader() {
    const box = root.getBoundingClientRect();
    const scale = box.width / options.drawing.width;
    return {
      scale,
      read: ({ clientX, clientY, pressure, timeStamp }) => ({
        x: (clientX - box.left) / scale,
        y: (clientY - box.top) / scale,
        pressure,
        time: timeStamp,
      }),
    };
  }

  function showCursor(event) {
    const { tools, drawing } = options;
    const { scale, read } = reader();
    const { size } = tools.settings[active?.tool ?? tools.active];
    const erasing = (active?.tool ?? tools.active) === 'eraser';
    const visible = event && size * scale > 7 && (event.pointerType !== 'touch' || erasing);
    root.toggleAttribute('data-ring', !!visible);
    if (!visible) return;
    const { x, y } = read(event);
    const unit = root.offsetWidth / drawing.width;
    cursor.style.width = cursor.style.height = `${size * unit}px`;
    cursor.style.translate = `calc(${x * unit}px - 50%) calc(${y * unit}px - 50%)`;
  }

  function clear() {
    clearTimeout(settle);
    if (shown) plane.restore(shown.bounds);
    shown = undefined;
  }

  function draw() {
    frame = 0;
    if (active) shown = plane.preview(active.stroke.preview(), shown);
  }

  function request() {
    frame ||= view.requestAnimationFrame(draw);
  }

  function stop() {
    view.cancelAnimationFrame(frame);
    frame = 0;
    const { id } = active;
    active = undefined;
    root.removeAttribute('data-drawing');
    if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
    options.onDrawingChange?.(false);
    plane.resume();
  }

  function cancel() {
    if (!active) return;
    active.stroke.cancel();
    stop();
    clear();
    showCursor();
  }

  function finish(event) {
    const { stroke, layerId } = active;
    const result = stroke.finish();
    stop();
    options.onStroke(result, layerId);
    // The new version replaces the preview. Without one, the stroke was turned down.
    settle = setTimeout(clear, 200);
    showCursor(event.pointerType === 'touch' ? undefined : event);
  }

  function begin(event) {
    const { tools } = options;
    const layer = layerOf(options);
    if (layer.hidden || layer.locked) {
      options.onBlocked?.(layer.hidden ? 'hidden' : 'locked', layer);
      return;
    }
    clear();
    const { scale, read } = reader();
    // The far end of many pens reports itself as an eraser.
    const tool = event.button === 5 ? 'eraser' : tools.active;
    const style = { tool, ...tools.settings[tool] };
    const stroke = createStroke({
      style,
      shape: tool === 'eraser' ? 'free' : (tools.shape ?? 'free'),
      scale,
      measured: event.pointerType === 'pen' && event.pressure > 0,
      onHold: request,
    });
    active = {
      id: event.pointerId,
      type: event.pointerType,
      start: performance.now(),
      layerId: layer.id,
      tool,
      stroke,
    };
    stroke.add(read(event));
    stroke.constrain(event.shiftKey);
    root.setPointerCapture(event.pointerId);
    root.setAttribute('data-drawing', '');
    plane.pause();
    options.onDrawingChange?.(true);
    showCursor(event);
    request();
  }

  const isMeant = () =>
    performance.now() - active.start > meantTime || active.stroke.reach() > meantLength;

  function touchDown(event) {
    if (penDown || performance.now() - penTime < palmTime) return event.stopPropagation();
    if (active) {
      if (active.type !== 'touch' || isMeant()) return event.stopPropagation();
      return cancel();
    }
    if (fingersMove() || !event.isPrimary) return;
    begin(event);
  }

  function penContact() {
    penDown = true;
    taps.spoil();
    if (!penSeen) {
      penSeen = true;
      describe();
      options.onPen?.();
    }
    // The hand landed first and left a mark.
    if (active?.type === 'touch') cancel();
  }

  const taps = createTaps((count) => {
    if (count === 2) options.onUndo?.();
    if (count === 3) options.onRedo?.();
  });

  function on(target, type, handler, extra) {
    target.addEventListener(type, handler, { signal: listeners.signal, ...extra });
  }

  on(root, 'pointerdown', (event) => {
    if (event.pointerType === 'touch') {
      taps.down(event);
      return touchDown(event);
    }
    if (event.button !== 0 && event.button !== 5) return;
    if (event.pointerType === 'pen') penContact();
    if (!active) begin(event);
  });
  on(root, 'pointermove', (event) => {
    if (active?.id !== event.pointerId) {
      if (!active) showCursor(event.pointerType === 'touch' ? undefined : event);
      return;
    }
    const { stroke } = active;
    const { read } = reader();
    const passed = event.getCoalescedEvents?.() ?? [];
    for (const point of passed.length ? passed : [event]) stroke.add(read(point));
    const next = event.getPredictedEvents?.().at(-1);
    stroke.predict(next && read(next));
    stroke.constrain(event.shiftKey);
    showCursor(event);
    request();
  });
  on(root, 'pointerup', (event) => {
    if (active?.id !== event.pointerId) return;
    active.stroke.add(reader().read(event));
    finish(event);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    on(root, type, (event) => active?.id === event.pointerId && cancel());
  }
  on(root, 'pointerleave', () => !active && showCursor());
  // Another element may take over the fingers, so follow them everywhere.
  on(view, 'pointermove', taps.move, { capture: true, passive: true });
  for (const type of ['pointerup', 'pointercancel']) {
    on(
      view,
      type,
      (event) => {
        if (event.pointerType === 'pen') [penDown, penTime] = [false, performance.now()];
        else taps.up(event);
      },
      { capture: true },
    );
  }
  on(view, 'keydown', (event) => {
    if (active && event.key === 'Escape') cancel();
  });
  // Safari starts scrolling, text selection and handwriting input from touch events.
  for (const type of ['touchstart', 'touchmove']) {
    on(root, type, (event) => event.cancelable && event.preventDefault(), { passive: false });
  }
  on(root, 'contextmenu', (event) => event.preventDefault());

  const observer = new view.ResizeObserver(() => plane.refresh());
  observer.observe(root);
  describe();
  plane.update(options.drawing, layerOf(options).id);

  return {
    update(next) {
      options = { ...options, ...next };
      describe();
      if (active && !options.drawing.layers.some(({ id }) => id === active.layerId)) cancel();
      if (!active) clear();
      plane.update(options.drawing, layerOf(options).id);
      if (!active) return;
      // The update may have painted over parts of the stroke in progress.
      clear();
      request();
    },
    /** Call after the surface moved or changed its scale on the screen. */
    refresh: () => plane.refresh(),
    destroy() {
      active?.stroke.cancel();
      view.cancelAnimationFrame(frame);
      clearTimeout(settle);
      listeners.abort();
      observer.disconnect();
      plane.destroy();
      cursor.remove();
    },
  };
}
