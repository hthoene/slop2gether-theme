# FormSaveBar

Keep a form's save status and actions together below its fields. Load the base and
`components/form-save-bar.css`, which includes [Button](button.md). Load
[text field styles](text-field.md) separately for this example.

```html
<div data-s2g-theme="keynote">
  <form id="event" class="s2g-form-save-fields">
    <label>Venue <input class="s2g-text-field" name="venue" value="Riverside Park" /></label>
  </form>
  <div class="s2g-form-save-bar" data-state="unsaved">
    <span role="status">Unsaved changes</span>
    <div>
      <button class="s2g-button" type="button">Discard</button>
      <button class="s2g-button" type="submit" form="event" data-variant="primary">Save</button>
    </div>
  </div>
</div>
```

Keep the bar in normal flow. For long forms, the optional `.s2g-form-save-fields`
wrapper scrolls independently and leaves space for focus rings. Set
`--s2g-form-save-fields-height` to cap its height in a panel. Adjust
`--s2g-form-save-gap` between status and actions. Leave room for both to wrap.

## Behavior

Keep the status node mounted and update its text with `data-state` on the bar.

- **saved** — Disable both actions while the draft matches the last successful save.
- **unsaved** — Enable both actions. Tab moves through Discard and Save. Enter in a text
  input submits the form. Handle Save in the form's submit handler so validation still runs.
- **saving** — Guard against repeat submissions, lock edits and disable both buttons.
  Set `aria-busy="true"` on Save and keep its label so the spinner preserves its dimensions.
  Keep focus in the current field or return it to a field before disabling a focused button.
- **error** — Unlock the form, keep both the draft and saved snapshot, and describe the failure
  in the status. Allow another save. Clear the error on edit, retry or discard.

If saving is temporarily unavailable with pending edits, keep editing and Discard enabled.
Append the reason to the status, give the reason a unique ID and reference it with
`aria-describedby` on the disabled Save button. Guard the submit handler with the same
condition so Enter and programmatic submissions cannot save the draft.

Only replace the snapshot on success. Discard restores that snapshot, including earlier
successful edits. It never submits the form. Keep both values above views that unmount.

## React

```tsx
import { FormSaveBar } from '@slop2gether/react/form-save-bar';

<FormSaveBar
  form="event"
  dirty={draft !== saved}
  aria-disabled={locked || undefined}
  saving={saving}
  error={error}
  saveDisabledReason={offline ? 'Connection lost. Reconnect to save.' : undefined}
  onDiscard={() => {
    setDraft(saved);
    setError(null);
    field.current?.focus();
  }}
/>;
```

For a separate bar, pass the target form's unique ID as `form`. Only the Save button receives
this attribute, so the browser validates the linked form before calling its submit handler.
Omit `form` when the bar is inside the form. Other native attributes and the ref target the bar.

Pass a localized `saveDisabledReason` to block Save in the unsaved and error states.
The reason appears alongside the current message. Clear it to allow saving the same draft.
Blank reasons are ignored.

Set `aria-disabled="true"` on FormSaveBar to block both Save and Discard while keeping
otherwise enabled buttons focusable. This also blocks Enter in a field when Save is the
default submit button. Check the lock in the form's submit handler too, since other submit
buttons and programmatic submissions can bypass Save.

Compare individual fields for object drafts. Pass a localized error string on failure and
customize `savedLabel`, `unsavedLabel`, `savingLabel`, `discardLabel` and `saveLabel`.
