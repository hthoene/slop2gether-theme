'use client';

import { forwardRef, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { classes, type ControlProps } from './control.js';
import {
  containsLock,
  descendants,
  groupDetails,
  replaceLevel,
  selection,
  type LayerListItem,
  type LayerListState,
} from './layer-stack.js';
import { LayerIcon } from './layer-icon.js';
import { useTexts } from './language.js';

export type { LayerListItem, LayerListState };

export const layerListTexts = {
  visible: 'Visible',
  locked: 'Locked',
  expand: 'Contents',
  multiple: 'Multi-select',
  up: 'Move up',
  down: 'Move down',
  group: 'Group',
  ungroup: 'Ungroup',
  position: (label: string, index: number, total: number) =>
    `${label}, position ${index} of ${total}`,
};

export type LayerListProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> &
  LayerListState & {
    'aria-label': string;
    onChange: (state: LayerListState) => void;
    /** Leaves out groups and multiple selection for short, simple stacks. */
    flat?: boolean;
    createGroup?: (members: readonly LayerListItem[]) => Pick<LayerListItem, 'id' | 'label'>;
    labels?: Partial<typeof layerListTexts>;
  };

function focusLayer(event: KeyboardEvent<HTMLButtonElement>) {
  const button = event.currentTarget;
  const list = button.closest('.s2g-layer-list')!;
  const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>('[data-layer]'));
  const index = buttons.indexOf(button);
  const target = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: buttons.length - 1 };
  if (!Object.hasOwn(target, event.key)) return;
  event.preventDefault();
  buttons[target[event.key as keyof typeof target]]?.focus();
}

type Level = { siblings: LayerListState['items']; locked?: boolean; hidden?: boolean };

export const LayerList = forwardRef<HTMLDivElement, LayerListProps>(function LayerList(
  { items, selectedIds, onChange, flat = false, createGroup, labels, className, ...props },
  ref,
) {
  const text = useTexts('LayerList', layerListTexts, labels);
  const [multiple, setMultiple] = useState(false);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [drag, setDrag] = useState<string>();
  const [drop, setDrop] = useState<string>();
  const anchor = useRef<string | undefined>(undefined);
  const current = selection({ items, selectedIds });
  const { group, selected, available, first, last } = current;

  function select(event: MouseEvent, item: LayerListItem, siblings: Level['siblings']) {
    const start = siblings.findIndex(({ id }) => id === (anchor.current ?? selectedIds[0]));
    const end = siblings.indexOf(item);
    if (!flat && event.shiftKey && start >= 0) {
      const range = siblings.slice(Math.min(start, end), Math.max(start, end) + 1);
      return onChange({ items, selectedIds: range.map(({ id }) => id) });
    }
    anchor.current = item.id;
    if (!flat && (multiple || event.ctrlKey || event.metaKey) && siblings === current.siblings) {
      return onChange({
        items,
        selectedIds: selectedIds.includes(item.id)
          ? selectedIds.filter((id) => id !== item.id)
          : [...selectedIds, item.id],
      });
    }
    onChange({ items, selectedIds: [item.id] });
  }

  function toggleGroup() {
    if (!available || (!group && selected.length < 2)) return;
    const details = group ?? createGroup?.(selected) ?? groupDetails(items, text.group);
    const next = group
      ? current.ungroup()
      : current.insert(first, [{ ...details, children: selected }]);
    setCollapsed(collapsed.filter((id) => id !== details.id));
    setMultiple(false);
    anchor.current = next.selectedIds[0];
    setMessage(
      (group ? text.ungroup : text.group) + ' · ' + selected.map((item) => item.label).join(', '),
    );
    onChange(next);
  }

  function move(source: ReturnType<typeof selection>, to: number, button?: HTMLButtonElement) {
    if (!source.canMove(to)) return;
    const position = to > source.last ? to - source.selected.length + 2 : to + 1;
    setMessage(
      text.position(
        source.selected.map((item) => item.label).join(', '),
        position,
        source.siblings.length,
      ),
    );
    onChange(source.insert(to, source.selected));
    if (button) requestAnimationFrame(() => button.isConnected && button.focus());
  }

  function key(event: KeyboardEvent<HTMLButtonElement>, item: LayerListItem) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
    if (!event.altKey) return focusLayer(event);
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const source = selectedIds.includes(item.id)
      ? current
      : selection({ items, selectedIds: [item.id] });
    move(source, event.key === 'ArrowUp' ? source.first - 1 : source.last + 1, event.currentTarget);
  }

  const source =
    drag === undefined || selectedIds.includes(drag)
      ? current
      : selection({ items, selectedIds: [drag] });

  function renderLevel({ siblings, locked, hidden }: Level) {
    return (
      <ol role="list">
        {siblings.map((item, index) => {
          const { id, label, children } = item;
          const expanded = !collapsed.includes(id);
          const visible = !hidden && !item.hidden;
          const fixed = locked || item.locked;
          const target =
            drag !== undefined && source.siblings === siblings && source.canMove(index);
          function toggle(field: 'locked' | 'hidden') {
            const next = siblings.map((entry) =>
              entry === item ? { ...item, [field]: !item[field] } : entry,
            );
            onChange({ items: replaceLevel(items, siblings, next), selectedIds });
          }
          function expand() {
            setCollapsed(expanded ? [...collapsed, id] : collapsed.filter((key) => key !== id));
            if (
              expanded &&
              descendants(children ?? []).some((child) => selectedIds.includes(child.id))
            ) {
              anchor.current = id;
              onChange({ items, selectedIds: [id] });
            }
          }
          return (
            <li key={id}>
              <div
                className="s2g-layer-row"
                data-selected={selectedIds.includes(id) || undefined}
                data-drop={
                  target && drop === id ? (index < source.first ? 'before' : 'after') : undefined
                }
                onDragOver={(event) => {
                  if (target) {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = 'move';
                  }
                  setDrop(target ? id : undefined);
                }}
                onDragLeave={(event) => {
                  if (!(
                    event.relatedTarget instanceof Node &&
                    event.currentTarget.contains(event.relatedTarget)
                  ))
                    setDrop(undefined);
                }}
                onDrop={(event) => {
                  if (!target) return;
                  event.preventDefault();
                  setDrag(undefined);
                  setDrop(undefined);
                  move(source, index);
                }}
              >
                <button
                  type="button"
                  aria-label={text.visible + ' · ' + label}
                  aria-pressed={visible}
                  title={text.visible}
                  disabled={hidden}
                  onClick={() => toggle('hidden')}
                >
                  <LayerIcon name={visible ? 'visible' : 'hidden'} />
                </button>
                <button
                  type="button"
                  data-layer=""
                  aria-pressed={selectedIds.includes(id)}
                  aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                  draggable={!locked && !containsLock(item)}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', label);
                    setDrag(id);
                  }}
                  onDragEnd={() => {
                    setDrag(undefined);
                    setDrop(undefined);
                  }}
                  onKeyDown={(event) => key(event, item)}
                  onClick={(event) => select(event, item, siblings)}
                >
                  <span aria-hidden="true">
                    {children ? <LayerIcon name="folder" /> : item.thumbnail}
                  </span>
                  <span>{label}</span>
                </button>
                {children && (
                  <button
                    type="button"
                    aria-label={text.expand + ' · ' + label}
                    aria-expanded={expanded}
                    onClick={expand}
                  >
                    <LayerIcon name={expanded ? 'open' : 'closed'} />
                  </button>
                )}
                <button
                  type="button"
                  title={text.locked}
                  aria-label={text.locked + ' · ' + label}
                  aria-pressed={!!fixed}
                  disabled={locked}
                  onClick={() => toggle('locked')}
                >
                  <LayerIcon name={fixed ? 'locked' : 'free'} />
                </button>
              </div>
              {children &&
                expanded &&
                renderLevel({ siblings: children, locked: fixed, hidden: !visible })}
            </li>
          );
        })}
      </ol>
    );
  }

  if (!items.length) return null;
  return (
    <div {...props} className={classes('s2g-layer-list', className)} role="group" ref={ref}>
      <div className="s2g-layer-actions">
        {!flat && (
          <>
            <button type="button" aria-pressed={multiple} onClick={() => setMultiple(!multiple)}>
              <LayerIcon name="multiple" />
              {text.multiple}
            </button>
            <button
              type="button"
              aria-disabled={!available || (!group && selected.length < 2)}
              onClick={toggleGroup}
            >
              {group ? text.ungroup : text.group}
            </button>
          </>
        )}
        <div>
          {(['up', 'down'] as const).map((direction) => {
            const to = direction === 'up' ? first - 1 : last + 1;
            return (
              <button
                type="button"
                key={direction}
                aria-label={text[direction]}
                title={text[direction]}
                aria-disabled={!current.canMove(to)}
                onClick={() => move(current, to)}
              >
                <LayerIcon name={direction} />
              </button>
            );
          })}
        </div>
      </div>
      {renderLevel({ siblings: items })}
      <span role="status" aria-atomic="true">
        {message}
      </span>
    </div>
  );
});
