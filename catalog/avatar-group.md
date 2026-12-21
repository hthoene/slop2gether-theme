# AvatarGroup

Show people in priority order, with a count that opens the remaining names. Load the whole
theme or combine `base.css` with `components/avatar-group.css` (includes Avatar and Button).

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-avatar-group" role="group" aria-label="Contributors">
    <div class="s2g-avatar-group-stack">
      <span
        class="s2g-avatar"
        role="img"
        aria-label="Maya Chen, available"
        data-availability="available"
      >
        MC
      </span>
      <span class="s2g-avatar" role="img" aria-label="Sam Rivera, away" data-availability="away">
        SR
      </span>
    </div>
    <button class="s2g-button" type="button" popovertarget="others" aria-label="+2 more people">
      +2
    </button>
    <ul popover="auto" id="others" tabindex="0" aria-label="+2 more people">
      <li>
        <span class="s2g-avatar" aria-hidden="true" data-availability="busy">LN</span>
        <span><bdi>Leila Noor</bdi><small>Busy</small></span>
      </li>
      <li><span class="s2g-avatar" aria-hidden="true">JP</span><bdi>Jo Park</bdi></li>
    </ul>
  </div>
</div>
```

Choose a count that fits the available width. For changing widths, observe the group with
`ResizeObserver` and move trailing people to the list, reserving room for the button and gap.
Update both labels and the count together. Omit the button and list when everyone fits.
Give each popover a unique ID.

Use the browser Popover API. Tab to the count and press Enter or Space, or tap it.
Tab into the list to scroll with the keyboard. Escape, an outside click or a second tap on
the count dismisses it. Keep the avatars noninteractive and label each visible picture with
the full name. When using `data-availability`, include the status in the stack avatar's
accessible name. In the list, show the status below the name and hide the decorative avatar
from assistive technology so each name and status is announced once.

## React

```tsx
import { AvatarGroup } from '@slop2gether/react/avatar-group';

export function Contributors() {
  return (
    <AvatarGroup
      label="Contributors"
      maxVisible={2}
      people={[
        { id: 'maya', name: 'Maya Chen', src: '/people/maya.webp', availability: 'available' },
        { id: 'sam', name: 'Sam Rivera', availability: 'away' },
        { id: 'leila', name: 'Leila Noor', availability: 'busy' },
        { id: 'jo', name: 'Jo Park' },
      ]}
    />
  );
}
```

- Supply a unique stable `id` and a display `name` for each person. Optional `src` and
  `initials` follow [Avatar](avatar.md). An empty array renders nothing.
- Set each person's optional `availability` to `available` (check), `away` (clock) or `busy` (minus).
  React includes the status in the picture's accessible name in the stack and as text in the list.
  Omit it when the status is unknown.
- React watches the group's width and shows up to `maxVisible` pictures (default 5).
  When only the button fits, it lists everyone. Set `maxVisible={0}` for this layout at any width.
  Pass `moreLabel(count)` to localize the accessible label, keeping the visible `+N` in it.
- Attributes and the ref target the group. Set `--s2g-avatar-size` there to resize the stack
  and `--s2g-avatar-group-ring` to match the surrounding surface.
