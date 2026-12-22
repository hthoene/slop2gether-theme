'use client';

import { forwardRef, type ReactNode, type SyntheticEvent } from 'react';
import type { ActionMenuProps } from './action-menu.js';
import { CommandMenu, useMenu } from './command-menu.js';
import { classes } from './control.js';

export type ContextMenuProps = Omit<ActionMenuProps, 'iconOnly'> & {
  children: ReactNode;
  onOpen?: () => void;
};

function findTarget(event: SyntheticEvent<HTMLDivElement>) {
  const root = event.currentTarget;
  const element = event.target as Element;
  if (event.defaultPrevented || !root.contains(element)) return;
  if (element.closest('a[href], input, textarea, select, [contenteditable], [role="menu"]')) return;
  const target = element.closest<HTMLElement>('button, [tabindex]');
  return target && root.contains(target) ? target : root;
}

export const ContextMenu = forwardRef<HTMLDivElement, ContextMenuProps>(function ContextMenu(
  {
    label,
    children,
    items,
    onOpen,
    onAction,
    ignoreAccents,
    shortcutLabels,
    disabled = false,
    className,
    onContextMenu,
    onKeyDown,
    ...props
  },
  ref,
) {
  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const controls = useMenu(disabled || locked || !items.length, items, onOpen);
  return (
    <div
      tabIndex={-1}
      {...props}
      ref={ref}
      className={classes('s2g-context-menu', className)}
      onContextMenu={(event) => {
        onContextMenu?.(event);
        const target = findTarget(event);
        if (!target || controls.locked) return;
        event.preventDefault();
        const rect = target.getBoundingClientRect();
        const point =
          event.clientX || event.clientY
            ? { x: event.clientX - rect.left, y: event.clientY - rect.top }
            : undefined;
        const show = () => controls.show(false, { target, point });
        // Some browsers send this on press. Releasing the button would then dismiss the menu.
        if (!(event.buttons & 2)) return show();
        const view = target.ownerDocument.defaultView!;
        view.addEventListener('pointerup', () => setTimeout(show), { once: true });
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
        const target = findTarget(event);
        if (!target || controls.locked) return;
        event.preventDefault();
        controls.show(false, { target });
      }}
    >
      <div>{children}</div>
      {items.length > 0 && (
        <div className="s2g-action-menu">
          <CommandMenu
            context
            iconOnly
            {...{ label, disabled, controls, ignoreAccents, onAction, shortcutLabels }}
          />
        </div>
      )}
    </div>
  );
});
