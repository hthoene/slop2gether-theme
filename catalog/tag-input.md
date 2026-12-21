# TagInput

Enter free-form tags individually or paste one per line. Use [MultiSelect](multi-select.md) for a fixed set of
choices. Load the full theme or `base.css` and `components/tag-input.css`, which includes the
text field, button and active filter styles.

## HTML

```html
<div data-s2g-theme="keynote">
  <label for="tag">Article tags</label>
  <fieldset class="s2g-tag-input">
    <div>
      <input id="tag" class="s2g-text-field" autocomplete="off" placeholder="New tag" />
      <button type="button" class="s2g-button" disabled>Add</button>
    </div>
    <div aria-live="polite">
      <ul class="s2g-active-filters" role="list" aria-label="Article tags">
        <li>
          <button type="button" aria-label="Remove Typography">
            <span>Typography</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
            </svg>
          </button>
        </li>
      </ul>
    </div>
    <input type="hidden" name="tags" value="Typography" />
  </fieldset>
</div>
```

Wire the controls in your application.

- Trim leading and trailing whitespace. Disable Add for empty text and exact duplicates.
  Keep spaces and commas inside a tag. Render user text with `textContent`.
- On Add or Enter, append the tag, clear the draft and focus the input. Prevent Enter from
  submitting the form. Leave Enter alone during input method composition.
- To support lists, intercept paste only when the plain text contains a line break.
  Trim each line and append new tags in order, skipping blank lines, exact duplicates and
  tags longer than `maxLength`. Preserve the draft and let the browser handle single-line paste.
- Tab to a tag and press Enter or Space, or tap anywhere on it to remove it. Follow
  [ActiveFilters](active-filters.md) to focus the next tag, the previous tag at the end,
  or the input when the list empties. Omit the empty list but keep its live region.
- Submit one hidden input per tag under the same name. Leave the draft unnamed.
  Disable the fieldset to prevent changes and exclude all tags from submission.

## React

```tsx
import { useState } from 'react';
import { FormField, TagInput } from '@slop2gether/react';

export function ArticleTags() {
  const [tags, setTags] = useState(['Typography']);
  return (
    <FormField
      label="Article tags"
      hint="Press Enter, tap Add or paste one tag per line. Select a tag to remove it."
    >
      <TagInput pasteLines name="tags" value={tags} onValueChange={setTags} placeholder="New tag" />
    </FormField>
  );
}
```

Enable `pasteLines` to append a multiline list in one `onValueChange` call. Commas stay
inside each tag. If no new tags remain, the callback does not run. By default, pasting
edits the draft only.

Pass unique, trimmed, nonempty strings in display order. Read committed tags with
`formData.getAll('tags')`. Reset the array and change the component key to discard a draft
when switching records. Add FormField styles if using the wrapper.

The ref, label, descriptions and `maxLength` target the input. Localize `addLabel`,
`tagsLabel` and `removeLabel={(tag) => ...}`. Apply `className` and `style` to the fieldset.
Use `--s2g-tag-input-gap` around the input and `--s2g-active-filters-gap` between tags.
