# ContextMenu

Give one object a short list of commands. Keep its main action directly available and
place a named three-dot button alongside it for touch and keyboard use. For commands
that apply to an entire view, use [ActionMenu](action-menu.md). Load `base.css` and
`components/context-menu.css` or the full theme.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-context-menu" tabindex="-1">
    <div>
      <button class="s2g-button" type="button" aria-pressed="true">Tram bell</button>
    </div>
    <div class="s2g-action-menu">
      <button
        type="button"
        id="bell-options"
        class="s2g-button"
        aria-label="Mix options for Tram bell"
        aria-haspopup="menu"
        aria-controls="bell-menu"
        aria-expanded="false"
        popovertarget="bell-menu"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="3" cy="8" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="13" cy="8" r="1.5" />
        </svg>
      </button>
      <div id="bell-menu" role="menu" aria-labelledby="bell-options" popover="auto">
        <button type="button" role="menuitemcheckbox" aria-checked="false" tabindex="-1">
          Mute track
        </button>
      </div>
    </div>
  </div>
</div>
```

Plain HTML needs unique IDs and application code before exposing menu roles. Implement
[ActionMenu](action-menu.md) focus, navigation and state for the popover. React also
handles these object-specific interactions.

- Right-click opens at the pointer. Preserve native menus on links and editable controls.
  Shift+F10 or the context menu key opens at the focused object. Use a focusable child
  such as a selection button. A tap or click on the three dots opens by that button.
- Select the object when opening, before a command runs. Focus the first command and
  keep the menu inside the viewport. Submenus replace the current list in place.
- Escape goes up one level or closes and restores focus to the opener. Tab closes and
  continues from there. Outside interaction dismisses without running a command.

## React

```tsx
import { useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { ContextMenu } from '@slop2gether/react/context-menu';

export function FieldMix() {
  const [selected, setSelected] = useState('Tram bell');
  const [muted, setMuted] = useState<string[]>([]);

  return (
    <div data-s2g-theme="daylight">
      {['Tram bell', 'Market voices'].map((name) => (
        <ContextMenu
          key={name}
          label={`Mix options for ${name}`}
          onOpen={() => setSelected(name)}
          items={[{ value: 'mute', label: 'Mute track', checked: muted.includes(name) }]}
          onAction={() =>
            setMuted((tracks) =>
              tracks.includes(name) ? tracks.filter((item) => item !== name) : [...tracks, name],
            )
          }
        >
          <Button aria-pressed={selected === name} onClick={() => setSelected(name)}>
            {name}
            {muted.includes(name) && ' (muted)'}
          </Button>
        </ContextMenu>
      ))}
    </div>
  );
}
```

Bind `onAction` to the object's stable identity. Use `onOpen` to synchronize selection
without triggering the primary action. The wrapper receives the ref and native div props.
Prevent the original event in a child to opt out. Empty `items` leave the object alone.
`disabled` and `aria-disabled` lock menu access. Use [ActionMenu](action-menu.md) entries,
including `children` and `backLabel` for submenus, and set `--s2g-action-menu-width`
on the wrapper to adjust the panel.
