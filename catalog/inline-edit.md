# InlineEdit

Use for a single text value with explicit save and cancel actions. Load the base and
`components/inline-edit.css`, which includes [Button](button.md), [FormField](form-field.md),
[TextField](text-field.md) and [Textarea](textarea.md). Adjust `--s2g-inline-edit-gap` locally
for spacing between the label, saved value and actions.

## Saved value

```html
<div data-s2g-theme="keynote">
  <div class="s2g-inline-edit" role="group" aria-label="Team name">
    <strong>Team name</strong>
    <div>
      <span id="team-name">Garden Club</span>
      <button class="s2g-button" type="button" aria-describedby="team-name">Edit</button>
    </div>
  </div>
</div>
```

For an empty saved string, you can show a localized message in the same span and set
`data-empty="true"` on it. Keep the span as the description of Edit. Remove the attribute
when showing a value and always start editing from the saved string.

## Editing

On Edit, replace the contents of the group, copy the saved value into the input and focus it.
Use unique IDs. This example shows a failed attempt. Omit the error message, its description ID
and `aria-invalid` until validation fails.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-inline-edit" role="group" aria-label="Team name">
    <div class="s2g-form-field" aria-live="polite">
      <label for="team-draft">Team name</label>
      <input
        class="s2g-text-field"
        id="team-draft"
        value="Ga"
        maxlength="24"
        aria-invalid="true"
        aria-describedby="team-hint team-error team-count"
      />
      <span class="s2g-character-count" id="team-count">
        <span dir="auto" aria-live="off">22 characters left</span>
        <span role="status" dir="auto"></span>
      </span>
      <div class="s2g-form-field-hint" id="team-hint">Use at least three characters.</div>
      <div class="s2g-form-field-error" id="team-error">Enter a longer team name.</div>
    </div>
    <div>
      <button class="s2g-button" type="button" data-variant="primary">Save</button>
      <button class="s2g-button" type="button">Cancel</button>
    </div>
  </div>
</div>
```

- **Save** — Validate on Save or Enter in the input. Prevent the surrounding form from submitting.
  Keep the draft and focus the field on failure. Replace the saved value only after success.
- **Cancel** — Cancel or Escape anywhere in the editor discards the draft. Consume Escape so
  an enclosing dialog stays open. Ignore shortcuts during text composition.
- **Focus** — Allow Tab to leave without saving or discarding. After saving or canceling,
  restore the saved view and focus Edit.
- **Temporary save restriction** — Disable Save and consume its shortcuts. Show the reason
  beside the actions in a polite live region. Include its ID in `aria-describedby` on both the
  field and Save. Keep typing, Cancel and Escape available.
- **Read only** — Disable Edit for saved values. For open drafts, set `readonly` on the input
  or textarea so users can focus and copy the text. Disable Save and Cancel and consume their
  shortcuts without changing the draft.
- **Focusable lock** — Set `aria-disabled="true"` on the group, field and buttons. Make the field
  read-only and block clicks and shortcuts. Keep the controls in the tab order and the draft intact.

For either editor, set `maxlength` on the input or textarea to limit typing. To show the
remaining space, follow the [TextField counter instructions](text-field.md#optional-character-count).
Keep `aria-live="off"` on the positive count so the field’s live region only announces errors
and limit messages as you type.

## Multiline text

Set `data-multiline="true"` on the group to place Edit below the saved paragraphs. While editing,
replace the input with a textarea. Keep Enter for new lines. In the textarea, handle Ctrl+Enter
and Cmd+Enter like Save, including validation. Prevent the shortcut from inserting a line break.
Assign the draft to `textarea.value` and render the saved string with `textContent` in the same
span as above. The span preserves line breaks and spaces.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-inline-edit" data-multiline="true" role="group" aria-label="Description">
    <div class="s2g-form-field" aria-live="polite">
      <label for="description">Description</label>
      <textarea
        class="s2g-textarea"
        id="description"
        data-auto-grow="true"
        rows="4"
        aria-describedby="description-hint"
      ></textarea>
      <div class="s2g-form-field-hint" id="description-hint">
        Press Enter for a new line. Save with Ctrl+Enter or Cmd+Enter.
      </div>
    </div>
    <div>
      <button class="s2g-button" type="button" data-variant="primary">Save</button>
      <button class="s2g-button" type="button">Cancel</button>
    </div>
  </div>
</div>
```

## React

Pass `multiline` for an auto-growing textarea. Validate a trimmed copy if needed and save the
original draft. Omit `multiline` for a single line where Enter saves.

```tsx
import { useState } from 'react';
import { InlineEdit } from '@slop2gether/react/inline-edit';

export function Description() {
  const [value, setValue] = useState('');
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <InlineEdit
      multiline
      maxLength={120}
      characterCount
      label="Description"
      emptyLabel="No description"
      hint="Press Enter for a new line. Save with Ctrl+Enter or Cmd+Enter."
      value={value}
      draft={draft}
      onDraftChange={setDraft}
      onSave={(next) => {
        setValue(next);
        setDraft(null);
      }}
    />
  );
}
```

Use `maxLength` alone for a native limit. Add `characterCount` to show the remaining space
only while editing. For localized messages, pass a function that receives the number of
remaining UTF-16 code units. A negative count indicates an overlong draft. Validate such
drafts on save because setting a limit preserves existing text.

`draft={null}` shows the saved value. Every string, including an empty one, keeps the editor open.
Pass a localized `emptyLabel` to display and describe Edit when the saved value is `''`.
The label never enters the draft or callbacks. Whitespace in a saved value is preserved.

Toggle `readOnly` without changing `draft` to pause editing and resume with the same text.
Use `aria-disabled={true}` or `aria-disabled="true"` to keep the buttons focusable while locked.
`onDraftChange` receives the saved value on Edit, each input change and `null` on cancellation.
Keep this state above views that unmount. For remote saves, set `saving` while pending to lock
the draft and actions. On failure, clear `saving`, set `error` and leave both values untouched.

Pass a localized `saveDisabledReason` such as “Connection lost. Reconnect to save.” to block
`onSave` while keeping the draft editable. Clear the reason to allow saving the same draft.
Blank strings have no effect. The reason is hidden in the saved view and while `readOnly`,
`aria-disabled="true"` or `saving` locks both actions.

Localize `editLabel`, `saveLabel`, `cancelLabel` and the optional `hint`. The ref and native
attributes target the group.
