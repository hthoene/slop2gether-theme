# ActionMenu

Keep the primary action visible. Group a short list of related commands under a descriptive
button. Use Select for choosing a value and links for navigation. Load `base.css` and
`components/action-menu.css` (includes button and shortcut styles), or the full theme.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-action-menu">
    <button
      class="s2g-button"
      id="draft-actions"
      type="button"
      aria-haspopup="menu"
      aria-controls="draft-menu"
      aria-expanded="false"
      popovertarget="draft-menu"
    >
      Draft actions
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <path d="m4 6 4 4 4-4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <div id="draft-menu" role="menu" aria-labelledby="draft-actions" popover="auto">
      <button type="button" role="menuitem" tabindex="-1">Duplicate</button>
      <button type="button" role="menuitem" tabindex="-1" aria-disabled="true">Archive</button>
    </div>
  </div>
</div>
```

Use unique IDs per instance. This pattern needs the browser Popover API. The auto popover
escapes clipping and dismisses on outside interaction. For plain HTML, implement the following
behavior in your application before exposing menu roles. React supplies it below.

- Keep `aria-expanded` in sync with the popover. Open on click, tap, Enter, Space or Down and
  focus the first command. Up opens at the last command.
- Place the menu next to the button, keeping it inside the viewport on scroll and resize.
  Use the space above when there is too little room below and more above. Limit the height
  to the available space so long lists scroll locally.
- Up and Down wrap. Home and End focus the first and last commands. A printable character
  moves to the next label starting with it. Keep unavailable commands focusable and suppress
  activation for `aria-disabled="true"`.
- Click, tap, Enter or Space closes the menu and returns focus to the button before running the
  command. Escape cancels. Tab and Shift+Tab close and continue from the button in page order.
  Respect focus moving to another control on outside interaction.

## React

```tsx
import { useState } from 'react';
import { ActionMenu } from '@slop2gether/react/action-menu';

export function DraftActions() {
  const [copies, setCopies] = useState(0);
  return (
    <>
      <ActionMenu
        label="Draft actions"
        style={{ '--s2g-action-menu-width': '15rem' }}
        items={[
          { value: 'duplicate', label: 'Duplicate' },
          { value: 'clear', label: 'Clear copies', disabled: copies === 0 },
        ]}
        onAction={(value) => setCopies(value === 'duplicate' ? copies + 1 : 0)}
      />
      <p role="status">Copies: {copies}</p>
    </>
  );
}
```

Provide stable, unique item values. An empty list renders nothing. Set `disabled` on ActionMenu
to disable the whole trigger. If a command removes the button, move focus to a logical successor.
The ref, class and style target the wrapper. Adjust `--s2g-action-menu-width` there to override
the default width of 13rem. Long labels wrap.

Use `iconOnly` when an adjacent action already provides context, as in
[SplitButton](split-button.md). The trigger shows only the chevron and uses `label` as its
`aria-label`. Keep the visible label for standalone menus.

To display a [keyboard shortcut](keyboard-shortcut.md), append its outer `kbd` after the label
inside the menu item. In React, use an item such as
`{ value: 'print', label: 'Print', shortcut: ['Ctrl', 'P'] }`. The hint moves below the label
when space is tight. The application owns the key binding.
