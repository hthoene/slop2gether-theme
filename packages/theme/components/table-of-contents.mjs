import { connectPopover } from './popover.mjs';

function scrollerFor(element) {
  const doc = element.ownerDocument;
  for (let node = element.parentElement; node && node !== doc.body; node = node.parentElement) {
    const { overflowY } = doc.defaultView.getComputedStyle(node);
    if (/auto|scroll/.test(overflowY) && node.scrollHeight > node.clientHeight) return node;
  }
  return doc.scrollingElement;
}

function viewportFor(scroller) {
  const top = scroller === scroller.ownerDocument.scrollingElement;
  const start = top ? 0 : scroller.getBoundingClientRect().top;
  return { start, height: scroller.clientHeight };
}

// Headings near the end may never reach the top, so move the reading line down with the last screen.
function readingLine(scroller, height) {
  const range = scroller.scrollHeight - height;
  const last = Math.min(height, range);
  const end = last > 0 ? Math.max(0, 1 - (range - scroller.scrollTop) / last) : 0;
  return height * (0.15 + 0.85 * end ** 3);
}

function targetOf(link) {
  return link.ownerDocument.getElementById(decodeURIComponent(link.hash.slice(1)));
}

// Do what the browser does for a followed link, without its change of address.
function showSection(target) {
  target.scrollIntoView();
  target.focus({ preventScroll: true });
  if (target.ownerDocument.activeElement === target) return;
  target.tabIndex = -1;
  target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  target.focus({ preventScroll: true });
}

function trackSection(nav, setCurrent) {
  const doc = nav.ownerDocument;
  const win = doc.defaultView;
  let chosen;
  let kept = false;
  let frame;

  function sections() {
    return Array.from(nav.querySelectorAll('a[href^="#"]'), (link) => ({
      link,
      target: targetOf(link),
    })).filter(({ target }) => target);
  }

  function update() {
    frame = undefined;
    const items = sections();
    if (!items.length) return setCurrent();
    const scroller = scrollerFor(nav.parentElement);
    const { start, height } = viewportFor(scroller);
    const margin = parseFloat(win.getComputedStyle(items[0].target).scrollMarginTop) || 0;
    const line = start + Math.max(margin + 1, readingLine(scroller, height));
    const top = ({ target }) => target.getBoundingClientRect().top;
    const picked = items.find(({ target }) => target === chosen);
    if (picked && top(picked) >= start && top(picked) < start + height) {
      return setCurrent(picked.link);
    }
    setCurrent(items.findLast((item) => top(item) <= line)?.link);
  }

  function schedule() {
    frame ??= win.requestAnimationFrame(update);
  }

  // Keep a followed link current while it is visible, until the reader scrolls on.
  function choose(target) {
    chosen = target;
    schedule();
  }

  function followAddress() {
    const target = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
    // An app may answer a press by writing its own route into the hash.
    if (kept && !target) return;
    kept = false;
    choose(target);
  }

  function release() {
    chosen = undefined;
    kept = false;
  }

  const gestures = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
  for (const type of gestures) win.addEventListener(type, release, { passive: true });
  doc.addEventListener('scroll', schedule, { capture: true, passive: true });
  win.addEventListener('resize', schedule);
  win.addEventListener('hashchange', followAddress);
  followAddress();
  function stop() {
    win.cancelAnimationFrame(frame);
    for (const type of gestures) win.removeEventListener(type, release);
    doc.removeEventListener('scroll', schedule, { capture: true });
    win.removeEventListener('resize', schedule);
    win.removeEventListener('hashchange', followAddress);
  }

  function keep(target) {
    kept = true;
    choose(target);
  }

  return { keep, stop };
}

function connectMenu(nav, navigate) {
  const doc = nav.ownerDocument;
  const win = doc.defaultView;
  const trigger = nav.querySelector('button');
  const links = trigger.nextElementSibling;
  const disconnectPopover = connectPopover(trigger, links);

  function setCompact(compact) {
    if (compact === nav.hasAttribute('data-compact')) return;
    const focused = nav.contains(doc.activeElement);
    if (links.matches(':popover-open')) links.hidePopover();
    nav.toggleAttribute('data-compact', compact);
    links.classList.toggle('s2g-popover', compact);
    if (compact) {
      links.popover = 'auto';
      trigger.popoverTargetElement = links;
      if (focused) trigger.focus({ preventScroll: true });
      return;
    }
    trigger.popoverTargetElement = null;
    links.removeAttribute('popover');
    for (const key of ['maxWidth', 'maxHeight', 'top', 'left']) links.style[key] = '';
    if (focused) {
      const link = links.querySelector('[aria-current]') ?? links.querySelector('a');
      link?.focus({ preventScroll: true });
    }
  }

  function resize() {
    if (nav.parentElement.clientWidth) setCompact(win.getComputedStyle(nav).float === 'none');
  }

  function follow(event) {
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (links.matches(':popover-open')) links.hidePopover();
    navigate(link, event);
  }

  links.addEventListener('click', follow);
  const observer = new win.ResizeObserver(resize);
  observer.observe(nav.parentElement);
  resize();
  return () => {
    observer.disconnect();
    links.removeEventListener('click', follow);
    disconnectPopover();
    setCompact(false);
  };
}

export function connectTableOfContents(root, { onNavigate } = {}) {
  const nav = root.querySelector(':scope > nav');
  const label = nav.querySelector('button > span:last-child');
  let current;

  function setCurrent(link) {
    if (link === current) return;
    current?.removeAttribute('aria-current');
    current = link;
    label.textContent = link?.textContent ?? '';
    if (!link) return;
    link.setAttribute('aria-current', 'location');
    // Scroll only the list. scrollIntoView would also move the page.
    const area = nav.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    if (box.top < area.top) nav.scrollTop += box.top - area.top;
    else if (box.bottom > area.bottom) nav.scrollTop += box.bottom - area.bottom;
  }

  function navigate(link, event) {
    if (!onNavigate || event.defaultPrevented || !link.matches('[href^="#"]')) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (link.target && link.target !== '_self') return;
    onNavigate(link.getAttribute('href'), event);
    const target = event.defaultPrevented && targetOf(link);
    if (!target) return;
    showSection(target);
    keep(target);
  }

  const disconnectMenu = connectMenu(nav, navigate);
  const { keep, stop } = trackSection(nav, setCurrent);
  return () => {
    stop();
    setCurrent();
    disconnectMenu();
  };
}
