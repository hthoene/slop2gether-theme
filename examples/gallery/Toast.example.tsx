import { useState } from 'react';
import {
  Button,
  SettingRow,
  Stack,
  Switch,
  Toast,
  Typography,
  useToastQueue,
} from '@slop2gether/react';
import type { Example } from './gallery';

function ToastDemo() {
  const { enqueue, count, toastProps } = useToastQueue({
    dismissAllLabel: 'Dismiss all',
    formatGroup: (message, count) => `${message} (${count} notifications)`,
  });
  const [locked, setLocked] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [preview, setPreview] = useState('Select a file to preview.');

  function updateAgenda() {
    enqueue({
      groupKey: 'agenda',
      message: 'Agenda updated.',
      action: {
        label: 'View agenda',
        onClick: () => setPreview('Agenda — Design review at 10 AM'),
      },
    });
  }

  function queueUpdates() {
    updateAgenda();
    enqueue({
      message: 'Notes uploaded.',
      action: { label: 'View notes', onClick: () => setPreview('Notes — Try a larger title') },
    });
    updateAgenda();
    enqueue({ message: 'All files synced.' });
  }

  return (
    <div className="field-demo">
      <Stack direction="row" gap="small">
        <Button variant="primary" onClick={queueUpdates}>
          Queue 4 updates
        </Button>
        <Button onClick={updateAgenda}>Update agenda</Button>
        <Typography variant="caption">{count} in queue</Typography>
      </Stack>
      <SettingRow
        label="Lock notification controls"
        description="You can still queue updates while controls are locked."
      >
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <SettingRow
        label="Keep at the lower edge of the window"
        description="Messages float there and leave the page in place."
      >
        <Switch checked={fixed} onChange={(event) => setFixed(event.currentTarget.checked)} />
      </SettingRow>
      <Toast {...toastProps} fixed={fixed} aria-disabled={locked} />
      <Typography variant="caption">{preview}</Typography>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: ToastDemo,
  icon: 'M3 5h14l4 4v10H3z M16 5v5h5 M6 12l2 2 4-4',
} satisfies Example;
