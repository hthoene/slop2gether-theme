import { withPage } from '../browser/page.mjs';

// This function runs in the page via DevTools. Page scripts remain disabled by CSP.
async function bounds({ selector, padding, clip }) {
  const { document, requestAnimationFrame } = globalThis;
  const css = document.createElement('style');
  css.textContent =
    '*::before,*::after,* { animation:none!important;' +
    'transition:none!important; caret-color:transparent!important }';
  document.head.append(css);
  for (const img of document.images) img.loading = 'eager';
  await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  await document.fonts.ready;
  await new Promise(requestAnimationFrame);
  if (clip) return clip;
  if (!selector) {
    const { scrollWidth, scrollHeight } = document.scrollingElement;
    return { x: 0, y: 0, width: scrollWidth, height: scrollHeight };
  }
  const element = document.querySelector(selector);
  if (!element?.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
    throw new Error('No visible element for the selector.');
  }
  const box = element.getBoundingClientRect();
  const x = Math.max(0, Math.floor(box.left + globalThis.scrollX) - padding);
  const y = Math.max(0, Math.floor(box.top + globalThis.scrollY) - padding);
  return {
    x,
    y,
    width: Math.ceil(box.right + globalThis.scrollX) + padding - x,
    height: Math.ceil(box.bottom + globalThis.scrollY) + padding - y,
  };
}

export function capture(browser, page, options) {
  return withPage(browser, page, options, async (call) => {
    browser.phase('capturing the page');
    const { result, exceptionDetails } = await call('Runtime.evaluate', {
      expression: `(${bounds})(${JSON.stringify(options)})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description || 'Check selector.');
    }
    const clip = result.value;
    if (clip.width > 4096 || clip.height > 4096 || clip.width * clip.height > 6000000) {
      throw new Error('Capture too large. Select a smaller element or use --clip.');
    }
    const { data } = await call('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { ...clip, scale: 1 },
    });
    return Buffer.from(data, 'base64');
  });
}
