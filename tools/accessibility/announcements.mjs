import { visible } from './probe.mjs';

const live = '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]';
const atomicRole = '[role="status"], [role="alert"]';

const liveRegion = (element) =>
  element?.closest('[aria-live], [role="status"], [role="alert"], [role="log"]');

/** An open modal dialog hides everything behind it from screen readers. */
function reachable(region) {
  const modal = [...document.querySelectorAll('dialog:modal')].at(-1);
  return visible(region) && (!modal || modal.contains(region));
}

/** Collect the parts of each live region that a screen reader would read after a change. */
function changedParts(records) {
  const regions = new Map();
  for (const { target, addedNodes, type } of records) {
    const element = target.nodeType === Node.ELEMENT_NODE ? target : target.parentElement;
    const region = liveRegion(element);
    if (!region?.matches(live) || !reachable(region) || !visible(element)) continue;
    const parts = regions.get(region) ?? new Set();
    regions.set(region, parts);
    const whole = element.closest('[aria-atomic]') ?? region;
    if (whole.ariaAtomic === 'true' || (whole === region && region.matches(atomicRole))) {
      parts.add(whole);
    } else {
      for (const node of type === 'characterData' ? [target] : addedNodes) parts.add(node);
    }
  }
  return regions.values();
}

function spokenText(parts) {
  return [...parts]
    .filter((part) => part.isConnected)
    .map((part) => {
      if (part.nodeType !== Node.ELEMENT_NODE) return part.data ?? '';
      return visible(part) ? part.innerText : '';
    })
    .join(' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Record what live regions announce, one entry per region and change. */
export class Announcements {
  heard = [];

  constructor() {
    this.observer = new MutationObserver((records) => {
      for (const parts of changedParts(records)) this.heard.push(spokenText(parts));
    });
    this.observer.observe(document, { childList: true, characterData: true, subtree: true });
  }

  stop() {
    this.observer.disconnect();
  }

  /** Return everything since the last call. */
  take() {
    return this.heard.splice(0).filter(Boolean);
  }
}
