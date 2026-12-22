import { spawn } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';

export function temporaryRoot() {
  const temp = realpathSync(tmpdir());
  if (temp === process.cwd() || temp.startsWith(process.cwd() + sep)) {
    throw new Error('Set TMPDIR to a directory outside the project.');
  }
  return temp;
}

function launch(profile, noSandbox, executable) {
  return spawn(
    executable,
    [
      '--headless',
      ...(noSandbox ? ['--no-sandbox'] : []),
      '--disable-dev-shm-usage',
      '--disable-background-networking',
      '--disable-extensions',
      '--no-first-run',
      '--no-proxy-server',
      '--host-resolver-rules=MAP * ~NOTFOUND',
      '--hide-scrollbars',
      '--remote-debugging-pipe',
      '--user-data-dir=' + profile,
      'about:blank',
    ],
    {
      cwd: profile,
      env: { HOME: profile, PATH: '/usr/bin:/bin' },
      stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'],
    },
  );
}

// DevTools pipe messages are NUL-delimited and can span multiple reads.
function connect(chrome, fail) {
  const pending = new Map();
  const events = new Map();
  let id = 0;
  let buffer = '';
  const [, , , input, output] = chrome.stdio;
  input.on('error', fail);
  output.on('error', fail);
  output.setEncoding('utf8').on('data', (chunk) => {
    const messages = (buffer + chunk).split('\0');
    buffer = messages.pop();
    for (const message of messages) {
      const { id, result, error, method, params, sessionId } = JSON.parse(message);
      const handler = events.get(`${sessionId}:${method}`);
      if (handler) Promise.try(handler, params).catch(fail);
      const job = pending.get(id);
      if (!job) continue;
      pending.delete(id);
      if (error) job.reject(new Error(error.message));
      else job.resolve(result);
    }
  });

  return {
    on: (sessionId, method, handler) => events.set(`${sessionId}:${method}`, handler),
    call(method, params = {}, sessionId) {
      const job = Promise.withResolvers();
      pending.set(++id, job);
      input.write(JSON.stringify({ id, sessionId, method, params }) + '\0');
      return job.promise;
    },
  };
}

// Some fresh CI machines need almost 20 s from the launch to the first example.
const slowStart = 60;

async function runBrowser(chrome, noSandbox, run) {
  const failure = Promise.withResolvers();
  const closed = new Promise((resolve) => chrome.once('close', resolve));
  chrome.on('error', failure.reject);
  chrome.once('exit', () => {
    const hint = noSandbox ? '' : ' Check sandbox support. See --help for isolated containers.';
    failure.reject(new Error('Chromium exited unexpectedly.' + hint));
  });
  let timer;
  /** Name the next piece of work and give it its own time limit in seconds. */
  function phase(name, limit = 20) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      failure.reject(new Error(`Chromium timed out after ${limit} s while ${name}.`));
      chrome.kill('SIGKILL');
    }, limit * 1000);
  }
  async function start() {
    const browser = connect(chrome, failure.reject);
    await browser.call('Browser.getVersion');
    phase('loading the page', slowStart);
    return run({ ...browser, phase });
  }
  phase('starting', slowStart);
  try {
    return await Promise.race([failure.promise, start()]);
  } finally {
    chrome.kill();
    await closed;
    clearTimeout(timer);
  }
}

export class SandboxUnavailableError extends Error {}

export async function withChromium(temp, noSandbox, run, executable = 'chromium') {
  const profile = mkdtempSync(join(temp, 'ui-profile-'));
  let startup = '';
  try {
    const chrome = launch(profile, noSandbox, executable);
    chrome.stderr.setEncoding('utf8').on('data', (chunk) => {
      if (startup.length < 4096) startup += chunk;
    });
    return await runBrowser(chrome, noSandbox, run);
  } catch (error) {
    if (!noSandbox && startup.includes('No usable sandbox!')) {
      throw new SandboxUnavailableError('Chromium has no usable sandbox.', { cause: error });
    }
    throw error;
  } finally {
    rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  }
}
