import { useEffect, useState } from 'react';
import { ActionApproval, Button, Stack, type ApprovalState } from '@slop2gether/react';
import type { Example } from './gallery';

const program = { start: 'Tonight, 22:00', steps: '600 °C, then 1200 °C\nHold for 20 minutes' };

function KilnApproval() {
  const [values, setValues] = useState<Record<string, string>>(program);
  const [state, setState] = useState<ApprovalState>('pending');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (state !== 'running') return;
    const timer = setTimeout(() => setState('done'), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <Stack>
      <ActionApproval
        title="Start firing 42 in the front kiln"
        fields={[
          { id: 'start', label: 'Start', value: values.start },
          { id: 'steps', label: 'Program', value: values.steps, multiline: true },
        ]}
        facts={[{ id: 'power', label: 'Uses', value: 'About 38 kWh over 9 hours' }]}
        undo={{ possible: false, text: 'You can switch the kiln off, but the glaze is lost then.' }}
        approveLabel="Start firing"
        state={state}
        edited={values !== program}
        onEdit={setValues}
        validate={({ start }): Record<string, string> =>
          start.trim() ? {} : { start: 'Enter when the firing starts.' }
        }
        onApprove={() => setState('running')}
        onDecline={(given) => {
          setReason(given);
          setState('declined');
        }}
        reason={reason}
        outcome={state === 'done' ? 'The controller confirmed the program at 16:42.' : undefined}
      />
      {(state === 'done' || state === 'declined') && (
        <div>
          <Button
            onClick={() => {
              setState('pending');
              setReason('');
              setValues(program);
            }}
          >
            Ask again
          </Button>
        </div>
      )}
    </Stack>
  );
}

export default {
  group: 'Assistant',
  render: KilnApproval,
  icon: 'M12 3l8 3v6q0 6-8 9-8-3-8-9V6z M8.5 12l2.5 2.5 4.5-5',
} satisfies Example;
