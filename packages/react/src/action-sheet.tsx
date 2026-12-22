'use client';

import { forwardRef, type ReactElement } from 'react';
import { BottomSheet, type BottomSheetProps } from './bottom-sheet.js';
import { Button } from './button.js';
import { classes } from './control.js';
import { useTexts } from './language.js';

export const actionSheetTexts = {
  cancelLabel: 'Cancel',
};

export type ActionSheetItem = {
  value: string;
  label: string;
  icon?: ReactElement;
  variant?: 'destructive';
  disabled?: boolean;
};

export type ActionSheetProps = Omit<BottomSheetProps, 'children' | 'actions'> & {
  items: readonly ActionSheetItem[];
  onAction: (value: string) => void;
  cancelLabel?: string;
};

export const ActionSheet = forwardRef<HTMLDialogElement, ActionSheetProps>(function ActionSheet(
  { items, onAction, cancelLabel, className, ...props },
  ref,
) {
  const texts = useTexts('ActionSheet', actionSheetTexts, { cancelLabel });
  function group(variant?: 'destructive') {
    const commands = items.filter((item) => item.variant === variant);
    if (!commands.length) return null;

    return (
      <div className="s2g-action-sheet-group" data-variant={variant}>
        {commands.map(({ value, label, icon, disabled }) => (
          <Button
            key={value}
            value={value}
            disabled={disabled}
            onClick={(event) => {
              event.currentTarget.closest('dialog')?.close();
              onAction(value);
            }}
          >
            {icon && <span aria-hidden="true">{icon}</span>}
            <span className="s2g-action-sheet-label">{label}</span>
          </Button>
        ))}
      </div>
    );
  }

  return (
    <BottomSheet
      {...props}
      ref={ref}
      className={classes('s2g-action-sheet', className)}
      actions={
        <Button onClick={(event) => event.currentTarget.closest('dialog')?.requestClose()}>
          <span className="s2g-action-sheet-label">{texts.cancelLabel}</span>
        </Button>
      }
    >
      {group()}
      {group('destructive')}
    </BottomSheet>
  );
});
