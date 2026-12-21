# Switch

Use a switch for a binary setting that takes effect immediately. For a choice applied only when
the user submits a form, use a regular checkbox.

```html
<div data-s2g-theme="keynote">
  <label>
    <input class="s2g-switch" type="checkbox" role="switch" checked />
    Email notifications
  </label>
</div>
```

- **State** — `checked` sets the initial on state. Omit it to start off. Read the input's
  `checked` property on `change`. Let the browser expose the state and the theme draw the track.
  A separate `aria-checked` value can drift out of sync.
- **Interaction** — Tab focuses the input. Space or a click on the label toggles it. Keep the label
  stable so the setting has the same accessible name in both states. A second click handler on the
  label can toggle twice.
- **Narrow layouts** — For a row, make the wrapping label a flex container with
  `align-items: center` and `gap: var(--s2g-space-2)`. Keep the switch as a direct child so the
  text can wrap beside the fixed track. For a separate label, apply `overflow-wrap: anywhere`
  to the text and allow its column to shrink with `min-inline-size: 0`.
- **Persistence** — Apply the setting on change. If saving fails, restore the previous state and
  announce the error in a live region. Use native `disabled` for an unavailable setting and explain
  why beside it.

## React

```tsx
import { Switch } from '@slop2gether/react/switch';

<label>
  <Switch name="notifications" defaultChecked />
  Email notifications
</label>;
```

Wrap the input in a label or associate one by ID. For controlled state, pass `checked` and
update it from `event.currentTarget.checked` in `onChange`.

Pass `readOnly` to keep the switch focusable without toggling or firing `onChange`. A named
switch still submits its value when on. The HTML `readonly` attribute alone does not prevent
checkbox activation.
