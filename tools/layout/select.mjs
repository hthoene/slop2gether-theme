import { appPage, withPage } from '../browser/page.mjs';

const page = appPage(
  'tools/layout/select.html',
  `<!doctype html>
  <html data-s2g-theme="keynote">
  <link rel="stylesheet" href="/packages/theme/base.css">
  <link rel="stylesheet" href="/packages/theme/components/select.css">
  <style>
    body { display: flex; margin: 0; padding: 8px; }
    .s2g-select { inline-size: 4.5rem; }
  </style>
  <body>
  <script type="module">
    import { connectSelect } from '/packages/theme/components/select.mjs';
    globalThis.connectSelect = connectSelect;
  </script>`,
);

const sentence = 'Allowed only while this device stays connected to the workshop network. ';
const lists = {
  words: ['Ask', 'Administrators', 'Notifications'],
  sentence: ['Ask', sentence.repeat(3)],
  'long word': ['Ask', 'Workshop'.repeat(30)],
};
const cases = ['native', 'scripted'].flatMap((kind) =>
  ['ltr', 'rtl'].flatMap((dir) =>
    ['flex-start', 'flex-end'].flatMap((edge) =>
      Object.keys(lists).map((name) => ({ kind, dir, edge, name, labels: lists[name] })),
    ),
  ),
);

// Serialized into the page by DevTools.
function measureList({ kind, dir, edge, name, labels }) {
  const { document, Option, innerWidth } = globalThis;
  const { documentElement: html, body } = document;
  html.dir = dir;
  body.style.justifyContent = edge;
  const select = document.createElement('select');
  select.className = 's2g-select';
  select.append(...labels.map((label) => new Option(label)));
  body.replaceChildren(select);
  let options = [...select.options];
  if (kind === 'native') select.showPicker();
  else {
    // Accent-insensitive search always uses the scripted list.
    globalThis.connectSelect(select, { ignoreAccents: true });
    body.querySelector('button').click();
    options = [...body.querySelectorAll('[role="option"]')];
  }

  const range = document.createRange();
  const lines = options.map((option) => {
    range.selectNodeContents(option);
    const rects = [...range.getClientRects()].filter((rect) => rect.width);
    return new Set(rects.map((rect) => Math.round(rect.top))).size;
  });
  const boxes = options.map((option) => option.getBoundingClientRect());
  if (lines.includes(0)) return 'is not open';
  if (name === 'words' && lines.some((count) => count > 1)) return 'wraps despite free space';
  if (boxes.some((box) => box.left < 0 || box.right > innerWidth)) return 'leaves the viewport';
  if (options.some((option) => option.scrollWidth > option.clientWidth)) return 'cuts off text';
}

/** The list of a narrow select fits its longest option and wraps only at the viewport. */
export async function checkSelectWidth(browser, { width, height }) {
  await withPage(browser, page, { width, height, newWindow: true }, async (call) => {
    let failed = false;
    for (const example of cases) {
      // Every native list needs its own user gesture to open.
      const { result, exceptionDetails } = await call('Runtime.evaluate', {
        expression: `(${measureList})(${JSON.stringify(example)})`,
        returnByValue: true,
        userGesture: true,
      });
      if (exceptionDetails) throw new Error(exceptionDetails.exception.description);
      if (!result.value) continue;
      const { kind, dir, edge, name } = example;
      console.error(`${width}px: ${kind} select list, ${name}, ${dir} ${edge} ${result.value}`);
      process.exitCode = 1;
      failed = true;
    }
    if (!failed) console.log(`OK select lists, ${width}px`);
  });
}
