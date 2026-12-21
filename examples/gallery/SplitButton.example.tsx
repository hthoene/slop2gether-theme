import { useState } from 'react';
import { SplitButton } from '@slop2gether/react/split-button';
import type { Example } from './gallery';

function SplitButtonDemo() {
  const [minutes, setMinutes] = useState(0);

  return (
    <>
      <SplitButton
        menuLabel="Add a different duration"
        shortcutLabels={{ keyNames: { '⇧': 'Shift' } }}
        style={{ '--s2g-action-menu-width': '16rem' }}
        items={[
          { value: '30', label: 'Add 30 minutes', shortcut: ['⇧', 'M'] },
          { value: '60', label: 'Add 1 hour', shortcut: ['⇧', 'H'] },
        ]}
        onClick={() => setMinutes(minutes + 15)}
        onAction={(value) => setMinutes(minutes + Number(value))}
      >
        Add 15 minutes
      </SplitButton>
      <p role="status">Total time: {minutes} min</p>
    </>
  );
}

export default {
  group: 'Actions',
  render: SplitButtonDemo,
  icon: 'M7 6h10a6 6 0 0 1 0 12H7A6 6 0 0 1 7 6z M13 6v12 M16 11l2 2 2-2 M5 12h5',
} satisfies Example;
