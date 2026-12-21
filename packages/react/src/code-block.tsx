import { forwardRef, useId } from 'react';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { CopyButton, type CopyButtonProps } from './copy-button.js';

export type CodeBlockProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  text: string;
  defaultWrap?: boolean;
  wrapLabel?: string;
  copyButtonProps?: Omit<CopyButtonProps, 'text'>;
};

export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(
  { label, text, defaultWrap, wrapLabel = 'Wrap lines', copyButtonProps, className, ...props },
  ref,
) {
  const labelId = useId();

  return (
    <figure {...props} ref={ref} className={classes('s2g-code-block', className)}>
      <figcaption id={labelId}>{label}</figcaption>
      <label className="s2g-choice">
        <Checkbox defaultChecked={defaultWrap} aria-describedby={labelId} />
        {wrapLabel}
      </label>
      <pre tabIndex={0} role="group" aria-labelledby={labelId} dir="ltr">
        <code>{text}</code>
      </pre>
      <CopyButton {...copyButtonProps} text={text} />
    </figure>
  );
});
