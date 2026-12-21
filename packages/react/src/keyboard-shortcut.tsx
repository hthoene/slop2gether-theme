import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

type KeyCombination = readonly string[];

export type KeyboardShortcutProps = Omit<ControlProps<'kbd'>, 'children'> & {
  labels?: {
    plus?: string;
    then?: string;
    keyNames?: Readonly<Record<string, string>>;
  };
} & (
    | { keys: KeyCombination; sequence?: never }
    | { keys?: never; sequence: readonly KeyCombination[] }
  );

export const KeyboardShortcut = forwardRef<HTMLElement, KeyboardShortcutProps>(
  function KeyboardShortcut({ keys, sequence, labels, className, ...props }, ref) {
    const steps = (keys ? [keys] : sequence).filter((step) => step.length);
    if (!steps.length) return null;

    const keyNames = labels?.keyNames;
    const spokenKey = (key: string) =>
      keyNames && Object.hasOwn(keyNames, key) ? keyNames[key].trim() || key : key;
    const plus = labels?.plus ?? 'plus';
    const then = labels?.then ?? 'then';

    return (
      <kbd {...props} ref={ref} className={classes('s2g-keyboard-shortcut', className)}>
        <span className="s2g-keyboard-shortcut-spoken">
          {steps.map((step) => step.map(spokenKey).join(` ${plus} `)).join(`, ${then} `)}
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
