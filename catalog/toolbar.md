# Toolbar

Group three or more related editor commands under one accessible name. Use ordinary buttons
for one-shot actions and `aria-pressed` for persistent tools. Use [SegmentedControl](segmented-control.md)
for a single setting that changes as soon as the user moves between options.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-toolbar" role="toolbar" aria-label="Tile tools">
    <div role="group" aria-label="Tool">
      <button type="button" aria-pressed="true">Turn</button>
      <button type="button" aria-pressed="false" tabindex="-1">Ink</button>
    </div>
    <div role="group" aria-label="Print">
      <button type="button" tabindex="-1">Reset</button>
    </div>
  </div>
  <output>Turn selected</output>
</div>
<script type="module">
  import { toolbarNavigationTarget } from '@slop2gether/theme/components/toolbar.mjs';

  const bar = document.querySelector('.s2g-toolbar');
  const buttons = bar.querySelectorAll('button');
  const tools = bar.querySelectorAll('[aria-pressed]');
  for (const button of buttons) {
    button.onfocus = () => {
      for (const item of buttons) item.tabIndex = item === button ? 0 : -1;
    };
    button.onkeydown = (event) => {
      const target = toolbarNavigationTarget(button, event);
      if (!target) return;
      event.preventDefault();
      target.focus();
    };
    button.onclick = () => {
      const selecting = button.hasAttribute('aria-pressed');
      const selected = selecting ? button : tools[0];
      for (const tool of tools) tool.setAttribute('aria-pressed', String(tool === selected));
      bar.nextElementSibling.textContent = selecting
        ? selected.textContent + ' selected'
        : 'Reset to Turn';
    };
  }
</script>
```

- Tab enters at the first available button and returns to the last focused button. Tab or
  Shift+Tab leaves the bar. Keep exactly one enabled button at `tabindex="0"` when updating
  static markup. Use native `disabled` on unavailable actions.
- Left and Right move focus in reading order, reversing in RTL. Set
  `aria-orientation="vertical"` for Up and Down. Navigation wraps, skips unavailable
  commands and crosses groups. Home and End reach the first and last available buttons.
  Enter or Space activates the focused command. Moving focus leaves the active tool unchanged.
- Keep visible labels short. Give icon-only buttons an `aria-label` and hide decorative icons
  from assistive technology. Horizontal groups wrap in source order, then buttons wrap inside
  wide groups. Allow enough height for all rows or the full vertical rail.

## React

```tsx
import { useState } from 'react';
import { Toolbar } from '@slop2gether/react/toolbar';

export function TileTools() {
  const [tool, setTool] = useState('Turn');
  return (
    <Toolbar
      label="Tile tools"
      orientation="vertical"
      groups={[
        {
          id: 'tool',
          label: 'Tool',
          items: ['Turn', 'Ink'].map((id) => ({
            id,
            label: id,
            pressed: tool === id,
            onClick: () => setTool(id),
          })),
        },
        {
          id: 'print',
          label: 'Print',
          items: [{ id: 'reset', label: 'Reset', onClick: () => setTool('Turn') }],
        },
      ]}
    />
  );
}
```

Give each group and command a stable ID unique within the toolbar. Omit `pressed` for
actions. Supply an `icon` alongside the label or set `iconOnly` to keep the label as the
accessible name. Use `disabled` for unavailable commands. React sets `aria-disabled` and
blocks activation so a command like Undo can retain focus when history runs out.
Set `shortcut`, such as `Ctrl+B`, to show it after the label in the tooltip. The application
handles the keys.

Adjust `--s2g-toolbar-size` (minimum target size), `--s2g-toolbar-gap`,
`--s2g-toolbar-group-gap`, `--s2g-toolbar-padding` and `--s2g-toolbar-background` locally.
Set `--s2g-accent` on the theme container for the active tool.
