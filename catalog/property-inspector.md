# PropertyInspector

Edit shared properties without leaving the workspace. Keep the selection visible and name its
scope above the editable groups. Load the base and `property-inspector.css` to include the field,
group, text, checkbox and select styles.

## HTML

```html
<div data-s2g-theme="keynote">
  <aside class="s2g-property-inspector" aria-label="Properties">
    <div role="status">2 spines selected</div>
    <fieldset class="s2g-form-group">
      <legend>Spine text</legend>
      <div class="s2g-form-field" data-mixed>
        <label for="book-title">Title</label>
        <input
          class="s2g-text-field"
          id="book-title"
          placeholder="Mixed"
          aria-describedby="mixed-title"
        />
        <span id="mixed-title" hidden>Mixed</span>
      </div>
      <div class="s2g-form-field">
        <label for="book-series">Series</label>
        <input class="s2g-text-field" id="book-series" value="Tidewater Library" />
      </div>
    </fieldset>
  </aside>
</div>
```

Compare values on every selection change. For different values, mark the row with `data-mixed`.
Use a placeholder and accessible description for text, a hidden disabled selected option for
[Select](select.md) or the `indeterminate` DOM property for [Checkbox](checkbox.md). Connect
the themed picker as described in Select. Clear mixed indicators when values agree. Update only
the edited property on input or change. Submitting the whole panel would overwrite untouched values.

## React

```tsx
import { useState } from 'react';
import { FormGroup } from '@slop2gether/react/form-group';
import { InspectorField, PropertyInspector } from '@slop2gether/react/property-inspector';

export function SpineProperties({ selected }: { selected: readonly number[] }) {
  const [books, setBooks] = useState([
    { id: 1, title: 'The Salt Road', series: 'Tidewater Library' },
    { id: 2, title: 'Harbour Lights', series: 'Tidewater Library' },
  ]);
  const selection = books.filter((book) => selected.includes(book.id));

  return (
    <PropertyInspector
      summary={selection.length ? `${selection.length} selected` : 'Select a spine'}
    >
      {selection.length > 0 && (
        <FormGroup legend="Spine text">
          {(['title', 'series'] as const).map((key) => (
            <InspectorField
              key={key}
              label={key === 'title' ? 'Title' : 'Series'}
              values={selection.map((book) => book[key])}
              onValueChange={(value) =>
                setBooks((current) =>
                  current.map((book) =>
                    selected.includes(book.id) ? { ...book, [key]: value } : book,
                  ),
                )
              }
            />
          ))}
        </FormGroup>
      )}
    </PropertyInspector>
  );
}
```

- Keep the selected IDs and edits in the application. Render only fields that apply to every
  selected object. Empty `values` hides the field. Supply a localized `summary`, `aria-label`
  and `mixedLabel` as needed. A shared empty string remains blank.
- Use strings for text (default) or `type="select"` with `options` containing unique nonempty
  `value` strings and visible `label` strings. For `type="checkbox"` use booleans. Space on a
  mixed checkbox checks all selected objects. Tab follows field order. Escape cancels an open menu.
- Use `disabled`, `hint` and `error` on individual rows. For other controls place a
  [FormField](form-field.md) inside the [FormGroup](form-group.md) and handle mixed values there.
- Allow the panel to wrap below the workspace on phones. Below 16rem of panel width, labels
  move above text and select fields. Adjust `--s2g-inspector-label-width` and
  `--s2g-inspector-padding` locally. Keep a definite width or flex basis for the panel.
