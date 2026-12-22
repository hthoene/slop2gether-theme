# TimeRangeField

Pair two [TimeField](time-field.md) controls for a shift or opening hours. Both use
the notation of the language and have their own themed clock picker. Load the base and
`components/time-range-field.css`, which includes TimeField, FormField and FormGroup.

## HTML

Use unique IDs for each instance. Set `allowOvernight` to `true` for shifts across midnight.

```html
<div data-s2g-theme="daylight" lang="en-GB">
  <fieldset class="s2g-form-group s2g-time-range-field">
    <legend>Support shift</legend>
    <div class="s2g-time-range-inputs">
      <div class="s2g-form-field">
        <label for="from">Start time</label>
        <div class="s2g-time-control">
          <input
            class="s2g-text-field s2g-time-field"
            id="from"
            name="from"
            type="text"
            dir="ltr"
            autocomplete="off"
            data-s2g-disabled-times="22:30 23:00-01:00"
            value="22:00"
          />
          <button
            type="button"
            class="s2g-button"
            id="start-clock"
            aria-label="Choose start time"
            popovertarget="start-times"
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
            id="start-times"
            popover="auto"
            role="group"
            aria-labelledby="start-clock"
          ></div>
        </div>
      </div>
      <div class="s2g-form-field">
        <label for="to">End time</label>
        <div class="s2g-time-control">
          <input
            class="s2g-text-field s2g-time-field"
            id="to"
            name="to"
            type="text"
            dir="ltr"
            autocomplete="off"
            data-s2g-disabled-times="22:30 23:00-01:00"
            value="06:00"
            aria-describedby="shift-message"
          />
          <button
            type="button"
            class="s2g-button"
            id="end-clock"
            aria-label="Choose end time"
            popovertarget="end-times"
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
            id="end-times"
            popover="auto"
            role="group"
            aria-labelledby="end-clock"
          ></div>
        </div>
      </div>
    </div>
    <div id="shift-message" aria-live="polite" aria-atomic="true"></div>
  </fieldset>
</div>
<script type="module">
  import {
    connectTimeField,
    getTimeRangeDetails,
    getTimeRangeSuggestion,
    validateTime,
  } from '@slop2gether/theme/components/time-field.mjs';

  const allowOvernight = true;
  const minMinutes = 240;
  const maxMinutes = 480;
  const start = document.querySelector('#from');
  const end = document.querySelector('#to');
  const message = document.querySelector('#shift-message');
  function readRange() {
    return {
      start: start.value,
      end: end.value,
      stepBase: { start: start.defaultValue, end: end.defaultValue },
      disabledTimes: start.dataset.s2gDisabledTimes.split(' '),
      allowOvernight,
      minMinutes,
      maxMinutes,
    };
  }
  for (const [field, id] of [
    [start, 'start'],
    [end, 'end'],
  ]) {
    connectTimeField(
      field,
      document.querySelector(`#${id}-clock`),
      document.querySelector(`#${id}-times`),
      undefined,
      undefined,
      undefined,
      () => getTimeRangeSuggestion(readRange()),
      (time) => {
        const proposal = getTimeRangeDetails({ ...readRange(), [id]: time });
        return proposal.durationMs === null ? '' : describe(proposal);
      },
    );
  }

  function describe({ state, durationMs }) {
    const hint = state === 'overnight' ? 'Ends the next day.' : '';
    const duration = durationMs === null ? '' : `Duration: ${durationMs / 60000} min`;
    return [hint, duration].filter(Boolean).join(' ');
  }

  function checkRange() {
    const details = getTimeRangeDetails(readRange());
    const { state } = details;
    let error = '';
    if (state === 'orderError') error = 'Choose an end time at or after the start time.';
    if (state === 'tooShort') error = 'Choose a shift of at least 4 hours.';
    if (state === 'tooLong') error = 'Choose a shift of 8 hours or less.';
    if (state === 'disabledTime') error = 'This shift includes unavailable time.';
    message.className = error ? 's2g-form-field-error' : 's2g-form-field-hint';
    message.textContent = error || describe(details);
    end.setAttribute('aria-invalid', String(Boolean(error)));
    validateTime(end, error);
  }
  start.addEventListener('input', checkRange);
  end.addEventListener('input', checkRange);
  end.form?.addEventListener('reset', () => setTimeout(checkRange));
  checkRange();
</script>
```

## React

```tsx
import { useState } from 'react';
import { TimeRangeField } from '@slop2gether/react/time-range-field';

export function SupportShift() {
  const [range, setRange] = useState({ start: '22:00', end: '06:00' });

  return (
    <TimeRangeField
      legend="Support shift"
      startName="from"
      endName="to"
      value={range}
      onValueChange={setRange}
      clearLabel="Clear times"
      presets={[
        { label: 'Day', start: '09:00', end: '17:00' },
        { label: 'Overnight', start: '22:00', end: '06:00' },
        {
          label: '2-hour cover',
          start: '12:00',
          end: '14:00',
          disabledReason: 'Minimum 4 hours',
        },
      ]}
      disabledTimes={['22:30', '23:00-01:00']}
      disabledReason={(block) => (block === '22:30' ? 'Shift handover' : 'Night break')}
      allowOvernight
      duration
      previewMinuteLimits
      minMinutes={240}
      minMinutesError="Choose a shift of at least 4 hours."
      maxMinutes={480}
      maxMinutesError="Choose a shift of 8 hours or less."
    />
  );
}
```

- Both inputs show and read times in the notation of the language and report 24-hour time. Set
  `format` or `timeFormat` on `LanguageProvider` for your own. See [Time format](time-field.md#time-format).
- Store both strings in `TimeRange` on every change, including partial edits. Only complete times
  are compared. Equal times count as zero minutes. An earlier end time blocks form submission
  by default. With `allowOvernight`, it counts as the next day and shows a hint if the range is valid.
- With one valid time, the empty field's picker opens at the closest time that completes a
  valid range. For example, with a 22:00 start and a four-hour minimum, the picker suggests
  02:00 if overnight shifts are allowed and the break can be crossed. Only Set fills the field.
  If the other time is missing or invalid, or no range fits, the picker opens as usual.
  In HTML, call `getTimeRangeSuggestion` with the current range and the same rules as
  `getTimeRangeDetails`. It returns a time string or `undefined`.
- Pass optional `presets` as a list of `TimeRangePreset` objects with unique labels. Each button
  calls `onValueChange` once with both times and keeps both fields editable. The first matching
  available preset is marked current, even after typing or using a clock picker. Equivalent
  times such as `09:00` and `09:00:00` match. Omit the list or pass an empty array to hide it.
- Set `clearLabel` to show a button that clears both times, even without presets or with
  partial input. It calls `onValueChange({ start: '', end: '' })` once. The action is unavailable
  when both fields are empty, read-only or disabled. Required fields still block submission.
- Presets follow the same endpoint, step, overnight and duration rules as manual entries.
  Set a preset's `disabledReason` to a short localized explanation. It appears below the button
  as its accessible description only when range rules block that preset. Read-only mode alone
  does not show it. The text never affects availability.
- Enable `duration` to show elapsed time below the fields and preview it in either picker.
  The preview updates as you select a time and includes `overnightHint` for a next-day end.
  Only confirmation changes the field value and validation. Omit `duration` to hide both
  duration labels. Pass a function to localize the entire label, for example
  `duration={(ms) => t('shiftMinutes', { count: ms / 60000 })}` for whole-minute steps.
  Only complete ranges within the duration limits and with two available times on the step
  grid show a duration. The formatter receives exact milliseconds, including zero.
- For HTML, `getTimeRangeDetails` returns the same `state` as `getTimeRangeState` plus
  `durationMs` or `null` when no duration should be shown. Pass the same `min`, `max`, `step`
  and `disabledTimes` as both inputs and their initial values as `stepBase`.
- Set `minMinutes`, `maxMinutes` or both to positive integers for inclusive duration limits.
  Omit either limit to leave that side unrestricted. For the overnight shift above, starting at
  22:00 and ending at 02:00 or 06:00 meets the limits exactly. Ending at 01:45 is too short,
  and 06:15 is too long. Both errors appear on the end field and block submission while keeping
  both times editable. Use `minMinutesError` and `maxMinutesError` to translate the messages.
  Enable `previewMinuteLimits` to show these messages in either picker before confirmation,
  even with `duration` off. In HTML, check `proposal.state` for `tooShort` or `tooLong`
  in the preview callback and return the corresponding message.
- Pass [TimeField's `pickerLabels`](time-field.md#picker-language) once to translate the
  columns, confirmation and empty state in both pickers. In HTML, pass the same object
  as the fifth argument to both `connectTimeField` calls.
- Pass [TimeField](time-field.md#interaction-and-validation) `validationMessages` to translate
  format, bounds, step and availability errors on both inputs. In HTML pass the same messages
  as the sixth argument to both connections. Changing language keeps both drafts. For form
  validation, an end time error takes precedence over a custom range error.
- Set `startLabel`, `endLabel`, `startPickerLabel`, `endPickerLabel`, `orderError` and `overnightHint`
  to customize the text. The ref and `disabled` target the fieldset. The `form` ID, `required`,
  `min`, `max` and `step` (seconds) apply to both inputs. Mark required fields in the legend.
- Set `readOnly` or `aria-disabled="true"` to prevent typing, stepping, picker selection, preset
  changes and clearing. Both modes close any open picker without applying its selection. Both
  inputs stay focusable and submit under `startName` and `endName`. Switching modes preserves
  drafts, the duration and the overnight hint.
- `disabledTimes` applies to both endpoints. In HTML, set `data-s2g-disabled-times` on both inputs.
  Input arrow keys skip blocked times. Typing one keeps the draft and blocks submission.
  By default a shift can span a blocked period. Here 22:00 to 06:00 is valid, 22:30 and 23:00
  are blocked, and 01:00 is available again.
- Pass [TimeField’s `disabledReason(block)`](time-field.md) once to explain blocked options in
  both pickers and typed times in both fields. Each input describes its own error.
  A block across midnight keeps its original key (`23:00-01:00`) on both days.
  Hover, tap or focus an explained option without changing the suggested range or duration.
- Set `checkInteriorTimes` to reject shifts that cross a blocked instant or interval, including
  across midnight and between steps. This disables the Overnight preset above. Manual entries
  stay editable, with an error on the end field that blocks submission.
- With `checkInteriorTimes`, pass `rangeConflict` to preview the first blocked time in either
  picker, for example `rangeConflict={(_, reason, shown) => [shown, reason ?? 'Blocked'].join(' · ')}`.
  It receives the same time, optional reason and time as shown in the field as `disabledTimeError` below, even when
  `duration` is off. A conflict replaces the duration. Return an empty string to stay silent.
  Only Set changes the values and validation. In HTML, format `proposal.disabledTime` and
  `proposal.disabledReason` in the preview callback before checking `durationMs`.
- Pass a fixed message or a formatter to `disabledTimeError`, for example
  `disabledTimeError={(_, reason, shown) => [shown, reason ?? 'Unavailable'].join(' · ')}`.
  The first blocked time is counted from the start, so 22:30 comes before the night break
  in the example above. Seconds and milliseconds appear when needed. The reason is undefined
  unless all blocks covering that instant share the same nonblank `disabledReason` text.
  A blank formatter result falls back to the default error.
- In HTML, pass `checkInteriorTimes: true` and an optional `disabledReason` function to
  `getTimeRangeDetails`. On an interior conflict it returns the `disabledTime` state, a null
  duration, the first blocked time in `disabledTime` and the shared reason in `disabledReason`.
- Tab between inputs and clock buttons. Use Up and Down to step, Set to apply a picker choice
  and Escape to dismiss it. See [TimeField](time-field.md) for formats and step rules.
- Adjust `--s2g-time-range-gap` and `--s2g-time-range-min-width` on the group to tune spacing
  and when the fields stack. Try the [gallery example](../examples/gallery/TimeRangeField.example.tsx).
