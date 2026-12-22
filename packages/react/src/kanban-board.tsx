'use client';

import { forwardRef, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ActionMenu } from './action-menu.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { DragGrip, useListDrag } from './list-drag.js';
import { useTexts } from './language.js';

export type KanbanCard = {
  id: string;
  title: string;
  detail?: ReactNode;
};

export type KanbanColumn = {
  id: string;
  title: string;
  cards: readonly KanbanCard[];
};

export const kanbanBoardTexts = {
  empty: 'No cards',
  add: 'Add card',
  edit: (card: KanbanCard) => `Edit ${card.title}`,
  up: 'Move up',
  down: 'Move down',
  menu: (card: KanbanCard) => `Move ${card.title}`,
  destination: (column: KanbanColumn) => `Move to ${column.title}`,
  moved: (card: KanbanCard, column: KanbanColumn, position: number) =>
    `${card.title} moved to ${column.title}, position ${position} of ${column.cards.length}.`,
};

export type KanbanBoardProps = Omit<ControlProps<'section'>, 'children'> & {
  'aria-label': string;
  columns: readonly KanbanColumn[];
  onMove: (columns: KanbanColumn[], card: KanbanCard) => void;
  onAddCard?: (column: KanbanColumn) => void;
  onEditCard?: (card: KanbanCard, column: KanbanColumn) => void;
  labels?: Partial<typeof kanbanBoardTexts>;
};

type Position = { column: number; index: number };
type Source = Position & { columns: readonly KanbanColumn[] };
const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type BoardData = Pick<
  KanbanBoardProps,
  'columns' | 'labels' | 'onMove' | 'onAddCard' | 'onEditCard'
>;

function useMove({ columns, onMove }: BoardData, moved: typeof kanbanBoardTexts.moved) {
  const status = useRef<HTMLSpanElement>(null);
  const pending = useRef<(Position & { id: string }) | null>(null);
  useFocusEffect(() => {
    const target = pending.current;
    pending.current = null;
    if (!target || !status.current) return;
    const column = columns[target.column];
    const card = column?.cards[target.index];
    if (card?.id !== target.id) return;
    const lane = status.current.parentElement?.children[target.column];
    const row = lane?.querySelector('ol')?.children[target.index];
    row
      ?.querySelector<HTMLButtonElement>(':scope > .s2g-action-menu > button')
      ?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    status.current.textContent = moved(card, column, target.index + 1);
  }, [columns, moved]);

  function move(from: Position, to: Position) {
    if (from.column === to.column && from.index === to.index) return;
    const card = columns[from.column].cards[from.index];
    const next = columns.map((column, i) => {
      if (i !== from.column && i !== to.column) return column;
      const cards = [...column.cards];
      if (i === from.column) cards.splice(from.index, 1);
      if (i === to.column) cards.splice(to.index, 0, card);
      return { ...column, cards };
    });
    pending.current = { ...to, id: card.id };
    onMove(next, card);
  }
  return { status, move };
}

function locate(
  board: HTMLElement,
  from: Source,
  { clientX: x, clientY: y }: { clientX: number; clientY: number },
) {
  const lanes = board.querySelectorAll(':scope > section');
  for (const [column, lane] of Array.from(lanes).entries()) {
    const { left, right, top, bottom } = lane.getBoundingClientRect();
    if (x < left || x > right || y < top || y > bottom) continue;
    const rows = lane.querySelectorAll(':scope > ol > li');
    let index = 0;
    for (const [i, row] of Array.from(rows).entries()) {
      if (column === from.column && i === from.index) continue;
      const bounds = row.getBoundingClientRect();
      if (y < bounds.top + bounds.height / 2) break;
      index++;
    }
    if (column !== from.column || index !== from.index) return { column, index };
    return;
  }
}

function marker(
  from: Position | undefined,
  target: Position | undefined,
  position: Position,
  count: number,
) {
  if (!from || target?.column !== position.column) return;
  const down = from.column === target.column && from.index < target.index;
  const gap = down ? target.index + 1 : target.index;
  if (position.index === gap) return 'before';
  if (gap === count && position.index === count - 1) return 'after';
}

function useBoard(props: BoardData, locked: boolean) {
  const { columns, labels } = props;
  const texts = useTexts('KanbanBoard', kanbanBoardTexts, labels);
  const { move, status } = useMove(props, texts.moved);
  const drag = useListDrag(
    '.s2g-kanban-board',
    (from: Source) => from.columns === columns,
    locate,
    locked ? undefined : move,
  );
  return {
    ...props,
    labels: texts,
    move,
    status,
    locked,
    drag,
  };
}

type Board = ReturnType<typeof useBoard>;

function CardMenu({ board, from }: { board: Board; from: Source }) {
  const { columns, labels, move, locked } = board;
  const { column, index } = from;
  const { cards } = columns[column];
  const actions = [
    { label: labels.up, to: { column, index: index - 1 }, disabled: index === 0 },
    { label: labels.down, to: { column, index: index + 1 }, disabled: index === cards.length - 1 },
    ...columns.flatMap((lane, i) =>
      i === column
        ? []
        : [{ label: labels.destination(lane), to: { column: i, index: lane.cards.length } }],
    ),
  ];
  return (
    <ActionMenu
      iconOnly
      aria-disabled={locked}
      label={labels.menu(cards[index])}
      items={actions.map((action, i) => ({
        ...action,
        value: String(i),
        separatorBefore: i === 2,
      }))}
      onAction={(value) => move(from, actions[Number(value)].to)}
    />
  );
}

function CardRow({ board, from }: { board: Board; from: Source }) {
  const { columns, labels, drag, locked, onEditCard } = board;
  const { column, index } = from;
  const { cards } = columns[column];
  const card = cards[index];
  return (
    <li
      data-dragging={(drag.from?.column === column && drag.from.index === index) || undefined}
      data-drop={marker(drag.from, drag.target, from, cards.length)}
    >
      <DragGrip className="s2g-kanban-grip" drag={drag} from={from} />
      <div>
        <strong>
          {onEditCard ? (
            <button
              type="button"
              disabled={locked}
              aria-label={labels.edit(card)}
              onClick={() => onEditCard(card, columns[column])}
            >
              {card.title}
            </button>
          ) : (
            card.title
          )}
        </strong>
        {card.detail != null && <div>{card.detail}</div>}
      </div>
      <CardMenu board={board} from={from} />
    </li>
  );
}

function Lane({ board, column }: { board: Board; column: number }) {
  const { columns, labels, drag, locked, onAddCard } = board;
  const { title, cards } = columns[column];
  return (
    <section aria-label={title}>
      <header>
        <strong>{title}</strong>
        <span>{cards.length}</span>
      </header>
      <ol role="list" aria-label={title}>
        {cards.map((card, index) => (
          <CardRow key={card.id} board={board} from={{ columns, column, index }} />
        ))}
      </ol>
      {!cards.length && (
        <p data-drop={drag.target?.column === column || undefined}>{labels.empty}</p>
      )}
      {onAddCard && (
        <Button
          aria-label={`${labels.add} · ${title}`}
          aria-disabled={locked}
          onClick={() => onAddCard(columns[column])}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
            <path d="M8 2v12M2 8h12" />
          </svg>
          {labels.add}
        </Button>
      )}
    </section>
  );
}

export const KanbanBoard = forwardRef<HTMLElement, KanbanBoardProps>(function KanbanBoard(
  { columns, labels, onMove, onAddCard, onEditCard, className, ...rest },
  ref,
) {
  const locked = rest['aria-disabled'] === true || rest['aria-disabled'] === 'true';
  const board = useBoard({ columns, labels, onMove, onAddCard, onEditCard }, locked);
  return (
    <section {...rest} className={classes('s2g-kanban-board', className)} ref={ref}>
      {columns.map(({ id }, index) => (
        <Lane key={id} board={board} column={index} />
      ))}
      <span role="status" aria-atomic="true" ref={board.status} />
    </section>
  );
});
