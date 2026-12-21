import { forwardRef, useId } from 'react';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { CopyButton, type CopyButtonProps } from './copy-button.js';
import { Highlight, type HighlightProps } from './highlight.js';

export type CodeBlockProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  text: string;
  lineNumbers?: boolean;
  startLine?: number;
  highlightLines?: readonly (number | readonly [start: number, end: number])[];
  highlightQuery?: HighlightProps['query'];
  defaultWrap?: boolean;
  wrapLabel?: string;
  copyButtonProps?: Omit<CopyButtonProps, 'text'>;
};

function CodeLines({
  text,
  lineNumbers,
  startLine = 1,
  highlightLines,
  highlightQuery,
}: Pick<
  CodeBlockProps,
  'text' | 'lineNumbers' | 'startLine' | 'highlightLines' | 'highlightQuery'
>) {
  if (!text || (!lineNumbers && !highlightLines?.length && !highlightQuery?.length)) {
    return <code>{text}</code>;
  }

  const lines = text.split(/(?<=\n|\r(?!\n))/);
  const lastIndex = lines.length - 1;
  const first =
    Number.isSafeInteger(startLine) &&
    startLine > 0 &&
    startLine <= Number.MAX_SAFE_INTEGER - lastIndex
      ? startLine
      : 1;
  const style: ControlProps<'code'>['style'] = {
    '--s2g-code-digits': String(first + lastIndex).length,
  };

  return (
    <code style={lineNumbers ? style : undefined}>
      {lines.map((line, index) => {
        const number = first + index;
        const highlighted = highlightLines?.some((target) =>
          typeof target === 'number'
            ? target === number
            : target[0] <= number && number <= target[1],
        );
        const Line = highlighted ? 'mark' : 'span';
        return (
          <Line key={index} data-line={lineNumbers ? number : undefined}>
            {highlightQuery?.length ? <Highlight query={highlightQuery}>{line}</Highlight> : line}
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
    startLine,
    highlightLines,
    highlightQuery,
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
        <CodeLines
          text={text}
          lineNumbers={lineNumbers}
          startLine={startLine}
          highlightLines={highlightLines}
          highlightQuery={highlightQuery}
        />
      </pre>
      <CopyButton {...copyButtonProps} text={text} />
    </figure>
  );
});
