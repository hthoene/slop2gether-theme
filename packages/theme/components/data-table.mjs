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
  return () => controller.abort();
}

export function connectStickyColumnHeaders(table) {
  const region = table.parentElement;
  const head = table.tHead;
  if (!region || !head) return () => {};

  function update() {
    const height = head.offsetHeight;
    const fits = height <= region.clientHeight / 2;
    region.style.setProperty('--_s2g-head-height', fits ? height + 'px' : '0px');
    region.style.setProperty('--_s2g-head-inset', fits ? '0px' : 'auto');
  }

  function revealFocus({ target }) {
    if (target === region) return;
    if (head.contains(target)) {
      if (target.matches(':focus-visible') && region.scrollWidth > region.clientWidth) {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
      return;
    }
    const top = target.getBoundingClientRect().top;
    const edge = head.getBoundingClientRect().bottom;
    if (top < edge) region.scrollTop -= edge - top;
  }

  const observer = new table.ownerDocument.defaultView.ResizeObserver(update);
  observer.observe(head);
  observer.observe(region);
  region.addEventListener('focusin', revealFocus);
  update();
  return () => {
    observer.disconnect();
    region.removeEventListener('focusin', revealFocus);
    region.style.removeProperty('--_s2g-head-height');
    region.style.removeProperty('--_s2g-head-inset');
  };
}
