export function connectPageNumbers(pages) {
  const nav = pages.parentElement;
  const row = pages.firstElementChild;
  const previous = pages.previousElementSibling;
  const win = nav.ownerDocument.defaultView;

  function resize() {
    const gap = parseFloat(win.getComputedStyle(nav).columnGap);
    const required =
      row.getBoundingClientRect().width + 2 * (previous.getBoundingClientRect().width + gap);
    const fits = required <= nav.clientWidth;
    if (fits === pages.hasAttribute('data-visible')) return;
    const active = nav.ownerDocument.activeElement;
    pages.toggleAttribute('data-visible', fits);
    if (pages.contains(active)) nav.querySelector('input').focus();
    else if (fits && nav.contains(active) && !active.getClientRects().length) {
      pages.querySelector('[aria-current]').focus();
    }
  }

  const observer = new win.ResizeObserver(resize);
  observer.observe(nav);
  observer.observe(row);
  observer.observe(previous);
  resize();
  return () => {
    observer.disconnect();
    pages.removeAttribute('data-visible');
  };
}
