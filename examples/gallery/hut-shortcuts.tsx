import { useEffect, useState, type KeyboardEvent, type RefObject } from 'react';
import { Button, Dialog, KeyboardShortcut, SettingRow, Switch } from '@slop2gether/react';
import { runCommand } from './hut-list';
import type { MailWindow } from './hut-window';

const groups: { name: string; keys: [label: string, ...keys: string[]][] }[] = [
  {
    name: 'In the list',
    keys: [
      ['Next or previous message', '↓', '↑'],
      ['Select several', 'Shift+↓', 'Shift+↑'],
      ['Add or remove one', 'Space'],
      ['Select all', 'Mod+A'],
      ['Read the open message', 'Enter'],
      ['Clear the selection', 'Esc'],
    ],
  },
  {
    name: 'Put away',
    keys: [
      ['Archive', 'E'],
      ['Mark as unread or read', 'U'],
      ['Move to a folder', 'M'],
      ['Delete', 'Delete'],
      ['Undo', 'Mod+Z'],
    ],
  },
  {
    name: 'Write',
    keys: [
      ['New message', 'C'],
      ['Reply', 'R'],
      ['Reply all', 'A'],
      ['Forward', 'F'],
      ['Send', 'Mod+Enter'],
      ['Close and keep the draft', 'Esc'],
    ],
  },
  {
    name: 'Everywhere',
    keys: [
      ['Next or previous message', 'J', 'K'],
      ['Search', '/'],
      ['Show these shortcuts', '?'],
    ],
  },
];

/** Shortcuts stay quiet while someone types, in open menus and in dialogs. */
export function useShortcuts(app: MailWindow, dialog: RefObject<HTMLDialogElement | null>) {
  const [letters, setLetters] = useState(true);

  function letter(key: string) {
    const unread = app.box.threads.some(({ id, unread }) => app.targets.includes(id) && unread);
    const stored = app.rows.some(
      ({ id, folder }) => app.targets.includes(id) && (folder === 'archive' || folder === 'trash'),
    );
    if (key === 'j' || key === 'k') app.step(key === 'j' ? 1 : -1);
    else if (key === 'e') app.move(stored ? 'inbox' : 'archive');
    else if (key === 'u') app.markUnread(!unread);
    else if (key === 'c') app.write('new');
    else if (key === 'r') runCommand(app, 'reply');
    else if (key === 'a') runCommand(app, 'replyAll');
    else if (key === 'f') runCommand(app, 'forward');
    else if (key === 'm') {
      app.root.current!.querySelector<HTMLElement>('.hut-move > button')?.click();
    } else if (key === '/') {
      if (app.single()) app.setPane('list');
      app.focus('.hut-search input');
    } else if (key === '?') dialog.current!.showModal();
    else return false;
    return true;
  }

  function handleKey(event: KeyboardEvent) {
    const target = event.target as Element;
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey) return;
    if (target.closest('input, textarea, select, [contenteditable="true"], [role="menu"], dialog'))
      return;
    const command = event.ctrlKey || event.metaKey;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (command && key === 'z' && !event.shiftKey) app.box.undo();
    else if (command && key === 'a' && target.closest('.hut-list')) app.selectAll();
    else if (command) return;
    else if (key === 'Delete') app.remove();
    else if (key === 'Escape') {
      if (app.picking) app.clearSelection();
      else if (!target.closest('.hut-reader')) return;
      else if (app.single()) app.back();
      else app.focusRow();
    } else {
      const moving = key === 'j' || key === 'k';
      if (!letters || (event.repeat && !moving) || !letter(key)) return;
    }
    event.preventDefault();
  }

  return { letters, setLetters, handleKey };
}

type DialogProps = {
  dialog: RefObject<HTMLDialogElement | null>;
  letters: boolean;
  setLetters: (on: boolean) => void;
};

export function ShortcutsDialog({ dialog, letters, setLetters }: DialogProps) {
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(/^(Mac|iP)/.test(navigator.platform)), []);
  const combination = (keys: string) =>
    keys.split('+').map((key) => (key === 'Mod' ? (apple ? '⌘' : 'Ctrl') : key));

  return (
    <Dialog ref={dialog} aria-label="Keyboard shortcuts" className="hut-shortcuts">
      <strong className="s2g-dialog-title">Keyboard shortcuts</strong>
      <div className="hut-shortcut-groups">
        {groups.map(({ name, keys }) => (
          <section key={name}>
            <h4>{name}</h4>
            <dl>
              {keys.map(([label, ...options]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {options.map((option) => (
                      <KeyboardShortcut
                        key={option}
                        keys={combination(option)}
                        labels={{ keyNames: { '⌘': 'Command', '↓': 'Down', '↑': 'Up' } }}
                      />
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <SettingRow
        label="Single-letter shortcuts"
        description="Turn them off if you use speech input. Arrow keys, Delete and Ctrl or ⌘ still work."
      >
        <Switch
          checked={letters}
          onChange={({ currentTarget }) => setLetters(currentTarget.checked)}
        />
      </SettingRow>
      <div className="s2g-dialog-actions">
        <Button onClick={() => dialog.current!.close()}>Close</Button>
      </div>
    </Dialog>
  );
}
