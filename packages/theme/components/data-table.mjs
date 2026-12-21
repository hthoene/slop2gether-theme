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
