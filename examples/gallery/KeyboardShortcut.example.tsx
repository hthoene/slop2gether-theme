import { useState } from 'react';
import { ActionMenu, KeyboardShortcut, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const commands = [
  { value: 'find', label: 'Find on page', shortcut: ['Ctrl', 'F'], hint: 'search this page' },
  {
    value: 'reopen',
    label: 'Reopen tab',
    shortcut: ['Ctrl', 'Shift', 'T'],
    hint: 'reopen the last closed tab',
  },
  { value: 'print', label: 'Print', shortcut: ['Ctrl', 'P'], hint: 'print this page' },
];

function KeyboardShortcutDemo() {
  const [selected, setSelected] = useState('reopen');
  const command = commands.find(({ value }) => value === selected)!;

  return (
    <div className="field-demo">
      <Typography aria-live="polite">
        Press <KeyboardShortcut keys={command.shortcut} /> to {command.hint}.
      </Typography>
      <Typography variant="caption">
        Close the menu with <KeyboardShortcut keys={['Esc']} />.
      </Typography>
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
