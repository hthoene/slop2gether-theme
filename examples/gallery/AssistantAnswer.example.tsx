import { useEffect, useState } from 'react';
import { AssistantActivity, AssistantAnswer, Button, Stack } from '@slop2gether/react';
import type { Example } from './gallery';
import { kilnAnswer, kilnPortion, kilnSources } from './kiln-log';

type State = 'writing' | 'done' | 'stopped' | 'failed';

function KilnAnswer() {
  const [state, setState] = useState<State>('done');
  const [length, setLength] = useState(kilnAnswer.length);

  useEffect(() => {
    if (state !== 'writing') return;
    const timer = setTimeout(() => {
      const next = length + kilnPortion(length);
      setLength(next);
      if (next >= kilnAnswer.length) setState('done');
    }, 45);
    return () => clearTimeout(timer);
  }, [state, length]);

  function start() {
    setLength(0);
    setState('writing');
  }
  const text = kilnAnswer.slice(0, length);
  return (
    <Stack>
      <AssistantActivity
        activity={state === 'writing' ? 'Writing the answer' : undefined}
        result={state === 'done' ? text : undefined}
        onStop={() => setState('stopped')}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s2g-space-2)' }}>
          <Button onClick={start}>Write it again</Button>
          {state === 'done' && (
            <Button
              onClick={() => {
                setLength(330);
                setState('failed');
              }}
            >
              Break it off
            </Button>
          )}
        </div>
      </AssistantActivity>
      <AssistantAnswer
        text={text}
        state={state}
        sources={kilnSources}
        onContinue={() => setState('writing')}
        onRetry={start}
      />
    </Stack>
  );
}

export default {
  group: 'Assistant',
  render: KilnAnswer,
  icon: 'M4 5h16 M4 9h16 M4 13h11 M4 17h6 M14 17h.01 M18 17h.01',
} satisfies Example;
