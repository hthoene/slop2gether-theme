# MediaBrowser

Find project files by name or metadata. Compare imagery in the grid and switch to the list
for resolution, frame rate or audio details. Use [FileInput](file-input.md) to bring in
new files. Load the base and `media-browser.css` or the full theme.

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-media-browser" role="group" aria-label="Opening sequence files">
    <div class="s2g-media-tools">
      <div class="s2g-search-field">
        <input
          class="s2g-text-field"
          type="search"
          aria-label="Search files and metadata"
          placeholder="Search files and metadata"
        />
        <button type="button" aria-label="Clear search">×</button>
      </div>
      <div class="s2g-segmented-control" role="radiogroup" aria-label="Media view">
        <label><input type="radio" name="view" value="grid" checked />Grid</label>
        <label><input type="radio" name="view" value="list" />List</label>
      </div>
    </div>
    <div class="s2g-media-selection">
      <label><input class="s2g-checkbox" type="checkbox" />Select visible</label>
      <span role="status">1 file · 0 selected</span>
    </div>
    <div class="s2g-media-files" data-view="grid">
      <div class="s2g-media-head" aria-hidden="true">
        <span>File</span><span>Format</span><span>Details</span><span>Duration</span>
      </div>
      <label>
        <input class="s2g-checkbox" type="checkbox" value="coast" />
        <span class="s2g-media-preview"><img src="/coast.jpg" alt="" /></span>
        <bdi>First light.mov</bdi>
        <span class="s2g-media-format">ProRes 422</span>
        <span class="s2g-media-details">4K · 24 fps</span>
        <span class="s2g-media-duration">00:18</span>
      </label>
    </div>
  </div>
</div>
```

Wire the radios to `data-view` and give each browser a unique radio name. Follow
[SearchField](search-field.md) for clearing and focus. Filter the files without dropping
checked IDs. Keep the summary current and set the bulk checkbox's `indeterminate` property
for partial selection among visible files. Disable it for zero results.

## React

```tsx
import { useState } from 'react';
import { MediaBrowser, type MediaBrowserItem } from '@slop2gether/react/media-browser';

export function OpeningSequence({ files }: { files: MediaBrowserItem[] }) {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <MediaBrowser
      aria-label="Opening sequence files"
      items={files}
      defaultView="list"
      selectedIds={selected}
      onSelectionChange={setSelected}
    />
  );
}
```

- **Files** — Supply a stable, unique `id`, a descriptive `name`, a noninteractive `thumbnail`
  and formatted `format`, `details` and `duration` strings with units or consistent timecodes.
  Use an image with empty alt text or an SVG. The checkbox label carries the file information.
  See the [animation project](../examples/gallery/MediaBrowser.example.tsx).
- **Selection** — Store IDs above the browser. Remove IDs for deleted files there. Each click,
  tap or Space toggles a file. Bulk selection only changes visible files. The summary counts
  all selected files, including hidden ones. Tab moves between controls and arrow keys switch
  views. The default is `grid`.
- **Search** — All words must occur across the four text fields, ignoring case and word order.
  Details remain searchable in the grid. Escape in the search field restores all files.
- **Presentation** — Override `labels` to translate controls, column names, empty states and
  `summary(visible, selected, hidden)`. The ref and native div props target the group.
  Set `--s2g-media-min` on it to adjust the preferred grid column width.
