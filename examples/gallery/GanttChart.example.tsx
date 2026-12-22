import { useState } from 'react';
import { Button, GanttChart, Stack, type GanttChartItem } from '@slop2gether/react';
import type { Example } from './gallery';

const installation: GanttChartItem[] = [
  { id: 'frames', title: 'Frame 18 cyanotypes', start: '2027-05-04', duration: 6 },
  { id: 'text', title: 'Print wall captions', start: '2027-05-05', duration: 2 },
  {
    id: 'delivery',
    title: 'Frames arrive at Pier Hall',
    start: '2027-05-08',
    duration: 0,
    dependsOn: ['frames'],
  },
  {
    id: 'hang',
    title: 'Hang the tidal series',
    start: '2027-05-08',
    duration: 3,
    dependsOn: ['delivery', 'text'],
  },
  { id: 'lights', title: 'Focus track lights', start: '2027-05-10', duration: 2 },
  {
    id: 'opening',
    title: 'Collectors’ preview',
    start: '2027-05-12',
    duration: 0,
    dependsOn: ['hang', 'lights'],
  },
];

function ExhibitionPlan() {
  const [items, setItems] = useState(installation);
  const [previous, setPrevious] = useState<GanttChartItem[]>();
  function update(next: GanttChartItem[]) {
    setPrevious(items);
    setItems(next);
  }

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <strong>Low Water · Exhibition installation</strong>
        <Button
          aria-disabled={!previous}
          onClick={() => {
            if (previous) setItems(previous);
            setPrevious(undefined);
          }}
        >
          Undo change
        </Button>
      </Stack>
      <GanttChart
        label="Low Water installation schedule"
        start="2027-05-04"
        end="2027-05-13"
        items={items}
        onItemChange={(next) => update(items.map((item) => (item.id === next.id ? next : item)))}
        onReschedule={update}
      />
      <span>
        Open a row to edit dates. Drag a bar or diamond to move it, or drag the end of a bar to
        resize it.
      </span>
    </Stack>
  );
}

export default {
  group: 'Data',
  render: ExhibitionPlan,
  fullWidth: true,
  icon: 'M3 3v18h18M6 5h8v3H6zM10 11h10v3H10zM15 17l2-2 2 2-2 2z',
} satisfies Example;
