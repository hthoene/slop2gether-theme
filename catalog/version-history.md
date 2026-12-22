# VersionHistory

Choose an earlier snapshot to compare with the current one. Show the difference
alongside the list with [TextDiff](text-diff.md) or [ImageComparison](image-comparison.md).
Use the base and `components/version-history.css`, which loads [Radio](radio.md)
and [Button](button.md).

```html
<div data-s2g-theme="daylight">
  <div class="s2g-version-history">
    <strong id="schedule">Meeting point</strong>
    <div role="status" aria-atomic="true">
      <bdi>v2</bdi> · Current
      <small dir="auto">09:00 · Covered market</small>
    </div>
    <div role="radiogroup" aria-labelledby="schedule">
      <label class="s2g-choice">
        <input class="s2g-radio" type="radio" name="schedule" value="1" checked />
        <span><bdi>v1</bdi><small dir="auto">08:30 · West pier</small></span>
      </label>
    </div>
    <button class="s2g-button" type="button" data-variant="primary">Restore as new version</button>
  </div>
</div>
```

List versions newest first. Give each group its own name. Tab to the group, use
arrows or Space to select, then Tab to the optional restore button. Update the comparison
on selection. Only restore on explicit activation. Disable the button without a valid
earlier selection. Replace the group and action with a short message when no earlier
versions exist. Adjust `--s2g-version-history-height` to limit the scrolling list.

## React

```tsx
import { useState } from 'react';
import { VersionHistory } from '@slop2gether/react/version-history';

export function MeetingPoint() {
  const [versions, setVersions] = useState([
    { id: '2', label: 'v2', detail: '09:00 · Covered market' },
    { id: '1', label: 'v1', detail: '08:30 · West pier' },
  ]);
  const [selectedId, select] = useState('1');
  return (
    <VersionHistory
      label="Meeting point"
      versions={versions}
      selectedId={selectedId}
      onSelectionChange={select}
      onRestore={(source) => {
        const id = String(versions.length + 1);
        const detail = versions.find((version) => version.id === source)!.detail;
        setVersions([{ id, label: `v${id} from v${source}`, detail }, ...versions]);
        select(versions[0].id);
      }}
    />
  );
}
```

The first item is current. Give each `VersionHistoryItem` a stable unique `id`, a
`label` and optional `detail`. Pass an earlier ID or null as `selectedId`. Omit
`onRestore` for comparison only. Translate `current`, `empty` and `restore` through
`labels`. Keep snapshots immutable. After saving a copy under a new ID, prepend it
and select the former current version so the change can be reversed. Preserve review
decisions and discussions by both version IDs and the change within that pair.
