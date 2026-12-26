import axe from 'axe-core';
import { Announcements } from './announcements.mjs';
import { describe, frame, openPopups, settle, visible } from './probe.mjs';

const triggers =
  'button, summary, [role="button"], [role="combobox"], [aria-haspopup], [role="tab"]';
const opens = (element) => element.matches('[aria-haspopup], [aria-expanded="false"]');
const enabled = (element) => !element.matches(':disabled, [aria-disabled="true"]');
const changes = '[aria-expanded="true"], [aria-invalid="true"], details[open]';
const sliders =
  '[type="range"], [role="slider"], [role="separator"][tabindex], [role="spinbutton"]';
const texts =
  'textarea, [contenteditable=""], [contenteditable="true"], input:is(:not([type]), ' +
  ['text', 'search', 'email', 'password', 'url', 'tel'].map((type) => `[type="${type}"]`) +
  ')';

/** Find elements without an accessible name. One call reads the page only once. */
function unnamed(elements) {
  axe.setup(document);
  try {
    const { accessibleText } = axe.commons.text;
    return elements.filter((element) => element.isConnected && !accessibleText(element).trim());
  } finally {
    axe.teardown();
  }
}

function labelOf(element) {
  const text = element.ariaLabel ?? element.labels?.[0]?.innerText ?? element.innerText;
  return text.trim().replace(/\s+/g, ' ').slice(0, 50);
}

const properties = [
  'outline',
  'box-shadow',
  'border-color',
  'background-color',
  'text-decoration',
  'opacity',
  'stroke',
  // Sliders draw the ring on their thumb, which has no computed style of its own.
  '--ring',
];

/** Read the styles that can show focus on a control or close around it. */
function appearance(element) {
  const { parentElement, nextElementSibling, children } = element;
  const label = element.closest('label');
  const around = [parentElement, parentElement?.parentElement, label, ...(label?.children ?? [])];
  return [element, ...around, nextElementSibling, ...children]
    .filter(Boolean)
    .flatMap((part) =>
      [undefined, '::before', '::after'].map((kind) => getComputedStyle(part, kind)),
    )
    .map((style) => properties.map((name) => style.getPropertyValue(name)))
    .join();
}

/** Wait for a simulated request, but not longer than a visitor would before trying again. */
async function finishWork() {
  const end = performance.now() + 2000;
  while (document.querySelector('[aria-busy="true"]') && performance.now() < end) await frame();
  await settle();
}

/** Describe the kind of a control by its place, so that rows, days and seats look the same. */
function kind(element) {
  const parts = [];
  for (let part = element; part && parts.length < 5; part = part.parentElement) {
    parts.push(part.localName + part.className + (part.getAttribute('role') ?? ''));
  }
  return parts.join() + opens(element);
}

/** Keep two of each kind. The second one finds mistakes that only appear with neighbors. */
function sample(elements) {
  const counts = new Map();
  return elements.filter((element) => {
    const key = kind(element);
    counts.set(key, (counts.get(key) ?? 0) + 1);
    return counts.get(key) <= 2;
  });
}

const lost = () => !document.activeElement || document.activeElement === document.body;

/** Use an example with the keyboard alone. */
export class Keyboard {
  announcements = new Announcements();
  spoken = [];

  constructor(probe) {
    this.probe = probe;
  }

  stop() {
    this.announcements.stop();
  }

  async press(key) {
    await globalThis.pressKey(key);
    await settle();
  }

  async explore(depth) {
    this.choose = depth > 1 ? (elements) => elements : sample;
    await this.walk();
    await this.edit();
    await this.visit(this.probe.root, '', depth);
  }

  /** Follow the Tab order. It must leave the example, and every stop needs a name and a ring. */
  async walk() {
    const { probe } = this;
    probe.state = 'Tab';
    const start = document.querySelector('h1');
    start.tabIndex = -1;
    start.focus();
    // Without a control after the example, the focus would stay on its last one.
    const end = document.body.appendChild(document.createElement('button'));
    const stops = [];
    let last;
    let focused;
    for (let step = 0; step < 400; step++) {
      await this.press('Tab');
      if (last && document.activeElement === last) await this.leaveEditor(last);
      const element = document.activeElement;
      if (last?.isConnected && last !== element && appearance(last) === focused) {
        probe.report('focus-visible', last, 'Nothing changes on focus.');
      }
      if (!probe.root.contains(element)) {
        last = undefined;
        break;
      }
      // Browser controls for media hold several stops inside one element.
      if (element.matches('audio, video')) continue;
      if (element === last) break;
      this.checkStop(element);
      stops.push(element);
      last = element;
      focused = appearance(element);
    }
    end.remove();
    if (last) probe.report('keyboard-trap', last, 'Tab does not leave the example.');
    for (const element of unnamed(stops)) {
      if (!element.matches('iframe')) {
        probe.report('focus-name', element, 'This stop has no accessible name.');
      }
    }
  }

  /** An editor may use Tab for indentation if its description explains the way out. */
  async leaveEditor(element) {
    if (!element.isContentEditable || !element.getAttribute('aria-describedby')) return;
    await this.press('Escape');
    await this.press('Tab');
  }

  checkStop(element) {
    const { probe } = this;
    const { top, bottom } = element.getBoundingClientRect();
    if (!visible(element) || bottom < 0 || top > innerHeight) {
      probe.report('focus-hidden', element, 'The focused element is out of sight.');
    }
  }

  /** Change every value. A field reads its own, so live regions must not repeat it. */
  async edit() {
    const found = [...this.probe.root.querySelectorAll(`${sliders}, ${texts}`)];
    const usable = (field) => visible(field) && enabled(field) && !field.readOnly;
    for (const field of this.choose(found.filter(usable))) {
      if (!usable(field)) continue;
      field.focus();
      await settle();
      // An inert field cannot take the focus.
      if (document.activeElement !== field) continue;
      this.announcements.take();
      const slides = field.matches(sliders);
      this.probe.state = `edit ${labelOf(field)}`;
      const heard = [];
      for (let step = 0; step < 3; step++) {
        await this.press(slides ? 'ArrowRight' : 'a');
        heard.push(this.announcements.take().join(' '));
      }
      const said = heard.filter(Boolean);
      if (said.length) this.spoken.push([this.probe.state, ...said]);
      if (said.length > (slides ? 1 : new Set(said).size)) {
        this.probe.report('repeated-announcement', field, said.join(' / '));
      }
      await this.checkFocus(field, 'while editing');
    }
  }

  /** Popups come first, because other commands can remove the buttons that open them. */
  triggersIn(area) {
    const found = this.choose(
      [...area.querySelectorAll(triggers)].filter(
        (element) => visible(element) && enabled(element),
      ),
    );
    return [...found.filter(opens), ...found.filter((element) => !opens(element))];
  }

  /** Activate every control, and every control in the popups it opens while depth remains. */
  async visit(area, path, depth, reopen) {
    const list = this.triggersIn(area);
    for (let index = 0; index < list.length; index++) {
      let element = list[index];
      if (!element.isConnected || !visible(element)) {
        const again = await reopen?.();
        if (!again) continue;
        element = this.triggersIn(again)[index];
        if (!element) continue;
      }
      const popup = await this.activate(element, path);
      if (!popup) continue;
      const here = this.probe.state;
      if (depth > 1) {
        await this.visit(popup, `${here} > `, depth - 1, () =>
          visible(element) ? this.activate(element, path) : undefined,
        );
      }
      if (popup.isConnected && visible(popup)) await this.close(element, popup, here, depth > 1);
    }
  }

  /** Press a control, check what appears and return the popup it opened. */
  async activate(element, path) {
    const { probe } = this;
    const before = new Set([...openPopups(), ...document.querySelectorAll(changes)]);
    const alerts = new Set(document.querySelectorAll('[role="alert"]'));
    element.focus();
    await settle();
    if (document.activeElement !== element) return;
    this.announcements.take();
    probe.state = path + labelOf(element);
    await this.press(element.matches('[role="combobox"]') ? 'ArrowDown' : 'Enter');
    await finishWork();
    await this.checkFocus(element, 'after pressing it');
    const said = this.announcements.take();
    if (said.length) this.spoken.push([probe.state, ...said]);
    if (new Set(said).size < said.length) {
      probe.report('repeated-announcement', element, said.join(' / '));
    }
    const popups = openPopups().filter((popup) => !before.has(popup));
    const messages = [...document.querySelectorAll('[role="alert"]')].filter(
      (alert) => !alerts.has(alert) && visible(alert),
    );
    const changed = [...document.querySelectorAll(changes)].some((item) => !before.has(item));
    const areas = popups.length || !changed ? [...popups, ...messages] : [probe.root];
    if (areas.length) await probe.axe(areas);
    return popups.at(-1);
  }

  async checkFocus(element, when) {
    // Closing a dialog moves the focus in a later task.
    for (let wait = 0; wait < 10 && lost(); wait++) await frame();
    const { activeElement } = document;
    if (lost()) this.probe.report('focus-lost', element, `The focus is gone ${when}.`);
    else if (!visible(activeElement)) {
      this.probe.report('focus-hidden', activeElement, `Focused while hidden ${when}.`);
    }
  }

  async close(element, popup, path, explored) {
    const { probe } = this;
    probe.state = `${path} > Escape`;
    const open = () => popup.isConnected && visible(popup);
    // The first press can clear a search or leave a submenu.
    for (let press = 0; press < 2 && open(); press++) await this.press('Escape');
    if (open()) {
      probe.report('escape', element, 'Escape does not close what this opened.');
      if (popup.matches('dialog')) popup.close();
      else popup.hidePopover();
      return settle();
    }
    await this.checkFocus(element, 'after Escape');
    // Commands inside the popup may have moved the focus on purpose.
    if (explored || !element.isConnected || !visible(element)) return;
    // A field with a separate button takes the focus itself.
    if (!element.parentElement.contains(document.activeElement)) {
      const target = describe(document.activeElement);
      probe.report('focus-return', element, `Escape moves the focus to ${target}.`);
    }
  }
}
