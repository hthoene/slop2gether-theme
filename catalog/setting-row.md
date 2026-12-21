# SettingRow

Use one row per preference in a settings panel. For a field with validation feedback, use
[FormField](form-field.md). Load `components/setting-row.css` alongside the base and the
control's own stylesheet.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-setting-row">
    <div class="s2g-setting-row-text">
      <label for="digest">Email digest</label>
      <div class="s2g-form-field-hint" id="digest-help">
        Get a summary of new comments and mentions.
      </div>
    </div>
    <div class="s2g-setting-row-control">
      <input
        class="s2g-switch"
        type="checkbox"
        role="switch"
        id="digest"
        name="digest"
        aria-describedby="digest-help"
      />
    </div>
  </div>
</div>
```

- Match `for` to the unique ID of one labelable control. Keep the description outside the
  label and append its ID to `aria-describedby`. Omit both the description and its ID reference
  when the label is sufficient.
- Tab reaches the control directly. Clicking the label activates it. Space toggles a
  [Switch](switch.md). A [Select](select.md) retains its native keyboard behavior.
- Below a row width of 20em, the control moves below the text. In wider rows, set
  `--s2g-setting-control-max-width` locally to adjust the control's width limit (default 45%).

## React

```tsx
import { SettingRow, Switch } from '@slop2gether/react';

<SettingRow
  label="Email digest"
  description="Get a summary of new comments and mentions."
  style={{ '--s2g-setting-control-max-width': '12rem' }}
>
  <Switch name="digest" />
</SettingRow>;
```

Pass a single child that forwards `id` and `aria-describedby` to its control. SettingRow keeps
the child's ID or generates one and preserves existing description references. Put control
attributes, handlers and the control ref on the child. Extra props and the row ref target the
outer div.
