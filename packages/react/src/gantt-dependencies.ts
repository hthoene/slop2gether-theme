import type { GanttChartItem } from './gantt-chart.js';

export const day = 86_400_000;

export type Task = {
  item: GanttChartItem;
  predecessors: string[];
  successors: string[];
  earliest?: number;
  conflict: boolean;
};

export function dependencies(items: readonly GanttChartItem[]) {
  const tasks = new Map<string, Task>();
  for (const item of items) {
    if (tasks.has(item.id)) throw new RangeError('Expected unique Gantt item IDs.');
    tasks.set(item.id, { item, predecessors: [], successors: [], conflict: false });
  }
  const visiting = new Set<Task>();
  const finishes = new Map<Task, number>();

  function finish(task: Task): number {
    const cached = finishes.get(task);
    if (cached !== undefined) return cached;
    if (visiting.has(task)) throw new RangeError('Circular Gantt dependency.');
    visiting.add(task);
    const { item } = task;
    const planned = Date.parse(item.start);
    for (const id of new Set(item.dependsOn)) {
      const previous = tasks.get(id);
      if (!previous) throw new RangeError(`Unknown Gantt predecessor: ${id}`);
      task.predecessors.push(previous.item.title);
      previous.successors.push(item.title);
      task.earliest = Math.max(task.earliest ?? -Infinity, finish(previous));
    }
    const start = Math.max(planned, task.earliest ?? planned);
    task.conflict = planned < start;
    const end = start + item.duration * day;
    visiting.delete(task);
    finishes.set(task, end);
    return end;
  }

  for (const task of tasks.values()) finish(task);
  return [...tasks.values()];
}
