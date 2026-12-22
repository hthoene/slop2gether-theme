# TimeField

Enter a time of day or select it in a themed popover. Use [FormField](form-field.md)
and its CSS for the visible label, hint and error. Use [TimeRangeField](time-range-field.md)
for paired start and end times.

## HTML

Load the time field styles and connect the text input, clock button and empty panel.
Use unique IDs and a browser with the Popover API. Call `disconnect()` before removal.

```html
<div data-s2g-theme="daylight" lang="en-GB">
  <div class="s2g-form-field">
    <label for="appointment">Appointment time (required)</label>
    <div class="s2g-time-control">
      <input
        class="s2g-text-field s2g-time-field"
        id="appointment"
        name="appointment"
        type="text"
        dir="ltr"
        autocomplete="off"
        value="11:30"
        data-s2g-disabled-times="11:15 12:00-13:00"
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
    <div class="s2g-form-field-hint" id="appointment-hint">
      Choose 09:00 to 17:00 in 15-minute steps. The 11:15 slot is booked. Lunch is from 12:00 to
      13:00.
    </div>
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

<FormField
  label="Appointment time (required)"
  hint="Choose 09:00 to 17:00 in 15-minute steps. The 11:15 slot is booked. Lunch is from 12:00 to 13:00."
>
  <TimeField
    name="appointment"
    defaultValue="11:30"
    clearLabel="Clear time"
    presets={[
      { label: 'Opening · 09:00', value: '09:00' },
      { label: 'Morning · 11:15', value: '11:15', disabledReason: 'Already booked' },
      { label: 'Morning · 11:30', value: '11:30' },
      { label: 'Midday · 12:30', value: '12:30', disabledReason: 'Lunch break' },
      { label: 'Afternoon · 14:00', value: '14:00' },
    ]}
    disabledTimes={['11:15', '12:00-13:00']}
    disabledReason={(block) => (block === '11:15' ? 'Already booked' : 'Lunch break')}
    min="09:00"
    max="17:00"
    step={900}
    required
  />
</FormField>;
```

Use `defaultValue` for an initial time or `value` with `onChange` for controlled editing.
Keep partial edits in state. Refs and handlers target the text input. Set `pickerLabel`
to name the clock button. Try the [gallery example](../examples/gallery/TimeField.example.tsx).

Set `aria-disabled={true}` or `aria-disabled="true"` to keep the time focusable and included
in form submissions. The input becomes read-only, any open picker closes and the clock,
presets and clear button are disabled.

Pass optional `presets` as a list of `TimePreset` objects with unique labels and 24-hour
`value` strings. Each button sets the input just like the picker's Set button. Invalid,
out-of-range, off-step and blocked times are disabled. A read-only or disabled field locks
all presets. Omit the list or pass an empty array to hide the time shortcuts.

Set a preset's `disabledReason` to a short localized explanation. It appears below the button
as its accessible description only when the field's rules block that preset. Read-only or
disabled mode alone does not show it. The text never affects availability.

Set `clearLabel` to offer a button that clears a complete or partial time with or without
presets. Clearing sends an empty string through the usual input events. The button keeps
focus when the field becomes empty and is unavailable while empty, read-only or disabled.

The first available match is marked current after typing, picking a time or resetting
the form. Equivalent times such as `09:00` and `09:00:00` match. Partial edits stay visible.

## Time format

- The field shows and reads the usual notation of the language: `21:30` for `de`, `9:30 PM` for
  `en-US`. The language comes from the closest `lang` in HTML, and from `lang` or the nearest
  `LanguageProvider` in React. Without a language, the field uses 24-hour time.
- `input.value`, change handlers, `min`, `max`, `disabledTimes`, callbacks and submitted data always
  use 24-hour time such as `21:30`. While an entry is incomplete or wrong, `value` holds the typed
  text, which never looks like a valid time.
- `9:30`, `9.30`, `930` and `9:30 pm` all work in a 24-hour field. A 12-hour field accepts `9 pm`,
  `930p`, `9:30 PM` and 24-hour times that leave no doubt, such as `21:30` or `00:15`. For `9:30` or
  `09:30` it asks for AM or PM instead of guessing. `value` is then the text followed by ` --`.
- Set `format="12"` or `format="24"` in React, `timeFormat` on `LanguageProvider`, or
  `data-s2g-time-format="24"` on the input or any element around it in HTML to fix the hours for
  everyone. Leave out `placeholder` so that it matches.

## Picker language

Pass a partial `TimePickerLabels` object as `pickerLabels` in React or as the fifth argument
to `connectTimeField(input, trigger, panel, onEdit, pickerLabels)`. Use `undefined` for
`onEdit` if unused. Name the trigger separately with `pickerLabel` or `aria-label`.

- `hours`, `minutes`, `seconds` and `milliseconds` label both the visible headings and their
  accessible groups. Keep them short for narrow screens.
- `confirm(time, shown)` returns the full button text each time the selection changes. For example,
  `pickerLabels={{ confirm: (_, shown) => t('setTime', { time: shown }) }}` lets the translation
  place the time anywhere. `time` is the 24-hour string the button will apply, `shown` the same
  time as it appears in the field.
- `empty` replaces “No times available.” when every option is blocked. Omitted or blank
  labels keep the texts for the language.
- When the picker language differs from the surrounding form, include `lang` and `dir`
  in React's `pickerLabels` or set them directly on the HTML trigger and panel.

## Interaction and validation

- Type `9:30` or `9:30:15` for seconds. Arrow Up and Down step through valid times.
  An optional field can be empty. Use `readonly` for a fixed time or `disabled` to skip
  submission. Disable the clock button in both cases in plain HTML.
- Tap the clock or press Enter or Space on it. Tab through the columns and the Set button.
  Choose with a tap, Up, Down, Home or End. Only Set writes the time to the field.
  Escape, clicking outside or moving focus away keeps the original text.
- To suggest a time when opening an empty field, pass `getEmptyPickerTime` in React or as
  the seventh argument to `connectTimeField`. Return a 24-hour time or `undefined` for the
  usual starting point. The picker selects the nearest available time and preserves partial
  edits. [TimeRangeField](time-range-field.md) uses this to suggest a matching start or end.
- Pass `getPickerPreview(time, shown)` in React or as the eighth argument to `connectTimeField` to
  describe the proposed time when the picker opens and as the selection changes. Return a
  short status message or an empty string to clear it. Keep field updates in the change handler.
- Inclusive `min` and `max` can span midnight. Set `step` in seconds (default 60) from
  `min`, otherwise the initial value or midnight. Use `step="any"` to remove the step limit.
  The panel adds seconds or milliseconds when needed.
- Use `disabledTimes` in React or space-separated entries in `data-s2g-disabled-times` in HTML.
  A single time blocks that exact instant. A range includes its start and excludes its end,
  so `12:00-13:00` leaves 13:00 available. Ranges can overlap or cross midnight.
  The picker strikes through options with no available times.
  Typing a blocked time keeps the text visible and prevents valid submission.
- To explain a blocked option, pass `disabledReason(block)` in React or as the ninth argument
  to `connectTimeField`. Return a short localized reason for the original `disabledTimes` entry,
  such as `12:00-13:00`. A column option needs the same nonblank reason for every block that
  covers a step within its bounds. Otherwise the picker skips it during keyboard navigation.
  Hover, tap or move focus with the arrow keys to read a reason. Screen readers get the same
  description. Inspecting a blocked option leaves the proposal, preview and input unchanged.
- Pass `validationMessages` in React or as the sixth argument to `connectTimeField`.
  Each `TimeValidationMessages` entry is optional. Use strings for `invalidFormat` and
  `unavailable`. Return complete messages from `missingPeriod(am, pm)`, `min(min, shown)`,
  `max(max, shown)`, `range(min, max, shownMin, shownMax)` and `step(seconds)`. `invalidFormat` can
  be a function of `(format, example)`. With both bounds set, `range` receives both 24-hour strings
  in their original order, including across midnight. The effective step can include fractions
  of a second. Missing or blank messages keep the texts for the language.
- Changing `validationMessages` preserves partial edits. In React, label and message objects can
  be created inline. An open picker stays open. For matching inline feedback in React, call
  `useTimeError(rules)(value)` with the same rules as the field, including `lang` and `format`
  when set, and the initial value as `stepBase`. In HTML, read `input.validationMessage`. The
  time field module also has `getTimeError(value, rules, validationMessages)` for checks outside a
  page. Give it `locale` or `format` for messages in that notation. The result is empty
  for valid or empty times. Handle required fields separately. A typed time shows the reason
  when every matching block returns the same nonblank text. Otherwise it uses `unavailable`.
- The helper checks the text with `setCustomValidity`. Use `validity.valid` and
  `validationMessage` on blur or submit. Time-specific native validity flags are unavailable.
  Pass the message as the FormField error. After programmatic changes in plain HTML, call
  `validateTime(input)` from the same module. It reuses the connected messages and reason
  callback. Override them with the third and fourth arguments respectively. To block submission
  for an additional constraint, pass a message as the second argument or use the React
  `validationError` prop. Time format,
  bounds, step and availability errors take precedence. Validate submitted times on the server too.
