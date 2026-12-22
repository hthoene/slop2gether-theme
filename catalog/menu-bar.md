# MenuBar

Group a desktop editor's commands under short, familiar headings. Keep frequent tools visible
beside the work. Use [ActionMenu](action-menu.md) for a single list of commands. For website
navigation, use links instead. Load `base.css` and `components/menu-bar.css` or the full theme.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-menu-bar" role="menubar" aria-label="Drawing">
    <div class="s2g-action-menu" role="none">
      <button
        type="button"
        class="s2g-button"
        id="edit"
        role="menuitem"
        tabindex="0"
        aria-haspopup="menu"
        aria-expanded="false"
        aria-controls="edit-menu"
        popovertarget="edit-menu"
      >
        Edit
      </button>
      <div id="edit-menu" popover="auto" role="menu" aria-labelledby="edit">
        <button type="button" role="menuitem" tabindex="-1">Flip scene</button>
      </div>
    </div>
    <div class="s2g-action-menu" role="none">
      <button
        type="button"
        class="s2g-button"
        id="view"
        role="menuitem"
        tabindex="-1"
        aria-haspopup="menu"
        aria-expanded="false"
        aria-controls="view-menu"
        popovertarget="view-menu"
      >
        View
      </button>
      <div id="view-menu" popover="auto" role="menu" aria-labelledby="view">
        <button type="button" role="menuitemcheckbox" aria-checked="false" tabindex="-1">
          Show margins
        </button>
      </div>
    </div>
  </div>
</div>
```

Use unique IDs. Plain HTML needs application code for positioning, focus, state and actions
before exposing the menu roles. Follow [ActionMenu](action-menu.md) inside each popover.
React supplies the following behavior.

- Keep only the last focused heading in the Tab order, initially the first. Left and Right
  wrap between headings. Home, End and typing jump to a heading. Scroll it into view on narrow
  bars. Mirror horizontal arrows in RTL.
- Click, tap, Enter, Space or Down opens the first command. Up starts at the last. Update
  `aria-expanded` on every open and close. Align to the heading's start, clamp to the viewport
  and open above when more room is available there and the list would overflow below.
- While open, moving the mouse to another heading or tapping it switches menus. Right enters a
  submenu when available, otherwise it opens the next menu. Left goes back one level or opens
  the previous menu. Submenus replace the list in place with a visible way back.
- Escape returns to the parent command or closes to the heading. Tab and Shift+Tab close and
  leave the bar. Outside interaction dismisses without running a command.

## React

```tsx
import { useState } from 'react';
import { MenuBar } from '@slop2gether/react/menu-bar';

export function Drawing() {
  const [flipped, setFlipped] = useState(false);
  const [margins, setMargins] = useState(false);

  return (
    <div data-s2g-theme="daylight">
      <MenuBar
        label="Drawing"
        menus={[
          { value: 'edit', label: 'Edit', items: [{ value: 'flip', label: 'Flip scene' }] },
          {
            value: 'view',
            label: 'View',
            items: [{ value: 'guides', label: 'Show margins', checked: margins }],
          },
        ]}
        onAction={(value) => {
          if (value === 'flip') setFlipped(!flipped);
          if (value === 'guides') setMargins(!margins);
        }}
      />
      <svg width="100" height="100" role="img" aria-label="Triangle">
        <path fill="currentColor" d={flipped ? 'M90 10V90H10Z' : 'M10 10V90H90Z'} />
        {margins && <rect x="5" y="5" width="90" height="90" stroke="currentColor" fill="none" />}
      </svg>
    </div>
  );
}
```

Give menus stable unique values and commands unique values across the bar. Empty menus are
omitted. Each `items` list accepts ActionMenu entries including `children`, `backLabel`, checked
states and disabled reasons. Use `ignoreAccents` for typeahead and `shortcutLabels` for localized
[KeyboardShortcut](keyboard-shortcut.md) hints. Bind shortcuts in the app only where they work,
as in the [poster editor](../examples/gallery/MenuBar.example.tsx).

Native attributes and the ref target the bar. Set `aria-disabled` to lock all menus.
Set `--s2g-menu-bar-background`,
`--s2g-menu-bar-gap`, `--s2g-menu-bar-padding-inline` (heading padding) and
`--s2g-action-menu-width` (default `18rem` here) locally on the bar.
