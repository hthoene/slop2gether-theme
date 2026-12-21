import { useState } from 'react';
import { SplitButton } from '@slop2gether/react/split-button';
import { Switch } from '@slop2gether/react/switch';
import type { Example } from './gallery';

function SplitButtonDemo() {
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [locked, setLocked] = useState(false);
  const [minutes, setMinutes] = useState(0);

  return (
    <>
      <div className="field-demo" style={{ marginBlockEnd: 'var(--s2g-space-3)' }}>
        <label className="row">
          Ignore accents
          <Switch
            checked={ignoreAccents}
            onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
          />
        </label>
        <p>
          Turn on “Ignore accents”, open the menu and type <strong>et</strong> to focus Étude. Press
          Enter to add practice time.
        </p>
        <label className="row">
          Lock practice time
          <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
        </label>
      </div>
      <SplitButton
        aria-disabled={locked}
        ignoreAccents={ignoreAccents}
        menuLabel="Add a different duration"
        shortcutLabels={{ keyNames: { '⇧': 'Shift' } }}
        style={{ '--s2g-action-menu-width': '16rem' }}
        items={[
          { value: '30', label: 'Add 30 minutes', shortcut: ['⇧', 'M'] },
          { value: '60', label: 'Add 1 hour', shortcut: ['⇧', 'H'] },
          { value: '10', label: 'Étude (10 minutes)' },
        ]}
        onClick={() => setMinutes(minutes + 15)}
        onAction={(value) => setMinutes(minutes + Number(value))}
      >
        Add 15 minutes
      </SplitButton>
      <p role="status">Practice time: {minutes} min</p>
    </>
  );
}

export default {
  group: 'Actions',
  render: SplitButtonDemo,
  icon: 'M7 6h10a6 6 0 0 1 0 12H7A6 6 0 0 1 7 6z M13 6v12 M16 11l2 2 2-2 M5 12h5',
} satisfies Example;
