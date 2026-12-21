import { forwardRef, useId } from 'react';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { CopyButton, type CopyButtonProps } from './copy-button.js';

export type CodeBlockProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  text: string;
  lineNumbers?: boolean;
  highlightLines?: readonly (number | readonly [start: number, end: number])[];
  defaultWrap?: boolean;
  wrapLabel?: string;
  copyButtonProps?: Omit<CopyButtonProps, 'text'>;
};

function CodeLines({
  text,
  lineNumbers,
  highlightLines,
}: Pick<CodeBlockProps, 'text' | 'lineNumbers' | 'highlightLines'>) {
  if (!text || (!lineNumbers && !highlightLines?.length)) return <code>{text}</code>;

  const lines = text.split(/(?<=\n|\r(?!\n))/);
  const style: ControlProps<'code'>['style'] = { '--s2g-code-digits': String(lines.length).length };

  return (
    <code style={lineNumbers ? style : undefined}>
      {lines.map((line, index) => {
        const number = index + 1;
        const highlighted = highlightLines?.some((target) =>
          typeof target === 'number'
            ? target === number
            : target[0] <= number && number <= target[1],
        );
        const Line = highlighted ? 'mark' : 'span';
        return (
          <Line key={index} data-line={lineNumbers ? number : undefined}>
            {line}
          </Line>
        );
      })}
    </code>
  );
}

export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(
  {
    label,
    text,
    lineNumbers,
    highlightLines,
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
        <CodeLines text={text} lineNumbers={lineNumbers} highlightLines={highlightLines} />
      </pre>
      <CopyButton {...copyButtonProps} text={text} />
    </figure>
  );
});
