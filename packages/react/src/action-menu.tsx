'use client';

import { forwardRef } from 'react';
import { CommandMenu, useMenu } from './command-menu.js';
import { classes, type ControlProps } from './control.js';
import type { KeyboardShortcutProps } from './keyboard-shortcut.js';
import type { Shortcut } from './shortcut-hint.js';

export type ActionMenuItem = {
  value: string;
  label: string;
  variant?: 'destructive';
  separatorBefore?: boolean;
  shortcut?: Shortcut;
  checked?: boolean;
  children?: readonly MenuEntry[];
  backLabel?: string;
  disabled?: boolean;
  disabledReason?: string;
};

export type ActionMenuRadioGroup = Pick<ActionMenuItem, 'value' | 'label' | 'separatorBefore'> & {
  selectedValue: string;
  options: readonly Pick<
    ActionMenuItem,
    'value' | 'label' | 'disabled' | 'disabledReason' | 'shortcut'
  >[];
};

type MenuEntry = ActionMenuItem | ActionMenuRadioGroup;

export type ActionMenuProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  iconOnly?: boolean;
  ignoreAccents?: boolean;
  items: readonly MenuEntry[];
  onAction: (value: string) => void;
  shortcutLabels?: KeyboardShortcutProps['labels'];
  disabled?: boolean;
};

export const ActionMenu = forwardRef<HTMLDivElement, ActionMenuProps>(function ActionMenu(
  {
    label,
    iconOnly,
    ignoreAccents,
    items,
    onAction,
    shortcutLabels,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const controls = useMenu(disabled || locked || !items.length, items);
  if (!items.length) return null;

  return (
    <div {...props} className={classes('s2g-action-menu', className)} ref={ref}>
      <CommandMenu
        {...{ label, iconOnly, disabled, controls, ignoreAccents, onAction, shortcutLabels }}
      />
    </div>
  );
});
