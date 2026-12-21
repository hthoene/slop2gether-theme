# SegmentedControl

Use a segmented control for a small set of visible alternatives that update one setting or
filter immediately. Use Radio for choices with detailed descriptions and Tabs for switching
between panels.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-segmented-control" role="radiogroup" aria-label="Download period">
    <label><input type="radio" name="period" value="day" />Today</label>
    <label><input type="radio" name="period" value="week" checked />Last 7 days</label>
    <label>
      <input type="radio" name="period" value="year" disabled aria-description="Requires Pro" />
      Last year
      <small class="s2g-segment-reason" aria-hidden="true">Requires Pro</small>
    </label>
  </div>
</div>
```

- Give each group an accessible name and its own radio name. Use distinct values and mark one
  enabled radio as checked. Listen for changes on the inputs. Only the checked, enabled value
  is submitted with the form. Outside the form, set `form` on each radio to the form's ID.
- Tab enters or leaves the group. Arrow keys move the selection and skip disabled options.
  Space selects the focused option. Keep the native inputs in their labels so the whole
  segment responds to clicks and shows the keyboard focus ring.
- Keep labels short. Segments wrap onto additional rows, and long words wrap inside a segment.
  Use decorative icons with `aria-hidden="true"` alongside text. Keep links outside the labels.
- To explain a disabled option, show a short, localized reason below its label in a
  `<small class="s2g-segment-reason" aria-hidden="true">`. Set the same text as the radio's
  `aria-description` to keep its name unchanged. Remove both when the option becomes available.
- The selected segment keeps the same colors on hover. Set `--s2g-accent` on the theme
  container to match the selected segment to other selections and primary actions.

## React

```tsx
import { useState } from 'react';
import { SegmentedControl } from '@slop2gether/react/segmented-control';

export function PeriodFilter() {
  const [period, setPeriod] = useState('week');
  return (
    <SegmentedControl
      label="Download period"
      name="period"
      value={period}
      onValueChange={setPeriod}
      items={[
        { value: 'day', label: 'Today' },
        { value: 'week', label: 'Last 7 days' },
        { value: 'year', label: 'Last year', disabled: true, disabledReason: 'Requires Pro' },
      ]}
    />
  );
}
```

For an uncontrolled group, omit `value` and set `defaultValue` or let the first enabled item
start selected. Keep the selected value available if the options change. The component generates
a unique radio name when you omit `name`.

Set `disabled` on an unavailable item and optionally pass a localized `disabledReason`.
The reason appears below the label and becomes the radio's accessible description.
Blank reasons and reasons on enabled options are ignored.

Set `readOnly` for a read-only group (`aria-readonly="true"`) or `aria-disabled="true"` to
lock the whole group. Both keep the selection focusable and available for submission.
Clicks, taps and key presses cannot change the selection or fire `onValueChange`.
Individually disabled items remain unfocusable and excluded from submission.

Pass `form={formId}` and a stable `name` to submit the selection from outside the form.
The component forwards both to every radio. A native form reset restores the initial
uncontrolled selection. For a controlled group, reset the state in the form's `onReset` handler.
