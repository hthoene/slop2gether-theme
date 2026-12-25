/** Bars at the lower edge that stay usable. Mark your own with `data-toast-clear`. */
const bars = [
  '.s2g-app-shell-footer',
  '.s2g-bottom-navigation',
  '.s2g-form-save-bar',
  '.s2g-status-bar',
  '.s2g-dialog-actions',
  ".s2g-consent-choices[data-placement='end']",
  '[data-toast-clear]',
].join();

const edgeProperty = '--_s2g-toast-edge';
const safeProperty = '--_s2g-toast-safe-area';

function overlap(area, bottom, height) {
  return Math.min(area.bottom, bottom) - Math.max(area.top, bottom - height);
}

/** Move up from `bottom` until the toast covers none of the areas. */
function clear(areas, bottom, height, gap) {
  let edge = bottom;
  let hit;
  do {
    hit = areas.find((area) => area.top < edge && area.bottom > edge - gap - height);
    if (hit) edge = hit.top;
  } while (hit);
  return edge;
}

function place(toast, obstacles, focused) {
  const { style } = toast;
  const win = toast.ownerDocument.defaultView;
  const measureGap = () => parseFloat(win.getComputedStyle(toast).bottom);

  // Measure at rest, because an ancestor with a transform replaces the window as reference.
  style.setProperty(edgeProperty, '0px');
  style.removeProperty(safeProperty);
  const safeGap = measureGap();
  style.setProperty(safeProperty, '0px');
  const gap = measureGap();
  const { left, right, bottom: rest, height } = toast.getBoundingClientRect();
  const origin = rest + gap;

  const view = win.visualViewport;
  const top = view.offsetTop;
  // Browsers round the visual viewport. Only an on-screen keyboard or zoom makes a real difference.
  const visible = top + view.height;
  const bottom = visible < origin - 1 ? visible : origin;
  const highest = top + gap + height;
  const visibleAreas = (elements) =>
    elements
      .map((element) => element.getBoundingClientRect())
      .filter((area) => area.height && area.left < right && area.right > left);

  const areas = visibleAreas(obstacles);
  const [field] = visibleAreas(focused ? [focused] : []);
  const covered = (edge) => (field ? Math.max(overlap(field, edge - gap, height), 0) : 0);
  const [edge] = [
    Math.max(clear(areas, bottom, height, gap), highest),
    ...(field ? [Math.max(clear([...areas, field], bottom, height, gap), highest)] : []),
    // Too low for everything, for example at high zoom: rather cover a bar than the field.
    bottom,
  ].sort((one, other) => covered(one) - covered(other));

  if (edge === origin && safeGap > gap) style.removeProperty(safeProperty);
  style.setProperty(edgeProperty, `${origin - edge}px`);
}

/** Keep an open `data-fixed` toast clear of bars, the focused field and an on-screen keyboard. */
export function placeToast(toast) {
  const doc = toast.ownerDocument;
  const win = doc.defaultView;
  const sizes = new win.ResizeObserver(schedule);
  const content = new win.MutationObserver(schedule);
  const state = new win.MutationObserver(toggle);
  let events;
  let frame = 0;
  let watched = new Set();

  function watch(elements) {
    const next = new Set([toast]);
    // A bar also moves when something above it in the same container grows.
    for (const element of elements) {
      for (let node = element; node; node = node.parentElement) next.add(node);
    }
    for (const node of watched) if (!next.has(node)) sizes.unobserve(node);
    for (const node of next) if (!watched.has(node)) sizes.observe(node);
    watched = next;
  }

  function update() {
    win.cancelAnimationFrame(frame);
    frame = 0;
    const obstacles = [...(toast.closest('dialog') ?? doc).querySelectorAll(bars)];
    const active = doc.activeElement;
    const focused = active && active !== doc.body && !toast.contains(active) ? active : undefined;
    place(toast, obstacles, focused);
    watch(focused ? [...obstacles, focused] : obstacles);
  }

  function schedule() {
    frame ||= win.requestAnimationFrame(update);
  }

  function stop() {
    win.cancelAnimationFrame(frame);
    frame = 0;
    events?.abort();
    events = undefined;
    content.disconnect();
    sizes.disconnect();
    watched = new Set();
  }

  function toggle() {
    const open = toast.dataset.open === 'true';
    if (open === Boolean(events)) return;
    if (!open) return stop();
    events = new win.AbortController();
    const { signal } = events;
    for (const type of ['focusin', 'focusout']) doc.addEventListener(type, schedule, { signal });
    doc.addEventListener('scroll', schedule, { capture: true, passive: true, signal });
    win.addEventListener('resize', schedule, { signal });
    for (const type of ['resize', 'scroll']) {
      win.visualViewport.addEventListener(type, schedule, { signal });
    }
    content.observe(doc.body, { childList: true, subtree: true });
    update();
  }

  state.observe(toast, { attributeFilter: ['data-open'] });
  toggle();

  return () => {
    state.disconnect();
    stop();
    toast.style.removeProperty(edgeProperty);
    toast.style.removeProperty(safeProperty);
  };
}
