import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, extname, isAbsolute, relative, sep } from 'node:path';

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

export function localPage(name, bundle) {
  if (isAbsolute(name) || !/\.html?$/i.test(name)) throw new Error('Use a relative HTML path.');
  const file = localFile(name);
  if (!/\.html?$/i.test(file)) throw new Error('Expected an HTML file.');
  const path = relative('.', name).split(sep).map(encodeURIComponent).join('/');
  const url = origin + '/' + path;
  const page = { url, html: readFileSync(file) };
  if (bundle) {
    if (!/^[\w.-]+\.js$/.test(bundle)) throw new Error('Expected a local JS bundle name.');
    const script = join(dirname(file), bundle);
    if (localFile(script) !== script) throw new Error('Expected a sibling script.');
    page.script = { url: new URL(bundle, url).href, body: readFileSync(script) };
  }
  return page;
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
    } else if (resourceType === 'Script' && target.href === page.script?.url) {
      body = page.script.body;
      type = 'text/javascript';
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
          "font-src 'self' data:; base-uri 'none'; form-action 'none'; " +
          (page.script ? `script-src ${page.script.url}; worker-src 'none'` : ''),
      },
    ],
  });
}

export async function withPage(browser, page, options, visit) {
  // Separate windows keep animation frames running for concurrent layout probes.
  const { targetId } = await browser.call('Target.createTarget', {
    url: 'about:blank',
    newWindow: options.newWindow,
  });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => browser.call(method, params, sessionId);
  const loaded = Promise.withResolvers();
  browser.on(sessionId, 'Page.loadEventFired', loaded.resolve);
  browser.on(sessionId, 'Fetch.requestPaused', (request) => serve(call, page, request));
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', {
    width: options.width,
    height: options.height,
    deviceScaleFactor: 2,
    mobile: false,
  });
  if (options.motion) {
    await call('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: options.motion }],
    });
  }
  await call('Fetch.enable');
  const { errorText } = await call('Page.navigate', { url: page.url });
  if (errorText) throw new Error(errorText);
  await loaded.promise;
  try {
    return await visit(call);
  } finally {
    await browser.call('Target.closeTarget', { targetId });
  }
}
