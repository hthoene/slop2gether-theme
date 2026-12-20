import { readFileSync, realpathSync, statSync } from 'node:fs';
import { extname, isAbsolute, relative, sep } from 'node:path';

const origin = 'https://preview.invalid';
const types = {
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

function localFile(name) {
  const file = realpathSync(name);
  const path = relative('.', file);
  if (isAbsolute(path) || path.startsWith('..' + sep) || !statSync(file).isFile()) {
    throw new Error('Expected a file inside the project.');
  }
  return file;
}

export function localPage(name) {
  if (isAbsolute(name) || !/\.html?$/i.test(name)) throw new Error('Use a relative HTML path.');
  const file = localFile(name);
  if (!/\.html?$/i.test(file)) throw new Error('Expected an HTML file.');
  const path = relative('.', name).split(sep).map(encodeURIComponent).join('/');
  return { url: origin + '/' + path, html: readFileSync(file) };
}

// Intercept every request before navigation. Never forward a request to the network.
function serve(call, page, { requestId, request, resourceType }) {
  const target = new URL(request.url);
  let body;
  let type;
  try {
    if (target.origin !== origin) throw new Error();
    if (resourceType === 'Document' && target.href === page.url) {
      body = page.html;
      type = 'text/html; charset=utf-8';
    } else {
      const file = localFile(decodeURIComponent(target.pathname.slice(1)));
      type = types[extname(file).toLowerCase()];
      if (!type) throw new Error();
      body = readFileSync(file);
    }
  } catch {
    if (target.pathname !== '/favicon.ico') {
      console.error('Blocked or missing asset:', target.pathname);
    }
    return call('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
  }
  return call('Fetch.fulfillRequest', {
    requestId,
    responseCode: 200,
    body: body.toString('base64'),
    responseHeaders: [
      { name: 'Content-Type', value: type },
      { name: 'X-Content-Type-Options', value: 'nosniff' },
      {
        name: 'Content-Security-Policy',
        value:
          "default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
          "font-src 'self' data:; base-uri 'none'; form-action 'none'",
      },
    ],
  });
}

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

export async function capture(browser, page, options) {
  const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => browser.call(method, params, sessionId);
  const loaded = Promise.withResolvers();
  browser.on('Page.loadEventFired', loaded.resolve);
  browser.on('Fetch.requestPaused', (request) => serve(call, page, request));
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', {
    width: options.width,
    height: options.height,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await call('Fetch.enable');
  const { errorText } = await call('Page.navigate', { url: page.url });
  if (errorText) throw new Error(errorText);
  await loaded.promise;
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
}
