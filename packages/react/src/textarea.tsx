'use client';

import { forwardRef } from 'react';
import { useCharacterCount, type CharacterCountProps } from './character-count.js';
import { classes, isTextReadOnly, type ControlProps } from './control.js';

export type TextareaProps = Omit<ControlProps<'textarea'>, 'children'> &
  CharacterCountProps & {
    autoGrow?: boolean;
  };

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, characterCount, autoGrow, ...props },
  ref,
) {
  const { attributes, counter } = useCharacterCount(ref, characterCount, props);
  return (
    <>
      <textarea
        {...props}
        {...attributes}
        readOnly={isTextReadOnly(props)}
        className={classes('s2g-textarea', className)}
        data-auto-grow={autoGrow || undefined}
      />
      {counter}
    </>
  );
});
