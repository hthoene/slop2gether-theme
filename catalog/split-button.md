# SplitButton

Use a split button when one command is the clear default. Name that command on the main button
and give the chevron a separate accessible name describing the alternatives. If all commands
are equally likely, use a labeled [ActionMenu](action-menu.md).

Load `base.css` and `components/split-button.css` (includes menu and button styles), or the full
theme. Keep the two buttons as separate controls. Bind the main action only to the first button.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-split-button">
    <button class="s2g-button" type="button" data-variant="primary">Add 15 minutes</button>
    <div class="s2g-action-menu">
      <button
        class="s2g-button"
        id="duration-options"
        type="button"
        aria-label="Add a different duration"
        aria-haspopup="menu"
        aria-controls="durations"
        aria-expanded="false"
        popovertarget="durations"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path
            d="m4 6 4 4 4-4"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      <div id="durations" role="menu" aria-labelledby="duration-options" popover="auto">
        <button type="button" role="menuitem" tabindex="-1">Add 30 minutes</button>
        <button type="button" role="menuitem" tabindex="-1">Add 1 hour</button>
      </div>
    </div>
  </div>
</div>
```

Tab reaches the main action and then the chevron. Tap, click, Enter or Space activates the
focused button. On the chevron, Down and Up open at the first and last command respectively.
Escape cancels and returns focus to the chevron. Choosing an alternative runs only that command
and leaves the default unchanged. In plain HTML implement [menu behavior](action-menu.md),
including positioning and focus handling, with unique IDs per instance. React supplies it.

## React

```tsx
import { SplitButton } from '@slop2gether/react/split-button';

export function AddTime({ add }: { add: (minutes: number) => void }) {
  return (
    <SplitButton
      menuLabel="Add a different duration"
      items={[
        { value: '30', label: 'Add 30 minutes' },
        { value: '60', label: 'Add 1 hour' },
      ]}
      onClick={() => add(15)}
      onAction={(value) => add(Number(value))}
    >
      Add 15 minutes
    </SplitButton>
  );
}
```

The main [Button](button.md) defaults to `variant="primary"` and `type="button"`. Native attributes
and the ref target it. Only this button can submit a form. Set `disabled` or `loading` to disable
both controls. Use `aria-disabled="true"` to keep both buttons focusable while blocking the main
action and all menu commands. Locking an open menu closes it and returns focus to the chevron.
Disable individual menu items with `disabled`. An empty list leaves a single button.

Accents matter by default. Set `ignoreAccents` to `true` to type
`et` to focus Étude in the open menu. Typing moves focus without running the command.

For items with a `shortcut`, pass `shortcutLabels={{ keyNames: { '⇧': 'Shift' } }}` to give the
[ActionMenu](action-menu.md) a spoken name for the symbol while keeping it visible on the keycap.

`className` and `style` target the wrapper. Adjust `--s2g-action-menu-width` there to fit longer
commands. Let the main label wrap so the chevron keeps its full touch target.
