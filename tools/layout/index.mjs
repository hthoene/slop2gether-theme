import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { SandboxUnavailableError, temporaryRoot, withChromium } from '../browser/chromium.mjs';
import { localPage, withPage } from '../browser/page.mjs';
import { LayoutProbe } from './probe.mjs';
import { checkRootSize } from './root.mjs';
import { checkSelectWidth } from './select.mjs';

const submit = 'form button[type="submit"]';
const newsletter = {
  directory: 'examples/newsletters/dist',
  bundle: 'client.bundle.js',
  widths: [320, 390, 768, 1280],
  height: 800,
  trigger: submit,
  stable: [submit, 'form button[type="reset"]'],
  states: [
    {
      ready: submit + '[data-saved="false"]',
      active: submit + '[data-saved="true"]',
      restore: true,
    },
    { ready: 'form [role="status"]:empty', active: 'form [role="status"]:not(:empty)' },
  ],
};

async function measure(call, scenario) {
  const { result, exceptionDetails } = await call('Runtime.evaluate', {
    expression: `new (${LayoutProbe})(${JSON.stringify(scenario)}).run()`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails)
    throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

async function checkPage(browser, page, options) {
  const { file, width, height, motion } = options;
  const label = `${file} ${width}x${height} motion=${motion}`;
  try {
    const visit = (call) => {
      options.loaded();
      return measure(call, options);
    };
    const issues = await withPage(browser, page, { ...options, newWindow: true }, visit);
    if (!issues.length) console.log(`OK ${label}`);
    for (const issue of issues) {
      console.error(`${label}: ${issue}`);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`${label}: ${error.message}`);
    process.exitCode = 1;
  }
}

async function checkWidth(browser, scenario, width) {
  const options = { ...scenario, width };
  const checks = [checkRootSize(browser, options), checkSelectWidth(browser, options)];
  let loading = 0;
  // Give the probes their own budget after Chromium startup and page loading.
  const loaded = () => browser.phase(--loading ? 'loading the pages' : 'measuring the pages');
  for (const mode of ['keynote', 'daylight']) {
    const file = `${scenario.directory}/${mode}.html`;
    const page = localPage(file, scenario.bundle);
    for (const motion of ['no-preference', 'reduce']) {
      loading++;
      checks.push(checkPage(browser, page, { ...scenario, file, width, mode, motion, loaded }));
    }
  }
  await Promise.all(checks);
}

async function runWidth(temp, noSandbox, scenario, width) {
  const check = (browser) => checkWidth(browser, scenario, width);
  try {
    await withChromium(temp, noSandbox, check, process.env.CHROME_BIN);
  } catch (error) {
    if (!(error instanceof SandboxUnavailableError) || !existsSync('/.dockerenv')) throw error;
    console.warn(`${width}px: Chromium sandbox unavailable in Docker. Using --no-sandbox.`);
    await withChromium(temp, true, check, process.env.CHROME_BIN);
  }
}

async function run(scenario) {
  const { values } = parseArgs({ options: { 'no-sandbox': { type: 'boolean' } } });
  const temp = temporaryRoot();
  // Each browser already renders four windows in parallel.
  const widths = scenario.widths.values();
  async function worker() {
    for (const width of widths) {
      try {
        await runWidth(temp, values['no-sandbox'], scenario, width);
      } catch (error) {
        console.error(`${width}px: ${error.message}`);
        process.exitCode = 1;
      }
    }
  }
  await Promise.all([worker(), worker()]);
}

await run(newsletter);
