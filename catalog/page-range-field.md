# PageRangeField

Select individual pages or slides and inclusive ranges. Apply the selection to the source
document before grouping items into sheets with [PrintPreview](print-preview.md).

## HTML

Load `base.css` and `components/page-range-field.css`. Keep the text keyboard available for
commas and dashes. Include the available numbers in the visible label.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field s2g-page-range-field">
    <label for="proof">Proof pages (1–12)</label>
    <input
      class="s2g-text-field"
      id="proof"
      type="text"
      dir="ltr"
      value="1, 3–5"
      spellcheck="false"
    />
  </div>
</div>
```

Validate the entire value on input. For invalid text, set `aria-invalid="true"` and point
`aria-describedby` to a sibling `.s2g-form-field-error` with a correction as in
[FormField](form-field.md). Clear the output and block printing until the selection is valid.

## React

```tsx
import { useState } from 'react';
import { PageRangeField, parsePageRange } from '@slop2gether/react/page-range-field';

export function Proofs({ pages }: { pages: string[] }) {
  const [value, setValue] = useState('1');
  const selection = parsePageRange(value, pages.length);
  const selected = pages.filter((_, index) => selection.includes(index + 1));
  return (
    <>
      <PageRangeField
        label={`Proof pages (1–${pages.length})`}
        count={pages.length}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <output>{selected.length} selected</output>
    </>
  );
}
```

Pass a positive integer `count` and keep the raw `value` in state. The field shows errors
inline. Native input attributes and the ref target the text input. Use `parsePageRange(value, count)`
to gate submission and filter the source once in document order, even for overlapping entries.
Its `includes` predicate accepts one-based numbers. Separate entries with commas and use a
hyphen, en dash or em dash for ascending ranges. Spaces around separators are optional.
On empty, malformed, descending or out-of-bounds input, `error` contains a message and
`includes` always returns false. On success `error` is null. Translate the messages with `labels`
from `pageRangeFieldTexts`, and pass the same texts as the third argument of `parsePageRange`.
