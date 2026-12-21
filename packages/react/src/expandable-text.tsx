import { forwardRef, useEffect, useId, useLayoutEffect, useImperativeHandle, useRef } from 'react';
import { connectExpandableText } from '@slop2gether/theme/components/expandable-text.mjs';
import { classes, type ControlProps } from './control.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type ExpandableTextProps = Omit<ControlProps<'div'>, 'children'> & {
  children: string;
  lines?: number;
  expandLabel?: string;
  collapseLabel?: string;
};

export const ExpandableText = forwardRef<HTMLDivElement, ExpandableTextProps>(
  function ExpandableText(
    {
      children,
      lines,
      expandLabel = 'Read more',
      collapseLabel = 'Show less',
      className,
      style,
      ...props
    },
    ref,
  ) {
    const id = useId();
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const layout: ControlProps<'div'>['style'] =
      lines !== undefined && Number.isInteger(lines) && lines > 0
        ? { ...style, '--s2g-expandable-text-lines': lines }
        : style;

    useClientLayoutEffect(() => {
      if (root.current) return connectExpandableText(root.current);
    }, [lines]);

    return (
      <div
        {...props}
        ref={root}
        className={classes('s2g-expandable-text', className)}
        style={layout}
      >
        <p id={id}>{children}</p>
        <button type="button" aria-controls={id} aria-expanded="false" hidden>
          <span>{expandLabel}</span>
          <span>{collapseLabel}</span>
        </button>
      </div>
    );
  },
);
