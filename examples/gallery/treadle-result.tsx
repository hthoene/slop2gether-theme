import { useEffect, useState } from 'react';
import { Button, IconButton } from '@slop2gether/react';
import { fileName } from './treadle-check';
import { Icon, paths } from './treadle-icons';
import { sandboxPage } from './treadle-sandbox';
import type { Workspace } from './use-treadle';

/** Quick runs would only make the label flicker. */
function useSlow(running: boolean) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!running) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 400);
    return () => clearTimeout(timer);
  }, [running]);
  return slow;
}

function Outdated({ app }: { app: Workspace }) {
  const { runner, problems, auto } = app;
  const problem = runner.problem ?? problems.find(({ severity }) => severity === 'error');
  if (runner.current && !problem) return null;
  if (!problem) {
    if (auto || runner.state === 'waiting') return null;
    return <p className="treadle-outdated">The code has changed since this picture.</p>;
  }
  const file = app.find(problem.file);
  return (
    <div className="treadle-outdated">
      <p>
        {runner.pictured && <strong>This is the last picture that worked. </strong>}
        {problem.message}
      </p>
      <Button
        onClick={() => {
          const { line, column, endColumn } = problem;
          app.reveal(problem.file, { line, column, endColumn });
        }}
      >
        {file && fileName(file.path)}, line {problem.line}
      </Button>
    </div>
  );
}

export function ResultPane({ app }: { app: Workspace }) {
  const { runner, full } = app;
  const running = runner.state === 'running';
  const slow = useSlow(running);
  const states = {
    waiting: 'Starting',
    running: 'Drawing…',
    done: `Drawn in ${runner.time}\u00a0ms`,
    failed: 'Could not draw',
    stopped: 'Stopped',
  };

  return (
    <div className="treadle-result">
      <header>
        <h3>Result</h3>
        <span role="status">{running && !slow ? '' : states[runner.state]}</span>
        <IconButton
          label="Show at full size"
          title="Show at full size"
          aria-pressed={full}
          onClick={app.toggleFull}
        >
          <Icon path={paths.full} />
        </IconButton>
        <IconButton label="Save picture" title="Save picture" onClick={runner.save}>
          <Icon path={paths.picture} />
        </IconButton>
        <Button className="treadle-run" onClick={slow ? runner.stop : runner.run}>
          <Icon path={slow ? paths.stop : paths.run} />
          {slow ? 'Stop' : 'Run'}
        </Button>
      </header>
      <div className="treadle-picture">
        <iframe
          ref={runner.frame}
          title="Picture drawn by towel.js"
          sandbox="allow-scripts"
          srcDoc={sandboxPage}
        />
        <Outdated app={app} />
      </div>
      <section aria-label="Messages from the code" tabIndex={0}>
        {runner.messages.length ? (
          runner.messages.map(({ kind, text }, index) => (
            <p key={index} data-kind={kind}>
              {text}
            </p>
          ))
        ) : (
          <p>Text from console.log appears here.</p>
        )}
      </section>
    </div>
  );
}
