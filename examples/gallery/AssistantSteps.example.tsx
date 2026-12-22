import { useEffect, useState } from 'react';
import { AssistantSteps, CodeBlock, SegmentedControl, Stack } from '@slop2gether/react';
import type { AssistantStep } from '@slop2gether/react';
import type { Example } from './gallery';

const shelves = ['top', 'middle', 'bottom'];

const short: AssistantStep[] = [
  {
    id: 'log',
    label: 'Read the log of firing 41',
    state: 'done',
    input: 'Kiln log, firing 41',
    result: 'Peak 1221 °C on the top shelf, 1189 °C on the bottom shelf.',
    time: '2 s',
  },
  {
    id: 'curve',
    label: 'Load the temperature curve',
    state: 'failed',
    summary: 'The controller is switched off.',
    input: <CodeBlock label="Request" text="GET curve/41?interval=60" />,
    time: '10 s',
  },
  {
    id: 'compare',
    label: 'Compare the curve with firing 40',
    state: 'skipped',
    summary: 'It needs the curve.',
  },
];

const long: AssistantStep[] = Array.from({ length: 24 }, (_, index) => ({
  id: `f${index}`,
  label: `Read firing ${18 + index}, ${shelves[index % 3]} shelf`,
  state: index === 4 ? 'failed' : 'done',
  summary: index === 4 ? 'The page is missing from the log.' : undefined,
  result: index === 4 ? undefined : `Peak ${1185 + ((index * 17) % 40)} °C`,
}));

function KilnSteps() {
  const [run, setRun] = useState('short');
  const [position, setPosition] = useState(0);
  const [retried, setRetried] = useState<'running' | 'done'>();

  useEffect(() => {
    if (run !== 'running' || position >= 8) return;
    const timer = setTimeout(() => setPosition(position + 1), 1100);
    return () => clearTimeout(timer);
  }, [run, position]);
  useEffect(() => {
    if (retried !== 'running') return;
    const timer = setTimeout(() => setRetried('done'), 1400);
    return () => clearTimeout(timer);
  }, [retried]);

  const repeated = short.map((step): AssistantStep => {
    if (step.id !== 'curve' || !retried) return step;
    if (retried === 'running') return { ...step, state: 'running', summary: undefined };
    return { ...step, state: 'done', summary: undefined, result: '480 readings, one per minute.' };
  });
  const running = long.slice(5, 13).map((step, index): AssistantStep => {
    if (index < position) return step;
    return { ...step, state: index === position ? 'running' : 'waiting', result: undefined };
  });
  return (
    <Stack>
      <SegmentedControl
        label="Run"
        value={run}
        onValueChange={(next) => {
          setRun(next);
          setPosition(0);
          setRetried(undefined);
        }}
        items={[
          { value: 'short', label: 'Finished' },
          { value: 'running', label: 'Running' },
          { value: 'long', label: '24 steps' },
        ]}
      />
      <AssistantSteps
        key={run}
        steps={run === 'short' ? repeated : run === 'long' ? long : running}
        onRetry={run === 'short' ? () => setRetried('running') : undefined}
      />
    </Stack>
  );
}

export default {
  group: 'Assistant',
  render: KilnSteps,
  icon: 'M4 6l1.5 1.5L8 4.5 M4 12.5l1.5 1.5L8 11 M12 6h8 M12 12.5h8 M12 19h8 M5 19h2',
} satisfies Example;
