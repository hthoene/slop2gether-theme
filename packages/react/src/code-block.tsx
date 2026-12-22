'use client';

import {
  Fragment,
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  codeLines,
  findCodeLanguage,
  syntaxSplitter,
  type CodeLanguage,
  type CodeLineOptions,
  type CodeSyntax,
} from '@slop2gether/theme/components/code-lines.mjs';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import { Button } from './button.js';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { CopyButton, type CopyButtonProps } from './copy-button.js';
import type { HighlightProps } from './highlight.js';
import { useTexts } from './language.js';

export const codeBlockTexts = {
  expandLabel: 'Show all lines',
  collapseLabel: 'Show fewer lines',
  wrapLabel: 'Wrap lines',
};

export type { CodeSyntax };

export type CodeBlockProps = Omit<ControlProps<'figure'>, 'children'> &
  CodeLineOptions & {
    label: string;
    text: string;
    /** Colors load when the block comes near the screen. Other names keep the code plain. */
    language?: CodeLanguage | (string & {});
    /** Colors read ahead of time with `loadSyntax`. Nothing loads in the browser. */
    syntax?: CodeSyntax;
    previewLines?: number;
    expandLabel?: string;
    hiddenMatchesLabel?: (lineCount: number) => string;
    collapseLabel?: string;
    lineNumbers?: boolean;
    highlightQuery?: HighlightProps['query'];
    defaultWrap?: boolean;
    wrapLabel?: string;
    copyButtonProps?: Omit<CopyButtonProps, 'text'>;
  };

type Lines = ReturnType<typeof codeLines>;

// Longer code would hold up the page while its colors are read and drawn.
const colorLimit = 100_000;

function useSyntax(
  area: RefObject<HTMLElement | null>,
  { text, syntax, language: name }: Pick<CodeBlockProps, 'text' | 'syntax' | 'language'>,
) {
  const language = syntax || text.length > colorLimit ? undefined : findCodeLanguage(name);
  const [loaded, setLoaded] = useState<{
    language: CodeLanguage;
    read: (text: string) => CodeSyntax;
  }>();
  useEffect(() => {
    if (!language || !area.current) return;
    let wanted = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        import('@slop2gether/theme/components/code-syntax.mjs')
          .then(({ loadSyntax }) => loadSyntax(language))
          .then(
            (read) => wanted && setLoaded({ language, read }),
            () => {}, // The code stays readable without colors.
          );
      },
      { rootMargin: '50%' },
    );
    observer.observe(area.current);
    return () => {
      wanted = false;
      observer.disconnect();
    };
  }, [area, language]);
  const read = loaded && loaded.language === language ? loaded.read : undefined;
  return useMemo(() => syntax ?? read?.(text) ?? [], [syntax, read, text]);
}

function renderLines(
  lines: Lines,
  { lineNumbers, highlightLines, highlightQuery }: Omit<CodeBlockProps, 'label' | 'text'>,
  syntax: CodeSyntax,
) {
  const split = syntaxSplitter(syntax);
  const color = (text: string) =>
    split(text).map((part, index) =>
      part.className ? (
        <span key={index} className={part.className}>
          {part.text}
        </span>
      ) : (
        part.text
      ),
    );
  let content = color;
  if (highlightQuery?.length) {
    const matcher = createHighlightMatcher(highlightQuery);
    content = (text) => [
      <span key="line" className="s2g-highlight">
        {matcher.split(text).map((part, index) => {
          const colored = color(part.text);
          // Matches keep the text color, which stays legible on their background.
          if (part.match) return <mark key={index}>{part.text}</mark>;
          return <Fragment key={index}>{colored}</Fragment>;
        })}
      </span>,
    ];
  }
  const code = lines.map(({ text }) => text).join('');
  if (!code || !(lineNumbers || highlightLines?.length || highlightQuery?.length)) {
    return color(code);
  }
  return lines.map(({ text, number, highlighted }) => {
    const Line = highlighted ? 'mark' : 'span';
    return (
      <Line key={number} data-line={lineNumbers ? number : undefined}>
        {content(text)}
      </Line>
    );
  });
}

export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(
  {
    label,
    text,
    language,
    syntax: givenSyntax,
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
  const lines = codeLines(text, { startLine, highlightLines });
  const area = useRef<HTMLPreElement>(null);
  const syntax = useSyntax(area, { text, language, syntax: givenSyntax });
  const collapsible = limit > 0 && lines.length > limit;
  const visible = collapsible && !expanded ? lines.slice(0, limit) : lines;
  const digits = String(lines[lines.length - 1].number).length;
  const style: ControlProps<'code'>['style'] = { '--s2g-code-digits': digits };
  let previewLabel = texts.expandLabel;
  if (collapsible && hiddenMatchesLabel && highlightQuery?.length) {
    const matcher = createHighlightMatcher(highlightQuery);
    let count = 0;
    for (let index = limit; index < lines.length; index++) {
      if (matcher.test(lines[index].text)) count++;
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
      <pre ref={area} id={codeId} tabIndex={0} role="group" aria-labelledby={labelId} dir="ltr">
        <code style={lineNumbers ? style : undefined}>
          {renderLines(visible, { lineNumbers, highlightLines, highlightQuery }, syntax)}
        </code>
      </pre>
      <CopyButton
        {...copyButtonProps}
        text={text}
        aria-disabled={locked || copyButtonProps?.['aria-disabled']}
      />
    </figure>
  );
});
