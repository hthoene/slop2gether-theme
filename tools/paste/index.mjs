import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { SandboxUnavailableError, temporaryRoot, withChromium } from '../browser/chromium.mjs';
import { localPage, withPage } from '../browser/page.mjs';
import { cases } from './clipboard.mjs';

const directory = 'tools/paste/dist';

async function evaluate(call, expression) {
  const { result, exceptionDetails } = await call('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails)
    throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

async function checkPaste(call) {
  for (const { name, html, expected } of cases) {
    const value = await evaluate(call, `window.paste(${JSON.stringify(html)})`);
    if (value === expected) {
      console.log(`OK ${name}`);
      continue;
    }
    console.error(`${name}:\n  expected ${expected}\n  received ${value}`);
    process.exitCode = 1;
  }
  // Give broken images and injected handlers a chance to run.
  const ran = await evaluate(
    call,
    'new Promise((done) => setTimeout(() => done(!!window.ran), 50))',
  );
  if (!ran) return;
  console.error('Pasted content ran a script.');
  process.exitCode = 1;
}

mkdirSync(directory, { recursive: true });
await build({
  entryPoints: [join(import.meta.dirname, 'page.ts')],
  bundle: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  outdir: directory,
  logLevel: 'warning',
});
writeFileSync(join(directory, 'page.html'), '<!doctype html><script defer src="page.js"></script>');

const page = localPage(join(directory, 'page.html'), 'page.js');
const visit = (browser) =>
  withPage(browser, page, { width: 800, height: 600 }, (call) => {
    browser.phase('pasting');
    return checkPaste(call);
  });
const temp = temporaryRoot();
try {
  await withChromium(temp, false, visit, process.env.CHROME_BIN);
} catch (error) {
  if (!(error instanceof SandboxUnavailableError) || !existsSync('/.dockerenv')) throw error;
  console.warn('Chromium sandbox unavailable in Docker. Using --no-sandbox.');
  await withChromium(temp, true, visit, process.env.CHROME_BIN);
}
