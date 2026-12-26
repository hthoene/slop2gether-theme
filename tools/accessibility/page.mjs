import { Keyboard } from './keyboard.mjs';
import { Probe, settle } from './probe.mjs';

const present = (selector) =>
  new Promise((done) => {
    const find = () => document.querySelector(selector);
    if (find()) return done(find());
    const observer = new MutationObserver(() => {
      if (!find()) return;
      observer.disconnect();
      done(find());
    });
    observer.observe(document, { childList: true, subtree: true });
  });

globalThis.print = () => {};
globalThis.open = () => null;

globalThis.exampleNames = async () => {
  const list = await present('article');
  return [...list.querySelectorAll('a')].map(({ textContent }) => textContent);
};

let probe;
globalThis.currentStep = () => probe?.state;

async function check(root, depth) {
  await settle();
  probe = new Probe(root);
  await probe.axe();
  const keyboard = new Keyboard(probe);
  if (depth) await keyboard.explore(depth);
  keyboard.stop();
  // By now, parts that load on demand have arrived.
  probe.checkStyles();
  return { issues: probe.issues, spoken: keyboard.spoken };
}

/** Switch to another example without loading the page again. */
globalThis.checkExample = async (name, depth) => {
  history.pushState(null, '', `?${encodeURIComponent(name)}`);
  dispatchEvent(new PopStateEvent('popstate'));
  return check(await present(`article[data-example=${CSS.escape(name)}]`), depth);
};

/** Plain markup without a script needs no page of its own either. */
globalThis.checkMarkup = async (html, depth) => {
  const root = await present('#example');
  root.innerHTML = html;
  return check(root, depth);
};

globalThis.checkPage = async (depth) => check(await present('#example'), depth);

const pressed = [];
globalThis.pressKey = (key) =>
  new Promise((done) => {
    pressed.push(done);
    globalThis.sendKey(key);
  });
globalThis.keySent = () => pressed.shift()();
