'use client';

import { forwardRef } from 'react';
import { ActionMenu, type ActionMenuProps } from './action-menu.js';
import { Button, type ButtonProps } from './button.js';
import { classes } from './control.js';

export type SplitButtonProps = ButtonProps &
  Pick<ActionMenuProps, 'items' | 'onAction' | 'ignoreAccents' | 'shortcutLabels'> & {
    children: string;
    menuLabel: string;
  };

export const SplitButton = forwardRef<HTMLButtonElement, SplitButtonProps>(function SplitButton(
  {
    menuLabel,
    items,
    onAction,
    ignoreAccents,
    shortcutLabels,
    variant = 'primary',
    className,
    style,
    ...props
  },
  ref,
) {
  return (
    <div className={classes('s2g-split-button', className)} style={style}>
      <Button {...props} ref={ref} variant={variant} />
      <ActionMenu
        iconOnly
        label={menuLabel}
        items={items}
        onAction={onAction}
        ignoreAccents={ignoreAccents}
        shortcutLabels={shortcutLabels}
        disabled={props.disabled || props.loading}
        aria-disabled={props['aria-disabled']}
      />
    </div>
  );
});
