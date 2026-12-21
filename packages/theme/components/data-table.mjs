function applyWidth(handle, width) {
  handle.parentElement.style.inlineSize = width + 'px';
  handle.setAttribute('aria-valuenow', width);
  handle.setAttribute('aria-valuetext', width + ' px');
}

function reveal(handle) {
  handle.ownerDocument.defaultView.requestAnimationFrame(() => {
    handle.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
}

export function connectColumnResize(handle, onWidthChange = (width) => applyWidth(handle, width)) {
  const win = handle.ownerDocument.defaultView;
  const direction = () => (win.getComputedStyle(handle).direction === 'rtl' ? -1 : 1);
  const value = (name) => Number(handle.getAttribute('aria-value' + name));
  let drag;

  function resize(width) {
    const next = Math.min(value('max'), Math.max(value('min'), Math.round(width)));
    if (next !== value('now')) onWidthChange(next);
  }

  function keydown(event) {
    const step = direction() * 8;
    if (event.key === 'Home') resize(value('min'));
    else if (event.key === 'End') resize(value('max'));
    else if (event.key === 'ArrowLeft') resize(value('now') - step);
    else if (event.key === 'ArrowRight') resize(value('now') + step);
    else return;
    event.preventDefault();
    reveal(handle);
  }

  function start(event) {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });
    drag = { id: event.pointerId, x: event.clientX, width: value('now'), sign: direction() };
  }

  function move(event) {
    if (event.pointerId === drag?.id) resize(drag.width + drag.sign * (event.clientX - drag.x));
  }

  function stop(event) {
    if (event.pointerId !== drag?.id) return;
    drag = undefined;
    reveal(handle);
  }

  const controller = new win.AbortController();
  const { signal } = controller;
  handle.addEventListener('keydown', keydown, { signal });
  handle.addEventListener('pointerdown', start, { signal });
  handle.addEventListener('pointermove', move, { signal });
  handle.addEventListener('lostpointercapture', stop, { signal });
  return () => {
    controller.abort();
    if (drag && handle.hasPointerCapture(drag.id)) handle.releasePointerCapture(drag.id);
  };
}

function setStickyHeight(region, section, height) {
  region.style.setProperty(`--_s2g-${section}-height`, height + 'px');
  region.style.setProperty(`--_s2g-${section}-inset`, height ? '0px' : 'auto');
}

export function connectStickyTableSections(table) {
  const region = table.parentElement;
  if (!region) return () => {};
  const win = table.ownerDocument.defaultView;

  function update() {
    const head = table.hasAttribute('data-sticky-column-headers') && table.tHead;
    const foot = table.hasAttribute('data-sticky-footer') && table.tFoot;
    const target = table.querySelector(':focus');
    const height = region.clientHeight;
    const budget = Math.min(height / 2, height - (target?.offsetHeight ?? 0));
    const top = head && head.offsetHeight <= budget ? head.offsetHeight : 0;
    const bottom = foot && foot.offsetHeight <= budget - top ? foot.offsetHeight : 0;
    setStickyHeight(region, 'head', top);
    setStickyHeight(region, 'foot', bottom);

    if (!target || (top && head.contains(target)) || (bottom && foot.contains(target))) return;
    const rect = target.getBoundingClientRect();
    const start = region.getBoundingClientRect().top + region.clientTop;
    if (rect.top < start + top) region.scrollTop -= start + top - rect.top;
    else if (rect.bottom > start + height - bottom) {
      region.scrollTop += rect.bottom - (start + height - bottom);
    }
  }

  function revealFocus({ target }) {
    update();
    if (
      (table.tHead?.contains(target) || table.tFoot?.contains(target)) &&
      target.matches(':focus-visible') &&
      region.scrollWidth > region.clientWidth
    ) {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  const observer = new win.ResizeObserver(update);
  function observeSections() {
    observer.disconnect();
    observer.observe(region);
    if (table.tHead) observer.observe(table.tHead);
    if (table.tFoot) observer.observe(table.tFoot);
    update();
  }

  const sections = new win.MutationObserver(observeSections);
  sections.observe(table, {
    childList: true,
    attributeFilter: ['data-sticky-column-headers', 'data-sticky-footer'],
  });
  observeSections();
  table.addEventListener('focusin', revealFocus);
  table.addEventListener('focusout', update);
  return () => {
    observer.disconnect();
    sections.disconnect();
    table.removeEventListener('focusin', revealFocus);
    table.removeEventListener('focusout', update);
    region.style.removeProperty('--_s2g-head-height');
    region.style.removeProperty('--_s2g-head-inset');
    region.style.removeProperty('--_s2g-foot-height');
    region.style.removeProperty('--_s2g-foot-inset');
  };
}

export { connectStickyTableSections as connectStickyColumnHeaders };
