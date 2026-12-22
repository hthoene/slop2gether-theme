# AssistantQuestion

Let an assistant ask when a wrong guess would cost more than an answer. A single choice is sent with
one press. Nothing is selected in advance.

## React

```tsx
import { useState } from 'react';
import { AssistantQuestion, type QuestionAnswer } from '@slop2gether/react';

export function FiringQuestion() {
  const [answer, setAnswer] = useState<QuestionAnswer>();
  return (
    <AssistantQuestion
      question="How hot should firing 42 get?"
      choices={[
        { id: '5', label: 'Cone 5', description: 'Fen Green stays put.' },
        { id: '6', label: 'Cone 6', description: 'Harder clay, but the glaze may run.' },
      ]}
      ownAnswer
      answer={answer}
      onAnswer={setAnswer}
      onChangeAnswer={() => setAnswer(undefined)}
    />
  );
}
```

- Say in `hint` why the answer matters. Put the consequence of a choice into its `description`.
- `ownAnswer` adds a text field. Leave out `choices` for an open question.
- `multiple` collects several choices and sends them with a button.
- `onAnswer` receives `{ choices, text }`. Pass it back as `answer` to show what was chosen.
- `onChangeAnswer` reopens the question. Leave it out once something irreversible depends on it.
- For consent to an action use [ActionApproval](action-approval.md).

## Behavior

- Each choice is a button. Enter in the text field sends your own answer.
- After answering, focus moves to the question, which now contains the answer.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-assistant-question" role="group" aria-labelledby="cone">
    <strong id="cone">How hot should firing 42 get?</strong>
    <div>
      <ul role="list">
        <li>
          <button type="button"><strong>Cone 5</strong></button>
        </li>
        <li>
          <button type="button"><strong>Cone 6</strong></button>
        </li>
      </ul>
    </div>
  </div>
</div>
```

## Background

[Microsoft's guidelines](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/)
suggest asking when a system is in doubt about a goal instead of acting on a guess.
