# MessageReactions

Show which emoji people used on one message. Keep existing reactions directly available
and offer a short list of choices in a [Popover](popover.md). Load the base and
`message-reactions.css` or the whole theme.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-message-reactions" role="group" aria-label="React to Kit at 18:07">
    <button
      type="button"
      class="s2g-button"
      id="react"
      popovertarget="choices"
      aria-label="React to Kit at 18:07"
    >
      +
    </button>
    <div class="s2g-popover" popover="auto" id="choices" role="group" aria-labelledby="react">
      <button type="button" class="s2g-button" aria-label="Thumbs up" aria-pressed="true">
        👍
      </button>
      <button type="button" class="s2g-button" aria-label="Love" aria-pressed="false">❤️</button>
    </div>
    <div class="s2g-reaction-counts">
      <button type="button" class="s2g-button" aria-label="Thumbs up, 2" aria-pressed="true">
        <span>👍</span>2
      </button>
    </div>
  </div>
</div>
```

Connect the trigger and panel with `connectPopover` as in the Popover example. Use unique IDs
per message. On activation in either place, toggle the user's vote, update both pressed states,
the count and the accessible name. Close the panel after picking. When the last vote disappears,
return focus to the trigger before removing the button. Omit the counts row when empty.

## React

```tsx
import { useState } from 'react';
import { MessageReactions, type MessageReaction } from '@slop2gether/react/message-reactions';

const options = [
  { emoji: '👍', label: 'Thumbs up' },
  { emoji: '❤️', label: 'Love' },
];

export function CrewReactions() {
  const [value, setValue] = useState<MessageReaction[]>([
    { ...options[0], count: 2, selected: true },
  ]);
  return (
    <MessageReactions
      label="React to Kit at 18:07"
      options={options}
      value={value}
      onChange={setValue}
    />
  );
}
```

Use unique emoji strings and localize their labels. Identify the message in the trigger label.
Each entry in `value` has a positive total including your vote if `selected` is true.
`onChange` receives the next list. Store it per message in the application, as in
[MessageHistory](message-history.md). Several emoji can be selected independently.

Tap or click a count to join or withdraw. Use the smiley to choose another emoji.
Tab through buttons, activate with Enter or Space and dismiss the picker with Escape
or a click outside. Dismissing leaves every count unchanged.
