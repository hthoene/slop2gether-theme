# MessageRevision

Correct an earlier message and continue from there. The previous course stays available as a version.
Use it as the content of your own messages in a [MessageHistory](message-history.md).

## React

```tsx
import { MessageHistory, MessageRevision } from '@slop2gether/react';

type Question = { place: string; versions: string[]; version: number };

export function Questions({
  question,
  revise,
  show,
}: {
  question: Question;
  revise: (text: string) => void;
  show: (version: number) => void;
}) {
  return (
    <MessageHistory
      label="Questions about the kiln"
      live="off"
      messages={[
        {
          id: question.place,
          sender: 'You',
          outgoing: true,
          plain: true,
          content: (
            <MessageRevision
              text={question.versions[question.version - 1]}
              version={question.version}
              versionCount={question.versions.length}
              onRevise={revise}
              onVersionChange={show}
            />
          ),
        },
      ]}
    />
  );
}
```

- Set `plain` on the message, as this component draws its own bubble.
- In `onRevise` add a sibling to the message, then ask for a new answer. Keep the old message and
  everything after it. In `onVersionChange` show the chosen sibling with its own continuation.
- Use one `id` for all versions of a message, such as the id of the message before it. The row then
  stays in place and keeps focus while the rest of the conversation changes.
- Say in `labels.hint` what happens to work outside the conversation, for example accepted changes.

## Behavior

- **Edit message** opens a field with the text. Ctrl+Enter or Cmd+Enter sends, Escape cancels and
  returns focus. Unchanged text can't be sent.
- With two or more versions the arrows switch between them.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-message-revision">
    <div class="s2g-revision-text">How long does the kiln need to cool?</div>
    <div class="s2g-revision-tools">
      <button class="s2g-button" type="button">Edit message</button>
    </div>
  </div>
</div>
```

## Background

[Microsoft's guidelines](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/)
ask to make it easy to edit, refine or recover when a system is wrong.
