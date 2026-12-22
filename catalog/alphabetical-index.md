# AlphabeticalIndex

Let someone looking up a surname jump directly to its initial. The heading stays visible
until the next group takes its place. Use [MobileSearch](mobile-search.md) when people
only remember part of a name. Load the base and `alphabetical-index.css` or the whole theme.

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-alphabetical-index">
    <nav aria-label="Jump to surname">
      <a href="#crew-a"><span>A</span></a>
      <a href="#crew-b"><span>B</span></a>
    </nav>
    <div role="region" aria-label="Crew contacts" tabindex="0">
      <div id="crew-a" tabindex="-1">
        <h3>A</h3>
        <ul>
          <li>Tess Adler · 214</li>
          <li>Rose Ames · 407</li>
        </ul>
      </div>
      <div id="crew-b" tabindex="-1">
        <h3>B</h3>
        <ul>
          <li>Lena Baker · 318</li>
          <li>Otis Bell · 433</li>
        </ul>
      </div>
    </div>
  </div>
</div>
```

Native links support Tab and Enter without JavaScript. Give each group a unique fragment ID
and put its heading first. To highlight the index as well, set `aria-current="location"`
on just the link to the last group whose top has reached the region's top. Update it on
scroll and resize. Measure the group wrapper because the heading sticks.

## React

```tsx
import { AlphabeticalIndex } from '@slop2gether/react/alphabetical-index';

export function CrewDirectory() {
  return (
    <AlphabeticalIndex
      label="Crew contacts"
      indexLabel="Jump to surname"
      groups={[
        {
          id: 'adler',
          label: 'A',
          children: (
            <ul>
              <li>Tess Adler · 214</li>
              <li>Rose Ames · 407</li>
            </ul>
          ),
        },
        {
          id: 'baker',
          label: 'B',
          children: (
            <ul>
              <li>Lena Baker · 318</li>
              <li>Otis Bell · 433</li>
            </ul>
          ),
        },
      ]}
    />
  );
}
```

- **Grouping** — Supply ordered, nonempty groups with stable unique IDs, short labels and
  list content. Apply your locale's sorting and grouping rules before rendering. Omit
  missing initials and show an empty state in place of an empty directory.
- **Navigation** — Tap or click a letter to focus its heading without changing the page URL.
  Tab enters the two-column toolbar at the current group. Use arrows, Home or End to move
  focus, then Enter or Space to jump. Typing a matching letter in the toolbar jumps directly.
  Tab into the list to scroll with the keyboard. Scrolling updates the current letter without
  moving focus. The last group has room to reach the top even with only one entry.
- **Layout** — Name the region with `label` and the toolbar with `indexLabel`. Set `heading`
  to match the page outline (h2 through h6, default h3). Props and ref target the outer div.
  Adjust `--s2g-alphabetical-index-height` and `--s2g-alphabetical-index-heading` locally for
  the viewport height and opaque heading background. The index scrolls independently when
  its touch targets need more room.
