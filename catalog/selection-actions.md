# SelectionActions

Place shared actions next to a selectable list or table, outside its scroll area. Load
`components/selection-actions.css` with the base. It includes the button styles.

```html
<div data-s2g-theme="daylight">
  <ul id="tasks">
    <li>
      <label><input type="checkbox" checked /> Copy <span hidden>Done</span></label>
    </li>
    <li>
      <label><input type="checkbox" /> Photos <span hidden>Done</span></label>
    </li>
  </ul>
  <fieldset class="s2g-selection-actions" aria-label="Task actions" id="task-actions">
    <span aria-live="polite" aria-atomic="true">1 selected</span>
    <div>
      <button type="button" class="s2g-button" data-variant="primary" id="complete">
        Complete
      </button>
      <button type="button" class="s2g-button" id="clear">Clear selection</button>
    </div>
  </fieldset>
</div>
<script>
  const tasks = document.getElementById('tasks');
  const bar = document.getElementById('task-actions');
  const selected = () => tasks.querySelectorAll('input:checked');

  function updateCount() {
    const count = selected().length;
    bar.querySelector('span').textContent = `${count} selected`;
    bar.disabled = count === 0;
  }

  tasks.addEventListener('change', updateCount);
  document.getElementById('complete').onclick = () => {
    for (const box of selected()) box.closest('li').querySelector('span').hidden = false;
  };
  document.getElementById('clear').onclick = () => {
    tasks.querySelector('input').focus();
    for (const box of selected()) box.checked = false;
    updateCount();
  };
</script>
```

- **Selection** — Derive the count and action targets from the same set of stable IDs. Include
  selected items on other pages if the action applies to them. Clearing only resets selection.
- **States** — Keep the count mounted for polite announcements. Disable the fieldset when empty
  or busy. Use native buttons so they inherit the disabled state. Links stay interactive.
- **Focus while locked** — For a nonempty selection, use `aria-disabled="true"` on the fieldset
  to keep the buttons in the tab order. In plain HTML, also call `preventDefault()` and
  `stopPropagation()` in a capture-phase click listener on the locked fieldset.
- **Keyboard** — Tab and Shift+Tab move between enabled controls. Enter or Space activates a
  button. Before clearing, focus a nearby selection control that will remain available.
- **Layout** — The count and actions wrap independently. Adjust `--s2g-selection-actions-gap`
  and `--s2g-selection-actions-inset` locally.

## React

```tsx
<SelectionActions
  aria-label="Task actions"
  aria-disabled={locked}
  count={selectedIds.size}
  onClear={clearSelection}
>
  <Button variant="primary" onClick={() => complete(selectedIds)}>
    Complete
  </Button>
  <Button onClick={() => reopen(selectedIds)}>Reopen</Button>
</SelectionActions>
```

Pass action buttons as children and handle data changes in their `onClick` handlers.
With `aria-disabled` set to `true` or `"true"`, SelectionActions blocks clicks, taps and keyboard
activation of all actions, including Clear selection. The count still updates when rows change.
Native `disabled` or a zero count removes the buttons from the tab order even while locked.

Localize the count with `countLabel={(count) => ...}` and the reset button with `clearLabel`.
Native attributes and the forwarded ref target the fieldset. See the
[table example](../examples/gallery/SelectionActions.example.tsx) for shared selection state
with [TableSelectionCell](data-table.md).
