export type MenuAnchor = {
  target: HTMLElement;
  point?: { x: number; y: number };
};

export function placeMenu({ target, point }: MenuAnchor, menu: HTMLDivElement) {
  const viewport = menu.ownerDocument.documentElement;
  const rect = target.getBoundingClientRect();
  const anchor = point
    ? new DOMRect(
        rect.left + Math.min(point.x, rect.width),
        rect.top + Math.min(point.y, rect.height),
      )
    : rect;
  const style = getComputedStyle(menu);
  const gap = parseFloat(style.paddingTop);
  const alignLeft = (style.direction === 'rtl') !== (!!point || target.role === 'menuitem');
  const left = alignLeft ? anchor.left : anchor.right - menu.offsetWidth;
  const above = Math.max(0, Math.min(anchor.top, viewport.clientHeight) - 2 * gap);
  const below = Math.max(0, viewport.clientHeight - Math.max(0, anchor.bottom) - 2 * gap);
  const height = menu.scrollHeight + menu.offsetHeight - menu.clientHeight;
  const flip = height > below && above > below;

  const available = flip ? above : below;
  const overlap = available < Math.min(height, viewport.clientHeight / 3);
  menu.style.maxHeight = (overlap ? viewport.clientHeight - 2 * gap : available) + 'px';
  const top = flip ? anchor.top - gap - menu.offsetHeight : anchor.bottom + gap;
  menu.style.top =
    Math.max(gap, Math.min(top, viewport.clientHeight - menu.offsetHeight - gap)) + 'px';
  menu.style.left =
    Math.max(gap, Math.min(left, viewport.clientWidth - menu.offsetWidth - gap)) + 'px';
}

export function trackMenu(anchor: MenuAnchor, panel: HTMLDivElement) {
  const trigger = anchor.target;
  const update = () => {
    const rect = trigger.getBoundingClientRect();
    if (
      rect.bottom <= 0 ||
      rect.top >= window.innerHeight ||
      rect.right <= 0 ||
      rect.left >= window.innerWidth ||
      !trigger.getClientRects().length
    ) {
      panel.hidePopover();
      return;
    }
    placeMenu(anchor, panel);
  };
  const observer = new ResizeObserver(update);
  observer.observe(trigger);
  observer.observe(panel);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', update, true);
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update, true);
  };
}
