import { forwardRef } from 'react';
import { useCharacterCount, type CharacterCountProps } from './character-count.js';
import { classes, type ControlProps } from './control.js';

export type TextareaProps = Omit<ControlProps<'textarea'>, 'children'> & CharacterCountProps;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, characterCount, ...props },
  ref,
) {
  const { attributes, counter } = useCharacterCount(ref, characterCount, props);
  return (
    <>
      <textarea {...props} {...attributes} className={classes('s2g-textarea', className)} />
      {counter}
    </>
  );
});
