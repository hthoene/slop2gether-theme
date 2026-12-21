import { forwardRef, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { KeyboardShortcut } from './keyboard-shortcut.js';

export type ActionMenuItem = {
  value: string;
  label: string;
  shortcut?: readonly string[];
  disabled?: boolean;
};

export type ActionMenuProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  iconOnly?: boolean;
  items: readonly ActionMenuItem[];
  onAction: (value: string) => void;
  disabled?: boolean;
};

function placeMenu(button: HTMLButtonElement, menu: HTMLDivElement) {
  const viewport = menu.ownerDocument.documentElement;
  const anchor = button.getBoundingClientRect();
  const style = getComputedStyle(menu);
  const gap = parseFloat(style.paddingTop);
  const end = style.direction === 'rtl' ? anchor.left : anchor.right - menu.offsetWidth;
  const above = Math.max(0, anchor.top - 2 * gap);
  const below = Math.max(0, viewport.clientHeight - anchor.bottom - 2 * gap);
  const height = menu.scrollHeight + menu.offsetHeight - menu.clientHeight;
  const flip = height > below && above > below;

  menu.style.maxHeight = (flip ? above : below) + 'px';
  menu.style.top = (flip ? anchor.top - gap - menu.offsetHeight : anchor.bottom + gap) + 'px';
  menu.style.left =
    Math.max(gap, Math.min(end, viewport.clientWidth - menu.offsetWidth - gap)) + 'px';
}

function trackMenu(trigger: HTMLButtonElement, panel: HTMLDivElement) {
  const update = () => {
    const rect = trigger.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight || !trigger.getClientRects().length) {
      panel.hidePopover();
      return;
    }
    placeMenu(trigger, panel);
  };
  const observer = new ResizeObserver(update);
  observer.observe(trigger);
  observer.observe(panel);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', update, true);
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update, true);
  };
}

function useMenu(disabled: boolean) {
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const trigger = button.current;
    const panel = menu.current;
    if (!trigger || !panel || disabled) {
      panel?.hidePopover();
      setOpen(false);
      return;
    }
    function sync(event: ToggleEvent) {
      setOpen(event.newState === 'open');
      if (event.newState === 'closed' && document.activeElement === document.body) {
        trigger?.focus({ preventScroll: true });
      }
    }
    panel.addEventListener('beforetoggle', sync);
    return () => panel.removeEventListener('beforetoggle', sync);
  }, [disabled]);

  useEffect(() => {
    const trigger = button.current;
    const panel = menu.current;
    if (!open || !trigger || !panel) return;
    return trackMenu(trigger, panel);
  }, [open]);

  function close() {
    menu.current?.hidePopover();
    button.current?.focus({ preventScroll: true });
  }

  function show(last = false) {
    const trigger = button.current!;
    const panel = menu.current!;
    trigger.focus({ preventScroll: true });
    panel.showPopover();
    placeMenu(trigger, panel);
    panel.querySelector<HTMLButtonElement>(last ? 'button:last-child' : 'button')?.focus();
  }

  return { button, menu, open, close, show };
}

function navigate(event: KeyboardEvent<HTMLDivElement>, close: () => void) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Tab' || event.key === 'Escape') {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
    }
    close();
    return;
  }
  const items = Array.from(event.currentTarget.querySelectorAll('button'));
  const current = items.indexOf(event.target as HTMLButtonElement);
  let next: HTMLButtonElement | undefined;
  switch (event.key) {
    case 'Home':
      next = items[0];
      break;
    case 'End':
      next = items.at(-1);
      break;
    case 'ArrowDown':
      next = items[current + 1] ?? items[0];
      break;
    case 'ArrowUp':
      next = items.at(current - 1);
      break;
    default:
      if (event.key.length !== 1 || event.key === ' ') return;
      next = [...items.slice(current + 1), ...items.slice(0, current + 1)].find((item) =>
        item.textContent?.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()),
      );
  }
  event.preventDefault();
  next?.focus();
}

type MenuTriggerProps = Pick<ActionMenuProps, 'label' | 'iconOnly' | 'disabled'> & {
  id: string;
  controls: ReturnType<typeof useMenu>;
};

function MenuTrigger({ id, label, iconOnly, disabled, controls }: MenuTriggerProps) {
  const { button, open, close, show } = controls;
  return (
    <Button
      id={id}
      ref={button}
      disabled={disabled}
      aria-label={iconOnly ? label : undefined}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={id + '-menu'}
      popoverTarget={id + '-menu'}
      onClick={(event) => {
        event.preventDefault();
        if (open) close();
        else show();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        show(event.key === 'ArrowUp');
      }}
    >
      {!iconOnly && label}
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <path d="m4 6 4 4 4-4" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Button>
  );
}

export const ActionMenu = forwardRef<HTMLDivElement, ActionMenuProps>(function ActionMenu(
  { label, iconOnly, items, onAction, disabled = false, className, ...props },
  ref,
) {
  const id = useId();
  const controls = useMenu(disabled || !items.length);
  const { button, menu, close } = controls;
  if (!items.length) return null;

  return (
    <div {...props} className={classes('s2g-action-menu', className)} ref={ref}>
      <MenuTrigger
        id={id}
        label={label}
        iconOnly={iconOnly}
        disabled={disabled}
        controls={controls}
      />
      <div
        id={id + '-menu'}
        ref={menu}
        popover="auto"
        role="menu"
        aria-labelledby={id}
        onKeyDown={(event) => navigate(event, close)}
        onBlur={(event) => {
          const target = event.relatedTarget;
          if (target && target !== button.current && !event.currentTarget.contains(target)) {
            event.currentTarget.hidePopover();
          }
        }}
      >
        {items.map(({ value, label, shortcut, disabled }) => (
          <button
            key={value}
            type="button"
            role="menuitem"
            aria-disabled={disabled}
            tabIndex={-1}
            onClick={() => {
              if (disabled) return;
              close();
              onAction(value);
            }}
          >
            {label}
            {shortcut && <KeyboardShortcut keys={shortcut} />}
          </button>
        ))}
      </div>
    </div>
  );
});
