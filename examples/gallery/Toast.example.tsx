import { useState } from 'react';
import { Button, Stack, Toast, Typography, useToastQueue } from '@slop2gether/react';
import type { Example } from './gallery';

function ToastDemo() {
  const { enqueue, count, toastProps } = useToastQueue({
    dismissAllLabel: 'Dismiss all',
    formatGroup: (message, count) => `${message} (${count} notifications)`,
  });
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
      <Toast {...toastProps} />
      <Typography variant="caption">{preview}</Typography>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: ToastDemo,
  icon: 'M3 5h14l4 4v10H3z M16 5v5h5 M6 12l2 2 4-4',
} satisfies Example;
