import { forwardRef, useId } from 'react';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { CopyButton, type CopyButtonProps } from './copy-button.js';

export type CodeBlockProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  text: string;
  lineNumbers?: boolean;
  defaultWrap?: boolean;
  wrapLabel?: string;
  copyButtonProps?: Omit<CopyButtonProps, 'text'>;
};

function NumberedCode({ text }: { text: string }) {
  const lines = text.split(/(?<=\n|\r(?!\n))/);
  const style: ControlProps<'code'>['style'] = { '--s2g-code-digits': String(lines.length).length };

  return (
    <code style={style}>
      {lines.map((line, index) => (
        <span key={index} data-line={index + 1}>
          {line}
        </span>
      ))}
    </code>
  );
}

export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(
  {
    label,
    text,
    lineNumbers,
    defaultWrap,
    wrapLabel = 'Wrap lines',
    copyButtonProps,
    className,
    ...props
  },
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
        {lineNumbers && text ? <NumberedCode text={text} /> : <code>{text}</code>}
      </pre>
      <CopyButton {...copyButtonProps} text={text} />
    </figure>
  );
});
