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
  index: number,
  items: readonly TabItem[],
  select: (value: string) => void,
) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const count = items.length;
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
  select(items[next].value);
}

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type TabListProps = Pick<TabsProps, 'label' | 'items'> & {
  prefix: string;
  selected: string;
  select: (value: string) => void;
};

function TabList({ label, items, prefix, selected, select }: TabListProps) {
  const ref = useRef<HTMLDivElement>(null);

  useFocusEffect(() => {
    const list = ref.current;
    const active = list?.ownerDocument.activeElement;
    if (!list || !active) return;
    const hiddenPanel = active.closest('[role="tabpanel"][hidden]');
    if (list.contains(active) || hiddenPanel?.parentElement === list.parentElement) {
      list.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    }
  }, [selected]);

  return (
    <div role="tablist" aria-label={label} ref={ref}>
      {items.map(({ value, label }, index) => (
        <button
          key={value}
          type="button"
          role="tab"
          id={`${prefix}-tab-${index}`}
          aria-controls={`${prefix}-panel-${index}`}
          aria-selected={value === selected}
          tabIndex={value === selected ? 0 : -1}
          onClick={(event) => {
            event.currentTarget.focus();
            select(value);
          }}
          onKeyDown={(event) => moveTab(event, index, items, select)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { label, items, value, defaultValue, onValueChange, className, ...props },
  ref,
) {
  const prefix = useId();
  const [current, setCurrent] = useState(defaultValue);
  const selected = items.find((item) => item.value === (value ?? current)) ?? items[0];
  if (!selected) return null;

  function select(next: string) {
    if (next === selected.value) return;
    if (value === undefined) setCurrent(next);
    onValueChange?.(next);
  }

  return (
    <div {...props} className={classes('s2g-tabs', className)} ref={ref}>
      <TabList
        label={label}
        items={items}
        prefix={prefix}
        selected={selected.value}
        select={select}
      />
      {items.map(({ value, panel }, index) => (
        <div
          key={value}
          role="tabpanel"
          id={`${prefix}-panel-${index}`}
          aria-labelledby={`${prefix}-tab-${index}`}
          hidden={value !== selected.value}
          tabIndex={0}
        >
          {panel}
        </div>
      ))}
    </div>
  );
});
