import { useState } from 'react';
import { ShortcutEditor, Typography, type ShortcutCommand } from '@slop2gether/react';
import type { Example } from './gallery';

const initial: ShortcutCommand[] = [
  { id: 'split', label: 'Split at playhead', keys: ['Ctrl', 'K'], defaultKeys: ['Ctrl', 'B'] },
  { id: 'fade', label: 'Crossfade clips', keys: ['Ctrl', 'D'], defaultKeys: ['Ctrl', 'D'] },
  { id: 'loop', label: 'Loop selection', keys: ['Shift', 'L'], defaultKeys: ['Shift', 'L'] },
  { id: 'marker', label: 'Add cue marker', keys: ['Shift', 'M'], defaultKeys: ['Shift', 'M'] },
];

function ShortcutEditorDemo() {
  const [commands, setCommands] = useState(initial);
  return (
    <div style={{ maxWidth: '44rem', marginInline: 'auto' }}>
      <Typography as="h3" variant="heading">
        Splice Room · Timeline
      </Typography>
      <Typography variant="caption">
        Choose Change, then press the keys on your keyboard. Changes apply to this session.
      </Typography>
      <ShortcutEditor
        commands={commands}
        onChange={(id, keys) =>
          setCommands((current) =>
            current.map((command) => (command.id === id ? { ...command, keys } : command)),
          )
        }
      />
    </div>
  );
}

export default {
  group: 'Fields',
  fullWidth: true,
  render: ShortcutEditorDemo,
  icon: 'M12 18H2V5h20v6 M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M7 14h5 M15 18l6-6 2 2-6 6-3 1z',
} satisfies Example;
