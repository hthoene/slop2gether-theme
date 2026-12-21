# AvatarGroup

Show people in priority order, with a count that opens the remaining names. Load the whole
theme or combine `base.css` with `components/avatar-group.css` (includes Avatar, Button,
SearchField and Highlight).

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
        <span><bdi>Leila Noor</bdi><bdi data-detail>Design</bdi><small>Busy</small></span>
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
from assistive technology so each name and status is announced once. Add `data-custom-label`
to the `small` element to preserve the capitalization of a translated label.

To lock the list, set `aria-disabled="true"` on the group and count button. Prevent the button's
default click action and call `hidePopover()` on the open panel. If focus was inside, return it
to the count. Keep the search field mounted to preserve its value.

To distinguish people with the same name, add a `bdi` with `data-detail` after the name
and before any status. Use a short detail such as the team.

For optional search, move the popover attributes and ID from the list to a wrapping
`div.s2g-avatar-group-search`. Inside it, place a labeled [SearchField](search-field.md)
with `autofocus`, a `div` with `role="status"` and the focusable list in that order.
Pass the trimmed query to [`createHighlightMatcher`](highlight.md), optionally with
`{ ignoreAccents: true }`. Use the matcher's `test` method to filter additional people by name
or detail and `split` to mark matches in both fields. Keep the original spelling,
announce the match count in the status and replace an empty list with a message there.
Keep the original button count. Clearing the search restores the full list and clears the status.

## React

```tsx
import { AvatarGroup } from '@slop2gether/react/avatar-group';

export function Contributors() {
  return (
    <AvatarGroup
      label="Contributors"
      maxVisible={2}
      searchLabel="Name or team"
      searchMode="words"
      availabilityLabels={{ available: 'Open to chat', away: 'Back soon', busy: 'Do not disturb' }}
      people={[
        { id: 'maya', name: 'Maya Chen', src: '/people/maya.webp', availability: 'available' },
        { id: 'sam', name: 'Sam Rivera', availability: 'away' },
        { id: 'leila-design', name: 'Leila Noor', detail: 'Design', availability: 'busy' },
        { id: 'leila-support', name: 'Leila Noor', detail: 'Customer Support' },
      ]}
    />
  );
}
```

- Supply a unique stable `id` and a display `name` for each person. Optional `src` and
  `initials` follow [Avatar](avatar.md). An empty array renders nothing.
- Set `detail` to show a team or other distinguishing text below the name in the list only.
- Set each person's optional `availability` to `available` (check), `away` (clock) or `busy` (minus).
  React includes the status in the picture's accessible name in the stack and as text in the list.
  Omit it when the status is unknown. Pass `availabilityLabels` as in [Avatar](avatar.md) to
  customize both the stack and list, including search results. Missing keys keep their defaults.
- React watches the group's width and shows up to `maxVisible` pictures (default 5).
  When only the button fits, it lists everyone. Set `maxVisible={0}` for this layout at any width.
  Pass `moreLabel(count)` to localize the accessible label, keeping the visible `+N` in it.
- Set `aria-disabled` to `true` or `"true"` to close the list and block opening it. The count
  stays focusable and receives focus if it was inside the list or search field. Unlocking
  leaves the list closed. Reopen it to resume the search.
- Pass `searchLabel` to focus a search field when the list opens. Omit it for a plain list.
  Search ignores case and trims surrounding spaces. Availability and the visible stack do
  not participate.
- By default, `searchMode="phrase"` matches the entire query in a name or detail. With
  `searchMode="words"`, each whitespace-separated word must appear in the same person's name
  or detail, in any order. For example, “Leila Support” finds only Leila Noor in Customer
  Support. Both fields highlight matches and each person counts once.
- Accents matter by default. Set `ignoreAccents` to match “Jose” in both “José Reyes” and
  “San José Support”. Highlights preserve the original spelling.
- Use `clearLabel` and `formatResults(count)` to localize the clear button and search status.
  Return a helpful message for zero matches. In the field, Escape clears a nonempty search.
  Press Escape again to dismiss. Closing and reopening the popover preserves the search.
- Attributes and the ref target the group. Set `--s2g-avatar-size` there to resize the stack
  and `--s2g-avatar-group-ring` to match the surrounding surface.
