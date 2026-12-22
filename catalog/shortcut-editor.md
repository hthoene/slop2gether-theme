# ShortcutEditor

Use for a list of desktop commands with one simultaneous keyboard combination per command.
Load the base and `components/shortcut-editor.css`. It includes [KeyboardShortcut](keyboard-shortcut.md),
[Button](button.md) and [TextField](text-field.md). Adjust `--s2g-shortcut-editor-padding` to
change the vertical spacing inside each row.

## HTML

This snapshot shows a command at its default and another recording a conflicting shortcut.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-shortcut-editor">
    <div role="group" aria-labelledby="split">
      <div class="s2g-shortcut-command">
        <strong id="split">Split at playhead</strong>
        <kbd class="s2g-keyboard-shortcut" id="split-keys">
          <span class="s2g-keyboard-shortcut-spoken">Ctrl plus B</span>
          <span class="s2g-keyboard-shortcut-step" aria-hidden="true">
            <span><kbd>Ctrl</kbd></span
            ><span> + <kbd>B</kbd></span>
          </span>
        </kbd>
      </div>
      <div class="s2g-shortcut-actions">
        <button type="button" class="s2g-button" aria-describedby="split-keys">Change</button>
        <button type="button" class="s2g-button" disabled>Reset</button>
      </div>
    </div>
    <div role="group" aria-labelledby="loop">
      <div class="s2g-shortcut-command">
        <strong id="loop">Loop selection</strong>
        <kbd class="s2g-keyboard-shortcut">
          <span class="s2g-keyboard-shortcut-spoken">Shift plus L</span>
          <span class="s2g-keyboard-shortcut-step" aria-hidden="true">
            <span><kbd>Shift</kbd></span
            ><span> + <kbd>L</kbd></span>
          </span>
        </kbd>
      </div>
      <div class="s2g-shortcut-record">
        <input
          class="s2g-text-field"
          readonly
          aria-labelledby="loop"
          aria-invalid="true"
          aria-describedby="loop-hint"
          value="Ctrl + B"
        />
        <div class="s2g-shortcut-actions">
          <button type="button" class="s2g-button" data-variant="primary" disabled>Assign</button>
          <button type="button" class="s2g-button">Cancel</button>
        </div>
        <div id="loop-hint" role="status">Already used by “Split at playhead”.</div>
      </div>
    </div>
  </div>
</div>
```

Wire Change to replace the row actions with the recorder and focus the read-only input.
Keep the saved keys visible. Handle keydown only on that focused input. Ignore composition,
repeats and isolated modifiers. Let Tab and Shift+Tab move freely. Retain the draft on blur.
Use plain Enter or Assign to accept a changed, available combination. Escape anywhere in
the recorder or Cancel discards it. Restore focus to Change after either action or a reset.

Keep the instructions in the status region. On conflict, name the existing command there,
mark the field invalid and block both Enter and Assign. Clear the error on a free combination.
For modified shortcuts, show a `.s2g-shortcut-default` line with the original keys and describe
Reset with its ID. Disable Reset at the default or when another command now owns it. In the
latter case include the command name on the default line.

## React

```tsx
import { useState } from 'react';
import { ShortcutEditor, type ShortcutCommand } from '@slop2gether/react/shortcut-editor';

export function TimelineKeys() {
  const [commands, setCommands] = useState<ShortcutCommand[]>([
    { id: 'split', label: 'Split at playhead', keys: ['Ctrl', 'K'], defaultKeys: ['Ctrl', 'B'] },
    { id: 'loop', label: 'Loop selection', keys: ['Shift', 'L'], defaultKeys: ['Shift', 'L'] },
  ]);
  return (
    <ShortcutEditor
      commands={commands}
      onChange={(id, keys) =>
        setCommands((items) => items.map((item) => (item.id === id ? { ...item, keys } : item)))
      }
    />
  );
}
```

Supply the whole conflict scope with unique IDs, distinct current bindings and nonempty key
arrays. Use Ctrl, Alt, Shift and Meta followed by the layout-dependent `KeyboardEvent.key`
(uppercase ASCII letters, Space for the space bar). Comparisons ignore order and case and
recognize common modifier names and symbols such as Control, Cmd and ⌘. Reserve Tab, Escape
and plain Enter for editor navigation. Some system shortcuts never reach the browser.

The app owns persistence and command dispatch. Exclude the recorder from global shortcuts.
Localize the action names, `default`, `prompt`, `hint` and `conflict(command)` through `labels`.
The same object accepts spoken key names and separators for KeyboardShortcut. Native attributes
and the ref target the outer div.
