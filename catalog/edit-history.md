# EditHistory

Use a linear history beside the document when people need to compare or restore edits.
Start with the opening state and name each subsequent change. Selecting a step restores
the document at that point. Keep later steps available for redo. For a read-only record
of events use [ActivityTimeline](activity-timeline.md).

## HTML

Load `base.css` and `components/edit-history.css`. Use a named group and one
`aria-current="step"` button. The check marks the current state and muted rows follow it.

```html
<div data-s2g-theme="keynote">
  <h2 id="song-title">Night Train</h2>
  <div class="s2g-edit-history" role="group" aria-label="Song title history" id="song-history">
    <div>
      <button class="s2g-button" type="button"><span>Undo</span></button>
      <button class="s2g-button" type="button" aria-disabled="true"><span>Redo</span></button>
    </div>
    <ol role="list">
      <li>
        <button type="button"><span aria-hidden="true">1</span><span>Open song</span></button>
      </li>
      <li>
        <button type="button" aria-current="step">
          <span aria-hidden="true">2</span><span>Rename song</span>
        </button>
      </li>
    </ol>
    <span role="status"></span>
  </div>
</div>
<script>
  const historyPanel = document.getElementById('song-history');
  const [undo, redo] = historyPanel.querySelectorAll('.s2g-button');
  const steps = historyPanel.querySelectorAll('li button');
  const titles = ['Train', 'Night Train'];
  let current = 1;

  function restore(index) {
    if (!steps[index] || index === current) return;
    steps[current].removeAttribute('aria-current');
    current = index;
    steps[index].setAttribute('aria-current', 'step');
    document.getElementById('song-title').textContent = titles[index];
    undo.setAttribute('aria-disabled', String(index === 0));
    redo.setAttribute('aria-disabled', String(index === steps.length - 1));
    historyPanel.querySelector('[role="status"]').textContent = steps[index].innerText;
  }

  undo.onclick = () => restore(current - 1);
  redo.onclick = () => restore(current + 1);
  steps.forEach((step, index) => {
    step.onclick = () => restore(index);
  });
</script>
```

## React

```tsx
import { useState } from 'react';
import { EditHistory } from '@slop2gether/react/edit-history';

const steps = [
  { id: 'open', label: 'Open song', title: 'Train' },
  { id: 'rename', label: 'Rename song', title: 'Night Train' },
];

export function SongTitle() {
  const [currentId, setCurrentId] = useState('rename');
  return (
    <>
      <h2>{steps.find((step) => step.id === currentId)?.title}</h2>
      <EditHistory
        aria-label="Song title history"
        steps={steps}
        currentId={currentId}
        onChange={setCurrentId}
      />
    </>
  );
}
```

- Supply stable unique string IDs. The ref and native attributes target the group.
  Translate actions with `labels={{ undo: 'Back', redo: 'Forward' }}`. Empty histories
  and unknown current IDs render nothing.
- Click or tap a step, or use Tab and Enter or Space. In React, Up, Down, Home and End
  move focus among steps without restoring. With focus inside the group, Ctrl or Command
  plus Z undoes, adding Shift redoes. Ctrl+Y also redoes. Boundary actions keep focus.
- `onChange` requests a target ID. Update the document and current ID together after a
  successful restore. Keep the previous state and report a failure if restoration fails.
  Store snapshots per document in the application. When a new edit replaces the redo
  branch, preserve a copy or explain the loss before committing it.
