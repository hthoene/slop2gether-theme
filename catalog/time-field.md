# TimeField

Enter a 24-hour time or select it in a themed popover. Use [FormField](form-field.md)
and its CSS for the visible label, hint and error. Use [TimeRangeField](time-range-field.md)
for paired start and end times.

## HTML

Load the time field styles and connect the text input, clock button and empty panel.
Use unique IDs and a browser with the Popover API. Call `disconnect()` before removal.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="appointment">Appointment time (required)</label>
    <div class="s2g-time-control">
      <input
        class="s2g-text-field s2g-time-field"
        id="appointment"
        name="appointment"
        type="text"
        dir="ltr"
        placeholder="HH:MM"
        autocomplete="off"
        value="10:30"
        min="09:00"
        max="17:00"
        step="900"
        required
        aria-describedby="appointment-hint"
      />
      <button
        type="button"
        class="s2g-button"
        id="clock"
        aria-label="Choose time"
        popovertarget="times"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l4 2" />
        </svg>
      </button>
      <div
        class="s2g-popover s2g-time-picker"
        id="times"
        popover="auto"
        role="group"
        aria-labelledby="clock"
      ></div>
    </div>
    <div class="s2g-form-field-hint" id="appointment-hint">09:00 to 17:00 in 15-minute steps.</div>
  </div>
</div>
<script type="module">
  import { connectTimeField } from '@slop2gether/theme/components/time-field.mjs';

  const disconnect = connectTimeField(
    document.querySelector('#appointment'),
    document.querySelector('#clock'),
    document.querySelector('#times'),
  );
</script>
```

## React

```tsx
import { FormField, TimeField } from '@slop2gether/react';

<FormField label="Appointment time (required)" hint="09:00 to 17:00 in 15-minute steps.">
  <TimeField name="appointment" defaultValue="10:30" min="09:00" max="17:00" step={900} required />
</FormField>;
```

Use `defaultValue` for an initial time or `value` with `onChange` for controlled editing.
Keep partial edits in state. Refs and handlers target the text input. Set `pickerLabel`
to name the clock button. Try the [gallery example](../examples/gallery/TimeField.example.tsx).

## Interaction and validation

- Type `09:30` or `09:30:15` for seconds. Arrow Up and Down step through valid times.
  An optional field can be empty. Use `readonly` for a fixed time or `disabled` to skip
  submission. Disable the clock button in both cases in plain HTML.
- Tap the clock or press Enter or Space on it. Tab through the columns and the Set button.
  Choose with a tap, Up, Down, Home or End. Only Set writes the time to the field.
  Escape, clicking outside or moving focus away keeps the original text.
- Inclusive `min` and `max` can span midnight. Set `step` in seconds (default 60) from
  `min`, otherwise the initial value or midnight. Use `step="any"` to remove the step limit.
  The panel offers only valid choices and adds seconds or milliseconds when needed.
- The helper checks the text with `setCustomValidity`. Use `validity.valid` and
  `validationMessage` on blur or submit. Time-specific native validity flags are unavailable.
  Pass the message as the FormField error. After programmatic changes in plain HTML, call
  `validateTime(input)` from the same module. To block submission for an additional constraint,
  pass a message as the second argument or use the React `validationError` prop. Time format,
  bounds and step errors take precedence. Validate submitted times on the server too.
