/* global document */

import { connectPopover, positionPopover } from './popover.mjs';
import { connectTooltip } from './tooltip.mjs';

const icons = {
  play: '<path d="M7 4.6v14.8L18.6 12z" fill="currentColor" stroke-linejoin="round" />',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3" />',
  replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7M7.4 2.8v4h4" />',
  sound:
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />',
  muted: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" />',
  captions: '<path d="M3 5.5h18v13H3zM6.5 12h3M12.5 12h5M6.5 15.2h6M15.5 15.2h2" />',
  picture: '<path d="M10 18.5H3v-13h18V11M13.5 14H21v4.5h-7.5z" />',
  enter: '<path d="M4 9V4.5h4.5M15.5 4.5H20V9M20 15v4.5h-4.5M8.5 19.5H4V15" />',
  leave: '<path d="M8.5 4.5V9H4M20 9h-4.5V4.5M15.5 19.5V15H20M4 15h4.5v4.5" />',
};

let sequence = 0;

export function create(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

export function setIcon(target, name) {
  if (target.dataset.icon === name) return;
  target.dataset.icon = name;
  target.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
    `stroke-linecap="round">${icons[name]}</svg>`;
}

export function iconButton(name, shortcut) {
  const icon = create('span', { 'aria-hidden': 'true' });
  const button = create('button', { type: 'button', class: 's2g-button s2g-icon-button' }, icon);
  if (shortcut) button.setAttribute('aria-keyshortcuts', shortcut);
  setIcon(icon, name);
  return button;
}

export function setButton(button, label, icon) {
  if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
  if (icon) setIcon(button.firstElementChild, icon);
}

/* Wraps a control with a hint that shows its name and shortcut. */
export function withHint(button, hint, shortcut, signal) {
  const text = shortcut ? `${hint} (${shortcut.toUpperCase()})` : hint;
  const tooltip = create(
    'span',
    { class: 's2g-tooltip', popover: 'manual', 'aria-hidden': 'true' },
    create('span', {}, text),
  );
  const wrapper = create('div', { class: 's2g-action-menu' }, button, tooltip);
  signal.addEventListener('abort', connectTooltip(button, tooltip));
  return wrapper;
}

function moveFocus(event, panel, button) {
  const items = [...panel.children];
  const current = items.indexOf(document.activeElement);
  const targets = {
    ArrowDown: items[current + 1] ?? items[0],
    ArrowUp: items.at(current - 1),
    Home: items[0],
    End: items.at(-1),
  };
  if (event.key === 'Escape' || event.key === 'Tab') {
    // Focus first. Restoring it while the menu closes would open the hint in the middle of that.
    button.focus({ preventScroll: true });
    panel.hidePopover();
    if (event.key === 'Tab') return;
  } else if (targets[event.key]) targets[event.key].focus();
  else return;
  event.preventDefault();
}

/* Adds a menu with one selected option. `read` returns null while the button needs no menu. */
export function connectMenu(button, { label, read, choose, signal }) {
  const panel = create('div', { role: 'menu', popover: 'auto', 'aria-label': label });
  panel.id = 's2g-video-player-menu-' + ++sequence;
  button.after(panel);
  signal.addEventListener('abort', connectPopover(button, panel));

  function open(last) {
    const options = read();
    if (!options) return;
    panel.replaceChildren(
      ...options.map(({ label: text, time, lang, selected }) => {
        const attributes = { type: 'button', role: 'menuitemradio', tabindex: '-1' };
        const item = create('button', { ...attributes, 'aria-checked': String(!!selected) });
        if (time) item.append(create('span', {}, time), ' ');
        item.append(create('span', lang ? { lang } : {}, text));
        return item;
      }),
    );
    panel.showPopover();
    positionPopover(button, panel);
    const selected = panel.querySelector('[aria-checked="true"]') ?? panel.firstElementChild;
    (last ? panel.lastElementChild : selected).focus({ preventScroll: true });
    selected.scrollIntoView({ block: 'nearest' });
  }

  button.popoverTargetElement = panel;
  button.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      if (panel.matches(':popover-open')) panel.hidePopover();
      else open();
    },
    { signal },
  );
  button.addEventListener(
    'keydown',
    (event) => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !read()) return;
      event.preventDefault();
      open(event.key === 'ArrowUp');
    },
    { signal },
  );
  panel.addEventListener('keydown', (event) => moveFocus(event, panel, button), { signal });
  panel.addEventListener('click', ({ target }) => {
    const index = [...panel.children].indexOf(target.closest('[role]'));
    if (index < 0) return;
    button.focus({ preventScroll: true });
    panel.hidePopover();
    choose(index);
  });
  panel.addEventListener('beforetoggle', (event) => {
    button.setAttribute('aria-expanded', String(event.newState === 'open'));
  });
  return {
    isOpen: () => panel.matches(':popover-open'),
    update() {
      const available = !!read();
      if (available) {
        button.setAttribute('aria-haspopup', 'menu');
        button.setAttribute('aria-expanded', String(panel.matches(':popover-open')));
      } else {
        button.removeAttribute('aria-haspopup');
        button.removeAttribute('aria-expanded');
      }
    },
  };
}
