# TreeView

Use a tree for single selection across nested groups, such as files and folders.
For independent sections of content, use Disclosure. Load `components/tree-view.css`
with `base.css`.

## HTML

```html
<div data-s2g-theme="daylight">
  <ul class="s2g-tree-view" role="tree" aria-label="Newsletter files">
    <li
      role="treeitem"
      aria-label="Artwork"
      aria-expanded="true"
      aria-selected="false"
      tabindex="-1"
    >
      <div class="s2g-tree-row">
        <span data-toggle aria-hidden="true"></span>
        <span><bdi>Artwork</bdi></span>
      </div>
      <ul role="group">
        <li role="treeitem" aria-label="Cover.jpg" aria-selected="true" tabindex="0">
          <div class="s2g-tree-row" style="--s2g-tree-depth: 1">
            <span><bdi>Cover.jpg</bdi></span>
          </div>
        </li>
      </ul>
    </li>
  </ul>
</div>
```

Name each tree and label each item separately from its descendants. Use `aria-expanded`
and a toggle only for items with children. Hide the group when collapsed. Set
`--s2g-tree-depth` on each row, starting at zero. Override `--s2g-tree-indent` on the tree
to change the step. Indentation is capped to leave room for wrapping labels.
For optional decorative icons, place a span with `aria-hidden="true"` around an SVG before
the label. Keep other interactive controls outside the tree.

CSS displays a check and fill for selection and an outline for keyboard focus.
In plain HTML, implement these interactions before exposing the tree.

- Keep one visible item at `tabindex="0"` and all others at `-1`. Tab into the selection,
  its nearest visible ancestor or the first item. Tab and Shift+Tab leave the tree.
- Move focus and the tab stop through visible items with Up and Down. Home and End go to
  the first and last. Typing a prefix jumps to a matching visible label.
- Right opens a closed branch or moves to its first child. Left closes an open branch
  or moves to the parent. Swap Left and Right for right-to-left layouts.
- Clicking the arrow focuses and toggles the branch. Keep the selection and nested expansion
  state when collapsing. Clicking elsewhere on the row focuses and selects the item.
- Enter or Space selects the focused item. Update `aria-selected` on both affected items.
  Prevent scrolling for handled keys and keep the focused row in view.

## React

```tsx
import { TreeView } from '@slop2gether/react/tree-view';

<TreeView
  aria-label="Newsletter files"
  items={[
    {
      id: 'art',
      label: 'Artwork',
      children: [{ id: 'cover', label: 'Cover.jpg' }],
    },
  ]}
  defaultExpandedIds={['art']}
  defaultSelectedId="cover"
/>;
```

React provides the interactions above. Give each `TreeViewItem` a stable string `id`
unique across the tree, a plain text `label` and optional `icon` and `children`.
An empty child array creates a leaf. An empty tree renders nothing. Branches start
closed unless listed in `defaultExpandedIds`. Include all ancestors of a selection
to show it initially.

For controlled selection, replace `defaultSelectedId` with `selectedId` (or `null` for
no selection) and update it from `onSelectionChange(item)`. The forwarded ref and
native list props target the root list. See the [interactive example](../examples/gallery/TreeView.example.tsx).
