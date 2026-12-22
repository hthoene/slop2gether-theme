# KeyboardShortcut

Show one key, a combination held together or a sequence of steps. Load `base.css` and
`components/keyboard-shortcut.css`, or the full theme. These hints register no shortcuts
and add no focus stops. Only show bindings available on the user's platform.

```html
<div data-s2g-theme="keynote">
  <p>
    To comment the selection, press
    <kbd class="s2g-keyboard-shortcut">
      <span class="s2g-keyboard-shortcut-spoken">Command plus K, then Command plus C</span>
      <span class="s2g-keyboard-shortcut-step" aria-hidden="true">
        <span><kbd>⌘</kbd></span>
        <span> + <kbd>K</kbd></span>
      </span>
      <span class="s2g-keyboard-shortcut-step" aria-hidden="true">
        <span> then <kbd>⌘</kbd></span>
        <span> + <kbd>C</kbd></span>
      </span>
    </kbd>
  </p>
  <p>
    Press
    <kbd class="s2g-keyboard-shortcut">
      <span class="s2g-keyboard-shortcut-spoken">Escape</span>
      <span class="s2g-keyboard-shortcut-step" aria-hidden="true">
        <span><kbd>Esc</kbd></span>
      </span>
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

const labels = { keyNames: { '⌘': 'Command', Esc: 'Escape' } };

export function EditorHints() {
  return (
    <div>
      <p>
        Comment selection{' '}
        <KeyboardShortcut
          labels={labels}
          sequence={[
            ['⌘', 'K'],
            ['⌘', 'C'],
          ]}
        />
      </p>
      <p>
        Find text <KeyboardShortcut labels={labels} keys={['⌘', 'F']} />
      </p>
      <p>
        Close search <KeyboardShortcut labels={labels} keys={['Esc']} />
      </p>
    </div>
  );
}
```

Pass either `keys` for one step or `sequence` for successive steps in display order. Each inner
array lists the keys pressed together. Empty steps are skipped. With no keys, nothing renders.
Use `labels.keyNames` to map visible symbols or abbreviations to localized spoken names in every
step. Keys without a matching name keep their displayed text. Use `labels.keyCaps` where keyboards
carry another inscription, such as `{ Ctrl: 'Strg' }`. Shortcuts still use the original keys.
Localize the spoken “plus” with `labels.plus` and the visible and spoken “then” with `labels.then`.
The ref, class and style target the outer `kbd`. For [ActionMenu](action-menu.md) and
[CommandPalette](command-palette.md), set each item’s `shortcut` to the same array as `keys` or `sequence`.
Pass the same `labels` object as `shortcutLabels` on the menu or palette.

## Search shortcuts

Import `createShortcutSearch` from `@slop2gether/react/keyboard-shortcut`. Pass the same
labels as the keycaps so the search recognizes both symbols and spoken names.

```ts
const search = createShortcutSearch(query, labels);
const results = actions.filter(({ shortcut, name }) => search.matches(shortcut, name));
```

Pass a combination, a sequence or `undefined` followed by any searchable text fields.
Each query word must match part of a field, a whole key, a word in its spoken name or a
combination like `⌘+K` or `Command+K`. Order and case do not matter. For the sequence
above, try `⌘+K ⌘+C` or `Command + K then Command + C`. The [CommandPalette](command-palette.md)
uses the same search. Use `search.terms` with [Highlight](highlight.md) for matching text.

Use `createShortcutSearch(query, labels, { ignoreAccents: true })` to ignore accents in
text fields only. Pass the same `ignoreAccents` setting to `Highlight`. Key symbols, spoken
names and separators still require the original accents.
