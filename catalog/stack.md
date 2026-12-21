# Stack

Use a column for related fields and a wrapping row for actions of different widths.
For equal-width columns, use [ResponsiveGrid](responsive-grid.md).

```html
<div data-s2g-theme="daylight">
  <form>
    <div class="s2g-stack">
      <div class="s2g-form-field">
        <label for="title">Workshop title</label>
        <input class="s2g-text-field" id="title" name="title" required />
      </div>
      <div class="s2g-stack" data-direction="row" data-gap="small" data-justify="end">
        <button class="s2g-button" type="reset">Reset fields</button>
        <button class="s2g-button" type="submit" data-variant="primary">Save workshop</button>
      </div>
    </div>
  </form>
</div>
```

Keep each label and control together in one [FormField](form-field.md). Spacing applies
between direct children. Avoid additional margins on those children. Rows wrap in source
order, so keyboard focus follows the reading order. The stack adds no tab stops or keys.

## Local layout

| HTML attribute   | React prop  | Values and defaults                                                                |
| ---------------- | ----------- | ---------------------------------------------------------------------------------- |
| `data-direction` | `direction` | `column` (default) or `row`                                                        |
| `data-gap`       | `gap`       | `small`, `medium` (default), `large` use spacing tokens 2, 4 and 6                 |
| `data-align`     | `align`     | Cross axis with `start`, `center` (row default), `end`, `stretch` (column default) |
| `data-justify`   | `justify`   | Main axis with `start` (default), `center`, `end`, `space-between`                 |

For a custom gap, set `--s2g-stack-gap: var(--s2g-space-3)` directly on the stack.
Each nested stack starts with its own defaults. Use `justify="end"` on a row to keep
actions at the inline end of each line in either writing direction.

## React

`Stack` forwards native attributes and its ref to the wrapping `div`.

```tsx
import { Button, FormField, Stack, TextField } from '@slop2gether/react';

<form>
  <Stack>
    <FormField label="Workshop title">
      <TextField name="title" required />
    </FormField>
    <Stack direction="row" gap="small" justify="end">
      <Button type="reset">Reset fields</Button>
      <Button type="submit" variant="primary">
        Save workshop
      </Button>
    </Stack>
  </Stack>
</form>;
```

For standalone use, load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/stack.css` plus the styles for the children.
