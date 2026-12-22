# AssistantActivity

Say what an assistant is doing, next to a **Stop** button that never moves. Keep it mounted between the
conversation and the [MessageComposer](message-composer.md). It reserves its height, so starting and
stopping shifts nothing.

## React

```tsx
import { AssistantActivity } from '@slop2gether/react';

export function Status({
  activity,
  answer,
  stop,
}: {
  activity?: string;
  answer?: string;
  stop: () => void;
}) {
  return (
    <AssistantActivity activity={activity} result={answer} onStop={stop}>
      Answers can be wrong. Check them against the kiln log.
    </AssistantActivity>
  );
}
```

- `activity` describes the current work in a few words. Leave it out while the assistant waits.
- `children` fill the row in the meantime. State a limit together with a way to check it.
- `result` is read out once when the activity ends. Pass the finished answer as Markdown, or a short
  sentence such as “Stopped” or “Your approval is needed”.
- Leave out `onStop` while an approved action is on its way and can no longer be stopped.

## Behavior

- Screen readers hear each new activity and then the result. Set `live="off"` on
  [MessageHistory](message-history.md) so that fragments of the answer stay silent. Tables and code are
  announced by their size and can be read in place.
- When **Stop** or a control in `children` disappears while it has focus, focus moves to this row. Tab continues from there.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-assistant-activity" data-active="true" tabindex="-1">
    <div>Reading the log of firing 41</div>
    <div><button class="s2g-button" type="button">Stop</button></div>
    <span role="status">Reading the log of firing 41</span>
  </div>
</div>
```

Update the visible text and the status together. Write the answer into the status only when complete.

## Background

[Smashing Magazine](https://smashingmagazine.com/2026/11/making-immersive-llm-chat-experiences-more-accessible/)
recommends one separate live region, a short message while waiting and the reply only once it is
complete.
