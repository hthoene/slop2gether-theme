export function trackPopup(input: HTMLElement, popup: HTMLDivElement, aboveGroup?: HTMLElement) {
  popup.style.removeProperty('--_s2g-available');
  popup.showPopover();
  const viewport = window.visualViewport;
  const style = getComputedStyle(popup);
  const gap = parseFloat(style.paddingTop);
  const maxHeight = parseFloat(style.maxHeight);

  function place() {
    const rect = input.getBoundingClientRect();
    const top = viewport?.offsetTop ?? 0;
    const bottom = top + (viewport?.height ?? window.innerHeight);
    const groupTop = aboveGroup?.getBoundingClientRect().top;
    const fitsAbove = groupTop !== undefined && groupTop - top >= popup.scrollHeight + 2 * gap;
    const anchorTop = fitsAbove ? groupTop : rect.top;
    const above = anchorTop - top;
    const below = bottom - rect.bottom;
    const flip = fitsAbove || (above > below && below < maxHeight + 2 * gap);
    popup.style.visibility = rect.bottom <= top || rect.top >= bottom ? 'hidden' : 'visible';
    popup.style.width = rect.width + 'px';
    popup.style.left = rect.left + 'px';
    popup.style.top = flip ? 'auto' : rect.bottom + gap + 'px';
    popup.style.bottom = flip ? window.innerHeight - anchorTop + gap + 'px' : 'auto';
    popup.style.setProperty(
      '--_s2g-available',
      Math.max(0, (flip ? above : below) - 2 * gap) + 'px',
    );
  }
  place();
  const observer = new ResizeObserver(place);
  observer.observe(input);
  if (aboveGroup) observer.observe(aboveGroup);
  observer.observe(popup);
  window.addEventListener('scroll', place, true);
  viewport?.addEventListener('resize', place);
  viewport?.addEventListener('scroll', place);
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', place, true);
    viewport?.removeEventListener('resize', place);
    viewport?.removeEventListener('scroll', place);
    popup.hidePopover();
  };
}
