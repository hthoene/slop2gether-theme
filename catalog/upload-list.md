# UploadList

Show the state of each transfer after file selection. Use [FileInput](file-input.md) for picking
files and validation. Load the theme base and `components/upload-list.css`, which imports
[Progress](progress.md), [Button](button.md), [CopyButton](copy-button.md), [Notice](notice.md),
[FileSize](file-size.md), [FormField](form-field.md), [SearchField](search-field.md) and [Highlight](highlight.md).

```html
<div data-s2g-theme="daylight">
  <ul class="s2g-upload-list" role="list" aria-label="Exhibition files">
    <li>
      <label class="s2g-progress-label">
        <span>Files uploaded</span>
        <strong id="upload-count" aria-hidden="true"><bdi>1 of 3</bdi></strong>
        <progress class="s2g-progress" value="1" max="3" aria-describedby="upload-count"></progress>
      </label>
      <label class="s2g-progress-label">
        <span>Data uploaded</span>
        <strong id="upload-bytes" aria-hidden="true"><bdi>Unknown</bdi></strong>
        <progress class="s2g-progress" aria-describedby="upload-bytes"></progress>
      </label>
      <div class="s2g-upload-sizes" role="status" aria-atomic="true">
        <div>
          Size of completed files <strong><bdi class="s2g-file-size" lang="en">840 kB</bdi></strong>
        </div>
        <div>Total size <strong>Unknown</strong></div>
      </div>
    </li>
    <li>
      <button class="s2g-button" type="button" aria-pressed="false">Largest first</button>
      <button class="s2g-button" type="button" aria-pressed="false">Failed only (1)</button>
      <button class="s2g-button" type="button" aria-disabled="true">Pause all (0)</button>
      <button class="s2g-button" type="button" aria-disabled="false">Resume all (1)</button>
      <button class="s2g-button" type="button" aria-disabled="false">Cancel all (1)</button>
      <button class="s2g-button" type="button" aria-disabled="false">
        Retry failed uploads (1)
      </button>
      <button class="s2g-button" type="button" aria-disabled="false">
        Clear completed uploads (1)
      </button>
      <button class="s2g-button" type="button" aria-disabled="true">
        Clear canceled uploads (0)
      </button>
      <button class="s2g-button" type="button">Go to first failed upload</button>
      <button class="s2g-button" type="button">Undo removal</button>
    </li>
    <li data-status="paused" tabindex="-1">
      <div>
        <div role="status" aria-atomic="true">
          <bdi id="cover">Spring cover.jpg</bdi>
          <bdi class="s2g-file-size" lang="en">2.4 MB</bdi>
          <span>Paused</span>
        </div>
        <div class="s2g-upload-progress">
          <progress class="s2g-progress" aria-labelledby="cover" max="100" value="68"></progress>
          <span aria-hidden="true">68%</span>
        </div>
      </div>
      <button class="s2g-button" type="button" id="resume" aria-labelledby="resume cover">
        Resume
      </button>
      <button class="s2g-button" type="button" id="cancel" aria-labelledby="cancel cover">
        Cancel
      </button>
    </li>
    <li data-status="failed" tabindex="-1" aria-labelledby="map" aria-describedby="map-error">
      <div>
        <div role="status" aria-atomic="true">
          <bdi id="map">Workshop map.svg</bdi>
          <bdi class="s2g-file-size" lang="en">Unknown</bdi>
          <div id="map-error" class="s2g-notice" data-variant="error" role="note">
            <strong class="s2g-notice-label">Upload failed</strong>
            <div class="s2g-notice-body">Connection lost. Try again.</div>
          </div>
        </div>
      </div>
      <button class="s2g-button" type="button" id="retry" aria-labelledby="retry map">Retry</button>
      <button class="s2g-button" type="button" id="remove-map" aria-labelledby="remove-map map">
        Remove
      </button>
    </li>
    <li data-status="completed" tabindex="-1">
      <div>
        <div role="status" aria-atomic="true">
          <bdi id="notes">Studio notes.pdf</bdi>
          <bdi class="s2g-file-size" lang="en">840 kB</bdi>
          <span>Uploaded</span>
        </div>
      </div>
      <button
        class="s2g-button"
        type="button"
        id="remove-notes"
        aria-labelledby="remove-notes notes"
      >
        Remove
      </button>
    </li>
  </ul>
</div>
```

- For optional progress by file count, count only completed files and set the maximum to all listed
  files, including failed and canceled ones. Update both numbers when rows change or leave.
  When empty, show only the undo action if available. Otherwise hide the list.
- For progress by data size, use the total size of all files as the maximum. Count completed
  files in full and multiply each uploading or paused file's size by its progress, rounding
  down to whole bytes. Queued, failed and canceled files contribute only to the maximum.
  Omit the bar's value and show “Unknown” if the total is zero, a size is missing or invalid,
  or an uploading or paused file lacks a valid percentage.
- For the optional size summary, sum the bytes of completed files and of all listed files
  separately. Include queued, active, paused, failed and canceled files only in the total.
  Show “Unknown” for each sum that depends on a missing or invalid size. Zero bytes is valid.
  Update the summary when files finish or the list changes.
- Keep the filename and state together in a persistent status region. Update the progress value
  and percentage outside it so each tick stays quiet. For unknown progress omit both the value
  attribute and the percentage span. Set `aria-live="off"` on the region while a search highlights
  names in it. Wait for confirmation before marking a transfer completed.
- Place the optional size after the filename in a separate `bdi` so it can wrap independently.
  Use [FileSize](file-size.md) or `formatFileSize` from `@slop2gether/theme/components/file-size.mjs`.
- For long queues, put a labeled SearchField in a list item above the actions.
  Match part of the filename regardless of case, then apply “Failed only”. Announce the visible
  count or “No results” in the field's status region. Keep both filters when progress changes.
- Show “Go to first failed upload” only for visible failures. On activation, focus the first
  row with `data-status="failed"` in list order. Label the row with its filename and reference
  the error notice with `aria-describedby`.
- While “Failed only” is pressed, show just failed rows in the current display order. Use
  `aria-pressed="true"` and the primary button variant. Keep progress and both size readings
  based on all uploads. Count failures matching the search. If none match, allow turning the
  filter off but disable turning it on with `aria-disabled="true"`. Release the filter when
  no failures remain in the entire queue.
- Put optional batch buttons in a list item without `data-status` before the files.
  Count and act on matching visible rows only. At zero, set `aria-disabled="true"` and ignore
  activation to keep focus in place. Offer separate actions to clear completed or canceled rows.
  Keep files and other rows intact. If the list disappears, move focus to a nearby control.
- Offer “Remove” only for completed, failed or canceled entries. Keep “Retry” first when
  available. Remove just the row and keep the file. If the removed row had focus, focus the
  next row or the previous one when removing the last row. If the search has no more matches,
  return focus to the search field or the pressed failure toggle.
- Offer “Undo removal” for the last removed row or batch. If removal empties the list, focus
  this button. After undo, reveal and focus the first restored row.
- To lock upload actions, set `aria-disabled="true"` on the list and each row, batch and undo
  button. Block activation in the handlers and keep the buttons in the tab order. Set
  `aria-disabled="false"` on available search, sort, filter, jump and copy controls so they
  remain usable. Keep updating status and progress.
- Tab reaches each action. Enter and Space activate the native button. Include the filename in
  each row action's accessible name. On cancel, set `data-status="canceled"`, replace the status
  text with “Canceled”, remove progress and change the same button to “Retry”. On completion,
  move focus from the disappearing button to its list item only if the button still has focus.
- For files waiting to start, set `data-status="queued"`, show “Queued” and offer only
  “Cancel”. Add the progress bar when the transfer starts.
- For pausable uploads, put “Pause” before “Cancel”. On pause, change the status from
  `uploading` to `paused`, show “Paused” and change the same button to “Resume”. Keep the
  last progress value and percentage until the upload resumes. The theme stops the animation
  for unknown progress while paused.
- Actions move below the file in containers narrower than 21em for a single action or 26em
  for two actions. Adjust row padding with
  `--s2g-upload-list-padding` (default `var(--s2g-space-3)`) and bars with `--s2g-progress-fill`.

## React

```tsx
import { UploadList, type UploadListProps } from '@slop2gether/react/upload-list';

export function ExhibitionUploads({
  items,
  'aria-disabled': locked,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onRemove,
  onUndoRemoval,
  onPauseAll,
  onResumeAll,
  onCancelAll,
  onRetryFailed,
  onClearCompleted,
  onClearCanceled,
}: Pick<
  UploadListProps,
  | 'items'
  | 'aria-disabled'
  | 'onPause'
  | 'onResume'
  | 'onCancel'
  | 'onRetry'
  | 'onRemove'
  | 'onUndoRemoval'
  | 'onPauseAll'
  | 'onResumeAll'
  | 'onCancelAll'
  | 'onRetryFailed'
  | 'onClearCompleted'
  | 'onClearCanceled'
>) {
  return (
    <UploadList
      aria-label="Exhibition files"
      aria-disabled={locked}
      progressLabel="Files uploaded"
      byteProgressLabel="Data uploaded"
      firstErrorLabel="Go to first failed upload"
      failedOnlyLabel="Failed only"
      copyFailedNamesLabel="Copy failed file names"
      largestFirstLabel="Largest first"
      searchLabel="Search by file name"
      ignoreAccents
      showSizeSummary
      showUnknownSizes
      items={items}
      onPause={onPause}
      onResume={onResume}
      onCancel={onCancel}
      onRetry={onRetry}
      onRemove={onRemove}
      onUndoRemoval={onUndoRemoval}
      onPauseAll={onPauseAll}
      onResumeAll={onResumeAll}
      onCancelAll={onCancelAll}
      onRetryFailed={onRetryFailed}
      onClearCompleted={onClearCompleted}
      onClearCanceled={onClearCanceled}
      labels={{ completed: 'Uploaded', retry: 'Try again', remove: 'Dismiss' }}
    />
  );
}
```

Set `aria-disabled` to `true` or `"true"` to prevent individual and batch changes, including
undo when the list is empty. Continue passing updated `items` and keep the handlers in place
so the actions stay focusable. Search, sorting, filtering, jumping to errors and copying failed
file names remain available.

Pass a stable, unique `id` and display `name` for every `UploadItem`. Disambiguate duplicate names
in the display text. Set `size` to the file size in bytes and keep it through status changes.
Omit it for unknown sizes. Rows omit missing or invalid sizes by default. Set `showUnknownSizes`
to display `labels.unknownSize` (default “Unknown”) beside each affected filename. Rows and totals
accept only nonnegative safe integers, including zero.

Pass `locale` to format sizes like FileInput. Rows and both sums use
decimal units (kB, MB) by default. Set `binary` to use binary units (KiB, MiB) throughout the list.

Set `progressLabel` to show a labeled bar above the actions and files. Its default reading
uses `locale` for the numbers in “1 of 3”. Supply `formatProgress(completed, total)` to
translate the count. An upload at 100% counts only once its status is `completed`.

Set `byteProgressLabel` to show a separate bar with a reading like “8.78 MB of 60 MB”.
Translate the reading with `formatByteProgress(uploaded, total)`. Both arguments are strings
formatted with `locale` and `binary`. The indeterminate bar uses `labels.unknownSize`.
Both bars always include the entire list, even when filtered.

Enable `showSizeSummary` with or without either bar. Sizes use `locale` and the same units as
individual rows. Translate `labels.completedSize`, `labels.totalSize` and `labels.unknownSize`.
With no completed files the completed size is zero, even if the total is unknown.

Set `status: 'queued'` before a transfer starts. Customize the waiting message with `labels.queued`.
When `onCancel` receives a queued ID, remove it from the application's queue and mark the row
`'canceled'` so it can be retried.

Use `status: 'uploading'` or `'paused'` with optional numeric `progress` from 0 to 100,
`'failed'` with an `error` message, `'canceled'` or `'completed'`. Override any status label,
`pause`, `resume`, `cancel`, `retry`, `pauseAll`, `resumeAll`, `cancelAll`, `retryFailed`,
`clearCompleted` or `clearCanceled` through `labels`. The ref and native attributes target the list.
An empty array renders nothing unless undo is available.

Supply `onPause` for uploading files and `onResume` for paused files. Each receives one file ID.
Omit both for transfers that cannot pause. Keep cancellation available in either state. Change
the status once the service confirms the action and resume from the saved offset.

Pass `onRemove` to show a button labeled by `labels.remove` (default “Remove”) on `completed`,
`failed` and `canceled` rows. Filter the supplied ID out of `items` without deleting the file.
UploadList moves focus to a neighboring row when the focused row disappears. When removing
the only row without undo, move focus to a nearby control such as the file picker.

Pass `onUndoRemoval` only while the last removal can be undone. Translate the button with
`labels.undoRemoval` (default “Undo removal”). Keep UploadList mounted even when `items` is empty.
In the application, hide the IDs from the latest remove or clear action and discard the previous
removal. On undo, reveal those IDs in place with their original status and omit the handler.
Keep current progress and new files intact. Undo never retries a transfer. Clear the saved IDs
when resetting the queue. Undo clears only filters that hide the first restored row.

Set `searchLabel` to offer a filename search. The trimmed query matches literal text anywhere
in the name, including the extension. Highlight marks each match in the original spelling.
By default, accents matter. Set `ignoreAccents` to match “resume” in “Résumé.pdf” even when
the accents are separate combining characters. Translate the clear button with `clearLabel`
and the visible count (including zero) with `formatResults(count)`. Escape or the clear button
clears only the search and keeps focus in the field.

Pass a localized `largestFirstLabel` to offer a “Largest first” toggle. When pressed, sort rows
by descending byte count, keeping ties in input order. Missing or invalid sizes follow zero-byte
files. Press again to restore the order of `items`. Both filters stay active. Sorting changes
only the view, leaving transfers and totals intact. Undo focuses the first restored row in
the current display order.

Set `firstErrorLabel` to a localized button label to jump to the first visible failure without
changing any transfers. Canceled uploads are skipped. The button works without batch actions.

Pass a localized `failedOnlyLabel` to offer a toggle with the failure count. It starts off.
When the last failure in the queue is retried or removed, all matching files return. If the
last visible failure had focus, focus returns to the toggle. The filter stays off if another
upload fails later.

Set `copyFailedNamesLabel` to offer a [CopyButton](copy-button.md) with the visible failure
count. Only on activation, copy one original filename per visible failed row in display order,
including duplicates. With no visible failures the button stays focusable and does nothing.
Translate feedback with `labels.copySuccess` and `labels.copyError`. Keep the names selectable
for manual copying if clipboard access fails.

Each optional batch action calls its handler once with matching visible IDs in display order.

- `onPauseAll` receives only `uploading` IDs. Keep queued files waiting and save each active
  file's progress.
- `onResumeAll` receives only `paused` IDs. Resume each transfer from its own saved offset.
- `onCancelAll` receives only `queued`, `uploading` and `paused` IDs. Stop those transfers and
  mark them as `canceled` so each file can be retried individually.
- `onRetryFailed` retries failed uploads. Individual retry stays available for failed and
  canceled files.
- `onClearCompleted` receives only confirmed successes, even when an active upload shows 100%.
- `onClearCanceled` receives only files already marked as `canceled`. Remove those rows
  without stopping any transfers.

For either clear action, filter the supplied IDs out of the displayed items without deleting files.

The application owns the files, transfer and state. `onCancel` and `onRetry` receive one ID.
For a transfer in progress, abort only that request on cancel.
Retry with a fresh request and reset its progress. Ignore late events from previous attempts.
The [gallery simulation](../examples/gallery/UploadList.example.tsx)
starts queued files and advances active rows on demand without sending files.
