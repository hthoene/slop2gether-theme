const active = new WeakMap();

function position(trigger, tooltip, close) {
  const doc = trigger.ownerDocument;
  const anchor = trigger.getBoundingClientRect();
  const width = doc.documentElement.clientWidth;
  const height = doc.documentElement.clientHeight;
  if (anchor.bottom <= 0 || anchor.top >= height || anchor.right <= 0 || anchor.left >= width) {
    close();
    return;
  }

  // Transparent padding bridges the gap so the pointer can move onto the hint.
  const style = doc.defaultView.getComputedStyle(tooltip);
  const gap = Math.max(parseFloat(style.paddingTop), parseFloat(style.paddingBottom));
  const below = height - anchor.bottom;
  const above = tooltip.scrollHeight + gap > below && anchor.top > below;
  const available = above ? anchor.top : below;
  tooltip.dataset.side = above ? 'above' : 'below';
  tooltip.style.maxHeight = Math.max(available - gap, 0) + 'px';
  const bounds = tooltip.getBoundingClientRect();
  const left = anchor.left + (anchor.width - bounds.width) / 2;
  const top = above ? anchor.top - bounds.height : anchor.bottom;
  tooltip.style.left = Math.max(gap, Math.min(left, width - bounds.width - gap)) + 'px';
  tooltip.style.top = Math.max(gap, Math.min(top, height - bounds.height - gap)) + 'px';
}

function track(trigger, tooltip) {
  const doc = trigger.ownerDocument;
  const win = doc.defaultView;
  const update = () => position(trigger, tooltip, close);
  const observer = new win.ResizeObserver(update);
  function close() {
    observer.disconnect();
    win.removeEventListener('resize', update);
    doc.removeEventListener('scroll', update, true);
    doc.removeEventListener('keydown', dismiss, true);
    active.delete(doc);
    tooltip.hidePopover();
  }
  function dismiss(event) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }
  active.get(doc)?.();
  active.set(doc, close);
  tooltip.showPopover();
  observer.observe(trigger);
  observer.observe(tooltip);
  win.addEventListener('resize', update);
  doc.addEventListener('scroll', update, true);
  doc.addEventListener('keydown', dismiss, true);
  update();
  return close;
}

export function connectTooltip(trigger, tooltip) {
  if (!tooltip.showPopover) return () => {};
  const doc = trigger.ownerDocument;
  let close;
  function show(event) {
    if (event?.pointerType === 'touch' || trigger.matches(':disabled')) return;
    if (event?.type === 'focus' && !trigger.matches(':focus-visible')) return;
    if (!close || active.get(doc) !== close) close = track(trigger, tooltip);
  }
  function leave(event) {
    if (event.type === 'blur') {
      if (tooltip.matches(':hover') || trigger.matches(':hover')) return;
    } else {
      if (trigger.matches(':focus-visible')) return;
      if (trigger.contains(event.relatedTarget) || tooltip.contains(event.relatedTarget)) return;
    }
    if (close && active.get(doc) === close) close();
  }

  trigger.addEventListener('focus', show);
  trigger.addEventListener('blur', leave);
  trigger.addEventListener('pointerenter', show);
  trigger.addEventListener('pointerleave', leave);
  tooltip.addEventListener('pointerleave', leave);
  if (trigger.matches(':focus-visible')) show();
  return () => {
    trigger.removeEventListener('focus', show);
    trigger.removeEventListener('blur', leave);
    trigger.removeEventListener('pointerenter', show);
    trigger.removeEventListener('pointerleave', leave);
    tooltip.removeEventListener('pointerleave', leave);
    if (close && active.get(doc) === close) close();
  };
}
