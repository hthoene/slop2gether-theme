import { connectPopover } from './popover.mjs';

// Keep the inline text widths available while the same links are in the closed popover.
function measureLinks(nav, links, win) {
  const box = nav.ownerDocument.createElement('div');
  box.className = 's2g-site-header-measure';
  box.inert = true;
  const row = box.appendChild(nav.ownerDocument.createElement('div'));
  nav.append(box);

  function update() {
    row.replaceChildren(
      ...Array.from(links.children, (link) => {
        const label = nav.ownerDocument.createElement('span');
        label.textContent = link.textContent;
        return label;
      }),
    );
  }

  update();
  const changes = new win.MutationObserver(update);
  changes.observe(links, { childList: true, characterData: true, subtree: true });
  return {
    row,
    disconnect() {
      changes.disconnect();
      box.remove();
    },
  };
}

function observeWidth(header, nav, links, setCompact) {
  const win = header.ownerDocument.defaultView;
  const brand = header.firstElementChild;
  const measure = measureLinks(nav, links, win);

  function resize() {
    if (!header.clientWidth) return;
    const style = win.getComputedStyle(header);
    const available =
      header.getBoundingClientRect().width -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight) -
      parseFloat(style.borderLeftWidth) -
      parseFloat(style.borderRightWidth);
    const required =
      brand.getBoundingClientRect().width +
      measure.row.getBoundingClientRect().width +
      parseFloat(style.columnGap);
    const compact = links.childElementCount > 0 && required > available;
    if (compact === nav.hasAttribute('data-compact')) return;
    // A wrapped header can change height when the menu button replaces the links.
    observer.disconnect();
    setCompact(compact);
    frame = win.requestAnimationFrame(observe);
  }

  function observe() {
    observer.observe(header);
    observer.observe(brand);
    observer.observe(measure.row);
  }

  let frame;
  const observer = new win.ResizeObserver(resize);
  observe();
  resize();
  return () => {
    observer.disconnect();
    win.cancelAnimationFrame(frame);
    measure.disconnect();
  };
}

export function connectSiteHeader(header) {
  const doc = header.ownerDocument;
  const nav = header.lastElementChild;
  const trigger = nav.querySelector('button');
  const links = trigger.nextElementSibling;
  const disconnectPopover = connectPopover(trigger, links);
  let previous;

  function setCompact(compact) {
    const active = doc.activeElement;
    if (links.matches(':popover-open')) links.hidePopover();
    nav.toggleAttribute('data-compact', compact);
    links.classList.toggle('s2g-popover', compact);
    if (compact) {
      links.popover = 'auto';
      trigger.popoverTargetElement = links;
      previous = links.contains(active) ? active : null;
      if (previous) trigger.focus();
    } else {
      trigger.popoverTargetElement = null;
      links.removeAttribute('popover');
      for (const key of ['maxWidth', 'maxHeight', 'top', 'left']) links.style[key] = '';
      if (!nav.contains(active)) return;
      const target = active === trigger ? previous : active;
      const fallback = links.querySelector('[aria-current="page"]') ?? links.firstElementChild;
      (links.contains(target) ? target : fallback)?.focus();
    }
  }

  function follow(event) {
    const link = event.target.closest('a[href]');
    if (!link || !links.matches(':popover-open')) return;
    previous = link;
    links.hidePopover();
  }

  links.addEventListener('click', follow);
  const disconnectWidth = observeWidth(header, nav, links, setCompact);
  return () => {
    disconnectWidth();
    links.removeEventListener('click', follow);
    disconnectPopover();
    if (nav.hasAttribute('data-compact')) setCompact(false);
  };
}
