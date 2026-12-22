'use client';

import { forwardRef } from 'react';
import { useCharacterCount, type CharacterCountProps } from './character-count.js';
import { useNumberFormat } from './field-format.js';
import { classes, isTextReadOnly, type ControlProps } from './control.js';

export type TextFieldProps = Omit<ControlProps<'input'>, 'children' | 'type'> &
  CharacterCountProps & {
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
  };

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { type = 'text', className, characterCount, ...props },
  ref,
) {
  const { attributes, counter } = useCharacterCount(
    ref,
    type !== 'number' && characterCount,
    props,
  );
  const number = useNumberFormat(attributes.ref, type === 'number', props);
  return (
    <>
      <input
        {...props}
        {...attributes}
        readOnly={isTextReadOnly(props)}
        type={type}
        {...number}
        className={classes('s2g-text-field', className)}
      />
      {counter}
    </>
  );
});
