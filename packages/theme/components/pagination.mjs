export function connectPageNumbers(pages) {
  const nav = pages.parentElement;
  const row = pages.firstElementChild;
  const previous = pages.previousElementSibling;
  const field = nav.querySelector('input');
  const win = nav.ownerDocument.defaultView;
  let frame;

  function resize(finished = false) {
    const active = nav.ownerDocument.activeElement;
    if (active === field && !finished) return;
    const gap = parseFloat(win.getComputedStyle(nav).columnGap);
    const required =
      row.getBoundingClientRect().width + 2 * (previous.getBoundingClientRect().width + gap);
    const fits = required <= nav.clientWidth;
    if (fits === pages.hasAttribute('data-visible')) return;
    // A pointer press on an arrow blurs the field before the click reaches the arrow.
    if (fits && nav.querySelector('a:active, button:active')) {
      win.addEventListener('pointerup', refresh, true);
      win.addEventListener('pointercancel', refresh, true);
      return;
    }
    pages.toggleAttribute('data-visible', fits);
    if (pages.contains(active)) field.focus();
    else if (fits && nav.contains(active) && !active.getClientRects().length) {
      pages.querySelector('[aria-current]').focus();
    }
  }

  function cancelRefresh() {
    win.removeEventListener('pointerup', refresh, true);
    win.removeEventListener('pointercancel', refresh, true);
    win.cancelAnimationFrame(frame);
  }

  function refresh(event) {
    const finished = event.type === 'keydown';
    if (finished && event.isComposing) return;
    if (finished && event.key !== 'Escape') {
      if (event.key !== 'Enter' || field.readOnly || !field.validity.valid) return;
    }
    // Measure after the page change and focus transfer have finished.
    cancelRefresh();
    frame = win.requestAnimationFrame(() => resize(finished));
  }

  const observer = new win.ResizeObserver(() => resize());
  observer.observe(nav);
  observer.observe(row);
  observer.observe(previous);
  field.addEventListener('blur', refresh);
  field.addEventListener('keydown', refresh);
  field.addEventListener('input', cancelRefresh);
  resize();
  return () => {
    observer.disconnect();
    cancelRefresh();
    field.removeEventListener('blur', refresh);
    field.removeEventListener('keydown', refresh);
    field.removeEventListener('input', cancelRefresh);
    pages.removeAttribute('data-visible');
  };
}
