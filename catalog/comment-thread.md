# CommentThread

Keep a question and its replies beside the passage or item they concern. Show the
oldest comment first. Keep resolved conversations readable and offer Reopen in place
of the reply field. Use [MessageHistory](message-history.md) for a chat.

Load the base and `components/comment-thread.css`. It includes [Button](button.md)
and [Textarea](textarea.md).

```html
<div data-s2g-theme="daylight">
  <div class="s2g-comment-thread" role="group" aria-label="Market entrance">
    <ol aria-live="polite" role="list">
      <li><bdi>Eli</bdi><span dir="auto">Which gate is step-free?</span></li>
    </ol>
    <div class="s2g-comment-actions">
      <textarea class="s2g-textarea" rows="1" aria-label="Reply" placeholder="Reply"></textarea>
      <div>
        <button type="button" class="s2g-button">Resolve</button>
        <button type="button" class="s2g-button" data-variant="primary" disabled>Reply</button>
      </div>
    </div>
  </div>
</div>
```

With an empty list, replace the actions with an Add comment button. Open the field
on activation and let Hide preserve the draft. Enable posting for nonblank text.
Append replies using `textContent` and clear the draft after posting. To resolve,
replace the field and posting action with a status and change Resolve to Reopen.
Restore any unfinished reply when reopened.

## React

```tsx
import { useState } from 'react';
import { CommentThread, type ThreadComment } from '@slop2gether/react/comment-thread';

export function MarketEntrance() {
  const [comments, setComments] = useState<ThreadComment[]>([]);
  const [draft, setDraft] = useState('');
  const [resolved, setResolved] = useState(false);

  return (
    <CommentThread
      label="Market entrance"
      comments={comments}
      draft={draft}
      onDraftChange={setDraft}
      resolved={resolved}
      onResolvedChange={setResolved}
      onPost={(text) => {
        setComments([...comments, { id: String(comments.length), author: 'You', text }]);
        setDraft('');
      }}
    />
  );
}
```

Set `defaultWriting` when creating a new [image pin](image-comments.md) to start with the
empty composer open and focused. Keep a separate state per item, for example per change in a [TextDiff](text-diff.md).
Give each group a descriptive `label` and each comment a stable unique ID within the
thread. The application owns the history, draft and resolution. Posting passes trimmed
text to `onPost`. For remote storage, clear only the submitted draft after success.

Tab to controls and activate buttons with Space or Enter. Enter in the field inserts
a line break. Ctrl+Enter or Command+Enter posts. Translate actions and status through
`labels` with `start`, `resume`, `hide`, `comment`, `reply`, `resolve`, `resolved` and `reopen`.
