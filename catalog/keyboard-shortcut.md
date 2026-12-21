# KeyboardShortcut

Show one key, a combination held together or a sequence of steps. Load `base.css` and
`components/keyboard-shortcut.css`, or the full theme. These hints register no shortcuts
and add no focus stops. Only show bindings available on the user's platform.

```html
<div data-s2g-theme="keynote">
  <p>
    To comment the selection, press
    <kbd class="s2g-keyboard-shortcut">
      <span class="s2g-keyboard-shortcut-spoken">Ctrl plus K, then Ctrl plus C</span>
      <span class="s2g-keyboard-shortcut-step" aria-hidden="true">
        <span><kbd>Ctrl</kbd></span>
        <span> + <kbd>K</kbd></span>
      </span>
      <span class="s2g-keyboard-shortcut-step" aria-hidden="true">
        <span> then <kbd>Ctrl</kbd></span>
        <span> + <kbd>C</kbd></span>
      </span>
    </kbd>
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

Join simultaneous keys with “+” and consecutive steps with “then”. Keep each separator in the
span of the following key. Steps wrap as units when possible. In a flex row, allow wrapping so
the shortcut can move below its label. Use short, localized key names. Provide one spoken
phrase with “plus” spelled out and hide the matching visual steps from screen readers.
For alternative bindings, separate two shortcuts with “or”.

## React

```tsx
import { KeyboardShortcut } from '@slop2gether/react/keyboard-shortcut';

export function EditorHints() {
  return (
    <div>
      <p>
        Comment selection{' '}
        <KeyboardShortcut
          sequence={[
            ['Ctrl', 'K'],
            ['Ctrl', 'C'],
          ]}
        />
      </p>
      <p>
        Find text <KeyboardShortcut keys={['Ctrl', 'F']} />
      </p>
      <p>
        Close search <KeyboardShortcut keys={['Esc']} />
      </p>
    </div>
  );
}
```

Pass either `keys` for one step or `sequence` for successive steps in display order. Each inner
array lists the keys pressed together. Empty steps are skipped. With no keys, nothing renders.
Localize the spoken “plus” with `labels.plus` and the visible and spoken “then” with `labels.then`.
The ref, class and style target the outer `kbd`. For [ActionMenu](action-menu.md) and
[CommandPalette](command-palette.md), pass a single combination as `shortcut` on each relevant item.
