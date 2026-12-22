# ObjectAlignment

Place these one-shot commands beside a multi-selection on an artboard. Each axis has three
alignment buttons followed by equal spacing. Keep the selection and its bounds visible.
Provide an undo action and a way to select objects even when they overlap.

## HTML

Load the theme base and `@slop2gether/theme/components/object-alignment.css`, which includes
[Toolbar](toolbar.md). This example shows a selection of two.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-toolbar s2g-object-alignment" role="toolbar" aria-label="Arrange selection">
    <div role="group" aria-label="Horizontal">
      <button type="button" data-command="left">Left</button>
      <button type="button" data-command="centerX" tabindex="-1">Center X</button>
      <button type="button" data-command="right" tabindex="-1">Right</button>
      <button type="button" data-command="spaceX" tabindex="-1" disabled>Space X</button>
    </div>
    <div role="group" aria-label="Vertical">
      <button type="button" data-command="top" tabindex="-1">Top</button>
      <button type="button" data-command="centerY" tabindex="-1">Center Y</button>
      <button type="button" data-command="bottom" tabindex="-1">Bottom</button>
      <button type="button" data-command="spaceY" tabindex="-1" disabled>Space Y</button>
    </div>
  </div>
</div>
```

Connect each `data-command` to the editor. Disable alignment below two movable objects and
spacing below three. Follow Toolbar's roving tab stop example with `toolbarNavigationTarget`.
Left and Right traverse available commands across groups, Home and End reach the extremes,
and Enter or Space applies a command. Keep physical left and right fixed in RTL layouts.

## React

```tsx
import { ObjectAlignment, type AlignmentCommand } from '@slop2gether/react/object-alignment';

export function PrintTools({
  count,
  arrange,
}: {
  count: number;
  arrange: (command: AlignmentCommand) => void;
}) {
  return <ObjectAlignment label="Arrange selection" selectionCount={count} onCommand={arrange} />;
}
```

React applies the selection thresholds automatically. Use `disabledCommands` for additional
constraints and `labels` to translate any command or the `horizontal` and `vertical` group names.
Each icon button uses its label for its accessible name and title. Adjust
`--s2g-object-alignment-icon-size` and the Toolbar spacing tokens locally.

The host owns geometry, selection, history and feedback. Align to the selection bounds using
`left`, `centerX`, `right`, `top`, `centerY` or `bottom`. For `spaceX` and `spaceY`, subtract the
sum of the object sizes from the span and divide by the number of gaps. Preserve the other
axis. If the objects cannot fit, disable the command or expand the span within the artboard.
