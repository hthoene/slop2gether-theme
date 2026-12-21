# FormSteps

Show progress through a linear form. Name the ordered list, keep every step visible and mark
exactly one item with `aria-current="step"`. Include a localized status below each label so
completion and upcoming work are clear without color. Hide the decorative markers from assistive
technology.

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-form-steps" role="list" aria-label="Event details">
    <li data-error="true">
      <button type="button">
        <span aria-hidden="true">!</span>
        <span><span>Event</span><small>Error</small></span>
      </button>
    </li>
    <li data-skipped="true">
      <button type="button">
        <span aria-hidden="true">2</span>
        <span><span>Venue</span><small>Skipped</small></span>
      </button>
    </li>
    <li aria-current="step">
      <span aria-hidden="true">3</span>
      <span>Review<small>Current</small></span>
    </li>
  </ol>
</div>
```

- Append “ · Optional” to the visible status of current and upcoming optional steps, for
  example `<small>Upcoming · Optional</small>`. Keep this text accessible to screen readers.
- For an earlier optional step left out by the user, set `data-skipped="true"`, keep its
  number and show “Skipped”. Once completed, remove the attribute and show “✓” and “Completed”.
- Mark a step with `data-error="true"` and visible error text. On earlier steps replace
  the check mark and “Completed” with “!” and “Error”. On current and upcoming steps keep
  the number and append “ · Error” to the status. Explain how to fix each field next to it.
- For display only, omit the button and keep its contents in the list item. To allow direct
  return, wrap only earlier steps in buttons, including skipped steps and those with errors.
  Keep current and upcoming steps static.
- To temporarily lock step buttons, set `aria-disabled="true"` on the list and each button.
  Ignore activation in your click handler and keep the buttons in the tab order.
- Provide separate Back and Next buttons. Use Tab and Shift+Tab to reach buttons and Enter
  or Space to activate them. Only Next should submit the form.
- After navigation, focus the new step's heading or first field and include the step number
  and total in its label. Keep drafts above the changing content so returning restores edits.
- Steps wrap to fit and stack below 23rem of available width. Long labels wrap within the item.
  Adjust `--s2g-space-3` on the list to change the gap between steps.

## React

```tsx
import { useState } from 'react';
import { FormSteps } from '@slop2gether/react/form-steps';

function EventProgress() {
  const [step, setStep] = useState(3);
  return (
    <FormSteps
      aria-label="Event details"
      steps={['Event', 'Venue', 'Review']}
      current={step}
      optionalSteps={[2]}
      errorSteps={[1]}
      skippedSteps={[2]}
      onStepChange={setStep}
      labels={{
        completed: 'Done',
        skipped: 'Left out',
        current: 'In progress',
        upcoming: 'Next up',
        optional: 'Not required',
        error: 'Fix needed',
      }}
    />
  );
}
```

`current` is one-based. By default, earlier steps count as completed and later steps as upcoming.
Pass `onStepChange` to receive the one-based number of an earlier step and update `current`
in the form. Omit the callback for a display-only list. Set `aria-disabled` to `true` or
`"true"` to keep earlier buttons focusable without calling `onStepChange`. The form controls
Back and Next separately.

List optional steps by their one-based numbers in `optionalSteps`. Current and upcoming steps
append `labels.optional` (default “Optional”) to their status, including any error text.
This hint never marks a step as skipped.

Track skipped steps separately in `skippedSteps`. Only earlier steps show `labels.skipped`
(default “Skipped”). Remove a step from this list when the user fills it in. If a step is in
both `skippedSteps` and `errorSteps`, the error takes priority.

Pass the one-based numbers of steps with validation errors in `errorSteps`. Remove each
number when its fields are valid. Use `labels.error` to translate “Error”. Errors never
change the current step or which steps are interactive.

Out-of-range integers are clamped to the list, invalid numbers select the first step and an
empty list renders nothing. The ref and native attributes target the ordered list.
