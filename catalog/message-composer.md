# MessageComposer

Keep attachments and the send button within reach while writing a reply. Load the base and
`message-composer.css` or the full theme. For a standalone upload with validation and previews,
see [FileInput](file-input.md).

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-message-composer">
    <ul role="list" aria-live="polite">
      <li>
        <div class="s2g-attachment-preview">
          <div>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M5 2h9l5 5v15H5z M14 2v5h5 M8 12h8 M8 16h6" />
            </svg>
            <span><bdi>Cues.pdf</bdi><bdi class="s2g-file-size">42 kB</bdi></span>
          </div>
        </div>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Remove Cues.pdf">
          <span aria-hidden="true">×</span>
        </button>
      </li>
    </ul>
    <div class="s2g-message-row">
      <input type="file" multiple hidden />
      <button type="button" class="s2g-button s2g-icon-button" aria-label="Attach files">
        <span aria-hidden="true">+</span>
      </button>
      <textarea class="s2g-textarea" rows="1" data-auto-grow="true" aria-label="Message"></textarea>
      <button
        type="button"
        class="s2g-button s2g-icon-button"
        data-variant="primary"
        aria-label="Send message"
      >
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  </div>
</div>
```

Open the file input from the attach button. Append selected files to the current draft and
reset the picker so the same file can be chosen again. Render each file with a removal button.
Focus its neighbor or the attach button after removal. Disable send for whitespace alone.
Use [Textarea](textarea.md) with one row and a scrollable height limit. Where CSS content
sizing is unavailable, measure the field on input and resize.

## React

```tsx
import { useState } from 'react';
import { MessageComposer, type MessageDraft } from '@slop2gether/react/message-composer';

export function Reply({
  room,
  members,
  post,
}: {
  room: string;
  members: readonly string[];
  post: (room: string, draft: MessageDraft) => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, MessageDraft>>({});
  const empty = { text: '', files: [] };
  const update = (draft: MessageDraft) => setDrafts((all) => ({ ...all, [room]: draft }));
  return (
    <MessageComposer
      key={room}
      label={`Message to ${room}`}
      mentions={members}
      draft={drafts[room] ?? empty}
      onChange={update}
      onSend={(draft) => {
        post(room, draft);
        update(empty);
      }}
    />
  );
}
```

Keep the parent mounted across conversations. Key the composer by conversation to isolate
file pickers. Drafts contain text, local File objects and an optional quote. The [rehearsal example](../examples/gallery/MessageComposer.example.tsx)
keeps text and attachments in the local log. For asynchronous delivery, disable the pending
composer with `disabled` and clear the corresponding draft only after success.

To quote a message, set `draft.quote` to `{ id, sender, text }` with the original ID and a
plain text preview. Include file names for attachment-only messages. Keep the quote when
editing text or files. The remove button clears just the quote and focuses the field.
Translate `replyingLabel(sender)` and `removeQuoteLabel`. In HTML, place a
`.s2g-message-reply` before the file list with a status div containing a strong label and a
text div, followed by a remove icon button. Reference the status ID with `aria-describedby`
on the textarea. A quote alone cannot be sent.

## Mention people

Pass the current room’s distinct display names in `mentions` to enable suggestions. Omit it
for direct messages. Translate `mentionsLabel` for the list. Type `@` at the start of a line,
after whitespace or an opening bracket and filter by part of a name. An email address stays
plain text. Use Up and Down to move, Enter or a tap to insert, and Escape to dismiss the list
before leaving the chat. The choice replaces the current @ word, adding a space at the end of
the draft. Mentions are plain text. The application owns notifications and member identities.

In HTML, add a manual popover with class `.s2g-message-mentions` and a labelled listbox role
inside the row. Position it close to the row within the visible viewport. Keep focus in the
textarea with `aria-autocomplete="list"`, point `aria-controls` at the open list and
`aria-activedescendant` at the selected option. Give each option a unique ID, `role="option"`
and `aria-selected`. Close on blur or when no names match.

## Send and resize

With the list closed, Enter inserts a line break. Ctrl+Enter or Command+Enter sends, as does the arrow button.
Files alone are enough. Set `attachments={false}` to leave out the file button. In HTML omit it and
add `data-text-only` to `.s2g-message-row`. [AttachmentPreview](attachment-preview.md) opens a larger image
without changing the draft. Translate `previewLabel(file)` and `closeLabel`.
Translate `label`, `placeholder`, `attachLabel`, `sendLabel`,
`removeLabel(file, index)` and set `locale` for file sizes. Use `accept` to hint at file types.

Keep the composer outside the scrolling [MessageHistory](message-history.md). Allow the page to scroll when the
keyboard opens. In a fixed app shell, fit the shell to the visual viewport and reserve the
bottom safe area. React brings the focused row into view on resize and caps field growth at
9rem or one third of the visible height, whichever is smaller. Set `--s2g-textarea-max-height`
to change the 9rem limit.
