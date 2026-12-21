import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { spokenKey, type KeyCombination, type ShortcutLabels } from './shortcut-hint.js';

export { createShortcutSearch } from './shortcut-hint.js';

export type KeyboardShortcutProps = Omit<ControlProps<'kbd'>, 'children'> & {
  labels?: ShortcutLabels;
} & (
    | { keys: KeyCombination; sequence?: never }
    | { keys?: never; sequence: readonly KeyCombination[] }
  );

export const KeyboardShortcut = forwardRef<HTMLElement, KeyboardShortcutProps>(
  function KeyboardShortcut({ keys, sequence, labels, className, ...props }, ref) {
    const steps = (keys ? [keys] : sequence).filter((step) => step.length);
    if (!steps.length) return null;

    const plus = labels?.plus ?? 'plus';
    const then = labels?.then ?? 'then';

    return (
      <kbd {...props} ref={ref} className={classes('s2g-keyboard-shortcut', className)}>
        <span className="s2g-keyboard-shortcut-spoken">
          {steps
            .map((step) => step.map((key) => spokenKey(key, labels?.keyNames)).join(` ${plus} `))
            .join(`, ${then} `)}
        </span>
        {steps.map((step, index) => (
          <span className="s2g-keyboard-shortcut-step" key={index} aria-hidden="true">
            {step.map((key, position) => (
              <span key={position}>
                {position > 0 ? ' + ' : index > 0 && ` ${then} `}
                <kbd>{key}</kbd>
              </span>
            ))}
          </span>
        ))}
      </kbd>
    );
  },
);
