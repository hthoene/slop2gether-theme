'use client';

import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { observeExpandableText } from '@slop2gether/theme/components/expandable-text.mjs';
import { classes, type ControlProps } from './control.js';
import { Highlight, type HighlightProps } from './highlight.js';
import { useTexts } from './language.js';

export const expandableTextTexts = {
  expandLabel: 'Read more',
  collapseLabel: 'Show less',
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type ExpandableTextProps = Omit<ControlProps<'div'>, 'children'> & {
  children: string;
  highlightQuery?: HighlightProps['query'];
  ignoreAccents?: boolean;
  lines?: number;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  expandLabel?: string;
  collapseLabel?: string;
};

function useTextPreview(
  lines: number | undefined,
  expanded: boolean | undefined,
  onExpandedChange: ExpandableTextProps['onExpandedChange'],
) {
  const text = useRef<HTMLParagraphElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [localExpanded, setLocalExpanded] = useState(false);
  const open = expanded ?? localExpanded;

  useClientLayoutEffect(() => {
    setLocalExpanded(false);
    if (text.current) return observeExpandableText(text.current, setOverflows);
  }, [lines]);

  function toggle() {
    if (expanded === undefined) setLocalExpanded(!open);
    onExpandedChange?.(!open);
  }

  return { text, overflows, open, toggle };
}

export const ExpandableText = forwardRef<HTMLDivElement, ExpandableTextProps>(
  function ExpandableText(
    {
      children,
      highlightQuery,
      ignoreAccents,
      lines,
      expanded,
      onExpandedChange,
      expandLabel,
      collapseLabel,
      className,
      style,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('ExpandableText', expandableTextTexts, { expandLabel, collapseLabel });
    const id = useId();
    const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
    const { text, overflows, open, toggle } = useTextPreview(lines, expanded, onExpandedChange);
    const layout: ControlProps<'div'>['style'] =
      lines !== undefined && Number.isInteger(lines) && lines > 0
        ? { ...style, '--s2g-expandable-text-lines': lines }
        : style;

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-expandable-text', className)}
        style={layout}
      >
        <p id={id} ref={text} data-preview={overflows && !open ? '' : undefined}>
          {highlightQuery?.length ? (
            <Highlight query={highlightQuery} ignoreAccents={ignoreAccents}>
              {children}
            </Highlight>
          ) : (
            children
          )}
        </p>
        <button
          type="button"
          aria-controls={id}
          aria-disabled={locked || undefined}
          aria-expanded={open}
          hidden={!overflows}
          onClick={locked ? undefined : toggle}
        >
          <span>{texts.expandLabel}</span>
          <span>{texts.collapseLabel}</span>
        </button>
      </div>
    );
  },
);
