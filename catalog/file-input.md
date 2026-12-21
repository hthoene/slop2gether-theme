# FileInput

Use a native file picker with an optional drop zone and a list of selected filenames.
Load `components/file-input.css` and [FormField](form-field.md) styles with the base.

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

## Drop zone

For a larger target, insert the prompt between the input and the list in the example above.
The transparent input covers the whole prompt. Clicking or tapping anywhere on it opens the
picker. The browser handles file drops, updates `input.files` and fires the same change event.
Keep the prompt free of links and buttons. Give each prompt a unique ID.

```js
const dropLabel = document.createElement('span');
dropLabel.className = 's2g-file-drop';
dropLabel.id = 'attachments-drop';
dropLabel.textContent = 'Drop files here or choose files';
picker.after(dropLabel);
picker.setAttribute('aria-describedby', 'attachments-drop types');
picker.addEventListener('dragenter', (event) => {
  if (event.dataTransfer.types.includes('Files')) picker.dataset.dragging = '';
});
for (const type of ['dragleave', 'drop']) {
  picker.addEventListener(type, () => delete picker.dataset.dragging);
}
```

Leave the native drop action enabled. Each new selection replaces the previous one.
Use an optional decorative SVG with `aria-hidden="true"` before the prompt text.

## React

```tsx
import { FileInput, FormField } from '@slop2gether/react';

export function Attachments() {
  return (
    <FormField label="Attachments" hint="Choose one or more PDF files.">
      <FileInput
        name="attachments"
        multiple
        accept=".pdf,application/pdf"
        dropLabel="Drop PDFs here or choose files"
      />
    </FormField>
  );
}
```

Set `dropLabel` to a localized instruction to enable the drop zone. Omit it for the compact
picker. FileInput manages the list. Native props, handlers and the ref target the input. Read
`event.currentTarget.files` in `onChange`. Keep the input uncontrolled and mounted across view
changes. Use a native form reset to clear both the files and their names. If clearing just the
input through its ref, set its value to an empty string and dispatch a bubbling `change` event.
