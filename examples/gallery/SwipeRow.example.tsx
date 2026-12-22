import { useLayoutEffect, useRef, useState } from 'react';
import { Button, Stack, SwipeRow, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const recordings = [
  { title: 'Bell buoy', duration: '1 min 42 s' },
  { title: 'Fog horn', duration: '38 s' },
  { title: 'Tug engine', duration: '2 min 16 s' },
  { title: 'Gull colony', duration: '54 s' },
];

type RecordingProps = {
  take: (typeof recordings)[number];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Recording({ take: { title, duration }, open, onOpenChange }: RecordingProps) {
  const [archived, setArchived] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  const pendingFocus = useRef(false);

  useLayoutEffect(() => {
    if (pendingFocus.current) row.current?.querySelector('button')?.focus({ preventScroll: true });
    pendingFocus.current = false;
  }, [archived]);

  function archive(next: boolean) {
    pendingFocus.current = true;
    onOpenChange(false);
    setArchived(next);
  }

  return archived ? (
    <li className="s2g-swipe-row" ref={row}>
      <div className="s2g-swipe-row-track">
        <div>
          <strong>{title}</strong>
          <Typography variant="caption">Archived</Typography>
        </div>
        <Button aria-label={`Undo archive of ${title}`} onClick={() => archive(false)}>
          Undo
        </Button>
      </div>
    </li>
  ) : (
    <SwipeRow
      ref={row}
      actionsLabel={`Actions for ${title}`}
      open={open}
      onOpenChange={onOpenChange}
      actions={
        <Button variant="primary" aria-label={`Archive ${title}`} onClick={() => archive(true)}>
          Archive
        </Button>
      }
    >
      <strong>{title}</strong>
      <Typography variant="caption">{duration}</Typography>
    </SwipeRow>
  );
}

function SwipeRowDemo() {
  const [open, setOpen] = useState<string>();
  return (
    <Stack gap="small">
      <Typography as="h3" variant="heading">
        Harbour recordings
      </Typography>
      <Typography>Swipe a row or tap its three dots.</Typography>
      <ul className="s2g-swipe-list" aria-label="Harbour recordings">
        {recordings.map((take) => (
          <Recording
            key={take.title}
            take={take}
            open={open === take.title}
            onOpenChange={(next) => setOpen(next ? take.title : undefined)}
          />
        ))}
      </ul>
    </Stack>
  );
}

export default {
  group: 'Data',
  render: SwipeRowDemo,
  icon: 'M3 5h18M3 19h18M12 12H3m3-3-3 3 3 3m10-6h5v6h-5z',
} satisfies Example;
