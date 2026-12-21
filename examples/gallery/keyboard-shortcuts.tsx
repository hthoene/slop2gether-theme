import { useId, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  EmptyState,
  KeyboardShortcut,
  SearchField,
  Stack,
} from '@slop2gether/react';

type ShortcutGroup = {
  name: string;
  shortcuts: readonly { action: string; keys: readonly string[] }[];
};

function ShortcutSection({ name, shortcuts }: ShortcutGroup) {
  const title = useId();
  return (
    <Stack gap="small">
      <h3
        id={title}
        style={{
          margin: 0,
          fontSize: 'var(--s2g-font-size-sm)',
          color: 'var(--s2g-text-secondary)',
        }}
      >
        {name}
      </h3>
      <Stack role="list" aria-labelledby={title} gap="small">
        {shortcuts.map(({ action, keys }) => (
          <Stack key={action} role="listitem" direction="row" justify="space-between" gap="small">
            <span>{action}</span>
            <KeyboardShortcut keys={keys} />
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

export function KeyboardShortcuts({ groups }: { groups: readonly ShortcutGroup[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = groups
    .map(({ name, shortcuts }) => ({
      name,
      shortcuts: shortcuts.filter(({ action }) => action.toLowerCase().includes(term)),
    }))
    .filter(({ shortcuts }) => shortcuts.length);
  const count = matches.reduce((sum, group) => sum + group.shortcuts.length, 0);

  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>Show keyboard shortcuts</Button>
      <Dialog ref={dialog} aria-labelledby={title} stickyActions style={{ blockSize: '35rem' }}>
        <h2 className="s2g-dialog-title" id={title}>
          Keyboard shortcuts
        </h2>
        <SearchField
          aria-label="Search by action name"
          placeholder="Search by action name"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="s2g-dialog-body" tabIndex={0} role="region" aria-label="Shortcuts by group">
          {matches.map((group) => (
            <ShortcutSection key={group.name} {...group} />
          ))}
          {!count && (
            <EmptyState
              headingAs="h3"
              heading="No matching shortcuts"
              description="Try another action name or clear the search."
            />
          )}
        </div>
        <div className="s2g-dialog-actions" style={{ alignItems: 'center' }}>
          <span
            role="status"
            style={{ marginBlock: 0, marginInlineEnd: 'auto', color: 'var(--s2g-text-secondary)' }}
          >
            {count} {count === 1 ? 'shortcut' : 'shortcuts'}
          </span>
          <Button onClick={() => dialog.current?.requestClose()}>Close</Button>
        </div>
      </Dialog>
    </>
  );
}

const editorShortcuts = [
  {
    name: 'Navigation',
    shortcuts: [
      { action: 'Find text', keys: ['Ctrl', 'F'] },
      { action: 'Go to line', keys: ['Ctrl', 'G'] },
    ],
  },
  {
    name: 'Editing',
    shortcuts: [
      { action: 'Select line', keys: ['Ctrl', 'L'] },
      { action: 'Delete line', keys: ['Ctrl', 'Shift', 'K'] },
      { action: 'Undo', keys: ['Ctrl', 'Z'] },
      { action: 'Redo', keys: ['Ctrl', 'Shift', 'Z'] },
    ],
  },
  {
    name: 'Formatting',
    shortcuts: [
      { action: 'Bold', keys: ['Ctrl', 'B'] },
      { action: 'Italic', keys: ['Ctrl', 'I'] },
    ],
  },
];

export function KeyboardShortcutsDemo() {
  return <KeyboardShortcuts groups={editorShortcuts} />;
}
