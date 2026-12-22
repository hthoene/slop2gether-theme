import { forwardRef, useEffect, useImperativeHandle, useRef, type ReactNode } from 'react';
import { connectTableOfContents } from '@slop2gether/theme/components/table-of-contents.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

export type TableOfContentsLink = { href: `#${string}`; label: ReactNode };

export type TableOfContentsItem = TableOfContentsLink & {
  items?: readonly TableOfContentsLink[];
};

export type TableOfContentsProps = ControlProps<'div'> & {
  label?: string;
  items: readonly TableOfContentsItem[];
  children: ReactNode;
};

export const TableOfContents = forwardRef<HTMLDivElement, TableOfContentsProps>(
  function TableOfContents({ label = 'On this page', items, children, className, ...props }, ref) {
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const targets = items
      .flatMap(({ href, items: nested = [] }) => [href, ...nested.map((item) => item.href)])
      .join(' ');
    useEffect(() => connectTableOfContents(root.current!), [targets]);

    return (
      <div {...props} ref={root} className={classes('s2g-table-of-contents', className)}>
        <nav aria-label={label}>
          <Button>
            <span>{label}</span>
            <span />
          </Button>
          <div>
            <strong>{label}</strong>
            <ol>
              {items.map(({ href, label: text, items: nested }) => (
                <li key={href}>
                  <a href={href}>{text}</a>
                  {nested && nested.length > 0 && (
                    <ol>
                      {nested.map((item) => (
                        <li key={item.href}>
                          <a href={item.href}>{item.label}</a>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </nav>
        <div>{children}</div>
      </div>
    );
  },
);
