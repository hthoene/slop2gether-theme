import { useState } from 'react';
import { BatchRename, Button, initialRenameRule, planBatchRename, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

const takes = ['Jetty.wav', 'Foghorn.wav', 'Breakwater.wav'].map((name, index) => ({
  id: String(index),
  parent: 'hydrophone',
  name,
}));
const rule = { ...initialRenameRule, base: 'Harbour', start: '07' };

function Recordings() {
  const [files, setFiles] = useState(takes);
  const [draft, setDraft] = useState(rule);
  const plan = planBatchRename(files, draft);
  return (
    <Stack style={{ maxWidth: '36rem' }}>
      <strong>Hydrophone recordings</strong>
      <BatchRename plan={plan} onChange={setDraft} />
      <Stack direction="row" justify="space-between">
        <Button
          onClick={() => {
            setFiles(takes);
            setDraft(rule);
          }}
        >
          Reset
        </Button>
        <Button
          variant="primary"
          disabled={!plan.changes.size}
          onClick={() =>
            setFiles(
              files.map((file) => ({ ...file, name: plan.changes.get(file.id) ?? file.name })),
            )
          }
        >
          Rename
        </Button>
      </Stack>
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: Recordings,
  icon: 'M3 5h9M3 11h6M3 17h4M10 20l1-4L20 7l3 3-9 9zM18 9l3 3',
} satisfies Example;
