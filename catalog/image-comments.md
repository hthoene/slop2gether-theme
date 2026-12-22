# ImageComments

Mark details on one image and open the same discussions from a numbered list.
Use [ImageComparison](image-comparison.md) to compare two versions.
Load the base and `components/image-comments.css`. It includes [Button](button.md)
and [CommentThread](comment-thread.md).

```html
<div data-s2g-theme="daylight">
  <div class="s2g-image-comments" role="group" aria-label="Pier proof">
    <div data-artwork>
      <div data-frame>
        <button
          type="button"
          data-place
          aria-label="Choose a spot"
          aria-describedby="keys"
        ></button>
        <span data-cursor style="left: 50%; top: 50%"></span>
        <img src="pier.jpg" alt="Fishing boats tied to a pier" />
        <button
          type="button"
          data-pin
          data-left
          style="left: 75%; top: 40%"
          aria-current="true"
          aria-label="Pin 1, Check the bow line"
        >
          1
        </button>
      </div>
      <div data-guide>Select a spot on the image to comment.</div>
      <span data-hint id="keys" aria-live="polite">Use arrows, then Enter. 50%, 50%</span>
    </div>
    <div data-panel>
      <strong>Image comments</strong>
      <ol role="list">
        <li>
          <button type="button" aria-current="true"><b>1</b><bdi>Check the bow line</bdi></button>
        </li>
      </ol>
      <div data-discussion role="group" aria-label="Pin 1" tabindex="-1">
        <div data-heading>
          <strong>Pin 1</strong>
          <button class="s2g-button" type="button">Show on image</button>
        </div>
        <div class="s2g-comment-thread" role="group" aria-label="Bow line">
          <ol role="list">
            <li><bdi>Eli</bdi><span>Check the bow line</span></li>
          </ol>
        </div>
      </div>
    </div>
  </div>
</div>
```

Keep the entire image visible at its natural aspect ratio. Measure the click or tap
relative to the placement button. Divide each offset by the corresponding dimension
and store both fractions from the top left. Position the pointed corner in percentages.
Add `data-left` when x exceeds 0.5 and `data-above` when y exceeds 0.5.

Make the placement button the first tab stop. Move the cursor with arrows by 1%,
or 10% with Shift. Announce both coordinates and use Enter or Space to place the pin.
Focus the new comment field. On pin or list activation, set `aria-current` on both
controls, focus the discussion and return focus to the pin from Show on image.
Keep resolved items in the list with a status after the label. Include the
[thread actions](comment-thread.md) to post, reply, resolve and reopen.

## React

```tsx
import { useState } from 'react';
import { ImageComments, type ImageCommentPin } from '@slop2gether/react/image-comments';
import { CommentThread, type CommentThreadProps } from '@slop2gether/react/comment-thread';

export function PierProof({ thread }: { thread: (id: string) => CommentThreadProps }) {
  const [pins, setPins] = useState<ImageCommentPin[]>([]);
  const [selectedId, select] = useState<string | null>(null);
  return (
    <ImageComments
      label="Pier proof"
      pins={pins.map((pin) => {
        const { comments, resolved } = thread(pin.id);
        return { ...pin, label: comments[0]?.text ?? pin.label, resolved };
      })}
      selectedId={selectedId}
      onPinSelect={select}
      onAdd={(point) => {
        const id = crypto.randomUUID();
        setPins([...pins, { ...point, id, label: 'New comment' }]);
        select(id);
      }}
      renderDiscussion={(id) => <CommentThread {...thread(id)} defaultWriting />}
    >
      <img src="pier.jpg" alt="Fishing boats tied to a pier" />
    </ImageComments>
  );
}
```

Pass a single noninteractive image or SVG. Use unique stable pin IDs and `x` and `y`
in the range 0–1. Select the new ID when handling `onAdd`. Supply thread props
from application state keyed by image and pin, including an empty thread for new IDs.
Only the selected discussion is mounted. Preserve drafts independently of selection.
Translate controls through `labels` with `place`, `keys`, `pin`, `show`, `resolved` and `list`.
