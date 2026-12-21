# UploadList

Show the state of each transfer after file selection. Use [FileInput](file-input.md) for picking
files and validation. Load the theme base and `components/upload-list.css`, which imports
[Progress](progress.md), [Button](button.md) and [Notice](notice.md).

```html
<div data-s2g-theme="daylight">
  <ul class="s2g-upload-list" role="list" aria-label="Exhibition files">
    <li role="presentation">
      <button class="s2g-button" type="button" aria-disabled="false">
        Retry failed uploads (1)
      </button>
    </li>
    <li data-status="uploading" tabindex="-1">
      <div>
        <div role="status" aria-atomic="true">
          <bdi id="cover">Spring cover.jpg</bdi>
          <span>Uploading</span>
        </div>
        <div class="s2g-upload-progress">
          <progress class="s2g-progress" aria-labelledby="cover" max="100" value="68"></progress>
          <span aria-hidden="true">68%</span>
        </div>
      </div>
      <button class="s2g-button" type="button" id="cancel" aria-labelledby="cancel cover">
        Cancel
      </button>
    </li>
    <li data-status="failed" tabindex="-1">
      <div>
        <div role="status" aria-atomic="true">
          <bdi id="map">Workshop map.svg</bdi>
          <div class="s2g-notice" data-variant="error" role="note">
            <strong class="s2g-notice-label">Upload failed</strong>
            Connection lost. Try again.
          </div>
        </div>
      </div>
      <button class="s2g-button" type="button" id="retry" aria-labelledby="retry map">Retry</button>
    </li>
    <li data-status="completed" tabindex="-1">
      <div>
        <div role="status" aria-atomic="true">
          <bdi>Studio notes.pdf</bdi>
          <span>Uploaded</span>
        </div>
      </div>
    </li>
  </ul>
</div>
```

- Keep the filename and state together in a persistent status region. Update the progress value
  and percentage outside it so each tick stays quiet. For unknown progress omit both the value
  attribute and the percentage span. Wait for confirmation before marking a transfer completed.
- Optionally put a batch retry button first in a presentational list item. Show the number of
  failed files. At zero, set `aria-disabled="true"` and ignore activation to keep focus in place.
- Tab reaches each action. Enter and Space activate the native button. Include the filename in
  each row action's accessible name. On cancel, set `data-status="canceled"`, replace the status
  text with “Canceled”, remove progress and change the same button to “Retry”. On completion,
  move focus from the disappearing button to its list item only if the button still has focus.
- Actions stack below the file in containers narrower than 21em. Adjust row padding with
  `--s2g-upload-list-padding` (default `var(--s2g-space-3)`) and bars with `--s2g-progress-fill`.

## React

```tsx
import { UploadList, type UploadListProps } from '@slop2gether/react/upload-list';

export function ExhibitionUploads({
  items,
  onCancel,
  onRetry,
  onRetryFailed,
}: Pick<UploadListProps, 'items' | 'onCancel' | 'onRetry' | 'onRetryFailed'>) {
  return (
    <UploadList
      aria-label="Exhibition files"
      items={items}
      onCancel={onCancel}
      onRetry={onRetry}
      onRetryFailed={onRetryFailed}
      labels={{ completed: 'Uploaded', retry: 'Try again' }}
    />
  );
}
```

Pass a stable, unique `id` and display `name` for every `UploadItem`. Disambiguate duplicate names
in the display text. Use `status: 'uploading'` with optional numeric `progress` from 0 to 100,
`'failed'` with an `error` message, `'canceled'` or `'completed'`. Override any status label,
`cancel`, `retry` or `retryFailed` through `labels`. The ref and native attributes target the list.
An empty array renders nothing.

Pass `onRetryFailed` to show the batch action. It receives the IDs of all failed files once in
list order. Leave uploading, canceled and completed files unchanged. Individual retry stays
available for failed and canceled files.

The application owns the files, transfer and state. `onCancel` and `onRetry` receive one ID.
Abort only that request on cancel. Retry with a fresh request and reset its progress. Ignore
late events from previous attempts. The [gallery simulation](../examples/gallery/UploadList.example.tsx)
advances active rows on demand without sending files.
