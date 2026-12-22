# AssistantSteps

Show what an assistant looked at and did before its answer. The list stays closed until someone wants
to know more. A failed step remains visible either way, because the answer may lack its result.

## React

```tsx
import { AssistantSteps, type AssistantStep } from '@slop2gether/react';

const steps: AssistantStep[] = [
  {
    id: 'log',
    label: 'Read the log of firing 41',
    state: 'done',
    input: 'Kiln log, firing 41',
    result: 'Peak 1221 °C on the top shelf.',
  },
  {
    id: 'curve',
    label: 'Load the temperature curve',
    state: 'failed',
    summary: 'The controller is switched off.',
  },
];

export function Steps({ retry }: { retry: (id: string) => void }) {
  return <AssistantSteps steps={steps} onRetry={retry} />;
}
```

- `state` is `waiting`, `running`, `done`, `failed` or `skipped`. While a step runs, the closed list
  shows its label and position.
- Describe real work in `label`, such as “Read the log of firing 41”. Leave out text that claims to
  show how a model thinks.
- `input` and `result` open on demand and accept nodes such as a [CodeBlock](code-block.md).
  `summary` is always visible. Use it for the reason of a failure.
- Runs longer than `visibleSteps` (default `6`) start with the latest steps. A button shows the rest.
- `onRetry` offers **Try again** at failed steps. Set the state to `running` and update it later.

## Behavior

- The list button and each step open with Enter or Space. New steps keep them open.
- States are named for screen readers. Failed and skipped steps also say so in visible text.
- With reduced motion the mark of the running step stands still.
- For events of a project over days use [ActivityTimeline](activity-timeline.md).

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-assistant-steps">
    <button type="button" aria-expanded="true" aria-controls="run">
      <svg
        data-state="done"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path d="m3.5 8.5 3 3 6-7" />
      </svg>
      <span class="s2g-step-more">1 step done</span>
    </button>
    <ol id="run">
      <li>
        <div class="s2g-step-line">
          <div>
            <svg
              data-state="done"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              role="img"
              aria-label="Done"
            >
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
            <span>Read the log of firing 41</span>
          </div>
        </div>
      </li>
    </ol>
  </div>
</div>
```

For details replace the inner `div` with `details` and `summary`, and add a `dl` with input and result.

## Background

[NN/g](https://www.nngroup.com/articles/explainable-ai/) warns that written reasoning is often made up
afterwards and suggests evidence instead. This component therefore lists actions and their results.
