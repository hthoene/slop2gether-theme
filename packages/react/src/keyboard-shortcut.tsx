import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type KeyboardShortcutProps = Omit<ControlProps<'kbd'>, 'children'> & {
  keys: readonly string[];
};

export const KeyboardShortcut = forwardRef<HTMLElement, KeyboardShortcutProps>(
  function KeyboardShortcut({ keys, className, ...props }, ref) {
    if (!keys.length) return null;

    return (
      <kbd {...props} ref={ref} className={classes('s2g-keyboard-shortcut', className)}>
        {keys.map((key, index) => (
          <span key={index}>
            {index > 0 && ' + '}
            <kbd>{key}</kbd>
          </span>
        ))}
      </kbd>
    );
  },
);
