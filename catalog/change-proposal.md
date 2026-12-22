# ChangeProposal

Offer changes to existing content for a decision. Every change shows its old and new version and the
reason. People take some, leave others and can change their mind later.

## React

```tsx
import { useState } from 'react';
import { ChangeProposal, type ProposedChange } from '@slop2gether/react';

const plan: ProposedChange[] = [
  {
    id: 'bowls',
    label: 'Nine bowls',
    before: 'Top shelf',
    after: 'Middle shelf',
    reason: 'The top shelf runs hotter.',
    state: 'pending',
  },
];

export function ShelfPlan() {
  const [changes, setChanges] = useState(plan);
  return (
    <ChangeProposal
      label="Shelf plan for firing 42"
      changes={changes}
      onDecide={(ids, state) =>
        setChanges(
          changes.map((change) => (ids.includes(change.id) ? { ...change, state } : change)),
        )
      }
    />
  );
}
```

- Apply the content change in `onDecide`. `pending` takes a decision back, so restore the old content.
- Leave out `before` for an addition and `after` for a removal.
- Put a [SourceReference](source-reference.md) into `reason` where one exists.
- If the content was edited since, pass its current state as `before` and explain it in `note`. Set
  `final` when a decision can no longer be taken back here, and offer the document's own history.
- For whole texts put a [TextDiff](text-diff.md) with `review` beside the conversation. For states of
  the document use [EditHistory](edit-history.md) or [VersionHistory](version-history.md).

## Behavior

- Nothing is accepted in advance. With two or more open changes, the last row decides them together.
- The chosen button becomes **Undo** and keeps focus.
- The number of open changes is a status, so each decision is confirmed.
- Every row has `data-change` with its id and can take focus. Use it to link content to its proposal.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-change-proposal" role="group" aria-labelledby="plan">
    <div class="s2g-change-head">
      <strong id="plan">Shelf plan for firing 42</strong>
      <span role="status">1 of 1 open</span>
    </div>
    <ul role="list">
      <li data-state="pending">
        <div class="s2g-change-text">
          <div class="s2g-change-label"><strong>Nine bowls</strong></div>
          <div data-side="before">
            <span aria-hidden="true">−</span>
            <span class="s2g-change-side">Before: </span>
            <span><del>Top</del> shelf</span>
          </div>
          <div data-side="after">
            <span aria-hidden="true">+</span>
            <span class="s2g-change-side">After: </span>
            <span><ins>Middle</ins> shelf</span>
          </div>
        </div>
        <div class="s2g-change-actions">
          <button class="s2g-button" type="button">Accept</button>
          <button class="s2g-button" type="button">Reject</button>
        </div>
      </li>
    </ul>
  </div>
</div>
```

## Background

[Apple](https://developer.apple.com/design/human-interface-guidelines/generative-ai) asks to make
generated results easy to refine or revert and to acknowledge when a correction takes effect.
