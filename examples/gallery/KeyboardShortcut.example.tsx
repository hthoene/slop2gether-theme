import { useState } from 'react';
import { ActionMenu, DescriptionList, KeyboardShortcut, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const commands = [
  { value: 'find', label: 'Find on page', shortcut: ['Ctrl', 'F'] },
  { value: 'reopen', label: 'Reopen tab', shortcut: ['Ctrl', 'Shift', 'T'] },
  { value: 'print', label: 'Print', shortcut: ['Ctrl', 'P'] },
];

function KeyboardShortcutDemo() {
  const [selected, setSelected] = useState('reopen');
  const command = commands.find(({ value }) => value === selected)!;

  return (
    <div className="field-demo">
      <Typography variant="caption">
        Press keys joined by a plus sign together. Release them before the next step.
      </Typography>
      <DescriptionList
        items={[
          {
            id: 'editor',
            label: 'Comment selection',
            value: (
              <KeyboardShortcut
                sequence={[
                  ['Ctrl', 'K'],
                  ['Ctrl', 'C'],
                ]}
              />
            ),
          },
          {
            id: 'browser',
            label: command.label,
            value: <KeyboardShortcut keys={command.shortcut} />,
          },
          { id: 'menu', label: 'Close menu', value: <KeyboardShortcut keys={['Esc']} /> },
        ]}
        aria-live="polite"
      />
      <ActionMenu
        label="Browser shortcuts"
        items={commands}
        onAction={setSelected}
        style={{ '--s2g-action-menu-width': '16rem' }}
      />
    </div>
  );
}

export default {
  group: 'Actions',
  render: KeyboardShortcutDemo,
  icon: 'M2 5h20v14H2z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M6 12h.1 M10 12h.1 M14 12h.1 M18 12h.1 M8 15h8',
} satisfies Example;
