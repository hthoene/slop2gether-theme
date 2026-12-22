# ColumnMapping

Match incoming columns to named destination fields. Keep the source file local when possible.
Show example values below each [Select](select.md) or update a [DataTable](data-table.md)
preview as the mapping changes. Check every row before enabling a separate import action.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-column-mapping">
    <legend>Match sawmill columns to the cut list</legend>
    <div class="s2g-form-field">
      <label for="wood">Species</label>
      <select class="s2g-select" id="wood" name="wood" required>
        <option value="">Choose a column</option>
        <option value="a" selected>Timber</option>
        <option value="b">Length (mm)</option>
      </select>
    </div>
    <div class="s2g-form-field">
      <label for="size">Board length (mm)</label>
      <select class="s2g-select" id="size" name="size" required>
        <option value="">Choose a column</option>
        <option value="a">Timber</option>
        <option value="b" selected>Length (mm)</option>
      </select>
    </div>
  </fieldset>
</div>
<script type="module">
  import { connectSelect } from '@slop2gether/theme/components/select.mjs';

  document.querySelectorAll('.s2g-column-mapping select').forEach((select) => {
    connectSelect(select, { ignoreAccents: true });
  });
</script>
```

- Give each destination a unique name. Use stable nonempty source values even when headers
  repeat. Distinguish duplicate labels with column numbers. Reserve the empty string for no match.
- Keep selections editable. Tab between fields, type to search or open with Space and choose
  with the arrows and Enter. Escape dismisses the list. Click or tap to choose directly.
- Let the application suggest matches and decide whether a source can be reused. Associate
  errors with their [FormField](form-field.md) and preserve other selections on failure.
- Set `--s2g-column-mapping-min` to change the preferred minimum width per field (default
  `10rem`). Fields stack as space runs out. The component stylesheet includes both controls.

## React

```tsx
import { useState } from 'react';
import { ColumnMapping } from '@slop2gether/react';

function BoardColumns() {
  const [values, setValues] = useState<Record<string, string>>({ wood: 'a', size: 'b' });
  return (
    <ColumnMapping
      label="Match sawmill columns to the cut list"
      columns={[
        { value: 'a', label: 'Timber' },
        { value: 'b', label: 'Length (mm)' },
      ]}
      fields={[
        { name: 'wood', label: 'Species', value: values.wood, required: true },
        { name: 'size', label: 'Board length (mm)', value: values.size, required: true },
      ]}
      onMappingChange={(name, value) => setValues({ ...values, [name]: value })}
    />
  );
}
```

Provide the current `value` and optional `hint` or `error` for each field. Update the named
field in `onMappingChange`. Localize `placeholder` (default “Choose a column”) and all labels.
