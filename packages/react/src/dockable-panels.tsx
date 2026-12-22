'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { tabNavigationTarget } from '@slop2gether/theme/components/tabs.mjs';
import { ActionMenu } from './action-menu.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useFieldReveal } from './field-reveal.js';
import { useTexts } from './language.js';

const edges = ['left', 'right', 'bottom'] as const;
type Edge = (typeof edges)[number];

export type DockablePanel = {
  id: string;
  label: string;
  position: Edge;
  hidden?: boolean;
  content: ReactNode;
};

export const dockablePanelsTexts = {
  left: 'Left',
  right: 'Right',
  bottom: 'Bottom',
  panels: 'Panels',
  reset: 'Reset layout',
  position: 'Dock position',
  actions: (name: string) => 'Arrange ' + name,
  hide: (name: string) => 'Hide ' + name,
};

export type DockablePanelsProps = Omit<ControlProps<'div'>, 'title'> & {
  title?: ReactNode;
  panels: readonly DockablePanel[];
  labels?: Partial<typeof dockablePanelsTexts>;
};

type Placement = Pick<DockablePanel, 'position' | 'hidden'>;
type Panel = DockablePanel & { base: string };
const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useDockLayout(panels: readonly DockablePanel[]) {
  const prefix = useId();
  const [placements, setPlacements] = useState(new Map<string, Placement>());
  const [current, setCurrent] = useState<Partial<Record<Edge, string>>>({});
  const controls = useRef<HTMLDivElement>(null);
  const focus = useRef<string | null>(null);
  const items = panels.map((panel, index) => ({
    ...panel,
    ...placements.get(panel.id),
    base: prefix + '-' + index,
  }));

  useFocusEffect(() => {
    if (!focus.current || !controls.current) return;
    const target =
      focus.current === 'controls'
        ? null
        : controls.current.ownerDocument.getElementById(focus.current);
    (target ?? controls.current.querySelector('button'))?.focus();
    focus.current = null;
  });

  function select(item: Panel, position = item.position, moveFocus = true) {
    if (moveFocus) focus.current = item.base + '-tab';
    setCurrent({ ...current, [position]: item.id });
    if (item.hidden || position !== item.position) {
      setPlacements(new Map(placements).set(item.id, { position, hidden: false }));
    }
  }

  function hide(item: Panel, moveFocus = true) {
    const { position, id } = item;
    const next = items.find((p) => p.position === position && !p.hidden && p.id !== id);
    if (moveFocus) focus.current = next ? next.base + '-tab' : 'controls';
    setPlacements(new Map(placements).set(id, { position, hidden: true }));
  }

  function reset() {
    setPlacements(new Map());
    setCurrent({});
  }

  return { items, controls, current, select, hide, reset };
}

type Layout = ReturnType<typeof useDockLayout>;

function DockContent({
  item,
  active,
  select,
}: {
  item: Panel;
  active: boolean;
  select: Layout['select'];
}) {
  const ref = useFieldReveal(!active, () => select(item, item.position, false));
  return (
    <div
      ref={ref}
      role="tabpanel"
      data-dock={item.position}
      hidden={!active}
      id={item.base + '-panel'}
      aria-labelledby={item.hidden ? undefined : item.base + '-tab'}
      tabIndex={0}
    >
      {item.content}
    </div>
  );
}

type HeaderProps = {
  group: Panel[];
  active: Panel;
  layout: Layout;
  labels: typeof dockablePanelsTexts;
  drag: (panel?: Panel) => void;
};

function PanelMenu({ active, labels, layout }: Pick<HeaderProps, 'active' | 'labels' | 'layout'>) {
  const { position, label } = active;
  const actions = labels.actions(label);
  return (
    <ActionMenu
      iconOnly
      label={actions}
      title={actions}
      items={[
        {
          value: 'position',
          label: labels.position,
          selectedValue: position,
          options: edges.map((value) => ({ value, label: labels[value] })),
        },
        { value: 'hide', label: labels.hide(label), separatorBefore: true },
      ]}
      onAction={(value) => {
        const edge = edges.find((edge) => edge === value);
        if (edge) layout.select(active, edge);
        else layout.hide(active);
      }}
    />
  );
}

function DockHeader({ group, active, layout, labels, drag }: HeaderProps) {
  const { position } = active;
  return (
    <div className="s2g-tabs" data-dock={position}>
      <div role="tablist" aria-label={labels[position]}>
        {group.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={item.base + '-tab'}
            aria-controls={item.base + '-panel'}
            aria-selected={item === active}
            tabIndex={item === active ? 0 : -1}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('application/x-s2g-panel', item.id);
              drag(item);
            }}
            onDragEnd={() => drag()}
            onClick={() => layout.select(item)}
            onKeyDown={(event) => {
              const target = tabNavigationTarget(event.currentTarget, event);
              if (!target) return;
              event.preventDefault();
              target.click();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <PanelMenu {...{ active, layout, labels }} />
    </div>
  );
}

function DropZones({
  labels,
  drop,
}: {
  labels: typeof dockablePanelsTexts;
  drop: (edge: Edge) => void;
}) {
  const [over, setOver] = useState<Edge>();
  return (
    <div className="s2g-dock-targets" aria-hidden="true">
      {edges.map((edge) => (
        <div
          key={edge}
          data-over={over === edge}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            setOver(edge);
          }}
          onDragLeave={() => setOver(undefined)}
          onDrop={(event) => {
            event.preventDefault();
            drop(edge);
          }}
        >
          {labels[edge]}
        </div>
      ))}
    </div>
  );
}

function DockControls({
  title,
  labels,
  layout,
}: Pick<HeaderProps, 'labels' | 'layout'> & { title?: ReactNode }) {
  const { controls, items, select, hide, reset } = layout;
  return (
    <div className="s2g-dock-controls">
      {title && <strong>{title}</strong>}
      <ActionMenu
        ref={controls}
        label={labels.panels}
        items={items.map(({ id, label, hidden }) => ({ value: id, label, checked: !hidden }))}
        onAction={(value) => {
          const item = items.find((item) => item.id === value);
          if (item?.hidden) select(item, item.position, false);
          else if (item) hide(item, false);
        }}
      />
      <Button onClick={reset}>{labels.reset}</Button>
    </div>
  );
}

export const DockablePanels = forwardRef<HTMLDivElement, DockablePanelsProps>(
  function DockablePanels(
    { panels, labels: translations, title, children, className, ...props },
    ref,
  ) {
    const layout = useDockLayout(panels);
    const { items, current, select } = layout;
    const labels = useTexts('DockablePanels', dockablePanelsTexts, translations);
    const [dragging, drag] = useState<Panel>();

    // Keep all panels keyed under the same parent so moving a tab preserves its subtree.
    const groups = edges.flatMap((position) => {
      const members = items.filter((item) => item.position === position);
      const group = members.filter((item) => !item.hidden);
      const active = group.find((item) => item.id === current[position]) ?? group[0];
      return [
        active && <DockHeader key={position} {...{ group, active, layout, labels, drag }} />,
        ...members.map((item) => (
          <DockContent
            key={'panel-' + item.id}
            item={item}
            active={active === item}
            select={select}
          />
        )),
      ];
    });

    return (
      <div {...props} ref={ref} className={classes('s2g-dockable-panels', className)}>
        <DockControls {...{ title, labels, layout }} />
        <div className="s2g-dock-layout">
          <div className="s2g-dock-workspace">{children}</div>
          {groups}
          {dragging && (
            <DropZones
              labels={labels}
              drop={(edge) => {
                select(dragging, edge);
                drag(undefined);
              }}
            />
          )}
        </div>
      </div>
    );
  },
);
