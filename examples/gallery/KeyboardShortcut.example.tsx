import { useState } from 'react';
import { ActionMenu, DescriptionList, KeyboardShortcut, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const labels = { keyNames: { '⌘': 'Command', '⇧': 'Shift', Esc: 'Escape' } };
const commands = [
  { value: 'find', label: 'Find on page', shortcut: ['⌘', 'F'] },
  { value: 'reopen', label: 'Reopen tab', shortcut: ['⌘', '⇧', 'T'] },
  { value: 'print', label: 'Print', shortcut: ['⌘', 'P'] },
];

function KeyboardShortcutDemo() {
  const [selected, setSelected] = useState('reopen');
  const command = commands.find(({ value }) => value === selected)!;

  return (
    <div className="field-demo">
      <Typography variant="caption">
        Press keys joined by a plus sign together. Release them before the next step. Screen readers
        announce “Command plus K, then Command plus C” for the first shortcut.
      </Typography>
      <DescriptionList
        items={[
          {
            id: 'editor',
            label: 'Comment selection',
            value: (
              <KeyboardShortcut
                labels={labels}
                sequence={[
                  ['⌘', 'K'],
                  ['⌘', 'C'],
                ]}
              />
            ),
          },
          {
            id: 'browser',
            label: command.label,
            value: <KeyboardShortcut labels={labels} keys={command.shortcut} />,
          },
          {
            id: 'menu',
            label: 'Close menu',
            value: <KeyboardShortcut labels={labels} keys={['Esc']} />,
          },
        ]}
        aria-live="polite"
      />
      <ActionMenu
        label="Browser shortcuts"
        items={commands}
        shortcutLabels={labels}
        onAction={setSelected}
        style={{ '--s2g-action-menu-width': '20rem' }}
      />
    </div>
  );
}

export default {
  group: 'Actions',
  render: KeyboardShortcutDemo,
  icon: 'M2 5h20v14H2z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M6 12h.1 M10 12h.1 M14 12h.1 M18 12h.1 M8 15h8',
} satisfies Example;
