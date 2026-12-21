// Serialized into the page by DevTools. Keep this class independent of Node and module scope.
export class LayoutProbe {
  document = globalThis.document;
  issues = new Map();
  baseline = new Map();
  phase = 'before';
  elapsed = 0;

  constructor(scenario) {
    this.scenario = scenario;
  }

  report(key, detail) {
    if (!this.issues.has(key)) {
      this.issues.set(key, `${this.phase} +${this.elapsed}ms: ${key} ${detail}`);
    }
  }

  location(element) {
    if (element.id) return '#' + globalThis.CSS.escape(element.id);
    if (!element.parentElement) return element.localName;
    const index = [...element.parentElement.children].indexOf(element) + 1;
    return `${this.location(element.parentElement)} > ${element.localName}:nth-child(${index})`;
  }

  checkOverflow() {
    const root = this.document.documentElement;
    for (const element of [root, ...this.document.body.querySelectorAll('*')]) {
      if (!(element instanceof globalThis.HTMLElement) || !element.clientWidth) continue;
      const { scrollWidth, clientWidth, scrollHeight, clientHeight } = element;
      if (
        scrollWidth > clientWidth + 1 &&
        (element === root ||
          !['auto', 'scroll'].includes(globalThis.getComputedStyle(element).overflowX))
      ) {
        this.report(
          this.location(element) + ' horizontal overflow',
          `${scrollWidth}px in ${clientWidth}px`,
        );
      }
      if (
        scrollHeight > clientHeight + 1 &&
        ['clip', 'hidden'].includes(globalThis.getComputedStyle(element).overflowY)
      ) {
        this.report(
          this.location(element) + ' vertical clipping',
          `${scrollHeight}px in ${clientHeight}px`,
        );
      }
      const box = element.getBoundingClientRect();
      if (box.left < -1 || box.right > root.clientWidth + 1) {
        this.report(this.location(element) + ' outside viewport', `x=${box.left}..${box.right}px`);
      }
    }
  }

  checkGeometry(selector) {
    const element = this.document.querySelector(selector);
    if (!element?.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
      this.report(selector, 'missing or hidden');
      return;
    }
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) this.report(selector, 'empty bounds');
    if (this.phase === 'before') this.baseline.set(selector, box);
    const before = this.baseline.get(selector);
    if (!before) return;
    for (const key of ['x', 'y', 'width', 'height']) {
      if (Math.abs(box[key] - before[key]) > 0.5) {
        this.report(`${selector} ${key}`, `${before[key]}px -> ${box[key]}px`);
      }
    }
  }

  sample() {
    for (const selector of this.scenario.stable) this.checkGeometry(selector);
    this.checkOverflow();
    const animations = this.document.getAnimations().filter((animation) => {
      const timing = animation.effect.getComputedTiming();
      return timing.activeDuration > 1 && animation.playState === 'running';
    });
    if (this.scenario.motion === 'reduce') {
      for (const animation of animations) {
        const name = animation.animationName || animation.transitionProperty || 'animation';
        const target = this.location(animation.effect.target);
        this.report(
          `${target} reduced motion`,
          `${name} (${animation.effect.getTiming().duration}ms)`,
        );
      }
    }
    return animations.length;
  }

  async run() {
    const { mode, trigger, states, motion } = this.scenario;
    const find = (selector) => this.document.querySelector(selector);
    const frame = () => new Promise(globalThis.requestAnimationFrame);
    await this.document.fonts.ready;
    await frame();
    await frame();
    if (
      !find(`[data-s2g-theme="${mode}"]`) ||
      !globalThis.matchMedia(`(prefers-reduced-motion: ${motion})`).matches
    ) {
      throw new Error('Unexpected theme or motion preference.');
    }
    for (const link of this.document.querySelectorAll('link[rel="stylesheet"]')) {
      if (!link.sheet) throw new Error(`Missing stylesheet: ${link.href}`);
    }
    const state = states.find(({ ready }) => find(ready));
    if (!state || !find(trigger) || find(state.active)) throw new Error(`Expected idle ${trigger}`);
    this.sample();
    const start = performance.now();
    find(trigger).click();
    this.phase = 'during';
    let seen = false;
    let settledAt;
    while (this.elapsed < 4000) {
      await frame();
      this.elapsed = Math.round(performance.now() - start);
      if (find(state.active)) seen = true;
      const complete = seen && (!state.restore || find(state.ready));
      settledAt = complete ? (settledAt ?? this.elapsed) : undefined;
      if (complete && this.elapsed - settledAt >= 250) this.phase = 'after';
      const running = this.sample();
      if (complete && this.phase === 'after' && !running) return [...this.issues.values()];
    }
    this.report(trigger, `timeout waiting for ${seen ? state.ready + ' to settle' : state.active}`);
    return [...this.issues.values()];
  }
}
