'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { tabNavigationTarget } from '@slop2gether/theme/components/tabs.mjs';
import { ActionMenu } from './action-menu.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Dialog } from './dialog.js';
import { useDocumentDrag } from './document-drag.js';
import type { TabItem } from './tabs.js';
import { useTexts } from './language.js';

export type DocumentTab = Pick<TabItem, 'value' | 'label' | 'dirty' | 'panel'>;

export const documentTabsTexts = {
  unsaved: 'Unsaved changes',
  close: (name: string) => `Close ${name}`,
  discardTitle: (name: string) => `Discard changes to ${name}?`,
  discard: 'Discard and close',
  cancel: 'Keep editing',
  menu: 'Switch or move document',
  earlier: 'Move tab earlier',
  later: 'Move tab later',
  moved: (name: string, position: number, total: number) =>
    `${name} moved to position ${position} of ${total}.`,
};

export type DocumentTabsProps = Omit<ControlProps<'div'>, 'children' | 'onClose'> & {
  label: string;
  items: readonly DocumentTab[];
  value: string | undefined;
  onValueChange: (value: string) => void;
  onReorder: (values: string[]) => void;
  onClose: (value: string, next: string | undefined) => void;
  labels?: Partial<typeof documentTabsTexts>;
  empty?: ReactNode;
};

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function ConfirmClose({
  name,
  labels,
  cancel,
  discard,
}: {
  name: string;
  labels: typeof documentTabsTexts;
  cancel: () => void;
  discard: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  useFocusEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <Dialog ref={ref} aria-labelledby={title} onClose={cancel}>
      <h2 className="s2g-dialog-title" id={title}>
        {labels.discardTitle(name)}
      </h2>
      <div className="s2g-dialog-actions">
        <Button onClick={() => ref.current?.close()}>{labels.cancel}</Button>
        <Button
          variant="destructive"
          onClick={() => {
            ref.current?.close();
            discard();
          }}
        >
          {labels.discard}
        </Button>
      </div>
    </Dialog>
  );
}

function useDocumentFocus(selected: string | undefined) {
  const list = useRef<HTMLDivElement>(null);
  const restore = useRef(false);
  useFocusEffect(() => {
    if (!restore.current) return;
    restore.current = false;
    const target = list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    (target ?? list.current)?.focus({ preventScroll: true });
    target?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  useFocusEffect(() => {
    const strip = list.current;
    const group = strip?.querySelector('[aria-selected="true"]')?.parentElement;
    if (!strip || !group) return;
    const observer = new ResizeObserver(() => {
      const area = strip.getBoundingClientRect();
      const bounds = group.getBoundingClientRect();
      if (bounds.left < area.left) strip.scrollLeft += bounds.left - area.left;
      else if (bounds.right > area.right) strip.scrollLeft += bounds.right - area.right;
    });
    observer.observe(strip);
    observer.observe(group);
    return () => observer.disconnect();
  }, [selected]);
  return { list, restore };
}

export const DocumentTabs = forwardRef<HTMLDivElement, DocumentTabsProps>(function DocumentTabs(
  { items, value, label, labels, empty, onValueChange, onReorder, onClose, className, ...props },
  ref,
) {
  const prefix = useId();
  const text = useTexts('DocumentTabs', documentTabsTexts, labels);
  const selected = items.find((item) => item.value === value) ?? items[0];
  const index = items.indexOf(selected);
  const { list, restore } = useDocumentFocus(selected?.value);
  const [pending, setPending] = useState<string>();
  const closing = items.find((item) => item.value === pending);
  const drag = useDocumentDrag(items.length, move);
  const [message, setMessage] = useState('');

  function select(next: string) {
    if (next === selected.value) {
      list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
      return;
    }
    restore.current = true;
    onValueChange(next);
  }

  function close(item: DocumentTab) {
    const from = items.indexOf(item);
    const next = item === selected ? (items[from + 1] ?? items[from - 1]) : selected;
    restore.current = true;
    setPending(undefined);
    onClose(item.value, next?.value);
  }

  function requestClose(item: DocumentTab) {
    if (item.dirty) setPending(item.value);
    else close(item);
  }

  function move(from: number, to: number) {
    if (from < 0 || !items[to] || from === to) return;
    const order = items.map((item) => item.value);
    const [moved] = order.splice(from, 1);
    order.splice(to, 0, moved);
    restore.current = true;
    onReorder(order);
    setMessage(text.moved(items[from].label, to + 1, items.length));
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, item: DocumentTab) {
    const { key, altKey, ctrlKey, metaKey, shiftKey, currentTarget } = event;
    if (event.defaultPrevented || event.nativeEvent.isComposing || altKey || metaKey) return;
    if (key === 'Escape') drag.cancel();
    if (ctrlKey && shiftKey && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      event.preventDefault();
      const rtl = getComputedStyle(currentTarget).direction === 'rtl';
      const from = items.indexOf(item);
      move(from, from + ((key === 'ArrowRight') !== rtl ? 1 : -1));
      return;
    }
    if (ctrlKey || shiftKey) return;
    if (key === 'Delete') {
      event.preventDefault();
      if (!event.repeat) requestClose(item);
      return;
    }
    const target = tabNavigationTarget(currentTarget, event);
    if (!target) return;
    event.preventDefault();
    select(target.value);
  }

  return (
    <div {...props} className={classes('s2g-document-tabs', className)} ref={ref}>
      {selected ? (
        <div className="s2g-document-bar">
          <div role="tablist" aria-label={label} ref={list}>
            {items.map((item, i) => {
              const active = selected === item;
              const closeLabel = text.close(item.label);
              return (
                <div role="presentation" key={item.value} data-drop={drag.marker(i)}>
                  <button
                    type="button"
                    role="tab"
                    id={`${prefix}-tab-${i}`}
                    aria-controls={`${prefix}-panel-${i}`}
                    aria-selected={active}
                    aria-description={item.dirty ? text.unsaved : undefined}
                    aria-keyshortcuts="Delete Control+Shift+ArrowLeft Control+Shift+ArrowRight"
                    data-dirty={!!item.dirty}
                    value={item.value}
                    tabIndex={active ? 0 : -1}
                    title={item.label}
                    {...drag.source(i, () => select(item.value))}
                    onKeyDown={(event) => navigate(event, item)}
                  >
                    <span>{item.label}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={closeLabel}
                    title={closeLabel}
                    tabIndex={active ? 0 : -1}
                    onClick={() => requestClose(item)}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M3 3l10 10M13 3L3 13" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
          <ActionMenu
            iconOnly
            label={text.menu}
            items={[
              { value: 'earlier', label: text.earlier, disabled: index === 0 },
              { value: 'later', label: text.later, disabled: index === items.length - 1 },
              {
                value: 'files',
                label,
                separatorBefore: true,
                selectedValue: 'file-' + selected.value,
                options: items.map((item) => ({
                  value: 'file-' + item.value,
                  label: item.dirty ? `${item.label} · ${text.unsaved}` : item.label,
                })),
              },
            ]}
            onAction={(action) => {
              if (action === 'earlier') move(index, index - 1);
              else if (action === 'later') move(index, index + 1);
              else select(action.slice(5));
            }}
          />
        </div>
      ) : (
        <div ref={list} tabIndex={-1}>
          {empty ?? label}
        </div>
      )}
      {items.map((item, i) => (
        <div
          key={item.value}
          role="tabpanel"
          id={`${prefix}-panel-${i}`}
          aria-labelledby={`${prefix}-tab-${i}`}
          hidden={item !== selected}
          tabIndex={0}
        >
          {item.panel}
        </div>
      ))}
      <span role="status">{message}</span>
      {closing && (
        <ConfirmClose
          name={closing.label}
          labels={text}
          cancel={() => setPending(undefined)}
          discard={() => close(closing)}
        />
      )}
    </div>
  );
});
