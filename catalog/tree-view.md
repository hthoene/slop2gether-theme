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
      aria-description="8 unread comments"
      aria-expanded="true"
      tabindex="-1"
    >
      <div class="s2g-tree-row">
        <span data-toggle aria-hidden="true"></span>
        <span><bdi>Artwork</bdi></span>
        <bdi class="s2g-tree-count" aria-hidden="true">8</bdi>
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

For an optional count, add a `.s2g-tree-count` element after the label. Give the tree item
an `aria-description` with the value and its meaning. Hide the visual count from assistive
technology to avoid repeating it. Keep the name separate for search and keyboard navigation.

CSS displays a check and fill for selection and an outline for keyboard focus.
In plain HTML, implement these interactions before exposing the tree.

- Keep one visible item at `tabindex="0"` and all others at `-1`. Tab into the selection,
  its nearest visible ancestor or the first item. Tab and Shift+Tab leave the tree.
- Move focus and the tab stop through visible items with Up and Down. Home and End go to
  the first and last. Typing a prefix jumps to a matching visible label.
- If a branch closes over the focused item, move focus and the tab stop to its nearest
  visible ancestor. Preserve the selection and leave focus outside the tree undisturbed.
- Right opens a closed branch or moves to its first child. Left closes an open branch
  or moves to the parent. Swap Left and Right for right-to-left layouts.
- Press `*` on any item to open all visible branches with the same parent, including the
  focused branch. On a top-level item this opens all visible top-level branches. Keep focus,
  selection, search and deeper expansion states unchanged.
- Clicking the arrow focuses and toggles the branch. Keep the selection and nested expansion
  state when collapsing. Prevent scrolling for handled keys and keep the focused row in view.
- Set `aria-selected` to `true` or `false` on selectable items. Clicking the rest of the row
  focuses and selects the item. Enter or Space selects the focused item.
- For a folder that only groups items, omit `aria-selected` and keep it focusable. Clicking
  anywhere on its row, Enter or Space toggles the folder without changing the selection.
  If a search hides all its children, the folder remains unselectable and has no toggle.

### Read-only selection

Add `data-readonly` to the tree and describe the restriction in each selectable item's
`aria-description` alongside any count. Keep `aria-selected` and keyboard focus intact.
Ignore selection attempts by pointer, Enter or Space. In this mode, activating any branch
toggles it, even if it is selectable. Search and all navigation controls remain available.

### Disabled tree

Set `aria-disabled="true"` on the tree. Keep the selection, expanded branches and search
query in place. Allow clicks, arrow keys, Home, End and prefix typing to focus visible rows.
Block selection, branch toggles and sibling expansion. Disable search edits, clearing the
filter and any buttons that can reveal hidden items or change expansion.

### Optional search

Wrap a labeled [SearchField](search-field.md), an initially empty `<div role="status"></div>`
and the tree in `<div class="s2g-tree-search">`. The tree stylesheet includes the field
and [Highlight](highlight.md) styles.
Keep the entire data set available, including children of collapsed folders.
Below 15em, trees with search, expansion controls or counts hide decorative icons to leave
room for file names.

```js
import { filterTree } from '@slop2gether/theme/components/tree-view.mjs';

const filter = filterTree(items, query);
```

- Pass nodes with unique string IDs (`id`), text names (`label`) and optional `children` arrays.
  Call on input. A blank query returns `undefined`. Otherwise, `matches` contains IDs whose
  names include the trimmed query, ignoring case. `branches` contains their ancestor IDs.
- Render the union in tree order. Set `data-match` on each matching `.s2g-tree-row`.
  Use `splitHighlights(label, query.trim())` from [Highlight](highlight.md) to mark each
  occurrence inside the label's `bdi`. Keep the full name in `aria-label`. Leave ancestors
  unmarked unless their own names match.
- For path search, call `filterTree(items, query, 'path')`. Each whitespace-separated term
  must occur in the item name or one of its ancestors, in any order and ignoring case.
  At least one term must occur in the item name itself. For example, `winter cover` finds
  `Winter issue / Cover.jpg` and excludes `Spring issue / Cover.jpg`. Use
  the returned `terms` array with `splitHighlights` on all visible labels, including ancestors.
  Only IDs in `matches` get `data-match` and count toward the result total.
- Both modes distinguish accents by default. Pass `{ ignoreAccents: true }` as the fourth
  argument to `filterTree` and the third to `splitHighlights` to ignore accents in both.
  For example, `filterTree(items, 'montreal cafe', 'path', { ignoreAccents: true })`
  finds `Montréal / Café menu.pdf`. Highlight the original labels to preserve their spelling.
- Only show toggles for branches in the filtered tree. Start each search with these paths
  open and keep changes to their expansion separate from the original tree.
- Announce the number of matches in the status region. With no matches, hide the tree
  and show a message there. Filtering never selects a row or clears a hidden selection.
- Down or Enter in the field focuses the selected match or the first match, falling back
  to its nearest visible ancestor. Escape with a query in the field or tree clears the
  filter and focuses the field. Restore the original expansion and retain the selection,
  including any explicit new choice.

### Optional match navigation

Add **Previous match** and **Next match** [buttons](button.md) inside `.s2g-tree-actions`
before the tree. Disable both when the query is blank or there are no matches.

- Navigate the IDs in `matches` in tree order, including hidden descendants. Skip ancestors
  shown only for context, even when part of their name is highlighted in path search.
- Start at the first match for Next or the last for Previous. Continue from the last focused
  match and wrap at either end. Reset the position when the query changes.
- Open only the target's closed ancestors in the search view. Focus the match and scroll its
  row into view. Keep the selection and the original tree's expansion unchanged.

### Optional expansion controls

Inside `.s2g-tree-search`, put two [buttons](button.md) in a `.s2g-tree-actions` wrapper
just before the tree. The search field is optional. Omit the controls for flat lists.

- Import `treeBranchIds(items)` from `@slop2gether/theme/components/tree-view.mjs` to get
  a set of all branch IDs, including nested branches behind closed parents. During a search,
  use `filter.branches` instead.
- **Expand all** opens every branch in the current view. **Collapse all** closes every
  branch, including descendants. Disable each action when it would leave the view unchanged.
- Keep the selection. Return focus to the last focused row or the tree's tab stop. When
  collapsing, focus its top-level ancestor before removing the child rows.

## React

```tsx
import { useState } from 'react';
import { TreeView } from '@slop2gether/react/tree-view';

function FileTree() {
  const [expanded, setExpanded] = useState(() => new Set(['art']));

  return (
    <TreeView
      expandedIds={expanded}
      onExpansionChange={setExpanded}
      aria-label="Newsletter files"
      searchLabel="Search files and folders"
      searchMode="path"
      matchControls
      expansionControls
      revealSelectionLabel="Show selection"
      items={[
        {
          id: 'art',
          label: 'Artwork',
          count: 8,
          countLabel: '8 unread comments',
          selectable: false,
          children: [{ id: 'cover', label: 'Cover.jpg' }],
        },
      ]}
      defaultSelectedId="cover"
    />
  );
}
```

React provides the interactions above. Give each `TreeViewItem` a stable string `id`
unique across the tree, a plain text `label` and optional `icon` and `children`.
An empty child array creates a leaf. An empty tree renders nothing. Branches start
closed unless listed in `defaultExpandedIds`. Include all ancestors of a selection
to show it initially.

Pass a number or formatted string as an item's `count`. Zero stays visible. Omit `count` or
pass `null` to hide it. Use `countLabel` for a localized description including the value.
It defaults to the displayed count. Filtering does not recalculate counts or search their text.

Items are selectable by default. Set `selectable: false` on individual folders to let
people browse without changing the selected file or firing `onSelectionChange`. Children
keep their own settings. Use only selectable IDs for the selection.

Set `readOnly` to keep the current selection while browsing. This blocks user changes and
`onSelectionChange` for both controlled and uncontrolled trees. The application can still
update `selectedId`. Use `readOnlyLabel` to translate “Selection is read-only”.

Pass `aria-disabled={true}` or `aria-disabled="true"` to also lock expansion and search.
Visible rows remain focusable. User actions fire neither `onSelectionChange` nor
`onExpansionChange`. The application can still update `selectedId` and `expandedIds`.

To control expansion, pass `expandedIds` as a read-only set of branch IDs. It takes
precedence over `defaultExpandedIds`. A toggle or bulk action calls `onExpansionChange`
with a new set. Pass that set back to apply the change. To restore a saved view,
replace the set without changing the selection. If this hides the focused item, focus
and the tab stop move to its nearest visible ancestor, even when several levels close
at once. This calls neither `onSelectionChange` nor `onExpansionChange`. Omit `expandedIds`
to let the tree manage expansion and optionally observe changes with the same callback.

Search uses temporary expansion and never calls `onExpansionChange`. Clearing the
query returns to the latest controlled or internally stored set.

Set `expansionControls` to show both actions. Use `expandAllLabel` and `collapseAllLabel`
to translate their labels. The actions work with or without a search field.

Pass `revealSelectionLabel` to add a button with that label, independently of `expansionControls`.
It opens only the selected item's closed ancestors, focuses the item and scrolls its row into
view. It keeps the selection, search text and other open branches. The button is disabled
when the selection is missing, unselectable or filtered out.

Supply `searchLabel` to enable the search field. The default `searchMode="name"` looks
for the whole trimmed query in each name. Use `searchMode="path"` to match and highlight
terms across a path, such as `art cover` in the example above. Set `ignoreAccents` in
either mode to match and highlight `Café` when someone types `cafe`.
The same option applies when typing a prefix directly in the tree, even without a search field.
Typing `e` can focus a visible `Éclair.jpg` without changing the selection or search text.
Use `clearLabel` and `formatResults(count)` to localize the clear button and the status
message, including the zero-match case.

Set `matchControls` alongside `searchLabel` to show both match buttons. Translate them
with `previousMatchLabel` and `nextMatchLabel`. They work independently of `expansionControls`.

For controlled selection, replace `defaultSelectedId` with `selectedId` (or `null` for
no selection) and update it from `onSelectionChange(item)`. The forwarded ref and
native list props target the root list. See the [interactive example](../examples/gallery/TreeView.example.tsx).
