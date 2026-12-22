'use client';

import { forwardRef, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const externalContentTexts = {
  source: (provider: string) => `External content from ${provider}`,
  once: 'Load once',
  always: (provider: string) => `Always load from ${provider}`,
};

export type ExternalContentLabels = typeof externalContentTexts;

export type ExternalContentProps = Omit<ControlProps<'div'>, 'aria-label' | 'title'> & {
  label: string;
  provider: string;
  description: ReactNode;
  allowed: boolean;
  onAlwaysAllow?: () => void;
  labels?: Partial<ExternalContentLabels>;
  children: ReactNode;
};

export const ExternalContent = forwardRef<HTMLDivElement, ExternalContentProps>(
  function ExternalContent(
    {
      label,
      provider,
      description,
      allowed,
      onAlwaysAllow,
      labels: customLabels,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const root = useRef<HTMLDivElement>(null);
    const [loaded, setLoaded] = useState(allowed);
    const [previous, setPrevious] = useState(allowed);
    const [asked, setAsked] = useState(!allowed);
    const labels = useTexts('ExternalContent', externalContentTexts, customLabels);

    useImperativeHandle(ref, () => root.current as HTMLDivElement, []);
    if (allowed !== previous) {
      setPrevious(allowed);
      setLoaded(allowed);
      if (!allowed) setAsked(true);
    }

    function load(always: boolean) {
      setLoaded(true);
      root.current?.focus({ preventScroll: true });
      if (always) onAlwaysAllow?.();
    }

    return (
      <div
        role="group"
        tabIndex={-1}
        {...props}
        ref={root}
        aria-label={label}
        className={classes('s2g-external-content', className)}
        data-loaded={loaded || undefined}
      >
        {asked && (
          <div data-request="">
            <div data-heading="">
              <strong>{label}</strong>
              <span>{labels.source(provider)}</span>
            </div>
            <p>{description}</p>
            <div data-actions="">
              <Button onClick={() => load(false)}>{labels.once}</Button>
              {onAlwaysAllow && (
                <Button onClick={() => load(true)}>{labels.always(provider)}</Button>
              )}
            </div>
          </div>
        )}
        {loaded && <div data-content="">{children}</div>}
      </div>
    );
  },
);
