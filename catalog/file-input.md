# FileInput

Use a native file picker with a list of the selected filenames. Load `components/file-input.css`
and [FormField](form-field.md) styles with the base.

```html
<div data-s2g-theme="daylight">
  <form>
    <div class="s2g-form-field">
      <label for="attachments">Attachments</label>
      <div class="s2g-file-input">
        <input id="attachments" name="attachments" type="file" multiple aria-describedby="types" />
      </div>
      <div class="s2g-form-field-hint" id="types">Choose one or more files.</div>
    </div>
  </form>
</div>
<script>
  const picker = document.getElementById('attachments');
  const names = document.createElement('ul');
  picker.after(names);
  function showNames() {
    names.replaceChildren(
      ...Array.from(picker.files, (file) => {
        const item = document.createElement('li');
        const name = document.createElement('bdi');
        name.textContent = file.name;
        item.append(name);
        return item;
      }),
    );
  }
  picker.addEventListener('change', showNames);
  picker.form.addEventListener('reset', () => setTimeout(showNames, 0));
</script>
```

- **Selection** — Omit `multiple` for one file. Use `accept` to suggest formats, describe them in
  the hint and validate files before processing. Selection alone does not upload anything.
- **Keyboard** — Tab to the input and press Space or Enter to open the system picker. Keep the
  visible label linked to the input. The browser supplies the button text and selection status.
- **Layout** — Adding the adjacent list gives the native button the full width. Render each
  `File.name` as isolated text so long names wrap and mixed text directions stay separate.
  Without the script, the browser shows its standard selection summary.
- **States** — Use `disabled` to prevent changes. For required files, set `required` and mark
  the label accordingly. Provide a specific FormField error and retain the selection on failure.

## React

```tsx
import { FileInput, FormField } from '@slop2gether/react';

export function Attachments() {
  return (
    <FormField label="Attachments" hint="Choose one or more PDF files.">
      <FileInput name="attachments" multiple accept=".pdf,application/pdf" />
    </FormField>
  );
}
```

FileInput manages the list. Native props, handlers and the ref target the input. Read
`event.currentTarget.files` in `onChange`. Keep the input uncontrolled and mounted across view
changes. Use a native form reset to clear both the files and their names. If clearing just the
input through its ref, set its value to an empty string and dispatch a bubbling `change` event.
