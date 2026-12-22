import { findTexts } from './language.mjs';

/* global MutationObserver */

export const liveReportTexts = {
  latest: (time) => `Latest entry ${time}`,
  show: (count) => (count === 1 ? 'Show 1 new entry' : `Show ${count} new entries`),
  waiting: (count) => (count === 1 ? '1 new entry' : `${count} new entries`),
};

/** Bring an entry to the start of the page, below the status row, and continue there. */
export function goToLiveEntry(entry) {
  entry.focus({ preventScroll: true });
  entry.scrollIntoView({ block: 'start', behavior: 'instant' });
}

export function connectLiveReport(root) {
  const list = root.querySelector(':scope > ol');
  const [text, button, status] = root.querySelector('.s2g-live-report-status').children;
  const texts = findTexts(root, 'LiveReport', liveReportTexts);
  const waiting = () => [...list.querySelectorAll(':scope > li[hidden]')];

  function update() {
    const count = waiting().length;
    const time = list.querySelector(':scope > li:not([hidden]) time');
    if (time && !text.hasAttribute('data-custom'))
      text.textContent = texts.latest(time.textContent);
    button.hidden = !count;
    if (count) button.textContent = texts.show(count);
    status.textContent = count ? texts.waiting(count) : '';
  }

  function show() {
    const entries = waiting();
    for (const entry of entries) entry.hidden = false;
    entries[0].tabIndex = -1;
    goToLiveEntry(entries[0]);
  }

  const observer = new MutationObserver(update);
  observer.observe(list, { childList: true, subtree: true, attributeFilter: ['hidden'] });
  button.addEventListener('click', show);
  update();
  return () => {
    observer.disconnect();
    button.removeEventListener('click', show);
  };
}
