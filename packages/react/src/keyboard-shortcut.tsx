'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import {
  keyCap,
  spokenKey,
  type KeyCombination,
  type KeyLabels,
  type ShortcutLabels,
} from './shortcut-hint.js';
import { useTexts } from './language.js';

export const keyboardShortcutTexts = {
  plus: 'plus',
  then: 'then',
  /** Key caps with another inscription, such as `{ Ctrl: 'Strg' }`. */
  keyCaps: {} as KeyLabels,
  /** Spoken names for key caps that read badly. */
  keyNames: {} as KeyLabels,
};

export { createShortcutSearch } from './shortcut-hint.js';

export type KeyboardShortcutProps = Omit<ControlProps<'kbd'>, 'children'> & {
  labels?: ShortcutLabels;
} & (
    | { keys: KeyCombination; sequence?: never }
    | { keys?: never; sequence: readonly KeyCombination[] }
  );

export const KeyboardShortcut = forwardRef<HTMLElement, KeyboardShortcutProps>(
  function KeyboardShortcut({ keys, sequence, labels, className, ...props }, ref) {
    const { plus, then, keyCaps, keyNames } = useTexts(
      'KeyboardShortcut',
      keyboardShortcutTexts,
      labels,
    );
    const steps = (keys ? [keys] : sequence).filter((step) => step.length);
    if (!steps.length) return null;

    return (
      <kbd {...props} ref={ref} className={classes('s2g-keyboard-shortcut', className)}>
        <span className="s2g-keyboard-shortcut-spoken">
          {steps
            .map((step) => step.map((key) => spokenKey(key, keyNames, keyCaps)).join(` ${plus} `))
            .join(`, ${then} `)}
        </span>
        {steps.map((step, index) => (
          <span className="s2g-keyboard-shortcut-step" key={index} aria-hidden="true">
            {step.map((key, position) => (
              <span key={position}>
                {position > 0 ? ' + ' : index > 0 && ` ${then} `}
                <kbd>{keyCap(key, keyCaps)}</kbd>
              </span>
            ))}
          </span>
        ))}
      </kbd>
    );
  },
);
