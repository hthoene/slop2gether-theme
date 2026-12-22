import { forwardRef, useId, useState } from 'react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import { Button } from './button.js';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { CopyButton, type CopyButtonProps } from './copy-button.js';
import { Highlight, type HighlightProps } from './highlight.js';
import { useTexts } from './language.js';

export const codeBlockTexts = {
  expandLabel: 'Show all lines',
  collapseLabel: 'Show fewer lines',
  wrapLabel: 'Wrap lines',
};

export type CodeBlockProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  text: string;
  previewLines?: number;
  expandLabel?: string;
  hiddenMatchesLabel?: (lineCount: number) => string;
  collapseLabel?: string;
  lineNumbers?: boolean;
  startLine?: number;
  highlightLines?: readonly (number | readonly [start: number, end: number])[];
  highlightQuery?: HighlightProps['query'];
  defaultWrap?: boolean;
  wrapLabel?: string;
  copyButtonProps?: Omit<CopyButtonProps, 'text'>;
};

function CodeLines({
  lines,
  lastIndex,
  lineNumbers,
  startLine = 1,
  highlightLines,
  highlightQuery,
}: Pick<CodeBlockProps, 'lineNumbers' | 'startLine' | 'highlightLines' | 'highlightQuery'> & {
  lines: string[];
  lastIndex: number;
}) {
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
    previewLines = 0,
    expandLabel,
    hiddenMatchesLabel,
    collapseLabel,
    lineNumbers,
    startLine,
    highlightLines,
    highlightQuery,
    defaultWrap,
    wrapLabel,
    copyButtonProps,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('CodeBlock', codeBlockTexts, { expandLabel, collapseLabel, wrapLabel });
  const labelId = useId();
  const codeId = useId();
  const ariaDisabled = props['aria-disabled'];
  const locked = ariaDisabled === true || ariaDisabled === 'true';
  const [expanded, setExpanded] = useState(false);
  const limit = Number.isSafeInteger(previewLines) && previewLines > 0 ? previewLines : 0;
  const styled = text && (lineNumbers || highlightLines?.length || highlightQuery?.length);
  const lines = limit || styled ? text.split(/(?<=\n|\r(?!\n))/) : [text];
  const collapsible = limit > 0 && lines.length > limit;
  const visible = collapsible && !expanded ? lines.slice(0, limit) : lines;
  let previewLabel = texts.expandLabel;
  if (collapsible && hiddenMatchesLabel && highlightQuery?.length) {
    const matcher = createHighlightMatcher(highlightQuery);
    let count = 0;
    for (let index = limit; index < lines.length; index++) {
      if (matcher.test(lines[index])) count++;
    }
    if (count) previewLabel += ` (${hiddenMatchesLabel(count)})`;
  }

  return (
    <figure {...props} ref={ref} className={classes('s2g-code-block', className)}>
      <figcaption id={labelId}>{label}</figcaption>
      {collapsible && (
        <Button
          aria-controls={codeId}
          aria-describedby={labelId}
          aria-disabled={ariaDisabled}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <span aria-hidden={expanded}>{previewLabel}</span>
          <span aria-hidden={!expanded}>{texts.collapseLabel}</span>
        </Button>
      )}
      <label className="s2g-choice">
        <Checkbox
          defaultChecked={defaultWrap}
          aria-describedby={labelId}
          aria-disabled={ariaDisabled}
        />
        {texts.wrapLabel}
      </label>
      <pre id={codeId} tabIndex={0} role="group" aria-labelledby={labelId} dir="ltr">
        {styled ? (
          <CodeLines
            lines={visible}
            lastIndex={lines.length - 1}
            lineNumbers={lineNumbers}
            startLine={startLine}
            highlightLines={highlightLines}
            highlightQuery={highlightQuery}
          />
        ) : (
          <code>{visible.join('')}</code>
        )}
      </pre>
      <CopyButton
        {...copyButtonProps}
        text={text}
        aria-disabled={locked || copyButtonProps?.['aria-disabled']}
      />
    </figure>
  );
});
