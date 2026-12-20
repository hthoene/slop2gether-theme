# FormSteps

Show progress through a linear form. Name the ordered list, keep every step visible and mark
exactly one item with `aria-current="step"`. Include a localized status below each label so
completion and upcoming work are clear without color. Hide the decorative markers from assistive
technology.

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-form-steps" role="list" aria-label="Event details">
    <li>
      <span aria-hidden="true">✓</span>
      <span>Event<small>Completed</small></span>
    </li>
    <li aria-current="step">
      <span aria-hidden="true">2</span>
      <span>Venue<small>Current</small></span>
    </li>
    <li>
      <span aria-hidden="true">3</span>
      <span>Review<small>Upcoming</small></span>
    </li>
  </ol>
</div>
```

- Keep the list out of the Tab order. Use separate Back and Next buttons operable with
  Tab, Shift+Tab, Enter and Space. Make Back a non-submit button.
- After navigation, focus the new step's heading or first field and include the step number
  and total in its label. Keep drafts above the changing content so returning restores edits.
- Steps wrap to fit and stack below 23rem of available width. Long labels wrap within the item.
  Adjust `--s2g-space-3` on the list to change the gap between steps.

## React

```tsx
import { FormSteps } from '@slop2gether/react/form-steps';

<FormSteps
  aria-label="Event details"
  steps={['Event', 'Venue', 'Review']}
  current={2}
  labels={{ completed: 'Done', current: 'In progress', upcoming: 'Next up' }}
/>;
```

`current` is one-based. Earlier steps count as completed and later steps as upcoming.
Out-of-range integers are clamped to the list, invalid numbers select the first step and an
empty list renders nothing. The ref and native attributes target the ordered list.
