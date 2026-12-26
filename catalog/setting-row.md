# SettingRow

Use one row per preference in a settings panel. For a form with the label above each field, use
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
- **Status** — Say what changed beside the label, such as “was 100” with an Undo button. Put
  `.s2g-setting-row-status` after the label, never inside it, and add its ID last to
  `aria-describedby`. A [Button](button.md) in it looks like a link and stays in the line of text.
  When Undo removes the status, move the focus to the control. Below a row width of 30em the
  status stands below the text. Keep it in place and empty to hold that line free.
- **Error** — Explain in `.s2g-form-field-error` below the row what is wrong and how to fix it. Add
  its ID after the description's and set `aria-invalid="true"` on the control. Remove all three
  together. The label and the control stay in place while rows below move down by the error. For
  rows checked during editing, keep an empty `div.s2g-form-field-error` in place to hold one line
  free. Use `ul.s2g-form-field-error` with one `li` per message for several errors.
- Below a row width of 20em, the control moves below the text. In wider rows, set
  `--s2g-setting-control-max-width` locally to adjust the control's width limit (default 45%).
- **Numbers** — A [NumberField](number-field.md) has the same width in every row, with and without a
  unit or step buttons, so numbers line up. The default fits units such as “blocks” (14.5rem, or
  15.5rem for touch). For longer units or values, set `--s2g-setting-number-width` on an element
  around all rows. The width limit above still applies. Where it leaves too little space, the
  buttons move below the field.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-setting-row">
    <div class="s2g-setting-row-text">
      <label for="loans">Loans per member</label>
      <div class="s2g-setting-row-status" id="loans-status">
        was 5 · <button class="s2g-button" type="button">Undo</button>
      </div>
      <div class="s2g-form-field-hint" id="loans-help">Counts books and films together.</div>
    </div>
    <div class="s2g-setting-row-control">
      <input
        class="s2g-text-field"
        id="loans"
        name="loans"
        inputmode="numeric"
        value="40"
        aria-invalid="true"
        aria-describedby="loans-help loans-error loans-status"
      />
    </div>
    <div class="s2g-form-field-error" id="loans-error">Choose between 1 and 20 loans.</div>
  </div>
</div>
```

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

Pass a single child that forwards `id`, `aria-describedby` and `aria-invalid` to its control.
SettingRow keeps the child's ID or generates one and preserves existing description references. Put control
attributes, handlers and the control ref on the child. Extra props and the row ref target the
outer div.

```tsx
import { Button, NumberField, SettingRow } from '@slop2gether/react';

type LoanLimitProps = { value: string; saved: string; onChange: (value: string) => void };

export function LoanLimit({ value, saved, onChange }: LoanLimitProps) {
  const valid = Number(value) >= 1 && Number(value) <= 20;
  return (
    <SettingRow
      label="Loans per member"
      description={
        <>
          Counts books and films <strong>together</strong>.
        </>
      }
      status={
        value === saved ? (
          ''
        ) : (
          <>
            was {saved} · <Button onClick={() => onChange(saved)}>Undo</Button>
          </>
        )
      }
      error={valid ? '' : 'Choose between 1 and 20 loans.'}
    >
      <NumberField
        min={1}
        max={20}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </SettingRow>
  );
}
```

`description` and `status` accept text or elements. Both are read with the control and stay outside
the label, so links and buttons in them work on their own. If the status disappears while its button
has the focus, the focus moves to the control. An empty string for `status` keeps its line free in
narrow rows, so nothing moves when it appears.

`error` takes a string or an array of strings, as in FormField. An empty string shows no error but
keeps one line free, so a message that appears moves nothing. With `undefined`, `null` or an empty
array the row takes no extra space. A message the child already receives in its own `error` prop
is not repeated. Some controls report their own problems, such as the format in
[ColorField](color-field.md). Leave those to the control and use `error` for the rules of your project.
