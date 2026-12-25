'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { connectTooltip } from '@slop2gether/theme/components/tooltip.mjs';
import { Button, type ButtonProps } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Dialog } from './dialog.js';
import { IconButton } from './icon-button.js';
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
  const trigger = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const [compact, setCompact] = useState(false);
  const [slot, setSlot] = useState<Element | null>(null);

  // An AppShell can gain or lose its header at any time, so look again after every render.
  useLayoutEffect(() => {
    const header = panel.current!.parentElement!.previousElementSibling;
    setSlot(header?.querySelector(':scope > .s2g-app-shell-menu') ?? null);
  });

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
        ? trigger.current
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
      const { activeElement } = area.ownerDocument;
      restoreFocus.current = area.contains(activeElement) || trigger.current === activeElement;
      dialog.current?.close();
      setCompact(next);
    }

    resize();
    const observer = new ResizeObserver(resize);
    // Moving the button changes the height of the layout, which must not trigger the observer again.
    observer.observe(slot?.closest('.s2g-app-shell') ?? layout);
    return () => observer.disconnect();
  }, [compact, collapseBelow, slot]);

  return { compact, slot, panel, dialog, navigation, trigger };
}

function followLink(event: MouseEvent<HTMLElement>) {
  if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link =
    event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
  if (link && (!link.target || link.target === '_self') && !link.hasAttribute('download')) {
    event.currentTarget.closest('dialog')?.close();
  }
}

type MenuButtonProps = ButtonProps & {
  label: string;
  button: RefObject<HTMLButtonElement | null>;
};

const menuIcon = (
  <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
    <path d="M1 3h14M1 8h14M1 13h14" />
  </svg>
);

/** The hint repeats the accessible name for sighted users, so it stays hidden from others. */
function HeaderMenuButton({
  label,
  button,
  place,
  ...props
}: MenuButtonProps & { place: Element }) {
  const hint = useRef<HTMLSpanElement>(null);
  const focused = useRef(false);
  useLayoutEffect(() => {
    const trigger = button.current!;
    const elements = [trigger, hint.current!];
    const home = trigger.parentElement!;
    place.append(...elements);
    if (focused.current) trigger.focus();
    return () => {
      // Moving drops the focus. React removes the elements from where it rendered them.
      focused.current = trigger === trigger.ownerDocument.activeElement;
      home.append(...elements);
    };
  }, [place, button]);
  useEffect(() => connectTooltip(button.current!, hint.current!), [button]);
  return (
    <>
      <IconButton {...props} ref={button} label={label}>
        {menuIcon}
      </IconButton>
      <span ref={hint} className="s2g-tooltip" popover="manual" aria-hidden="true">
        <span>{label}</span>
      </span>
    </>
  );
}

function MenuButton({ label, button, ...props }: MenuButtonProps) {
  return (
    <Button {...props} ref={button}>
      {menuIcon}
      {label}
    </Button>
  );
}

type NavigationDialogProps = Pick<
  SideNavigationProps,
  'label' | 'closeLabel' | 'dirty' | 'unsavedLabel'
> & {
  dialog: RefObject<HTMLDialogElement | null>;
  trigger: RefObject<HTMLButtonElement | null>;
  slot: Element | null;
};

function NavigationDialog({
  label,
  closeLabel,
  dirty,
  unsavedLabel,
  dialog,
  trigger,
  slot,
}: NavigationDialogProps) {
  const texts = useTexts('SideNavigation', sideNavigationTexts, { closeLabel, unsavedLabel });
  const id = useId();
  const button: MenuButtonProps & { 'data-dirty'?: boolean } = {
    label,
    button: trigger,
    'aria-haspopup': 'dialog',
    'aria-controls': id,
    'data-dirty': dirty,
    'aria-description': dirty ? texts.unsavedLabel : undefined,
    onClick(event) {
      event.currentTarget.focus({ preventScroll: true });
      dialog.current?.showModal();
    },
  };
  return (
    <>
      {slot ? <HeaderMenuButton {...button} place={slot} /> : <MenuButton {...button} />}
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
    const { compact, slot, panel, dialog, navigation, trigger } =
      useNavigationLayout(collapseBelow);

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
              trigger={trigger}
              slot={slot}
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
