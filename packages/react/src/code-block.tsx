import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';
import { CopyButton, type CopyButtonProps } from './copy-button.js';

export type CodeBlockProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  text: string;
  copyButtonProps?: Omit<CopyButtonProps, 'text'>;
};

export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(
  { label, text, copyButtonProps, className, ...props },
  ref,
) {
  const labelId = useId();

  return (
    <figure {...props} ref={ref} className={classes('s2g-code-block', className)}>
      <figcaption id={labelId}>{label}</figcaption>
      <pre tabIndex={0} role="group" aria-labelledby={labelId} dir="ltr">
        <code>{text}</code>
      </pre>
      <CopyButton {...copyButtonProps} text={text} />
    </figure>
  );
});
