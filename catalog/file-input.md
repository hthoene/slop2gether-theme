# FileInput

Use a native file picker with optional file pasting, a drop zone, local image previews and file sizes.
Load `components/file-input.css` and [FormField](form-field.md) styles with the base.

```html
<div data-s2g-theme="daylight">
  <form>
    <div class="s2g-form-field">
      <label for="attachments">Attachments</label>
      <div class="s2g-file-input">
        <input
          id="attachments"
          name="attachments"
          type="file"
          multiple
          aria-describedby="types attachments-count"
        />
        <span class="s2g-file-error" id="attachments-count" role="status"></span>
      </div>
      <div class="s2g-form-field-hint" id="types">
        Choose up to 3 files or tab to the field and paste them.
      </div>
    </div>
  </form>
</div>
<script type="module">
  import {
    clearFileSelection,
    formatFileSize,
    getDuplicateFileIndices,
    getFileCountError,
    pasteFileSelection,
  } from '@slop2gether/theme/components/file-input.mjs';

  const picker = document.getElementById('attachments');
  const countError = document.getElementById('attachments-count');
  const names = document.createElement('ul');
  names.setAttribute('role', 'list');
  names.setAttribute('aria-live', 'polite');
  countError.after(names);

  const clearAll = document.createElement('button');
  clearAll.type = 'button';
  clearAll.className = 's2g-button';
  clearAll.textContent = 'Clear all attachments';
  clearAll.addEventListener('click', () => clearFileSelection(picker));

  function removeFile(index) {
    if (picker.matches(':disabled')) return;
    const remaining = new DataTransfer();
    Array.from(picker.files).forEach((file, position) => {
      if (position !== index) remaining.items.add(file);
    });
    picker.files = remaining.files;
    picker.dispatchEvent(new Event('input', { bubbles: true }));
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    const buttons = names.querySelectorAll('button');
    (buttons[index] ?? buttons[index - 1] ?? picker).focus();
  }

  function clearPreviews() {
    for (const image of names.querySelectorAll('img')) URL.revokeObjectURL(image.src);
  }

  function showNames() {
    const message = getFileCountError(picker.files.length, 3);
    countError.textContent = message;
    picker.setCustomValidity(message);
    if (message) picker.setAttribute('aria-invalid', 'true');
    else picker.removeAttribute('aria-invalid');

    if (picker.multiple && picker.files.length) {
      clearAll.disabled = picker.disabled;
      names.before(clearAll);
    } else {
      clearAll.remove();
    }
    clearPreviews();
    const duplicates = getDuplicateFileIndices(picker.files);
    names.replaceChildren(
      ...Array.from(picker.files, (file, index) => {
        const item = document.createElement('li');
        const name = document.createElement('bdi');
        name.textContent = file.name;
        if (file.type.startsWith('image/')) {
          const image = new Image();
          image.alt = '';
          image.onerror = () => {
            URL.revokeObjectURL(image.src);
            image.remove();
          };
          image.src = URL.createObjectURL(file);
          item.append(image);
        }
        const details = document.createElement('span');
        const size = document.createElement('bdi');
        size.className = 's2g-file-size';
        size.lang = 'en-US';
        size.textContent = formatFileSize(file.size, size.lang);
        details.append(name, ' ', size);
        item.append(details);
        if (picker.multiple) {
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 's2g-button s2g-icon-button';
          remove.disabled = picker.disabled;
          remove.setAttribute('aria-label', `Remove ${file.name}`);
          if (duplicates.has(index)) {
            const hint = document.createElement('span');
            hint.id = `${picker.id}-duplicate-${index}`;
            hint.className = 's2g-file-duplicate';
            hint.textContent = 'Possible duplicate';
            details.append(hint);
            remove.setAttribute('aria-describedby', hint.id);
          }
          remove.textContent = '×';
          remove.addEventListener('click', () => removeFile(index));
          item.append(remove);
        }
        return item;
      }),
    );
  }
  picker.addEventListener('paste', (event) => pasteFileSelection(picker, event));
  picker.addEventListener('change', showNames);
  picker.form.addEventListener('reset', () => setTimeout(showNames, 0));
</script>
```

- **Selection** — Omit `multiple` for one file. Use `accept` to suggest formats, describe them in
  the hint and validate files before processing. Selection alone does not upload anything.
- **Removal** — With `multiple`, give each file a separate button outside the picker. Remove by
  position so duplicate filenames work. Assign the remaining files in order to `input.files`
  before notifying listeners. This keeps the list, required validation and form data in sync.
- **Clear all** — Optionally place a button before the list when a multiple picker has files.
  `clearFileSelection(picker)` empties only that input, returns focus to it and dispatches bubbling
  `input` and `change` events. It ignores disabled, empty and single-file pickers. A required
  picker still needs a new selection. For a single-file picker, use a separate button with
  a specific label such as “Remove cover image” and call
  `clearFileSelection(picker, { allowSingle: true })` to opt in.
- **Keyboard** — Tab to the input and press Space or Enter to open the system picker. Keep the
  visible label linked to the input. Tab to a remove button and press Space or Enter. Focus
  moves to the next file, the previous file at the end, or the picker when the list is empty.
- **Layout** — Adding the list gives the native button the full width. Render each
  `File.name` as isolated text so long names wrap and mixed text directions stay separate.
  Without the script, the browser shows its standard selection summary.
- **States** — Use `disabled` to prevent changes. For required files, set `required` and mark
  the label accordingly. Provide a specific FormField error and retain the selection on failure.

## File count

With `multiple`, pass the file count and a positive integer limit to `getFileCountError`.
It returns an empty string within the limit and an instruction to remove the excess otherwise.
Pass a localized message as the third argument to override the instruction. Keep the status
above the list so it stays visible even for long selections. Recheck all rules after picking,
dropping, pasting, removing or resetting files. Set custom validity once with the first active error.

## Possible duplicates

For multiple selections, `getDuplicateFileIndices(files)` returns a set of zero-based positions
for all files sharing the exact same name, byte size and `lastModified` timestamp, including
the first match. Recompute it from the full list after each change. These metadata can match
even when the contents differ. Show a hint on each matching row and let users choose which
files to keep. Hints leave validity, file counts and form data unchanged.

## File sizes

Use `formatFileSize(file.size, locale)` to display bytes through petabytes in steps of 1,000.
Pass `{ binary: true }` as the third argument for steps of 1,024 (KiB, MiB and larger units).
The [FileSize](file-size.md) formatter defaults to the runtime locale. Keep the size
in its own `bdi` so it can wrap below the filename. To hide sizes, append just `name` to the item.
Compare limits against `file.size` in bytes because the display rounds to two decimal places.

To show the total, sum the original byte counts on each change and reset. Format the sum once.
Place a status region after the list and include its ID in the input's `aria-describedby` when
it has content. To show remaining space, subtract the sum from the limit in bytes before
formatting the absolute difference. On reset, remove the total and show the full allowance.

```html
<div class="s2g-file-total" id="attachments-total" role="status">
  <div><span>Total size</span><bdi lang="en-US">3.5 MB</bdi></div>
  <div><span>Over limit</span><bdi lang="en-US">500 kB</bdi></div>
  <span class="s2g-file-error">Remove files to stay within the 3 MB total limit.</span>
</div>
```

## Local image previews

The example uses a local object URL for each file with an `image/*` MIME type. Keep the filename
visible and use empty alt text for the thumbnail. If decoding fails or the type is missing,
omit the thumbnail. Preview availability does not affect validation or form data.

Call `clearPreviews()` before removing the example from the page. Omit the image block for a
text-only list. Set `--s2g-file-preview-size` on the wrapper to change the square thumbnail size
(default `var(--s2g-space-12)`). The whole image fits inside the square without cropping.

## Paste files

Attach `pasteFileSelection(picker, event)` to the picker's own `paste` event. Tab to the field
and press Ctrl+V or Command+V to paste a copied file or screenshot. Only files supplied by the
event are used. Plain text, canceled events and disabled or unfocused fields leave the selection
unchanged. Keep the picker available for browsers that do not expose copied files.

The helper replaces `input.files` with the first file or, with `multiple`, all files in order.
It dispatches bubbling `input` and `change` events once each so the same validation, previews
and form submission apply.

## Drop zone

For a larger target, insert the prompt between the input and the list in the example above.
The transparent input covers the whole prompt. Clicking or tapping anywhere on it opens the
picker. The browser handles file drops, updates `input.files` and fires the same change event.
Keep the prompt free of links and buttons. Give each prompt a unique ID.

```js
const dropLabel = document.createElement('span');
dropLabel.className = 's2g-file-drop';
dropLabel.id = 'attachments-drop';
dropLabel.textContent = 'Drop files here or choose files';
picker.after(dropLabel);
picker.setAttribute('aria-describedby', 'attachments-drop types attachments-count');
picker.addEventListener('dragenter', (event) => {
  if (event.dataTransfer.types.includes('Files')) picker.dataset.dragging = '';
});
for (const type of ['dragleave', 'drop']) {
  picker.addEventListener(type, () => delete picker.dataset.dragging);
}
```

Leave the native drop action enabled. Each new selection replaces the previous one.
Use an optional decorative SVG with `aria-hidden="true"` before the prompt text.

## Per-file errors

For optional checks, run the same rules on every change and reset. Keep all files visible.
Give each invalid entry a unique ID and include it in the input's `aria-describedby` alongside
the prompt and hint. Link each remove button to its own error. For example, inside the list:

```html
<li>
  <span id="attachments-file-1">
    <bdi>Annual report.pdf</bdi>
    <span class="s2g-file-error" id="attachments-error-1">File exceeds the 2 MB limit.</span>
  </span>
  <button
    type="button"
    class="s2g-button s2g-icon-button"
    aria-label="Remove Annual report.pdf"
    aria-describedby="attachments-error-1"
  >
    ×
  </button>
</li>
```

Set `aria-invalid="true"` and pass the first filename and error to `picker.setCustomValidity()`
to block native submission. When the selection passes, clear the message with an empty string
and restore the original ARIA attributes. Check file contents and limits again on the server.

## React

```tsx
import { FileInput, FormField } from '@slop2gether/react';

export function Attachments() {
  return (
    <FormField
      label="Attachments"
      hint="Nonempty PDF or PNG files, up to 2 MB each and 3 MB total."
    >
      <FileInput
        name="attachments"
        multiple
        appendFiles
        pasteFiles
        duplicateHint="Possible duplicate"
        duplicatesOnlyLabel="Possible duplicates only"
        searchLabel="Search by file name"
        ignoreAccents
        invalidOnlyLabel="Invalid only"
        largestFirstLabel="Largest first"
        firstErrorLabel="Go to first invalid file"
        copyInvalidLabel="Copy invalid file names"
        removeInvalidLabel="Remove invalid files"
        clearAllLabel="Clear all attachments"
        undoRemovalLabel="Undo removal"
        previewImages
        showFileSize
        showTotalSize
        showRemainingSize
        locale="en-US"
        accept=".pdf,.png,application/pdf,image/png"
        validateAccept
        fileCount
        maxFiles={3}
        minFileSize={1}
        maxFileSize={2_000_000}
        maxTotalSize={3_000_000}
        formatError="Choose a PDF or PNG file."
        minSizeError="Choose a nonempty file."
        sizeError="File exceeds the 2 MB limit."
        totalSizeError="Remove files to stay within the 3 MB total limit."
        dropLabel="Choose or drop files, or tab here to paste"
      />
    </FormField>
  );
}
```

Set `dropLabel` to a localized instruction to enable the drop zone. Omit it for the compact
picker. With `multiple`, FileInput includes remove buttons. Use `removeLabel(name, index)` to
localize their accessible names. The index starts at zero.

Use `aria-disabled="true"` to lock the selection while keeping the picker focusable and its files
in the form. Choosing, dropping, pasting, removing, clearing and undoing removals are unavailable.
Search, filters, sorting and copying remain available. Update the hint or `dropLabel` to explain
the lock. Use native `disabled` to disable the entire field and exclude it from submission.

Enable `pasteFiles` for the focused picker with or without a drop zone. Mention pasting in
the hint or prompt. Your `onPaste` runs first and can call `event.preventDefault()` to cancel.

With `multiple`, set `appendFiles` to add each new selection, drop or paste after the existing files.
The selection retains files with duplicate names. Limits, removal, `onChange` and form submission use
the combined selection. By default, each new selection replaces the previous one.

With `multiple`, pass a localized `duplicateHint` to flag each possible duplicate or
`duplicatesOnlyLabel` to offer a filter with a count. Use either option or both. Each group
includes its first match. Matches update after additions, removals and undo. The duplicate
filter hides bulk removal actions.

With `multiple`, pass a localized `invalidOnlyLabel` to show a toggle with the number of files
that fail `validateAccept`, `minFileSize` or `maxFileSize`. Each file counts once. Duplicate hints
and selection-wide limits do not count.

With `multiple`, set `searchLabel` to show a [SearchField](search-field.md) while files are
selected. It trims the query and highlights matching parts of the filename, ignoring case.
Accents matter by default. Set `ignoreAccents` to find “Résumé.pdf” with “resume”.
[Highlight](highlight.md) keeps the original spelling, including combining accents.
Duplicate detection still compares exact names, sizes and modification times.

Use `clearSearchLabel` and `formatResults(count)` to translate the clear button and result count,
including zero matches. Escape clears the text and Enter keeps the form open.

Combine search with either toggle. Toggle counts reflect the query. The search result count
also takes the active toggle into account. Press the active toggle again to release it, even
with no results. A toggle resets when its category disappears from the full selection.
Search and toggles keep the full selection, original removal indices, validation and totals
intact and hide the clear-all action. Removing the last visible row returns focus to the
active toggle or search field, or to the picker if no files remain.

With `multiple`, pass a localized `largestFirstLabel` to offer a toggle when at least two files
are selected. It sorts visible files by byte size, largest first. Equal sizes keep their selection
order. Press it again to restore selection order. Sorting works with search and either filter.
It preserves removal indices, validation, totals and the order of files submitted with the form.

With `multiple`, set `firstErrorLabel` to a localized button label to focus the first visible file that
fails `validateAccept`, `minFileSize` or `maxFileSize`. The focused row exposes its filename and
messages to screen readers. The selection and order stay intact. Duplicate hints and limits on
file count or total size alone do not show the button. The jump follows the displayed order.

With `multiple`, set `copyInvalidLabel` to show a [CopyButton](copy-button.md) when a visible file
fails a format or file size check. Activating it copies one original name per invalid entry in
display order, respecting search, filters and sorting. Duplicate hints and selection-wide limits
alone never qualify. Use `copySuccessMessage` and `copyErrorMessage` to translate the feedback.

With `multiple`, pass a localized `removeInvalidLabel` to offer a button when files fail
`validateAccept`, `minFileSize` or `maxFileSize`. It removes only visible invalid files and fires
`input` and `change` once each. Focus returns to the search field during a search with files
remaining, otherwise to the picker. The remaining files keep their order, including
possible duplicates. Count and total size limits are checked again and never trigger removal.

For a single file, set `clearLabel="Remove cover image"` to show a button while a file is
selected. Omit the label to hide the action. Clearing returns focus to the picker, removes the
preview and file errors, and fires `input` and `change` once each with an empty file list.
A required field still needs a file. With `multiple`, FileInput ignores `clearLabel`.

Pass a localized `clearAllLabel` to offer a single action for clearing all files in this field.
The button appears only with `multiple` and a nonempty selection. Other form fields keep their
values. The same `onChange` handler receives the empty file list.

With `multiple`, pass a localized `undoRemovalLabel` to restore the most recent removal of one
file, visible invalid files or the entire selection. Undo restores the original files in order,
including hidden files and duplicates, even with `appendFiles`. It clears the query or toggle
if it would hide restored files. It focuses the picker and fires
`input` and `change` once each. Choosing, dropping or pasting new files or resetting the form
discards the saved selection.

Set `previewImages` to show local thumbnails beside filenames for single or multiple selections.
FileInput releases the object URLs on removal, replacement, reset, disabling previews or unmount.

Set `showFileSize` for individual sizes and `showTotalSize` for the combined size of a nonempty
selection, including invalid files. Both displays are optional and hidden by default. Change
`locale` to reformat sizes in place and `totalSizeLabel` to translate “Total size”.
Set `binary` to show file sizes, totals, remaining space and excess in binary units. Decimal
units are the default. Default errors for `minFileSize`, `maxFileSize` and `maxTotalSize` use the
same units and locale even when sizes are hidden. Format limits in hints with
`formatFileSize(limit, locale, { binary })`. Custom messages are displayed as supplied.

With `maxTotalSize`, enable `showRemainingSize` independently of `showTotalSize`. It shows the
full allowance before selection and after reset, zero bytes remaining at the exact limit, and
the excess above it. Set `remainingSizeLabel` and `excessSizeLabel` to translate “Remaining” and
“Over limit”. The amount uses `locale`. Omit `showRemainingSize` to hide this row.

Set `maxFiles` to a positive integer with `multiple` to limit the number of files. Omit it for
unlimited selections. Use `fileCountError` to customize the instruction. All selected files
count, including invalid files and duplicate names. Users can remove any files to meet the limit.

Enable `fileCount` with `multiple` to show “2 files selected” without a limit or “2 of 3 files”
with `maxFiles={3}`. The count includes files hidden by search or filters and returns to zero
on reset. Use `unlimitedCountLabel={(count) => ...}` to translate the unlimited count.
A `fileCount={(count, limit) => ...}` formatter runs only with a valid limit.

The count stays visible above the list even when the selection exceeds the limit.
The counter and limit error share one status region. When the default error announces both
numbers, the counter stays visible without repeating them to screen readers. Keep custom
errors focused on the action to take.

Set `maxTotalSize` in bytes to enforce an inclusive limit even when sizes are hidden. Use
`totalSizeError` to customize the selection error. It updates on removal alongside the total.
All errors remain visible together. Native validation reports the first invalid file, then the
count error, then the total size error as each issue is resolved.

All checks are optional. Set `validateAccept` to enforce the comma-separated `accept` hints.
A filename extension, MIME type or wildcard such as `image/*` can match, ignoring case. Include
extensions for files with no reported MIME type. Set `minFileSize` and `maxFileSize` independently
in bytes per file. Both limits are inclusive. Use `minFileSize={1}` to reject empty files.
Use `formatError`, `minSizeError` and `sizeError` to localize the format, minimum and maximum
size messages. Format and size errors appear together if both checks fail.
Invalid files block native submission but remain in `input.files` and `FormData` until removed
or replaced. Call `form.reportValidity()` before sending form data manually.

Native props, handlers and the ref target the input. Read `event.currentTarget.files` in
`onChange` after selection or removal. Keep the input uncontrolled and mounted across view
changes. Use a native form reset to clear both the files and their names. If clearing just the
input through its ref, set its value to an empty string and dispatch a bubbling `change` event.
