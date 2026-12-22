import { useId } from 'react';
import { Button } from './button.js';
import type { GanttChartItem } from './gantt-chart.js';
import { day, type Task } from './gantt-dependencies.js';

export const proposalLabels = {
  affected: 'Affected work',
  current: 'Current dates',
  proposed: 'Proposed dates',
  apply: 'Apply all changes',
  blocked: 'Cannot apply changes. Dates extend beyond the chart to',
};

type ProposalProps = {
  tasks: Task[];
  end: number;
  dragging: boolean;
  range: (start: number, duration: number) => string;
  labels: typeof proposalLabels;
  apply: (items: GanttChartItem[]) => void;
};

function changes(tasks: Task[]) {
  return tasks.flatMap(({ item, earliest, conflict }) => {
    if (!conflict || earliest === undefined) return [];
    const last = earliest + Math.max(0, item.duration - 1) * day;
    return [{ item, start: earliest, last }];
  });
}

function reschedule(tasks: Task[], moves: ReturnType<typeof changes>) {
  const starts = new Map(
    moves.map(({ item, start }) => [item, new Date(start).toISOString().slice(0, 10)]),
  );
  return tasks.map(({ item }) => {
    const start = starts.get(item);
    return start ? { ...item, start } : item;
  });
}

export function GanttProposal({ tasks, end, dragging, range, labels, apply }: ProposalProps) {
  const message = useId();
  const moves = changes(tasks);
  if (!moves.length) return null;
  const last = moves.reduce((date, move) => Math.max(date, move.last), end);
  const blocked = last > end;

  return (
    <footer>
      <table>
        <thead>
          <tr>
            <th scope="col">{labels.affected}</th>
            <th scope="col">{labels.current}</th>
            <th scope="col">{labels.proposed}</th>
          </tr>
        </thead>
        <tbody>
          {moves.map(({ item, start, last }) => (
            <tr key={item.id}>
              <th scope="row">{item.title}</th>
              <td>{range(Date.parse(item.start), item.duration)}</td>
              <td data-overflow={last > end || undefined}>{range(start, item.duration)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {blocked && (
        <span id={message} role="status">
          {labels.blocked} {range(last, 0)}
        </span>
      )}
      <Button
        variant="primary"
        aria-disabled={blocked || dragging}
        aria-describedby={blocked ? message : undefined}
        onClick={() => apply(reschedule(tasks, moves))}
      >
        {labels.apply}
      </Button>
    </footer>
  );
}
