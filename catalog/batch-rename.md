# BatchRename

Preview a shared name and counter or replace literal text across a selection. Use a
[Dialog](dialog.md) with one submit action for all changes. Keep both names visible on
small screens. Show the source folder for results from different locations.

Load the base and `components/batch-rename.css`. It includes [SegmentedControl](segmented-control.md)
and [TextField](text-field.md). This HTML shows the numbering preview. Recompute the table and
status on input and disable submission while any name is invalid or taken.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-batch-rename">
    <div class="s2g-batch-rename-fields" data-mode="number">
      <label>Shared name <input class="s2g-text-field" value="Harbour" /></label>
      <label>Start at <input class="s2g-text-field" inputmode="numeric" value="07" /></label>
    </div>
    <div class="s2g-batch-rename-summary">
      <span>File extensions stay the same.</span>
      <span role="status">Names to change · 2</span>
    </div>
    <table>
      <thead>
        <tr>
          <th scope="col">Current name</th>
          <th scope="col">New name</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Jetty.wav</th>
          <td data-changed="true">Harbour 07.wav</td>
        </tr>
        <tr>
          <th scope="row">Foghorn.wav</th>
          <td data-changed="true">Harbour 08.wav</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

## React

```tsx
import { useState } from 'react';
import { BatchRename, initialRenameRule, planBatchRename } from '@slop2gether/react/batch-rename';
import { Button } from '@slop2gether/react/button';

export function Takes() {
  const [files, setFiles] = useState([
    { id: 'a', parent: 'reel', name: 'Jetty.wav' },
    { id: 'b', parent: 'reel', name: 'Foghorn.wav' },
    { id: 'c', parent: 'reel', name: 'Harbour 09.wav' },
  ]);
  const [rule, setRule] = useState({ ...initialRenameRule, base: 'Harbour', start: '07' });
  const plan = planBatchRename(files.slice(0, 2), rule, files);
  function apply() {
    if (!plan.changes.size) return;
    setFiles(files.map((file) => ({ ...file, name: plan.changes.get(file.id) ?? file.name })));
  }
  return (
    <>
      <BatchRename plan={plan} onChange={setRule} />
      <Button disabled={!plan.changes.size} onClick={apply}>
        Rename
      </Button>
    </>
  );
}
```

Pass selected items in display order, the controlled rule and all entries sharing those
folders (defaults to no other entries). Use stable unique IDs and parent IDs. Set
`folder: true` for directories and supply `location` for a path below the current name.
Numbering accepts one to nine digits including leading zeros. Replacement matches all
case-sensitive occurrences in the stem. Clear the replacement to remove text. Only the
final extension is protected. A leading dot alone does not start an extension.

The planner compares normalized, lowercased final names per parent. Empty stems, dot and
double-dot names, slashes, backslashes and collisions block the entire operation.
`changes` maps IDs to changed names and stays empty on errors or no change. Revalidate
against current storage rules and apply atomically in the application. Keep drafts keyed
by selection on dismissal. Use `inputRef` for initial focus, `labels` for translations
and `--s2g-batch-rename-gap` for spacing.
