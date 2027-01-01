# TagInput

Add, edit and remove free-form tags or paste a list. Use [MultiSelect](multi-select.md) for a fixed set of
choices. Load the full theme or `base.css` and `components/tag-input.css`, which includes the
text field, button and active filter styles.

## HTML

```html
<div data-s2g-theme="keynote">
  <label for="tag">Article tags</label>
  <fieldset class="s2g-tag-input">
    <div>
      <input
        id="tag"
        class="s2g-text-field"
        autocomplete="off"
        placeholder="New tag"
        aria-describedby="tag-count"
      />
      <button type="button" class="s2g-button" disabled>Add</button>
      <div id="tag-duplicate" role="status" dir="auto"></div>
    </div>
    <div id="tag-count" role="status"><bdi>1 of 5 tags</bdi></div>
    <div aria-live="polite">
      <ul class="s2g-active-filters" role="list" aria-label="Article tags" data-editable="true">
        <li>
          <button type="button" aria-label="Edit Typography">
            <span dir="auto">Typography</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path
                d="M2 14l1-4 9-9 3 3-9 9zM10 3l3 3"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          <button type="button" aria-label="Remove Typography">
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
            </svg>
          </button>
        </li>
      </ul>
    </div>
    <div role="status"></div>
    <input type="hidden" name="tags" value="Typography" />
  </fieldset>
</div>
```

Wire the controls in your application.

- Trim leading and trailing whitespace. Disable Add for empty text and duplicates.
  Match exactly by default. To ignore case, compare lowercase copies for all three operations.
  Keep spaces and commas inside a tag. Render user text with `textContent`.
- For a duplicate, show a message after the buttons in the same row. Use the status
  region for Add and a uniquely identified `div` inside the live list item for edits.
  Set `aria-invalid="true"` and append the message ID to that input’s `aria-describedby`.
  Clear the message and restore previous attributes when the conflict ends. Exclude the
  tag being edited from the comparison. Optionally add a `type="button"` action next to
  the message to reveal and focus the matching tag as for the first error below.
- To explain an invalid tag, append a `<span data-error id="tag-error-1" dir="auto">` with
  the reason inside its label. Give each message a unique ID and reference it from both
  buttons with `aria-describedby`. While editing, link the input to the current reason
  as for a duplicate.
- For long lists, optionally place a `type="button"` action before the list when saved tags
  have errors. Reveal the first invalid tag if hidden and focus its open editor or Edit button.
  If neither is available, focus the list item with `tabindex="-1"`. Never activate Remove.
- On Add or Enter, append the tag, clear the draft and focus the input. Prevent Enter from
  submitting the form. Leave Enter alone during input method composition.
- To support lists, intercept paste only when the plain text contains a line break or
  an explicitly configured separator. Keep the draft and let the browser handle single tags.
  Trim each entry and append new tags in order, skipping blanks, duplicates and tags longer
  than `maxLength`.
- For optional paste feedback, update a separate `role="status"` after the list. Report the
  number added and group skipped tags by reason. Continue checking entries after the limit is
  reached. Ignore empty entries and preserve the draft even when nothing fits.
- To offer undo, place a `type="button"` after the paste status when tags were added.
  Remove only the appended tags and focus the new tag input. Retire the action on the
  next list paste or any change to the committed tags.
- Stop adding at the tag limit, even during paste. Make only the new tag input read-only and
  disable Add. Announce the limit in a `role="status"` element after the list and append
  its ID to the input’s `aria-describedby` until space is available again.
- For a running count, link a separate status to the input with `aria-describedby` alongside
  any hints. Update it from the committed tags, including those hidden when collapsed.
- Activate a tag label to replace its list item with the editor below. Focus and select its text.
  Use the same length limit and trimming as for Add. Disable Save for blank, unchanged or duplicate
  values. Save or Enter replaces just that tag in place. Cancel or Escape keeps the original.
  Return focus to the tag. Leave the new tag draft and any other edits intact.
- Use the separate × button to remove a tag. Focus the next remove button, the previous one at
  the end, or the input when the list empties. Omit the empty list but keep its live region.
- To collapse a long list, place the [ActiveFilters](active-filters.md) toggle after the
  initial tags. Keep drafts keyed by tag when hiding editors. Leave focus on the toggle so
  Tab reaches the first revealed tag. After removal, include the newly revealed tag when
  choosing the next focus target.
- To restore unfinished text, store the new tag draft and the open edits keyed by their tag.
  Fill the inputs and open those editors on load without moving focus. Expand a collapsed list
  if one of them is hidden. Delete an edit when it is saved or canceled or its tag is removed.
- To pause editing, set `aria-disabled="true"` on the draft inputs and all buttons that
  change tags or drafts. Make the inputs `readonly` and block clicks, Enter, Escape, list
  paste and undo. Keep the list toggle and navigation to errors and duplicates available.
- For read-only review, keep the new tag input focusable with `readonly`. Hide drafts, omit
  editing buttons and skip paste handling. Display each saved tag in a
  `<span data-readonly dir="auto">` inside its list item and keep the list toggle available.
- Submit one hidden input per tag under the same name. Leave the draft unnamed.
  Disable the fieldset to prevent changes and exclude all tags from submission.

```html
<li data-editing="true">
  <input
    class="s2g-text-field"
    aria-label="Edit Typography"
    value="Typography"
    autocomplete="off"
  />
  <button type="button" disabled>Save</button>
  <button type="button">Cancel</button>
</li>
```

## React

```tsx
import { useState } from 'react';
import { FormField, TagInput } from '@slop2gether/react';

export function ArticleTags() {
  const [tags, setTags] = useState(['Typography']);
  return (
    <FormField
      label="Article tags"
      hint="Press Enter, tap Add or paste one per line. Select a tag to edit or × to remove."
    >
      <TagInput
        editable
        goToDuplicateLabel="Go to existing tag"
        firstErrorLabel="Go to first error"
        tagError={(tag) => (tag.length < 2 ? 'Use at least two characters.' : null)}
        ignoreCase
        pasteLines
        pasteFeedback
        undoPasteLabel="Undo paste"
        maxLength={40}
        maxTags={5}
        tagCount
        maxVisible={2}
        name="tags"
        value={tags}
        onValueChange={setTags}
        placeholder="New tag"
      />
    </FormField>
  );
}
```

Enable `editable` for separate edit and remove buttons. By default the entire tag removes it,
as in [ActiveFilters](active-filters.md). Only saving a valid change calls `onValueChange`
during editing. Moving focus leaves edits open. Localize `editLabel={(tag) => ...}`,
`saveLabel` and `cancelLabel`.

### Keep unfinished text

Text that is typed but not added or saved stays inside the component by default and is lost when it
unmounts. Hold it in your app to keep it across pages and reloads or to name it in a save bar.

```tsx
const [tags, setTags] = useState(['Typography', 'Color']);
const [draft, setDraft] = useState('');
const [editDrafts, setEditDrafts] = useState<Record<string, string>>({});

<TagInput
  editable
  value={tags}
  onValueChange={setTags}
  draft={draft}
  onDraftChange={setDraft}
  editDrafts={editDrafts}
  onEditDraftsChange={setEditDrafts}
/>;
```

- `draft` is the text of the new tag and `''` when there is none. `onDraftChange` also reports `''`
  after the tag is added. Pasting a list and undoing it leave the draft alone.
- `editDrafts` maps each tag being edited to its current text, such as `{ "Color": "Colour" }`. It can
  hold several tags and be stored as JSON. A tag without an entry is not being edited.
  `onEditDraftsChange` receives the whole object when an editor opens, its text changes, or the
  edit ends because it is saved or canceled or its tag is removed.
- An editor that was just opened holds the unchanged tag. Compare the trimmed text with the tag
  before you report it as unsaved.
- Use either pair alone. Pass the value and its callback together.

Restored text opens its editors without taking focus. If one of them is behind “Show more”, the list
expands. People can collapse it again.

Saving an edit calls `onValueChange` and then `onEditDraftsChange` in the same event. Adding a tag
calls `onValueChange` and then `onDraftChange`. If you keep them in one state object, use updater
functions such as `setForm((form) => ({ ...form, tags }))` so that the second call keeps the first.

If a tag disappears from `value` in another way, its entry stays in `editDrafts` and the editor
opens again once the tag returns. Entries whose key is missing from `value` are text without a tag.
Show it to people or delete it. Drafts also stay unchanged while `readOnly`, `aria-disabled` or
`disabled` is set or `editable` is off.

### Errors, limits and lists

Return a localized message from `tagError(tag)` for each invalid tag and `null` or `undefined`
for valid ones. The message appears with the tag, including in read-only mode. While editing,
the callback receives the trimmed, nonempty draft. Duplicate warnings take priority.
These messages leave adding, pasting, saving and form values intact. Check the committed
values in your submit handler before accepting the list.

Pass `firstErrorLabel` with a localized action label to jump to the first saved tag with a
`tagError` message. The action appears only while such a tag exists. It expands the list if
needed and focuses the tag’s editor, Edit button or list item without changing any drafts.

Set `aria-disabled` to `true` or `"true"` to lock editing without moving focus. New tags and
unfinished renames stay visible as drafts. Only committed tags are submitted. Unlocking
restores editing and keeps any pending paste undo available.

Set `readOnly` to show only committed tags and keep the input focusable, the list expandable
and the tags included in form submissions. Translate the “Read only” placeholder with
`readOnlyLabel`. Switching back restores the new tag draft and any unfinished renames.
Use `disabled` to block focus and exclude all tags from submission.

Set `maxVisible` to a positive integer to show the first few tags. Omit it to show all tags.
When more tags exist, translate the toggle with `moreLabel(count)` and `collapseLabel`
(defaults “Show 3 more tags” and “Show fewer tags”). If hidden tags have errors, the button
includes their count, for example “Show 3 more tags (2 errors)”. Translate the entire label
with `moreWithErrorsLabel(count, errorCount)`. Both counts refer to hidden, committed tags.
Collapsing keeps new and edited drafts.
Hidden tags still count toward `maxTags`, participate in duplicate checks and submit in order.
Only committed values are submitted.

Use `duplicateMessage` to translate “This tag already exists.” for both new tags and edits.
Pass `goToDuplicateLabel` to show a localized button next to either warning. It reveals the
first matching saved tag and focuses its open editor, Edit button or list item without
changing tags or drafts.

Matching is case-sensitive after trimming by default. Enable `ignoreCase` to compare lowercase
copies when adding, editing or pasting tags. You can rename “Color” to “COLOR” but cannot add
“color” alongside it. Tags and paste feedback keep the original spelling. An unchanged tag
keeps Save disabled without a warning.

Enable `pasteLines` to split pasted text on line breaks while keeping commas inside tags.
With `pasteLines`, each character in `pasteSeparators` also splits the list. For example,
`pasteSeparators=",;"` accepts commas, semicolons and line breaks together. A list paste
preserves the draft and calls `onValueChange` once if any new tags fit. Without a matching
separator or with `pasteLines` off, pasting edits the draft only.

With `pasteLines`, enable `pasteFeedback` for a summary below the tags. For custom wording,
pass a function such as `pasteFeedback={({ added }) => added.length + ' added'}`. It receives
a `TagPasteResult` with four arrays of trimmed strings in input order. Each nonblank entry
counts once. Check for matches with existing or newly added tags (`duplicates`), then
`maxLength` (`tooLong`), then available slots (`overLimit`). All other entries go into `added`.
The next list paste replaces the summary. Changing the committed tags clears it.

With feedback enabled, pass a translated `undoPasteLabel` to offer a button after a paste
adds tags. Undo calls `onValueChange` once with the previous tags and returns focus to the
new tag input. Typing in the draft clears the summary unless undo is available. The draft
and unfinished edits to existing tags survive undo. Replacing or reordering tags externally
also clears the action, even if the same list is later restored.

Pass a nonnegative integer as `maxTags` to cap additions. Omit it for unlimited tags.
Pasting keeps the first valid new tags that fit, in order. At or above the limit, the
draft stays intact and read-only. You can still edit and remove tags. Lowering the limit
never discards existing values. Use `limitMessage` to localize the announcement.

Enable `tagCount` to show a running total below the input. The status describes the input and
counts all committed tags in `value`, including collapsed tags. Drafts and skipped duplicates
do not increase the count.

- Without a limit, `tagCount` shows “1 tag” or “2 tags”. Localize it with
  `unlimitedCountLabel={(count) => count + (count === 1 ? " recipient" : " recipients")}`.
- With `maxTags`, the default is “1 of 5 tags”. A formatter such as
  `tagCount={(count, limit) => count + " of " + limit + " selected"}` runs only with a numeric
  limit. If the limit can change, provide `unlimitedCountLabel` alongside that formatter to
  keep the counter visible when the limit is removed.

Pass unique, trimmed, nonempty strings in display order. Read committed tags with
`formData.getAll('tags')`. Reset the array and change the component key to discard a draft
when switching records. If your app holds the drafts, reset them too. Add FormField styles if using the wrapper.

The ref, label and descriptions target the new tag input. `maxLength` applies to all inputs. Localize `addLabel`,
`tagsLabel` and `removeLabel={(tag) => ...}`. Apply `className` and `style` to the fieldset.
Use `--s2g-tag-input-gap` around the input and `--s2g-active-filters-gap` between tags.
