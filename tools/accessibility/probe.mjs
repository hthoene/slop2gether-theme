import axe from 'axe-core';
import { orderConflicts } from './order.mjs';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const extraRules = [
  'accesskeys',
  'aria-allowed-role',
  'aria-dialog-name',
  'aria-text',
  'aria-treeitem-name',
  'empty-table-header',
  'heading-order',
  'image-redundant-alt',
  'landmark-unique',
  'presentation-role-conflict',
  'scope-attr-valid',
  'tabindex',
];
const known = axe.getRules().map(({ ruleId }) => ruleId);
const tagged = axe.getRules(tags).map(({ ruleId }) => ruleId);
// Experimental. It compares the full text, so it reports “Mon” with the name “Monday”.
const skipped = ['label-content-name-mismatch'];
const rules = [...new Set([...tagged, ...extraRules])].filter(
  (id) => known.includes(id) && !skipped.includes(id),
);

/** Findings that do not affect anyone. Keep each exception to one pattern and say why. */
const exceptions = [
  {
    rule: 'aria-required-children',
    selector: '.s2g-document-bar > [role="tablist"]',
    reason: 'Each close button stays beside its tab, so touch screen readers can reach it.',
  },
  {
    rule: 'scrollable-region-focusable',
    selector: ':is([popover], .s2g-command-results):has(> [role="listbox"])',
    reason: 'The field keeps the focus and scrolls the active option into view.',
  },
  {
    rule: 'scrollable-region-focusable',
    selector: '.cm-scroller:has(> [contenteditable="true"])',
    reason: 'The editor inside takes the focus. The rule overlooks editable text.',
  },
  {
    rule: 'empty-table-header',
    selector: 'th[aria-label]',
    reason: 'The column has a name without showing it.',
  },
];
const excepted = (id, element) =>
  exceptions.some(({ rule, selector }) => rule === id && element?.matches(selector));

export const frame = () => new Promise((done) => requestAnimationFrame(done));

/** Wait for rendering and skip to the end of transitions instead of waiting for them. */
export async function settle() {
  for (let pass = 0; pass < 2; pass++) {
    await frame();
    await new Promise((done) => setTimeout(done));
    for (const animation of document.getAnimations()) {
      const { iterations } = animation.effect.getComputedTiming();
      if (iterations !== Infinity && animation.playState === 'running') animation.finish();
    }
  }
}

const popups = 'dialog[open], [popover]:popover-open';
export const visible = (element) => element.checkVisibility({ visibilityProperty: true });
export const openPopups = () => [...document.querySelectorAll(popups)].filter(visible);

export class Probe {
  issues = [];
  seen = new Set();
  state = 'initial';

  constructor(root) {
    this.root = root;
  }

  report(rule, element, detail) {
    const target = typeof element === 'string' ? element : describe(element);
    const key = `${rule} ${target}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.issues.push({ state: this.state, rule, target, detail });
  }

  async run(ids, areas) {
    const { violations } = await axe.run(areas, {
      runOnly: { type: 'rule', values: ids },
      resultTypes: ['violations'],
      rules: Object.fromEntries(ids.map((id) => [id, { enabled: true }])),
    });
    for (const { id, nodes } of violations) {
      for (const node of nodes) {
        const checks = [...node.any, ...node.all, ...node.none];
        const element = document.querySelector(node.target.at(-1));
        if (excepted(id, element)) continue;
        this.report(id, element ?? node.html, checks.map(({ message }) => message).join(' '));
      }
    }
  }

  checkOrder() {
    for (const { element, detail } of orderConflicts()) {
      this.issues.push({
        state: this.state,
        rule: 'import-order',
        target: describe(element),
        detail: `${detail} The one that loads last wins. AGENTS.md names two ways to fix it.`,
      });
    }
  }

  /** Libraries add their styles to the head, where a strict Content Security Policy blocks them. */
  checkStyles() {
    for (const element of document.querySelectorAll('head > style')) {
      this.report('no-style-element', element, "The policy style-src 'self' blocks this element.");
    }
  }

  /** Structure is the same in both modes, so only the colors are checked twice. */
  async axe(areas = [this.root]) {
    // A popup covers the controls below it only while it is open.
    const uncovered = !openPopups().length;
    this.checkOrder();
    await this.run(uncovered ? rules : rules.filter((id) => id !== 'target-size'), areas);
    const { state } = this;
    switchModes();
    this.state = `${state}, ${document.querySelector('[data-s2g-theme]').dataset.s2gTheme}`;
    await settle();
    await this.run(['color-contrast'], areas);
    this.state = state;
  }
}

/** Sections with their own mode change together with the page. */
function switchModes() {
  for (const { dataset } of document.querySelectorAll('[data-s2g-theme]')) {
    dataset.s2gTheme = dataset.s2gTheme === 'keynote' ? 'daylight' : 'keynote';
  }
}

export function describe(element) {
  const label = (element.getAttribute('aria-label') ?? element.textContent).trim();
  const { id, className } = element;
  const name = element.localName + (id ? `#${id}` : '');
  const classes = typeof className === 'string' && className.trim();
  const role = element.getAttribute('role');
  return (
    name +
    (classes ? '.' + classes.split(/\s+/).join('.') : '') +
    (role ? `[role=${role}]` : '') +
    (label ? ` “${label.slice(0, 40).replace(/\s+/g, ' ')}”` : '')
  );
}
