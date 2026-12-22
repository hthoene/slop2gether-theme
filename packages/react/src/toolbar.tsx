'use client';

import { forwardRef, useState, type ReactNode } from 'react';
import { toolbarNavigationTarget } from '@slop2gether/theme/components/toolbar.mjs';
import { classes, type ControlProps } from './control.js';

export type ToolbarItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  shortcut?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: NonNullable<ControlProps<'button'>['onClick']>;
};

export type ToolbarGroup = {
  id: string;
  label: string;
  items: readonly ToolbarItem[];
};

export type ToolbarProps = Omit<ControlProps<'div'>, 'children' | 'role' | 'aria-orientation'> & {
  label: string;
  orientation?: 'horizontal' | 'vertical';
  groups: readonly ToolbarGroup[];
};

function buttonProps(item: ToolbarItem, remember: (id: string) => void): ControlProps<'button'> {
  return {
    type: 'button',
    'aria-pressed': item.pressed,
    'aria-disabled': item.disabled || undefined,
    onClick(event) {
      if (item.disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      remember(item.id);
      item.onClick(event);
    },
    onKeyDown(event) {
      const target = toolbarNavigationTarget(event.currentTarget, event);
      if (!target) return;
      event.preventDefault();
      target.focus();
    },
  };
}

export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { label, orientation = 'horizontal', groups, className, ...props },
  ref,
) {
  const [cursor, setCursor] = useState<string>();
  const [focused, setFocused] = useState(false);
  const items = groups.flatMap((group) => group.items);
  // A command can disable itself. Keep its tab stop until Tab leaves the toolbar.
  const tabStop =
    items.find((item) => item.id === cursor && (focused || !item.disabled)) ??
    items.find((item) => !item.disabled);

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-toolbar', className)}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
    >
      {groups.map((group) => (
        <div key={group.id} role="group" aria-label={group.label}>
          {group.items.map((item) => {
            const iconOnly = item.iconOnly && item.icon != null;
            const hint = item.shortcut && `${item.label} (${item.shortcut})`;
            return (
              <button
                key={item.id}
                {...buttonProps(item, setCursor)}
                onFocus={() => {
                  setFocused(true);
                  setCursor(item.id);
                }}
                onBlur={() => setFocused(false)}
                tabIndex={item === tabStop ? 0 : -1}
                aria-label={iconOnly ? item.label : undefined}
                title={hint || (iconOnly ? item.label : undefined)}
              >
                {item.icon != null && <span aria-hidden="true">{item.icon}</span>}
                {!iconOnly && item.label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
});
