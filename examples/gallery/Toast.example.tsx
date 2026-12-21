import { useState } from 'react';
import { Button, Toast, useToastQueue } from '@slop2gether/react';
import type { Example } from './gallery';

function ToastDemo() {
  const { enqueue, count, toastProps } = useToastQueue({
    dismissAllLabel: 'Dismiss all',
  });
  const [preview, setPreview] = useState('Select a file to preview.');

  function queueUpdates() {
    enqueue({
      message: 'Agenda uploaded.',
      action: {
        label: 'View agenda',
        onClick: () => setPreview('Agenda — Design review at 10 AM'),
      },
    });
    enqueue({
      message: 'Notes uploaded.',
      action: { label: 'View notes', onClick: () => setPreview('Notes — Try a larger title') },
    });
    enqueue({ message: 'All files synced.' });
  }

  return (
    <div className="field-demo">
      <div className="row">
        <Button onClick={queueUpdates}>Queue 3 updates</Button>
        <span>{count} remaining</span>
      </div>
      <Toast {...toastProps} />
      <span>{preview}</span>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: ToastDemo,
  icon: 'M3 5h14l4 4v10H3z M16 5v5h5 M6 12l2 2 4-4',
} satisfies Example;
