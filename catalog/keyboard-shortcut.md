# KeyboardShortcut

Show one key or a combination held together. Load `base.css` and
`components/keyboard-shortcut.css`, or the full theme. These hints register no shortcuts
and add no focus stops. Only show bindings available on the user's platform.

```html
<div data-s2g-theme="keynote">
  <p>
    Press
    <kbd class="s2g-keyboard-shortcut">
      <span><kbd>Ctrl</kbd></span>
      <span> + <kbd>Shift</kbd></span>
      <span> + <kbd>T</kbd></span>
    </kbd>
    to reopen the last closed tab.
  </p>
  <p>
    Press
    <kbd class="s2g-keyboard-shortcut">
      <span><kbd>Esc</kbd></span>
    </kbd>
    to close the menu.
  </p>
</div>
```

Use a separate outer `kbd` for each alternative or step, with “or” or “then” between them.
Keep each plus sign inside the span of the following key. The group moves to a new line
as a unit and wraps between keys only if it cannot fit there. Use short, localized key names.
In a flex row, allow wrapping so the group can move below its label.

## React

```tsx
import { KeyboardShortcut } from '@slop2gether/react/keyboard-shortcut';

export function SearchHint() {
  return (
    <p>
      Press <KeyboardShortcut keys={['Ctrl', 'F']} /> to find text. Press{' '}
      <KeyboardShortcut keys={['Esc']} /> to close search.
    </p>
  );
}
```

Pass key names in display order. An empty array renders nothing. The ref, class and style
target the outer `kbd`. For [ActionMenu](action-menu.md)
and [CommandPalette](command-palette.md), pass `shortcut` on each relevant item.
