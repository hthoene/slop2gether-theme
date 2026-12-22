import { useEffect, useRef, useState } from 'react';
import type { FileProblem, RunnableProgram } from './treadle-check';
import type { SandboxMessage } from './treadle-sandbox';

const limit = 3000;
const pause = 350;
const maxMessages = 200;

export type RunState = 'waiting' | 'running' | 'done' | 'failed' | 'stopped';
type Place = { file: string; line: number; column?: number };

/** Runs the project in the sandbox, again after each change while `auto` is on. */
export function useTreadleRun(program: RunnableProgram | undefined, entry: string, auto: boolean) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<RunState>('waiting');
  const [time, setTime] = useState(0);
  const [problem, setProblem] = useState<FileProblem>();
  const [messages, setMessages] = useState<{ kind: string; text: string }[]>([]);
  const [drawn, setDrawn] = useState<string>();
  // Other files, such as notes, can change without running the code again.
  const key = program && JSON.stringify(program.modules);
  const latest = useRef({ program, entry, key });
  latest.current = { program, entry, key };
  const job = useRef({ run: 0, started: 0, timer: 0, key, place: undefined as Place | undefined });
  const lines = useRef<{ kind: string; text: string }[]>([]);
  const post = (message: object) => frame.current?.contentWindow?.postMessage(message, '*');

  function finish(next: RunState, message?: string, place?: Place) {
    clearTimeout(job.current.timer);
    job.current.run += 1;
    setState(next);
    setTime(Math.round(performance.now() - job.current.started));
    setMessages(lines.current);
    const at = place ?? { file: latest.current.entry, line: 1 };
    setProblem(message ? { ...at, severity: 'error', message } : undefined);
  }

  function stop(automatic = false) {
    post({ type: 'stop' });
    const { place } = job.current;
    if (!automatic && !place) return finish('stopped');
    finish(
      'stopped',
      automatic
        ? place
          ? 'This loop was still running after 3 seconds.'
          : 'The code was still running after 3 seconds.'
        : 'You stopped the code in this loop.',
      place,
    );
  }

  function run() {
    const { program: next, key: nextKey } = latest.current;
    if (!next || !ready) return;
    clearTimeout(job.current.timer);
    const id = job.current.run + 1;
    const timer = window.setTimeout(() => stop(true), limit);
    job.current = { run: id, started: performance.now(), timer, key: nextKey, place: undefined };
    lines.current = [];
    setState('running');
    post({ type: 'run', run: id, modules: next.modules });
  }

  useEffect(() => {
    function receive({ source, data }: MessageEvent<SandboxMessage>) {
      if (source !== frame.current?.contentWindow) return;
      if (data.type === 'ready') return setReady(true);
      if (data.type === 'picture' && data.blob) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(data.blob);
        link.download = 'towel.png';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      }
      if (data.run !== job.current.run) return;
      const { program: current } = latest.current;
      const place = typeof data.place === 'object' ? data.place : undefined;
      if (data.type === 'at') job.current.place = current?.places[data.place as number];
      if (data.type === 'log' && lines.current.length < maxMessages)
        lines.current = [...lines.current, { kind: data.kind!, text: data.text! }];
      if (data.type === 'error') finish('failed', data.message, place);
      if (data.type === 'empty')
        finish('failed', 'Export a function as default that draws on the canvas it receives.');
      if (data.type === 'done') {
        setDrawn(job.current.key);
        finish('done');
      }
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);

  const start = useRef(run);
  start.current = run;
  useEffect(() => {
    // A result for older code would only confuse.
    if (!key || !ready || !auto) return;
    const timer = setTimeout(() => start.current(), job.current.started ? pause : 0);
    return () => clearTimeout(timer);
  }, [key, ready, auto]);
  useEffect(() => setProblem(undefined), [key]);
  useEffect(() => () => clearTimeout(job.current.timer), []);

  return {
    frame,
    state,
    time,
    problem,
    messages,
    pictured: drawn !== undefined,
    current: Boolean(key) && drawn === key,
    run,
    stop: () => stop(),
    save: () => post({ type: 'save' }),
    showFull: (full: boolean) => post({ type: 'size', full }),
  };
}
