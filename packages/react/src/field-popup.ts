export function trackPopup(input: HTMLElement, popup: HTMLDivElement, aboveGroup?: HTMLElement) {
  popup.style.removeProperty('--_s2g-available');
  popup.showPopover();
  const viewport = window.visualViewport;
  const style = getComputedStyle(popup);
  const gap = parseFloat(style.paddingTop);
  const maxHeight = parseFloat(style.maxHeight);
  let longestWord = 0;

  function measure() {
    popup.style.overflowWrap = 'break-word';
    popup.style.scrollbarGutter = 'stable';
    popup.style.width = 'min-content';
    longestWord = Math.ceil(popup.getBoundingClientRect().width);
    popup.style.removeProperty('overflow-wrap');
    popup.style.removeProperty('scrollbar-gutter');
    place();
  }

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
    const start = viewport?.offsetLeft ?? 0;
    const end = start + (viewport?.width ?? window.innerWidth);
    const width = Math.max(rect.width, Math.min(longestWord, end - start - 2 * gap));
    let left = rect.left;
    if (width > rect.width) {
      if (style.direction === 'rtl') left = rect.right - width;
      left = Math.max(start + gap, Math.min(left, end - width - gap));
    }
    popup.style.width = width + 'px';
    popup.style.left = left + 'px';
    popup.style.top = flip ? 'auto' : rect.bottom + gap + 'px';
    popup.style.bottom = flip ? window.innerHeight - anchorTop + gap + 'px' : 'auto';
    popup.style.setProperty(
      '--_s2g-available',
      Math.max(0, (flip ? above : below) - 2 * gap) + 'px',
    );
  }
  measure();
  const content = new MutationObserver(measure);
  content.observe(popup, { childList: true, characterData: true, subtree: true });
  const observer = new ResizeObserver(place);
  observer.observe(input);
  if (aboveGroup) observer.observe(aboveGroup);
  observer.observe(popup);
  window.addEventListener('scroll', place, true);
  viewport?.addEventListener('resize', place);
  viewport?.addEventListener('scroll', place);
  return () => {
    content.disconnect();
    observer.disconnect();
    window.removeEventListener('scroll', place, true);
    viewport?.removeEventListener('resize', place);
    viewport?.removeEventListener('scroll', place);
    popup.hidePopover();
  };
}
