# ActionApproval

Ask before an assistant does something with consequences. The panel shows exactly what will happen, to
what, and whether it can be undone. People can edit it, approve it once or decline with a reason. Use
[ChangeProposal](change-proposal.md) for edits that are easy to take back.

## React

```tsx
import { useState } from 'react';
import { ActionApproval, type ApprovalState } from '@slop2gether/react';

export function StartFiring({ start }: { start: (program: string) => void }) {
  const [state, setState] = useState<ApprovalState>('pending');
  const [program, setProgram] = useState('600 °C, then 1200 °C');
  return (
    <ActionApproval
      title="Start firing 42 in the front kiln"
      fields={[{ id: 'program', label: 'Program', value: program, multiline: true }]}
      facts={[{ id: 'power', label: 'Uses', value: 'About 38 kWh' }]}
      undo={{ possible: false, text: 'You can switch the kiln off, but the glaze is lost then.' }}
      approveLabel="Start firing"
      state={state}
      onEdit={(values) => setProgram(values.program)}
      onApprove={() => {
        setState('running');
        start(program);
      }}
      onDecline={() => setState('declined')}
    />
  );
}
```

- `fields` hold the exact values that the action uses. Carry out what is shown there, nothing else.
  Mark a value that must not change as `fixed`.
- Name the action in `approveLabel`, such as “Start firing”. A bare “OK” leaves people guessing.
- `undo.text` says how to take the action back, or what is lost if that is impossible.
- `onEdit` receives all values by id. `validate` returns messages by id to keep the editor open.
- After `onApprove` set `state` to `running`, then `done` or `failed`. Describe the result in
  `outcome`. Keep the decided panel in the conversation.
- `onDecline` receives the reason, which may be empty. Pass it back as `reason`.
- Check permission on the server as well. An approval covers this action only, never later ones.

## Behavior

- Focus never moves to the approve button by itself, and the button is absent while someone edits or
  gives a reason. Enter in a field approves nothing.
- For half a second after the button appears it ignores presses that were meant for something else. A
  key held down since another control does nothing either.
- After a decision focus moves to the panel.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-action-approval" role="group" aria-labelledby="firing" data-state="pending">
    <strong id="firing">Start firing 42 in the front kiln</strong>
    <dl class="s2g-description-list">
      <div>
        <dt>Program</dt>
        <dd>600 °C, then 1200 °C</dd>
      </div>
    </dl>
    <p class="s2g-approval-undo" data-possible="false">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M8 2.5 14.5 13.5H1.5zM8 7v3M8 11.9v.1" />
      </svg>
      <span>The glaze is lost if you switch the kiln off.</span>
    </p>
    <div class="s2g-approval-actions">
      <button class="s2g-button" type="button" data-variant="primary">Start firing</button>
      <button class="s2g-button" type="button">Decline</button>
    </div>
  </div>
</div>
```

Keep the buttons outside a form, so that Enter in a field cannot submit them.

## Background

- [Apple](https://developer.apple.com/design/human-interface-guidelines/generative-ai) asks to get
  permission before irreversible tasks and to avoid automating actions that are hard to undo.
- [LangChain's review pattern](https://docs.langchain.com/oss/javascript/langchain/frontend/human-in-the-loop)
  offers approve, edit and reject with a reason and keeps the decision in the conversation.
