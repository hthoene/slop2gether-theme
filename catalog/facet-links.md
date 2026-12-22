# FacetLinks

Let people narrow a public collection without opening a menu. Every value shows how many
entries it would leave, and choosing it is a normal link, so each view can be shared,
opened in a new tab and undone with the browser's Back button. Use one group per
characteristic with roughly two to eight values. Show the chosen filters again beside the
results with [ActiveFilters](active-filters.md) when the groups can scroll out of view.
Use [FilterEditor](filter-editor.md) for rules that people build themselves.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-facet-links" role="group" aria-labelledby="material">
    <span id="material">Made of</span>
    <ul role="list">
      <li>
        <a href="/lamps" aria-current="true">
          <span class="s2g-facet-links-label">Brass</span>
          <span class="s2g-facet-links-count">
            <span>14</span>
            <svg aria-hidden="true" viewBox="0 0 12 12" fill="none">
              <path d="m2 2 8 8m0-8-8 8" />
            </svg>
          </span>
          <span class="s2g-facet-links-note">Remove filter</span>
        </a>
      </li>
      <li>
        <a href="/lamps?made=glass">
          <span class="s2g-facet-links-label">Glass</span>
          <span class="s2g-facet-links-count"><span>9</span></span>
        </a>
      </li>
      <li>
        <a>
          <span class="s2g-facet-links-label">Paper</span>
          <span class="s2g-facet-links-count"><span>0</span></span>
        </a>
      </li>
    </ul>
  </div>
</div>
```

Load the base and `components/facet-links.css`.

- **Counts** — Count each value with the search and all other groups applied, but without the
  group's own choice. People then see what switching to a sibling would give them.
- **Current value** — Link it to the address without this filter. The cross replaces the count
  in the same space, so the row stays still. Screen readers hear the remaining step as text.
- **No results** — A value with a count of zero stays in place without a link. The set of values
  does not change while people filter.
- **Focus and position** — Keep the group mounted when only the results change. Focus stays on
  the chosen link. Announce the number of results in a `role="status"` region.
- **Width** — The label moves above its values when space runs out. Set
  `--s2g-facet-links-label-width` (default `8rem`) to align several groups and
  `--s2g-facet-links-list-width` (default `20rem`) to change when the label wraps.

## React

```tsx
import { FacetLinks } from '@slop2gether/react/facet-links';

const materials = [
  { value: 'brass', label: 'Brass', count: 14 },
  { value: 'glass', label: 'Glass', count: 9 },
  { value: 'paper', label: 'Paper', count: 0 },
];

export function LampMaterials({ made }: { made?: string }) {
  return (
    <FacetLinks
      label="Made of"
      items={materials.map(({ value, label, count }) => ({
        label,
        count,
        current: value === made,
        href: value === made ? '/lamps' : `/lamps?made=${value}`,
      }))}
    />
  );
}
```

Give each item a unique `label`. Translate `removeLabel`, which is read after the current
value. An empty array renders nothing. Native attributes and the ref target the group.
