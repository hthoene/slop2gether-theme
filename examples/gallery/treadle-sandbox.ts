/**
 * The project runs in a worker inside a sandboxed frame with an origin of its own. It cannot
 * reach this page, its storage or the network, and an endless loop never blocks the page.
 */
const worker = `
let count = 0, last = performance.now();
self.__at = (place) => {
  if (++count & 1023) return;
  const now = performance.now();
  if (now - last > 200) { last = now; postMessage({ type: 'at', place }); }
};
const show = (value) => {
  if (typeof value === 'string') return value;
  if (value instanceof Error) return value.name + ': ' + value.message;
  try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
};
for (const kind of ['log', 'info', 'warn', 'error'])
  console[kind] = (...values) =>
    postMessage({ type: 'log', kind, text: values.map(show).join(' ').slice(0, 2000) });
const fail = (error) => postMessage({
  type: 'error',
  message: error instanceof Error ? error.name + ': ' + error.message : show(error),
  stack: String(error?.stack ?? ''),
});
addEventListener('message', async ({ data }) => {
  try {
    const { default: draw } = await import(data);
    if (typeof draw !== 'function') return postMessage({ type: 'empty' });
    const canvas = new OffscreenCanvas(800, 800);
    let drawn = false;
    const context = canvas.getContext.bind(canvas);
    canvas.getContext = (...values) => { drawn = true; return context(...values); };
    await draw(canvas);
    if (!drawn) return postMessage({ type: 'empty' });
    const picture = canvas.transferToImageBitmap();
    postMessage({ type: 'done', picture }, [picture]);
  } catch (error) { fail(error); }
}, { once: true });
`;

const frame = `
const canvas = document.querySelector('canvas');
const context = canvas.getContext('bitmaprenderer');
let worker, urls = new Map();
const text = (code) => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
const starter = text(${JSON.stringify(worker)});

function stop() {
  worker?.terminate();
  worker = undefined;
  for (const url of urls.keys()) URL.revokeObjectURL(url);
  urls = new Map();
}
function locate(stack) {
  const [, url, line, column] = /(blob:[^\\s()]+?):(\\d+):(\\d+)/.exec(stack) ?? [];
  if (urls.has(url)) return { file: urls.get(url), line: +line, column: +column };
}
function start({ run, modules }) {
  stop();
  const send = (message) => parent.postMessage({ run, ...message }, '*');
  const byId = new Map();
  for (const { id, parts } of modules) {
    const url = text(parts.map((part) => part.id ? byId.get(part.id) : part).join(''));
    byId.set(id, url);
    urls.set(url, id);
  }
  // Chromium starts no module worker here. A classic one can still import modules.
  worker = new Worker(starter);
  worker.onmessage = ({ data }) => {
    const { picture, stack, ...message } = data;
    if (picture) {
      canvas.width = picture.width;
      canvas.height = picture.height;
      context.transferFromImageBitmap(picture);
      canvas.hidden = false;
    }
    if (stack !== undefined) message.place = locate(stack);
    if (/^(done|error|empty)$/.test(data.type)) stop();
    send(message);
  };
  worker.onerror = (event) => {
    event.preventDefault();
    const place = locate(event.filename + ':' + event.lineno + ':' + event.colno);
    stop();
    send({ type: 'error', message: event.message || 'The code could not start.', place });
  };
  worker.postMessage([...byId.values()].at(-1));
}
addEventListener('message', ({ source, data }) => {
  if (source !== parent) return;
  if (data.type === 'run') start(data);
  if (data.type === 'stop') stop();
  if (data.type === 'size') document.body.dataset.full = data.full;
  if (data.type === 'save')
    canvas.toBlob((blob) => parent.postMessage({ type: 'picture', blob }, '*'));
});
parent.postMessage({ type: 'ready' }, '*');
`;

export const sandboxPage = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy"
  content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'">
<title>Result</title>
<style>
  html { block-size: 100%; scrollbar-color: #8c8780 transparent; }
  body { margin: 0; padding: 16px; box-sizing: border-box; min-block-size: 100%; display: grid; }
  canvas { display: block; margin: auto; max-inline-size: 100%; }
  [hidden] { display: none; }
  [data-full='true'] canvas { max-inline-size: none; }
</style>
<canvas hidden role="img" aria-label="Picture drawn by the code"></canvas>
<script>${frame}</script>
</html>`;

export type SandboxMessage = {
  run?: number;
  type: 'ready' | 'at' | 'log' | 'error' | 'empty' | 'done' | 'picture';
  place?: number | { file: string; line: number; column: number };
  message?: string;
  kind?: string;
  text?: string;
  blob?: Blob;
};
