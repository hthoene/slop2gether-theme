# DescriptionList

Use a description list for the details of one record or a short list of rates or hours.
For comparisons across records, use a [DataTable](data-table.md).

```html
<div data-s2g-theme="daylight">
  <dl class="s2g-description-list">
    <div>
      <dt>Newsletter</dt>
      <dd>Studio notes</dd>
    </div>
    <div>
      <dt>Reply address</dt>
      <dd>studio-updates@newsletters.example.com</dd>
    </div>
  </dl>
</div>
```

- Group each term (`dt`) and its value (`dd`) in a direct `div` child. Use short, distinct
  labels. Explain a missing value with text such as “Not assigned” or omit the pair.
- The default layout aligns labels and values in two columns at list widths of 21em or more.
  Below that width, each label sits above its value. Long text wraps, including unbroken IDs.
- The list has no keyboard commands or tab stops. Links and buttons inside values retain
  their native keyboard behavior.

## Compact layout

Add `data-compact` to the `dl` or pass `compact` in React for opening hours, prices or other
short values. Values align at the end of each row. When a pair no longer fits, the value
moves to the next line. Long labels and values can wrap within the list.

```html
<div data-s2g-theme="daylight">
  <dl class="s2g-description-list" data-compact>
    <div>
      <dt>Monday to Friday</dt>
      <dd>06:00–20:00</dd>
    </div>
    <div>
      <dt>Saturday</dt>
      <dd>07:00–19:00</dd>
    </div>
  </dl>
</div>
```

## React

```tsx
import { DescriptionList } from '@slop2gether/react/description-list';

<DescriptionList
  missingLabel="Not provided"
  items={[
    { id: 'name', label: 'Newsletter', value: 'Studio notes' },
    { id: 'audience', label: 'Subscribers', value: 0 },
    { id: 'owner', label: 'Owner', value: null },
    { id: 'sent', label: 'Last sent', value: <time dateTime="2026-03-06">6 March 2026</time> },
  ]}
  style={{ '--s2g-description-list-label-width': '8rem' }}
/>;
```

Give each item a stable, unique `id` for its React key. Values accept React nodes. An empty
array renders nothing. Native attributes and the ref target the `dl`.

Set `missingLabel` to a localized string for all `null`, `undefined` and empty string values.
Without it, those values stay blank. Zero and React elements render unchanged.

In the default layout, set `--s2g-description-list-label-width` to adjust the label column (10rem,
capped at 35% of the list width). For standalone use, load `@slop2gether/theme/base.css`
and `@slop2gether/theme/components/description-list.css`.
