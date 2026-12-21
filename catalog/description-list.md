# DescriptionList

Use a description list for the details of one record. For comparisons across records, use a
[DataTable](data-table.md).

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
- At a list width of 21em or more, labels and values align in two columns. Below that width,
  each label sits above its value. Long text wraps in both layouts, including unbroken IDs.
- The list has no keyboard commands or tab stops. Links and buttons inside values retain
  their native keyboard behavior.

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

Set `--s2g-description-list-label-width` locally to adjust the label column (default 10rem,
capped at 35% of the list width). For standalone use, load `@slop2gether/theme/base.css`
and `@slop2gether/theme/components/description-list.css`.
