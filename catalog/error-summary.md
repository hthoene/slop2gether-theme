# ErrorSummary

List validation errors above the fields after a failed submission. Load
`components/error-summary.css` with the base, [FormField](form-field.md) and control styles.

```html
<div data-s2g-theme="daylight">
  <form>
    <div class="s2g-error-summary" role="region" aria-labelledby="errors-title" tabindex="-1">
      <strong id="errors-title">Check 2 fields</strong>
      <ul>
        <li><a href="#project">Enter a project name.</a></li>
        <li><a href="#email">Enter a valid email address.</a></li>
      </ul>
    </div>
    <div class="s2g-form-field">
      <label for="project">Project name (required)</label>
      <input
        class="s2g-text-field"
        id="project"
        name="project"
        required
        aria-invalid="true"
        aria-describedby="project-error"
      />
      <div class="s2g-form-field-error" id="project-error">Enter a project name.</div>
    </div>
    <div class="s2g-form-field">
      <label for="email">Email (required)</label>
      <input
        class="s2g-text-field"
        id="email"
        name="email"
        type="email"
        value="team@"
        required
        aria-invalid="true"
        aria-describedby="email-error"
      />
      <div class="s2g-form-field-error" id="email-error">Enter a valid email address.</div>
    </div>
    <button class="s2g-button" type="submit">Save project</button>
  </form>
</div>
```

- **Errors** — Use one link per invalid control in form order. Name the field and the fix in
  each link. Repeat the message beside the field and point the link to the control's unique ID.
- **Heading navigation** — The title defaults to `<strong>`. To let screen reader users jump to
  the summary by heading, replace it with an `<h1>` through `<h6>` that fits the page hierarchy.
  Keep the same ID. In React, set `headingAs` to the matching tag, for example `headingAs="h2"`.
- **Focus** — After rendering each failed submission, call `focus()` on the summary. Its heading
  names the region. Tab and Shift+Tab move between links and Enter focuses the linked field.
  Keep targets mounted and enabled. Avoid moving focus as the user types.
- **Disabled links** — To pause field navigation, set `aria-disabled="true"` on the region and
  each link. In HTML, remove each `href`, add `role="link"` and `tabindex="0"`, and suppress
  activation handlers. Keep the messages readable and the focus outline visible.
- **Recovery** — Keep the form mounted and preserve all values. Remove resolved errors from
  both locations and remove the summary when no errors remain.
- **Layout** — Links wrap and use the theme's control height as a minimum. Set
  `--s2g-error-summary-padding` to adjust the inset locally. The decorative error icon uses
  `--s2g-danger` by default. Override `--s2g-notice-color` to change just the icon.

## React

```tsx
import { Disclosure, ErrorSummary, FormField, TextField } from '@slop2gether/react';

const errors = [
  {
    fieldId: 'project',
    fieldLabel: 'Project name',
    message: ['Use at least 3 characters.', 'Start with a letter.'],
  },
  { fieldId: 'email', fieldLabel: 'Email', message: 'This field is required.' },
];

export function ProjectFields() {
  return (
    <>
      <ErrorSummary heading="Check 2 fields" errors={errors} />
      <FormField label="Project name (required)" error={errors[0].message}>
        <TextField id="project" defaultValue="2a" required />
      </FormField>
      <Disclosure summary="Contact email">
        <FormField label="Email (required)" error={errors[1].message}>
          <TextField id="email" type="email" required />
        </FormField>
      </Disclosure>
    </>
  );
}
```

Supply the heading and a list of `FieldError` objects. Match each `fieldId` to the input's
explicit ID. Set `fieldLabel` to the visible field name when several errors share a message.
The label becomes part of the link text and accessible name. Pass just `message` to the field.
Omit `fieldLabel` when the message already identifies the field.

Pass a string or a readonly array of messages as `message`. Use the same array for the
[FormField](form-field.md) or [FormGroup](form-group.md) error. Each field gets one link,
even when several entries share a `fieldId`. Multiple messages appear as a list inside the
link. Empty strings, empty arrays and `null` are ignored. Count invalid fields in the heading
and omit the summary when all messages are resolved. The ref and native props target the region.

Set `aria-disabled={true}` or `aria-disabled="true"` on `ErrorSummary` to keep the links in the
Tab order while preventing clicks, taps and Enter from navigating, moving focus to a field or
opening hidden sections. Pass `false` or `"false"` to restore field navigation.

Activating an enabled link selects the enclosing [Tabs](tabs.md) panel, restores the previous split in
[ResizablePanels](resizable-panels.md) and opens any [Disclosure](disclosure.md) or native
`<details>` sections hiding the control. Focus moves to the field without changing the URL fragment.
For controlled tabs, update `value` in `onValueChange`.
Keep panels mounted so edits survive the switch. Load
`components/disclosure.css` for the styled section in this example. See the
[interactive form](../examples/gallery/error-summary.tsx) for validation and focus on submission.
