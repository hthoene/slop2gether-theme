# TreeTable

Compare nested records in one table. Expand a parent to see the breakdown directly below
its totals. Use [TreeView](tree-view.md) to select a single item in a hierarchy and
[DataTable](data-table.md) for a flat list or a detail panel spanning several columns.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/tree-table.css`.
The latter includes DataTable. Keep each row in the same table and include its ancestor
headers in the `headers` list. Set `--s2g-tree-depth` from zero and optionally adjust
`--s2g-tree-indent`. The indent is capped to leave room for wrapping labels.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-table-scroll" role="region" aria-labelledby="archive" tabindex="0">
    <table class="s2g-data-table s2g-tree-table" data-compact>
      <caption id="archive">
        Glass Reef sound archive
      </caption>
      <thead>
        <tr>
          <th scope="col" id="folder">Folder</th>
          <th scope="col" id="files" data-numeric>Files</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row" id="sound" headers="folder" class="s2g-table-toggle">
            <button type="button" aria-expanded="true">Sound</button>
          </th>
          <td headers="files sound" data-numeric>206</td>
        </tr>
        <tr style="--s2g-tree-depth: 1">
          <th scope="row" id="water" headers="folder sound"><span>Hydrophone</span></th>
          <td headers="files sound water" data-numeric>120</td>
        </tr>
        <tr style="--s2g-tree-depth: 1">
          <th scope="row" id="voice" headers="folder sound"><span>Narration</span></th>
          <td headers="files sound voice" data-numeric>86</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

Connect each button to your expansion state. Update `aria-expanded` and hide all descendants
of a closed row. Restore open subfolders when reopening a parent. Keep focus on the button.
Use plain text in a span for rows without children.

For optional [sortable headings](data-table.md#optional-column-sorting), sort each group
of siblings independently, including the top level. Move each row with its descendants
and keep the same branches open. Set `aria-sort` only on the active column header.

For optional branch selection, span the first column heading across two columns with
`colspan="2"`. Prepend a `td.s2g-table-selection` with a label wrapping a named
[Checkbox](checkbox.md) to each body row. Set its native `indeterminate` property when
some, but not all, leaves below the row are checked. Include collapsed descendants.

## React

```tsx
import { useState } from 'react';
import { TreeTable } from '@slop2gether/react/tree-table';

export function SoundArchive() {
  const [selectedLeafIds, setSelectedLeafIds] = useState(new Set<string>());
  return (
    <TreeTable
      caption="Glass Reef sound archive"
      rowHeading="Folder"
      sortableRowHeading
      columns={[{ id: 'files', label: 'Files', numeric: true, sortable: true }]}
      selection={{ selectedLeafIds, onSelectionChange: setSelectedLeafIds }}
      defaultExpandedIds={['sound']}
      items={[
        {
          id: 'sound',
          label: 'Sound',
          cells: { files: 206 },
          children: [
            { id: 'water', label: 'Hydrophone', cells: { files: 120 } },
            { id: 'voice', label: 'Narration', cells: { files: 86 } },
          ],
        },
      ]}
    />
  );
}
```

- Give each `TreeTableItem` a stable ID unique across the tree. Key its `cells` by
  `TreeTableColumn` ID. Mark numeric columns with `numeric` to align values and units.
  Compute totals from source records once per data change, including collapsed rows.
  The [film archive](../examples/gallery/TreeTable.example.tsx) sums bytes before
  formatting with [FileSize](file-size.md). Each bar uses the entire archive as its scale.
- Enable `sortableRowHeading` to sort by label and `sortable: true` on individual columns.
  Click, tap or press Enter or Space on a heading to sort ascending, then again to reverse.
  Without these options the headers stay plain and rows keep their input order.
  Translate the next action with `sortHints` as for [DataTable](data-table.md#optional-column-sorting).
- Use numbers for numeric sorting or strings for text sorting throughout a column.
  For formatted cells supply the raw value in `item.sortValues` under the same column ID.
  The film archive uses `sortValues: { size: bytes }` for the size bar and reads file counts
  directly from `cells.files`. Equal values retain their original order.
- Start with `defaultExpandedIds` or control the open branches with `expandedIds`
  and `onExpansionChange(nextSet)`. Use `aria-disabled="true"` to lock the current view.
- Omit `selection` for a table without checkboxes. With selection enabled, Tab to a
  checkbox and press Space, click or tap to toggle a row independently of expansion.
  A partial check selects the remaining leaves. A full check clears that branch.
  Both sorting and folding preserve the selection.
- Store only IDs of rows without children in `selection.selectedLeafIds`. The table derives
  parent states from those leaves and sends a new Set to `selection.onSelectionChange`.
  For a live totals row, pass `selection.summary` with a `label` and `cells` keyed by
  column ID. Sum the selected leaves once, excluding parent totals. If a folder also
  contains loose files, represent them as a separate leaf.
- Tab between branch buttons. Click, tap or press Enter or Space to toggle.
  Up and Down move between visible buttons, Home and End reach the first and last.
  Right opens a branch. Left closes it or focuses its parent when already closed.
  Left and Right swap in right-to-left layouts. Screen readers retain native table navigation.
