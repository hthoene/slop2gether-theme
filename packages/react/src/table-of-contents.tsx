'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react';
import { connectTableOfContents } from '@slop2gether/theme/components/table-of-contents.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const tableOfContentsTexts = {
  label: 'On this page',
};

export type TableOfContentsLink = { href: `#${string}`; label: ReactNode };

export type TableOfContentsItem = TableOfContentsLink & {
  items?: readonly TableOfContentsLink[];
};

export type TableOfContentsProps = ControlProps<'div'> & {
  label?: string;
  items: readonly TableOfContentsItem[];
  /** Runs before a plain press changes the address. Cancel the event to keep the address. */
  onNavigate?: (href: string, event: MouseEvent) => void;
  children: ReactNode;
};

export const TableOfContents = forwardRef<HTMLDivElement, TableOfContentsProps>(
  function TableOfContents({ label, items, onNavigate, children, className, ...props }, ref) {
    const texts = useTexts('TableOfContents', tableOfContentsTexts, { label });
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const targets = items
      .flatMap(({ href, items: nested = [] }) => [href, ...nested.map((item) => item.href)])
      .join(' ');
    const navigate = useRef(onNavigate);
    useLayoutEffect(() => {
      navigate.current = onNavigate;
    }, [onNavigate]);
    useEffect(
      () =>
        connectTableOfContents(root.current!, {
          onNavigate: (href, event) => navigate.current?.(href, event),
        }),
      [targets],
    );

    return (
      <div {...props} ref={root} className={classes('s2g-table-of-contents', className)}>
        <nav aria-label={texts.label}>
          <Button>
            <span>{texts.label}</span>
            <span />
          </Button>
          <div>
            <strong>{texts.label}</strong>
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
