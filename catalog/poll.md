# Poll

Use a poll for an immediate, changeable vote. For a setting without public counts, use
[Radio](radio.md). Load the theme or combine the base with `poll.css`, which imports the
radio styles. Place the poll on a neutral surface with the theme text color.

## HTML

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-poll">
    <legend>Where should we put the solo mic?</legend>
    <div data-summary>Choose one · 3 votes</div>
    <label>
      <input
        class="s2g-radio"
        type="radio"
        name="mic"
        value="piano"
        aria-label="By the piano, 2 votes"
        checked
      />
      <bdi>By the piano</bdi>
      <span data-count>2</span>
      <span data-track aria-hidden="true"><span style="inline-size: 66.67%"></span></span>
    </label>
    <label>
      <input
        class="s2g-radio"
        type="radio"
        name="mic"
        value="front"
        aria-label="Downstage centre, 1 vote"
      />
      <bdi>Downstage centre</bdi>
      <span data-count>1</span>
      <span data-track aria-hidden="true"><span style="inline-size: 33.33%"></span></span>
    </label>
  </fieldset>
</div>
```

Group radios under a unique name per poll. On change, replace the previous choice and
recompute the counts, accessible labels and total. Set each bar to its share of all votes,
or zero when nobody has voted. Keep the answer order stable.

## React

```tsx
import { useState } from 'react';
import { Poll } from '@slop2gether/react/poll';

export function MicVote() {
  const [vote, setVote] = useState<string>();
  return (
    <Poll
      question="Where should we put the solo mic?"
      options={[
        { value: 'piano', label: 'By the piano', otherVotes: 1 },
        { value: 'front', label: 'Downstage centre', otherVotes: 1 },
      ]}
      value={vote}
      onValueChange={setVote}
    />
  );
}
```

- Supply distinct values and labels. Each `otherVotes` is a nonnegative integer excluding
  the current voter. The component adds one only to the selected option. Omit `value` before
  the first vote. Keep one value per poll in the app, including across message list remounts.
- Tap an answer or Tab to the group and press Space. Arrow keys move the vote immediately.
  The checked radio marks your choice. Use `disabled` to close voting and keep results visible.
- Localize `instruction` and `formatVotes(count)`. Set `name` for form submission or let
  React generate one. Adjust bar height with `--s2g-poll-track-height`.
