# ConflictReview

Let someone decide when a record was changed in two places. Both versions stand side by side with the
person and time. Words that differ are marked. Nothing is preselected and nothing is dropped. Use
[TextDiff](text-diff.md) to accept or reject edits to one longer draft and
[VersionHistory](version-history.md) to return to an earlier version. Load the base and
`conflict-review.css` or the full theme.

## HTML

Each field is a group of native radio buttons that share a `name`. Repeat the version label inside
every choice. It gives each radio a full name and becomes visible where long text is stacked.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-conflict-review" role="group" aria-label="Tenor bell">
    <div class="s2g-conflict-review-head">
      <div><strong>This tablet</strong><span>Oda Lindqvist (you) · 14:20</span></div>
      <div><strong>Shared list</strong><span>Ravi Menon · 14:05</span></div>
    </div>
    <div class="s2g-conflict-review-rows">
      <div class="s2g-conflict-review-row" role="radiogroup" aria-labelledby="bell-weight">
        <strong id="bell-weight">Weight</strong>
        <label data-side="mine">
          <input class="s2g-radio" type="radio" name="weight" value="mine" />
          <span
            ><small class="s2g-conflict-review-version">This tablet</small
            ><span dir="auto"><mark>612</mark> kg</span></span
          >
        </label>
        <label data-side="theirs">
          <input class="s2g-radio" type="radio" name="weight" value="theirs" />
          <span
            ><small class="s2g-conflict-review-version">Shared list</small
            ><span dir="auto"><mark>621</mark> kg</span></span
          >
        </label>
      </div>
    </div>
    <div class="s2g-conflict-review-actions">
      <span role="status">0 of 1 chosen</span>
      <button class="s2g-button" type="button" aria-disabled="true">Clear</button>
      <button class="s2g-button" type="button" data-variant="primary">Save decision</button>
    </div>
  </div>
</div>
```

Add `data-long="true"` to a row with long text to stack its versions below 40rem. For a third choice
add a label with `data-side="both"`. Below the rows, a `.s2g-conflict-review-settled` block with a
`strong` heading and a `dl` lists what needs no decision. When someone saves too early, focus the
first open group and name it in the status.

## React

```tsx
import { useState } from 'react';
import { ConflictReview, type ConflictChoices } from '@slop2gether/react/conflict-review';

export function BellConflict({ save }: { save: (choices: ConflictChoices) => void }) {
  const [choices, setChoices] = useState<ConflictChoices>({});
  return (
    <ConflictReview
      label="Tenor bell"
      mine={{ label: 'This tablet', person: 'Oda Lindqvist (you)', time: '14:20' }}
      theirs={{ label: 'Shared list', person: 'Ravi Menon', time: '14:05' }}
      fields={[
        { id: 'weight', label: 'Weight', mine: '612 kg', theirs: '621 kg' },
        {
          id: 'note',
          label: 'Note',
          mine: 'Hairline crack at the lip. Do not ring.',
          theirs: 'Hairline crack at the lip. Ring by hand only.',
          both: 'Yours first, then the shared note',
        },
      ]}
      settled={[{ id: 'year', label: 'Cast', value: '1748', detail: 'The same in both' }]}
      choices={choices}
      onChoicesChange={setChoices}
      onApply={() => save(choices)}
    />
  );
}
```

- **Fields** — Pass only the fields that both sides changed to different values. Merge the others in
  the app and list them in `settled` with who changed them. Values can be text or elements such as
  images. Differing words are marked when both values are strings with words in common.
- **Choices** — `choices` maps field ids to `mine`, `theirs` or `both`. A missing key is open. Offer
  `both` only where the app can really keep both, for example by joining two notes. **Whole record**
  sets every field at once and appears with two or more fields. **Clear** opens them again.
- **Deletion** — Set `deleted` on the version that no longer exists. The review then asks a single
  question, keep or delete, and shows the remaining version in full. Every field receives the same
  choice. Pass at least one field. Use `note` for a reason given with the deletion.
- **Undo** — Keep both versions and the choices with the saved decision, also after it was sent. Offer
  an undo that opens the review again.
- **Keyboard** — Tab reaches each group and the arrow keys choose within it. **Save decision** stays
  available. With an open field it moves there and names it instead of calling `onApply`.
- **Space** — Head and actions stay visible while the fields scroll. From 40rem the field names move
  into their own column. Match a different backdrop with `--s2g-conflict-review-background` (default
  `--s2g-page`).
- **Localization** — Translate the version labels and every entry of `labels`.
