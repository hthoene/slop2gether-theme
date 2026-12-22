import { findTexts } from './language.mjs';

/* global AbortController, document, ResizeObserver, window */

import { connectDialog } from './dialog.mjs';

export function isConsentPending(purposes, value) {
  return purposes.some((id) => typeof value[id] !== 'boolean');
}

const textEntry = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

export function placeConsentNotice(notice, scroller = document.documentElement) {
  const { paddingBlockEnd, scrollPaddingBlockEnd } = scroller.style;
  const events = new AbortController();
  let width;

  function reserve(space) {
    scroller.style.paddingBlockEnd = space || paddingBlockEnd;
    scroller.style.scrollPaddingBlockEnd = space || scrollPaddingBlockEnd;
  }

  function update() {
    const wasFixed = notice.dataset.placement === 'end';
    const sameWidth = width === scroller.clientWidth;
    width = scroller.clientWidth;
    notice.dataset.placement = 'end';
    const height = notice.offsetHeight;
    const fits = height <= scroller.clientHeight * 0.55;
    // An on-screen keyboard only takes height. Step aside instead of moving the page mid-word.
    const typing = document.activeElement?.matches(textEntry) && !notice.matches(':focus-within');
    const aside = !fits && wasFixed && sameWidth && typing;
    notice.toggleAttribute('data-aside', aside);
    if (!fits && !aside) notice.dataset.placement = 'start';
    reserve(fits && height ? `${height}px` : '');
  }

  const observer = new ResizeObserver(update);
  observer.observe(notice);
  observer.observe(scroller);
  window.addEventListener('resize', update, { signal: events.signal });
  update();

  return () => {
    observer.disconnect();
    events.abort();
    reserve('');
  };
}

export const consentChoicesTexts = {
  state: (allowed, total) =>
    allowed ? `${allowed} of ${total} allowed` : 'Everything optional is off',
};

export function connectConsentChoices({
  notice,
  dialog,
  status,
  value = {},
  scroller,
  describe = findTexts(dialog, 'ConsentChoices', consentChoicesTexts).state,
  onValueChange,
}) {
  const events = new AbortController();
  const { signal } = events;
  const switches = [...dialog.querySelectorAll('[data-purpose]')];
  const purposes = switches.map((control) => control.dataset.purpose);
  let release;

  function render() {
    for (const control of switches) control.checked = value[control.dataset.purpose] === true;
    const allowed = purposes.filter((id) => value[id] === true).length;
    dialog.querySelector('[data-state]').textContent = describe(allowed, purposes.length);
    notice.hidden = !isConsentPending(purposes, value);
    if (notice.hidden) {
      release?.();
      release = undefined;
    } else {
      release ??= placeConsentNotice(notice, scroller);
    }
  }

  function change(next) {
    value = { ...value, ...next };
    render();
    onValueChange(value);
  }

  /** The notice can disappear with the focused button. Continue from its place in the page. */
  function keepFocus() {
    if (!status) return;
    status.tabIndex = -1;
    status.focus({ preventScroll: true });
  }

  function answer(allowed) {
    if (!notice.hidden && !dialog.open) keepFocus();
    change(Object.fromEntries(purposes.map((id) => [id, allowed])));
  }

  const actions = {
    decline: () => answer(false),
    accept: () => answer(true),
    choose: () => dialog.showModal(),
    done() {
      if (isConsentPending(purposes, value)) {
        change(Object.fromEntries(purposes.map((id) => [id, value[id] === true])));
      }
      dialog.close();
    },
  };

  for (const area of [notice, dialog]) {
    area.addEventListener(
      'click',
      ({ target }) => {
        const action = target.closest('[data-consent]')?.dataset.consent;
        actions[action]?.();
        if (status && area === notice && action !== 'choose' && action) {
          status.textContent = dialog.querySelector('[data-state]').textContent;
        }
      },
      { signal },
    );
  }
  dialog.addEventListener(
    'close',
    () => {
      if (document.activeElement === document.body) keepFocus();
    },
    { signal },
  );
  for (const control of switches) {
    control.addEventListener(
      'change',
      () => change({ [control.dataset.purpose]: control.checked }),
      { signal },
    );
  }
  const disconnectDialog = connectDialog(dialog);
  render();

  return {
    open: actions.choose,
    setValue(next) {
      value = next;
      render();
    },
    disconnect() {
      disconnectDialog();
      events.abort();
      release?.();
    },
  };
}
