import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { classes, type ControlProps } from './control.js';

export type TabItem = {
  value: string;
  label: string;
  panel: ReactNode;
  disabled?: boolean;
};

export type TabsProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue' | 'style'
> &
  Pick<ControlProps<'button'>, 'style'> & {
    label: string;
    items: readonly TabItem[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
  };

function moveTab(
  event: KeyboardEvent<HTMLButtonElement>,
  value: string,
  items: readonly TabItem[],
  select: (value: string) => void,
) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const available = items.filter((item) => !item.disabled);
  const index = available.findIndex((item) => item.value === value);
  if (index < 0) return;
  const count = available.length;
  const button = event.currentTarget;
  const step = getComputedStyle(button).direction === 'rtl' ? -1 : 1;
  let next: number;
  switch (event.key) {
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = count - 1;
      break;
    case 'ArrowRight':
      next = (index + step + count) % count;
      break;
    case 'ArrowLeft':
      next = (index - step + count) % count;
      break;
    default:
      return;
  }
  event.preventDefault();
  select(available[next].value);
}

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type TabListProps = Pick<TabsProps, 'label' | 'items'> & {
  prefix: string;
  selected: string | undefined;
  select: (value: string) => void;
};

function TabList({ label, items, prefix, selected, select }: TabListProps) {
  const ref = useRef<HTMLDivElement>(null);
  const focused = useRef(false);

  useFocusEffect(() => {
    const list = ref.current;
    const active = list?.ownerDocument.activeElement;
    if (!list || !active) return;
    const hiddenPanel = active.closest('[role="tabpanel"][hidden]');
    // Disabling a focused button can move focus to the body before layout effects run.
    const lostFocus = focused.current && active === list.ownerDocument.body;
    if (lostFocus || list.contains(active) || hiddenPanel?.parentElement === list.parentElement) {
      const tab = list.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      (tab ?? list).focus();
    }
  }, [selected]);

  return (
    <div
      role="tablist"
      aria-label={label}
      ref={ref}
      tabIndex={selected === undefined ? -1 : undefined}
      onFocus={() => {
        focused.current = true;
      }}
      onBlur={() => {
        focused.current = false;
      }}
    >
      {items.map(({ value, label, disabled }, index) => (
        <button
          key={value}
          type="button"
          role="tab"
          disabled={disabled}
          id={`${prefix}-tab-${index}`}
          aria-controls={`${prefix}-panel-${index}`}
          aria-selected={value === selected}
          tabIndex={value === selected ? 0 : -1}
          onClick={(event) => {
            event.currentTarget.focus();
            select(value);
          }}
          onKeyDown={(event) => moveTab(event, value, items, select)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

type TabPanelProps = Pick<TabListProps, 'prefix' | 'selected' | 'select'> & {
  item: TabItem;
  index: number;
};

function TabPanel({ item, index, prefix, selected, select }: TabPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const focusField = useRef<(() => void) | null>(null);
  const hidden = item.value !== selected;

  useFocusEffect(() => {
    const panel = ref.current!;
    if (!hidden) {
      focusField.current?.();
      focusField.current = null;
      return;
    }

    if (item.disabled) return;

    function reveal(event: Event) {
      const field = event.target;
      if (!(field instanceof HTMLElement)) return;
      const origin = panel.ownerDocument.activeElement;
      focusField.current = () => {
        if (
          panel.ownerDocument.activeElement === origin ||
          origin?.closest('[role="tabpanel"][hidden]')
        ) {
          field.focus();
        }
      };
      select(item.value);
    }

    panel.addEventListener('s2g:reveal-field', reveal);
    return () => panel.removeEventListener('s2g:reveal-field', reveal);
  }, [hidden, item.disabled, item.value, select]);

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={`${prefix}-panel-${index}`}
      aria-labelledby={`${prefix}-tab-${index}`}
      hidden={hidden}
      tabIndex={0}
    >
      {item.panel}
    </div>
  );
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { label, items, value, defaultValue, onValueChange, className, ...props },
  ref,
) {
  const prefix = useId();
  const first = items.find((item) => !item.disabled)?.value;
  const [current, setCurrent] = useState(defaultValue ?? first);
  if (!items.length) return null;
  const selected =
    items.find((item) => !item.disabled && item.value === (value ?? current))?.value ?? first;
  if (value === undefined && current !== selected) setCurrent(selected);

  function select(next: string) {
    if (next === selected) return;
    if (value === undefined) setCurrent(next);
    onValueChange?.(next);
  }

  return (
    <div {...props} className={classes('s2g-tabs', className)} ref={ref}>
      <TabList label={label} items={items} prefix={prefix} selected={selected} select={select} />
      {items.map((item, index) => (
        <TabPanel
          key={item.value}
          item={item}
          index={index}
          prefix={prefix}
          selected={selected}
          select={select}
        />
      ))}
    </div>
  );
});
