import { useState } from 'react';
import { Button, Toast } from '@slop2gether/react';
import type { Example } from './gallery';

function ToastDemo() {
  const [saved, setSaved] = useState(true);
  const [confirmation, setConfirmation] = useState({ open: false, removed: true });

  return (
    <div className="field-demo">
      <div className="row">
        <span>{saved ? 'Design notes' : 'No bookmarks'}</span>
        <Button
          onClick={() => {
            setSaved(!saved);
            setConfirmation({ open: true, removed: saved });
          }}
        >
          {saved ? 'Remove bookmark' : 'Add bookmark'}
        </Button>
      </div>
      <Toast
        open={confirmation.open}
        onDismiss={() => setConfirmation({ ...confirmation, open: false })}
        action={confirmation.removed ? { label: 'Undo', onClick: () => setSaved(true) } : undefined}
      >
        {confirmation.removed ? 'Bookmark removed.' : 'Bookmark added.'}
      </Toast>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: ToastDemo,
  icon: 'M3 5h14l4 4v10H3z M16 5v5h5 M6 12l2 2 4-4',
} satisfies Example;
