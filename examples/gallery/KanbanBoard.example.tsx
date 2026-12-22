import { useState } from 'react';
import { Button, KanbanBoard, Stack, type KanbanColumn } from '@slop2gether/react';
import type { Example } from './gallery';

const issue: KanbanColumn[] = [
  {
    id: 'copy',
    title: 'Copy editing',
    cards: [
      { id: 'tides', title: 'Check the spring tide tables', detail: 'pp. 6–7 · Rosa' },
      { id: 'interview', title: 'Trim the ferry pilot interview', detail: 'pp. 18–23 · Kit' },
      { id: 'names', title: 'Confirm boat names in captions', detail: 'pp. 10–15 · Rosa' },
    ],
  },
  {
    id: 'proof',
    title: 'Page proofs',
    cards: [
      { id: 'map', title: 'Check the fold on the estuary map', detail: 'pp. 16–17 · Jules' },
      { id: 'cover', title: 'Approve the lighthouse crop', detail: 'Front cover · Elin' },
    ],
  },
  { id: 'press', title: 'Ready for press', cards: [] },
];

function PressDesk() {
  const [columns, setColumns] = useState(issue);
  const [previous, setPrevious] = useState<KanbanColumn[]>();
  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <strong>Salt Line · Issue 12</strong>
        <Button
          aria-disabled={!previous}
          onClick={() => {
            if (previous) setColumns(previous);
            setPrevious(undefined);
          }}
        >
          Undo move
        </Button>
      </Stack>
      <KanbanBoard
        aria-label="Salt Line print production"
        columns={columns}
        onMove={(next) => {
          setPrevious(columns);
          setColumns(next);
        }}
      />
      <span>
        Drag the dotted handle or open a card’s arrow menu to change its position or stage.
      </span>
    </Stack>
  );
}

export default {
  group: 'Data',
  render: PressDesk,
  fullWidth: true,
  icon: 'M3 4h18v16H3zM9 4v16M15 4v16M5 8h2m-2 4h2m4-4h2m4 0h2',
} satisfies Example;
