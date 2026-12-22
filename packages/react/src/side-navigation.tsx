'use client';

import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Dialog } from './dialog.js';
import { useTexts } from './language.js';

export const sideNavigationTexts = {
  closeLabel: 'Close',
  unsavedLabel: 'Unsaved changes',
};

export type SideNavigationProps = ControlProps<'div'> & {
  label: string;
  closeLabel?: string;
  dirty?: boolean;
  unsavedLabel?: string;
  collapseBelow?: number;
  items: ReactNode;
  children: ReactNode;
};

function useNavigationLayout(collapseBelow: number) {
  const panel = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const restoreFocus = useRef(false);
  const [compact, setCompact] = useState(false);

  useLayoutEffect(() => {
    if (!compact) return;
    // Move the mounted navigation so native disclosures and uncontrolled inputs keep their state.
    const nav = navigation.current!;
    const area = panel.current!;
    dialog.current!.append(nav);
    return () => {
      area.append(nav);
    };
  }, [compact]);

  useLayoutEffect(() => {
    const area = panel.current!;
    if (restoreFocus.current) {
      const nav = navigation.current!;
      const target = compact
        ? area.querySelector('button')
        : (nav.querySelector<HTMLElement>(
            'details:not([open]):has(a[aria-current="page"]) > summary',
          ) ??
          nav.querySelector<HTMLAnchorElement>('a[aria-current="page"]') ??
          nav.querySelector<HTMLElement>('a, summary'));
      target?.focus();
      restoreFocus.current = false;
    }

    const layout = area.parentElement!;
    function resize() {
      const width = layout.clientWidth;
      const next = width < collapseBelow;
      if (!width || compact === next) return;
      restoreFocus.current = area.contains(area.ownerDocument.activeElement);
      dialog.current?.close();
      setCompact(next);
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(layout);
    return () => observer.disconnect();
  }, [compact, collapseBelow]);

  return { compact, panel, dialog, navigation };
}

function followLink(event: MouseEvent<HTMLElement>) {
  if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link =
    event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
  if (link && (!link.target || link.target === '_self') && !link.hasAttribute('download')) {
    event.currentTarget.closest('dialog')?.close();
  }
}

type NavigationDialogProps = Pick<
  SideNavigationProps,
  'label' | 'closeLabel' | 'dirty' | 'unsavedLabel'
> & {
  dialog: RefObject<HTMLDialogElement | null>;
};

function NavigationDialog({
  label,
  closeLabel,
  dirty,
  unsavedLabel,
  dialog,
}: NavigationDialogProps) {
  const texts = useTexts('SideNavigation', sideNavigationTexts, { closeLabel, unsavedLabel });
  const id = useId();
  return (
    <>
      <Button
        aria-haspopup="dialog"
        aria-controls={id}
        data-dirty={dirty}
        aria-description={dirty ? texts.unsavedLabel : undefined}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          dialog.current?.showModal();
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
          <path d="M1 3h14M1 8h14M1 13h14" />
        </svg>
        {label}
      </Button>
      <Dialog id={id} placement="start" ref={dialog} aria-label={label}>
        <div className="s2g-side-navigation-header">
          <strong>{label}</strong>
          <Button onClick={() => dialog.current?.requestClose()}>{texts.closeLabel}</Button>
        </div>
      </Dialog>
    </>
  );
}

export const SideNavigation = forwardRef<HTMLDivElement, SideNavigationProps>(
  function SideNavigation(
    {
      label,
      closeLabel,
      dirty,
      unsavedLabel,
      items,
      children,
      collapseBelow = 480,
      className,
      ...props
    },
    ref,
  ) {
    const { compact, panel, dialog, navigation } = useNavigationLayout(collapseBelow);

    return (
      <div
        {...props}
        className={classes('s2g-side-navigation', className)}
        ref={ref}
        data-compact={compact || undefined}
      >
        <div className="s2g-side-navigation-panel" ref={panel}>
          {compact && (
            <NavigationDialog
              label={label}
              closeLabel={closeLabel}
              dirty={dirty}
              unsavedLabel={unsavedLabel}
              dialog={dialog}
            />
          )}
          <nav ref={navigation} aria-label={label} onClick={compact ? followLink : undefined}>
            {!compact && <strong>{label}</strong>}
            {items}
          </nav>
        </div>
        <div>{children}</div>
      </div>
    );
  },
);
