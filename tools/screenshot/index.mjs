import { mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { withChromium } from './chromium.mjs';
import { capture, localPage } from './page.mjs';

const help = `Usage: node tools/screenshot/index.mjs <relative-html-path> [selector] [options]

Capture a trusted static page or its first matching element as a 2x PNG.
Run from the project root with Chromium installed as chromium. Only local
styles, images and fonts are loaded. Page scripts are blocked.
Prints the absolute path to the PNG in the system temporary directory.

  --width N          Viewport width in CSS pixels (default 1200)
  --height N         Viewport height in CSS pixels (default 800)
  --padding N        Space around the selected element for shadows (default 48)
  --clip X,Y,W,H     Exact page rectangle in CSS pixels instead of a selector
  --no-sandbox       Disable Chromium's sandbox only in an isolated container
  -h, --help         Show this help`;

function pixels(name, value, min = 1, max = 4096) {
  const number = Number(value);
  if (!/^\d+$/.test(value) || number < min || number > max) {
    throw new Error(`${name} must be an integer from ${min} to ${max}.`);
  }
  return number;
}

function rectangle(value) {
  const parts = value.split(',');
  if (parts.length !== 4) throw new Error('Use --clip X,Y,W,H.');
  return {
    x: pixels('X', parts[0], 0, 1000000),
    y: pixels('Y', parts[1], 0, 1000000),
    width: pixels('W', parts[2]),
    height: pixels('H', parts[3]),
  };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      width: { type: 'string', default: '1200' },
      height: { type: 'string', default: '800' },
      padding: { type: 'string' },
      clip: { type: 'string' },
      'no-sandbox': { type: 'boolean' },
    },
  });
  if (values.help) return console.log(help);
  const [file, selector] = positionals;
  if (!file || positionals.length > 2 || selector === '') throw new Error(help);
  if (values.clip !== undefined && selector) throw new Error('Choose a selector or --clip.');
  if (values.padding !== undefined && !selector) throw new Error('--padding requires a selector.');

  const options = {
    width: pixels('Width', values.width),
    height: pixels('Height', values.height),
    padding: pixels('Padding', values.padding ?? '48', 0),
    clip: values.clip === undefined ? undefined : rectangle(values.clip),
    selector,
  };
  const page = localPage(file);
  const temp = realpathSync(tmpdir());
  if (temp === process.cwd() || temp.startsWith(process.cwd() + sep)) {
    throw new Error('Set TMPDIR to a directory outside the project.');
  }
  const png = await withChromium(temp, values['no-sandbox'], (browser) =>
    capture(browser, page, options),
  );
  const output = join(mkdtempSync(join(temp, 'ui-shot-')), 'preview.png');
  writeFileSync(output, png);
  console.log(output);
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
