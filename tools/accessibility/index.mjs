import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import { SandboxUnavailableError, temporaryRoot, withChromium } from '../browser/chromium.mjs';
import { appPage, withPage } from '../browser/page.mjs';
import { componentRules } from './cascade.mjs';
import { markupExamples, markupPage } from './markup.mjs';

const help = `Usage: node tools/accessibility/index.mjs [name...] [options]

Check every gallery example, template and plain HTML example of the catalog in both modes.
Runs axe-core, finds styles that depend on the import order, follows the Tab order, changes every
field and activates every control with the keyboard. Build the gallery first with "npm run example".

  name             Only examples whose name starts with this, such as Dialog or catalog/dialog
  --depth N        1 uses two controls of each kind, such as table rows (default). 2 and more use
                   all of them, also inside popups down to this level. 0 runs axe-core alone.
  --shard I/N      Only part I of N, such as 2/4. Together the parts cover every example once.
  --spoken         Also print what live regions announce
  --no-sandbox     Disable Chromium's sandbox only in an isolated container
  -h, --help       Show this help`;

const gallery = 'examples/gallery/dist/example.html';
const size = { width: 1280, height: 900, motion: 'reduce', newWindow: true };
const limit = 120000;
// Pages mostly wait for frames, so two share a core. One browser process cannot feed many more.
const pages = Math.min(availableParallelism() * 2, 16);

const keys = {
  Enter: { code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Tab: { code: 'Tab', windowsVirtualKeyCode: 9 },
  Escape: { code: 'Escape', windowsVirtualKeyCode: 27 },
  ArrowDown: { code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  ArrowRight: { code: 'ArrowRight', windowsVirtualKeyCode: 39 },
  a: { code: 'KeyA', windowsVirtualKeyCode: 65, text: 'a' },
};

/** Report a stuck example instead of losing the results of all others. */
function within(time, work) {
  const { promise, reject } = Promise.withResolvers();
  const timer = setTimeout(() => reject(new Error(`No result after ${time / 1000} s.`)), time);
  return Promise.race([work, promise]).finally(() => clearTimeout(timer));
}

/** Call a function of the page and return its result. */
async function ask(call, name, ...values) {
  const { result, exceptionDetails } = await call('Runtime.evaluate', {
    expression: `${name}(${values.map((value) => JSON.stringify(value)).join()})`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails)
    throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

/** Send trusted key presses on behalf of the page. */
async function connectKeyboard(browser, call, sessionId) {
  browser.on(sessionId, 'Runtime.bindingCalled', async ({ payload: key }) => {
    const event = { key, ...keys[key] };
    try {
      await call('Input.dispatchKeyEvent', { type: 'keyDown', ...event });
      await call('Input.dispatchKeyEvent', { type: 'keyUp', ...event, text: undefined });
      await ask(call, 'keySent');
    } catch {
      // The page closed before the key arrived.
    }
  });
  await call('Runtime.enable');
  await call('Runtime.addBinding', { name: 'sendKey' });
  await call('Emulation.setFocusEmulationEnabled', { enabled: true });
}

function readShard(value) {
  const [, index, count] = /^(\d+)\/(\d+)$/.exec(value)?.map(Number) ?? [];
  if (!(index >= 1 && index <= count)) throw new Error('Write the shard as I/N, such as 2/4.');
  return { index, count };
}

/** Deal the examples out in turn, because the slow templates are next to each other. */
function selection(names, { wanted, shard }) {
  const chosen = (name) => !wanted.length || wanted.some((part) => name.startsWith(part));
  const all = [...names, ...markupExamples().map(({ name }) => name)].filter(chosen);
  const mine = all.filter((_, position) => position % shard.count === shard.index - 1);
  return { names: new Set(mine), total: all.length };
}

/** List the work. Everything in a group runs in the same page, one after another. */
function groups(names, depth, selected) {
  const chosen = (name) => selected.has(name);
  const page = appPage(gallery, readFileSync(gallery, 'utf8'));
  const markup = markupExamples().filter(({ name }) => chosen(name));
  const scripted = markup.filter(({ html }) => html.includes('<script'));
  return [
    ...scripted.map(({ name, html }) => ({
      page: markupPage(html),
      jobs: [{ name, call: ['checkPage', depth] }].values(),
    })),
    {
      page,
      jobs: names
        .filter(chosen)
        .map((name) => ({ name, call: ['checkExample', name, depth] }))
        .values(),
    },
    {
      page: markupPage(),
      jobs: markup
        .filter((example) => !scripted.includes(example))
        .map(({ name, html }) => ({ name, call: ['checkMarkup', html, depth] }))
        .values(),
    },
  ];
}

async function checkAll(browser, script, options) {
  const { depth, done } = options;
  const open = (page, visit) =>
    withPage(browser, page, { ...size, script }, async (call, sessionId) => {
      await connectKeyboard(browser, call, sessionId);
      return visit(call);
    });
  const page = appPage(gallery, readFileSync(gallery, 'utf8'));
  const names = await open(page, (call) => {
    browser.phase('listing the examples', 60);
    return ask(call, 'exampleNames');
  });
  // Leave time for an example to reach its own limit and for a fresh page after it. Only answers
  // of the browser count as progress, so a stuck browser is still reported.
  const progress = () => browser.phase('checking the examples', limit / 1000 + 60);
  progress();
  const selected = selection(names, options);
  const work = groups(names, depth, selected.names);

  /** Start with a fresh page after a failure. */
  async function drain({ page, jobs }) {
    let next = jobs.next();
    while (!next.done) {
      await open(page, async (call) => {
        progress();
        for (; !next.done; next = jobs.next()) {
          const { name, call: request } = next.value;
          try {
            done(name, await within(limit, ask(call, ...request)));
            progress();
          } catch (error) {
            const step = await within(1000, ask(call, 'currentStep')).catch(() => undefined);
            done(name, { error: `${error.message} Last step: ${step}` });
            next = jobs.next();
            return;
          }
        }
      });
    }
  }

  async function worker() {
    for (const group of work) await drain(group);
  }
  await Promise.all(Array.from({ length: pages }, worker));
  return selected;
}

async function run(options) {
  const { outputFiles } = await build({
    entryPoints: ['tools/accessibility/page.mjs'],
    bundle: true,
    write: false,
    minify: true,
    logLevel: 'warning',
  });
  const script = `globalThis.componentRules = ${JSON.stringify(componentRules())};
${outputFiles[0].text}`;
  const visit = (browser) => checkAll(browser, script, options);
  const temp = temporaryRoot();
  try {
    return await withChromium(temp, options.noSandbox, visit, process.env.CHROME_BIN);
  } catch (error) {
    if (!(error instanceof SandboxUnavailableError) || !existsSync('/.dockerenv')) throw error;
    console.warn('Chromium sandbox unavailable in Docker. Using --no-sandbox.');
    return await withChromium(temp, true, visit, process.env.CHROME_BIN);
  }
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    help: { type: 'boolean', short: 'h' },
    depth: { type: 'string', default: '1' },
    shard: { type: 'string', default: '1/1' },
    spoken: { type: 'boolean' },
    'no-sandbox': { type: 'boolean' },
  },
});
let checked = 0;
let failed = 0;

function done(name, { error, issues = [], spoken = [] }) {
  checked++;
  if (error || issues.length) failed++;
  if (error) console.error(`${name}: ${error}`);
  for (const { state, rule, target, detail } of issues) {
    console.error(`${name}, ${state}\n  ${rule}: ${target}\n  ${detail}`);
  }
  if (values.spoken) {
    for (const [state, ...texts] of spoken) console.log(`${name}, ${state}: ${texts.join(' / ')}`);
  }
}

if (values.help) console.log(help);
else {
  const start = performance.now();
  const { names, total } = await run({
    depth: Number(values.depth),
    shard: readShard(values.shard),
    wanted: positionals,
    noSandbox: values['no-sandbox'],
    done,
  });
  const seconds = Math.round((performance.now() - start) / 1000);
  console.log(`Checked ${checked} of ${total} examples in ${seconds} s. ${failed} with problems.`);
  if (failed || !checked || checked !== names.size) process.exitCode = 1;
}
