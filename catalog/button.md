# Button

Use a button for a command. Use a [TextLink](text-link.md) to navigate to a URL.
Studio buttons use compact corners and grow on touch screens and narrow viewports.
See the [HTML overview](../examples/index.html) to try Graphite and Bordeaux in both modes.

```html
<div data-s2g-theme="keynote">
  <button class="s2g-button" type="button" data-variant="secondary">Preview</button>
  <button class="s2g-button" type="button" data-variant="primary">Save draft</button>
</div>
```

- **Hierarchy** — Give the main action in a group `primary`. Use `secondary` for supporting actions.
  Set `--s2g-accent` on the theme container to change primary actions, selections and focus
  together. Choose a light accent for Keynote and a dark accent for Daylight, such as `#8e3044`.
  Check `--s2g-on-primary` against both `--s2g-primary` and `--s2g-primary-hover` in each mode.
- **Irreversible actions** — Use `destructive` for the step that commits a permanent change.
  Name the action, its scope and its permanence in visible text so the consequence is clear
  without color. Use `secondary` for a safe alternative such as Cancel.
- **Narrow layouts** — Let action rows wrap with `flex-wrap: wrap` and leave room for the focus
  outline. Allow the button to grow taller for longer labels. A direct SVG without dimensions uses
  `--s2g-icon-size`. Keep icons small so the text has room to wrap beside them.
  Center the drawing of custom icons within their `viewBox`.
- **Activation** — Bind commands to `click`. Tab moves focus to the button. Enter and Space activate
  it natively. Extra key handlers can fire the command twice. Use `type="submit"` for form submission
  and handle the form's `submit` event.
- **Feedback** — Name the outcome with a visible verb. Hide decorative icons with
  `aria-hidden="true"`. Set `disabled` while a repeat action would be unsafe. Disabled buttons leave
  the tab order, so put any explanation in visible text outside the button.

## Permanent deletion

```html
<div data-s2g-theme="daylight">
  <button class="s2g-button" type="button" data-variant="secondary">Cancel</button>
  <button class="s2g-button" type="button" data-variant="destructive">
    Permanently delete all copies
  </button>
</div>
```

In React, use `<Button variant="destructive">Permanently delete all copies</Button>`.
The application handles confirmation and deletion. When customizing the button locally,
check `--s2g-on-danger` against both `--s2g-danger` and `--s2g-danger-hover` in each mode.

## Loading

Set `disabled` and `aria-busy="true"` together while an action is pending. Native disabling blocks
repeat activation, but browsers drop the focus of a button that becomes disabled. If the button has
the focus, set `aria-disabled="true"` instead and cancel clicks until the focus moves on. The indicator covers the original content, so the accessible name, width and
wrapped height stay the same. Keep the label and icons in place. The ring stays still with reduced
motion.

```html
<div data-s2g-theme="daylight">
  <button class="s2g-button" type="button" data-variant="primary" disabled aria-busy="true">
    Save draft
  </button>
  <span role="status">Saving draft…</span>
</div>
```

Keep a status region mounted outside the busy button and update its text for announcements even
after focus leaves. Guard the action itself if other controls can trigger it. On success or failure,
clear the busy state, restore the previous disabled state and report the outcome.

[LoadMore](load-more.md) always uses `aria-disabled="true"` with `aria-busy="true"` for the same
indicator. ARIA alone does not block activation, so cancel clicks explicitly in plain HTML.

## React

```tsx
import { Button } from '@slop2gether/react/button';

export function SaveButton({ saving }: { saving: boolean }) {
  return (
    <Button variant="primary" type="submit" loading={saving}>
      Save draft
    </Button>
  );
}
```

Defaults to `variant="secondary"` and `type="button"`. Pass text and icons as children.
Set `loading` from the form's pending state. While true it sets both `disabled` and `aria-busy`.
When false or omitted, the supplied native attributes apply. If `loading` or `disabled` turns on while
the button has the focus, React uses `aria-disabled` and blocks clicks until the focus moves on.

Use `aria-disabled={true}` to keep an unavailable command in the tab order, for example after
removing the last item. The React button blocks clicks from the pointer, Enter and Space before
they reach click handlers or submit a form. Both `false` and `"false"` restore normal activation
unless the button is natively disabled.
