import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type TextareaProps = Omit<ControlProps<'textarea'>, 'children'>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, ...props },
  ref,
) {
  return <textarea {...props} ref={ref} className={classes('s2g-textarea', className)} />;
});
