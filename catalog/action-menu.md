# ActionMenu

Keep the primary action visible. Group a short list of related commands under a descriptive
button. Use Select for form values and links for navigation. Load `base.css` and
`components/action-menu.css` (includes button, divider and shortcut styles), or the full theme.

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
      <div role="group" aria-label="Sort by">
        <div aria-hidden="true">Sort by</div>
        <button type="button" role="menuitemradio" aria-checked="true" tabindex="-1">
          Newest first
        </button>
        <button type="button" role="menuitemradio" aria-checked="false" tabindex="-1">
          Oldest first
        </button>
      </div>
      <hr class="s2g-divider" />
      <button type="button" role="menuitemcheckbox" aria-checked="true" tabindex="-1">
        Show comments
      </button>
      <hr class="s2g-divider" />
      <button type="button" role="menuitem" tabindex="-1">Duplicate</button>
      <button
        type="button"
        role="menuitem"
        tabindex="-1"
        aria-haspopup="menu"
        aria-expanded="false"
      >
        Export as
      </button>
      <button
        type="button"
        role="menuitem"
        tabindex="-1"
        aria-disabled="true"
        aria-describedby="archive-reason"
      >
        Archive
        <small id="archive-reason" aria-hidden="true">Publish the draft first.</small>
      </button>
      <hr class="s2g-divider" />
      <button type="button" role="menuitem" tabindex="-1" data-variant="destructive">
        Delete draft permanently
      </button>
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
- Up and Down wrap. Home and End focus the first and last commands. Keep unavailable commands
  focusable and suppress activation for `aria-disabled="true"`.
- Type the first few letters of a label to focus it without running the command. Repeat one
  letter to cycle through matches. For example, type `d` to move between Duplicate and Delete,
  or `de` to focus Delete. Match labels case-insensitively on the current level only, ignoring
  shortcut hints and reasons. Start a new search after a 600 ms pause, navigation or reopening
  the menu.
- Accents matter by default. Pass `ignoreAccents` to React's `ActionMenu` to match
  `ev` to Évora and `er` to Érica in its submenu. This applies to every level and leaves
  labels and keyboard shortcuts unchanged.
- For a regular command, click, tap, Enter or Space closes the menu and returns focus to the
  button before running the command. Escape dismisses the menu. Tab and Shift+Tab close and
  continue from the button in page order. Respect focus moving to another control on outside
  interaction.

## Explain unavailable commands

Pass a short, localized `disabledReason` on a command, toggle, submenu opener or radio option
at any level. React shows it only when the item is disabled or its submenu is empty. Blank
reasons are ignored. The reason itself never disables an item.

In HTML, put the reason in a `small` after the label and any shortcut. Reference its unique ID
with `aria-describedby` and use `aria-hidden="true"` on the text to keep it out of the item name.
Remove both the reference and the text when the item becomes available.

## Separate groups

Place a [divider](divider.md) between groups of actions at any menu level. Leave it out of the
tab order and target only buttons for keyboard navigation and activation. In React, set
`separatorBefore: true` on the first action of each new group. The first action on a level
ignores this flag, even when a Back button precedes it.

## Destructive commands

Use `data-variant="destructive"` or React's `variant: 'destructive'` on a direct command at any
level. Name what will be lost and whether the action is permanent in the visible label.
The theme adds a decorative exclamation mark and keeps the warning visible on hover and focus.
Group these commands last with a divider when practical. React ignores the variant on submenu
openers and toggles. The application handles confirmation and deletion in `onAction`.

## Toggle settings

Use `role="menuitemcheckbox"` with `aria-checked="true"` or `"false"` for independent settings
at any level. Keep the label stable. On click, tap, Enter or Space, update the setting and
`aria-checked` together. The theme draws the checkmark. Leave focus on the item and the menu
open so more settings can change. Dismissing the menu keeps those changes.

## Choose one setting

For mutually exclusive settings such as a sort order, put the options in a named `role="group"`
at any menu level. Use `role="menuitemradio"` and set `aria-checked="true"` on exactly one option
per group. The theme marks it with a filled dot. Arrow keys move focus without changing selection.
Click, tap, Enter or Space selects an option, closes the menu and restores focus to the trigger.
Keep the selection when reopening. Choosing the current option closes without clearing it.

In React, give each group a stable `value`, a visible `label`, an array of `options` and the
`selectedValue` of one option. Update that value in `onAction` when a different option is chosen.
The callback receives the option value. Keep values unique across the menu. Options support
`disabled`, `disabledReason` and `shortcut`. If the selection is missing, the first option is shown
as selected. An empty group appears as an unavailable command.

## Submenus

Keep common commands at the top level. Group related alternatives such as export formats under
one menu item with `aria-haspopup="menu"`. Show only one level at a time in the same popover so
no extra space is needed beside the trigger.

- Click, tap, Enter, Space or Right opens the group and focuses its first command. Replace the
  buttons, switch from `aria-labelledby` to `aria-label="Export as"` and start the new list with
  `<button type="button" role="menuitem" tabindex="-1" data-back>Back</button>`.
- Back, Left or Escape restores the previous list, its accessible name and focus on the opener.
  Reverse Left and Right in right-to-left layouts. Arrow navigation includes Back.
- Tab or selecting a regular command closes all levels. Reopen at the root.

## React

```tsx
import { useState } from 'react';
import { ActionMenu } from '@slop2gether/react/action-menu';

export function DraftActions() {
  const [order, setOrder] = useState('newest');
  const [comments, setComments] = useState(true);
  const [action, setAction] = useState('');
  return (
    <>
      <ActionMenu
        label="Draft actions"
        style={{ '--s2g-action-menu-width': '15rem' }}
        items={[
          {
            value: 'order',
            label: 'Sort by',
            selectedValue: order,
            options: [
              { value: 'newest', label: 'Newest first' },
              { value: 'oldest', label: 'Oldest first' },
            ],
          },
          { value: 'comments', label: 'Show comments', checked: comments, separatorBefore: true },
          { value: 'duplicate', label: 'Duplicate', separatorBefore: true },
          {
            value: 'export',
            label: 'Export as',
            children: [
              { value: 'pdf', label: 'PDF document' },
              { value: 'md', label: 'Markdown' },
            ],
          },
          {
            value: 'archive',
            label: 'Archive',
            disabled: true,
            disabledReason: 'Publish the draft first.',
          },
          {
            value: 'delete',
            label: 'Delete draft permanently',
            variant: 'destructive',
            separatorBefore: true,
          },
        ]}
        onAction={(value) => {
          if (value === 'newest' || value === 'oldest') setOrder(value);
          else if (value === 'comments') setComments((visible) => !visible);
          else setAction(value);
        }}
      />
      <p role="status">Last command: {action}</p>
    </>
  );
}
```

Provide stable, unique item values. Set `children` on an item to open a submenu. Use its
`backLabel` to translate “Back”. Empty groups are unavailable. Omit `children` for direct
commands and toggles. For a toggle, pass a boolean `checked` and update it in `onAction` using
the item's value. Omit `checked` for a regular command. A submenu opener ignores `checked`.

An empty list renders nothing. Set `disabled` to remove the trigger from the tab order or
`aria-disabled="true"` to keep it focusable while blocking all commands. Locking an open menu
closes it at any level without running a command and returns focus to the focusable trigger.
If a command removes the button, move focus to a logical successor.
The ref, class and style target the wrapper. Adjust `--s2g-action-menu-width` there to override
the default width of 13rem. Long labels wrap.

Use `iconOnly` when an adjacent action already provides context, as in
[SplitButton](split-button.md). The trigger shows only the chevron and uses `label` as its
`aria-label`. Keep the visible label for standalone menus.

To display a [keyboard shortcut](keyboard-shortcut.md), append its outer `kbd` after the label
inside the menu item. In React, use `shortcut: ['Ctrl', 'P']` for one combination or
`shortcut: [['Ctrl', 'E'], ['P']]` for Ctrl + E followed by P. Both forms work on commands,
toggles and radio options at any level. The hint moves below the label when space is tight.
The application owns the key binding.

Pass `shortcutLabels={{ keyNames: { Ctrl: 'Control' }, then: 'then' }}` to `ActionMenu` to
localize spoken key names and the visible and spoken step separator across all levels.
