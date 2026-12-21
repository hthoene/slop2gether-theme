import { useState } from 'react';
import { Button, Toast } from '@slop2gether/react';
import type { Example } from './gallery';

function ToastDemo() {
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <div className="field-demo">
      <Button
        onClick={() => {
          setSaved(!saved);
          setOpen(true);
        }}
      >
        {saved ? 'Remove bookmark' : 'Add bookmark'}
      </Button>
      <Toast open={open} onDismiss={() => setOpen(false)}>
        {saved ? 'Bookmark added.' : 'Bookmark removed.'}
      </Toast>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: ToastDemo,
  icon: 'M3 5h14l4 4v10H3z M16 5v5h5 M6 12l2 2 4-4',
} satisfies Example;
