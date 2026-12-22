import { useRef, useState } from 'react';
import { Button, Checkbox, MobileAppBar, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const recordings = [
  {
    name: 'First ferry across the tidal flats',
    file: 'first-ferry',
    markers: [
      ['00:08', 'Lines loose on the quay'],
      ['01:15', 'Two blasts of the horn'],
      ['02:40', 'Bow thruster cuts out'],
      ['04:26', 'Gulls over the wake'],
      ['06:51', 'Bell on the channel buoy'],
      ['09:03', 'Engines in reverse'],
      ['10:12', 'Ramp lands on steel'],
      ['10:47', 'Bikes roll ashore'],
    ],
  },
  {
    name: 'Night shift in the net loft',
    file: 'net-loft',
    markers: [
      ['00:14', 'Wooden shuttles'],
      ['02:11', 'Rope through a pulley'],
      ['04:17', 'Rain on the skylight'],
      ['05:30', 'Loft doors slide shut'],
    ],
  },
];

type Recording = (typeof recordings)[number];

function MarkerList({
  markers,
  selected,
  toggle,
}: {
  markers: Recording['markers'];
  selected: string[];
  toggle: (time: string) => void;
}) {
  return (
    <div
      style={{
        maxBlockSize: 'min(55dvh, 23rem)',
        overflow: 'auto',
        paddingInline: 'var(--s2g-space-4)',
      }}
    >
      <Typography variant="caption" style={{ paddingBlock: 'var(--s2g-space-3)' }}>
        Cue sheet · {markers.length} markers · CSV
      </Typography>
      {markers.map(([time, cue]) => (
        <label
          key={time}
          className="s2g-choice"
          style={{
            minBlockSize: 'var(--s2g-space-12)',
            boxSizing: 'border-box',
            borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
            paddingBlock: 'var(--s2g-space-3)',
            gap: 'var(--s2g-space-3)',
          }}
        >
          <Checkbox checked={selected.includes(time)} onChange={() => toggle(time)} />
          <span style={{ color: 'var(--s2g-text-secondary)', flex: 'none' }}>{time}</span>
          <span>{cue}</span>
        </label>
      ))}
    </div>
  );
}

function CueSheet({ recording, onBack }: { recording: Recording; onBack: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const { markers, name, file } = recording;
  const rows = selected.length ? markers.filter(([time]) => selected.includes(time)) : markers;
  const csv = ['Time (mm:ss),Cue', ...rows.map((row) => row.join(','))].join('\r\n');
  const download = (label: string) => (
    <a download={`${file}.csv`} href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}>
      {label}
    </a>
  );

  function toggle(time: string) {
    setSelected((times) =>
      times.includes(time) ? times.filter((item) => item !== time) : [...times, time],
    );
  }

  return (
    <div
      onKeyDown={(event) => {
        if (event.key === 'Escape' && selected.length) {
          event.stopPropagation();
          setSelected([]);
        }
      }}
    >
      <MobileAppBar
        heading={name}
        headingAs="h3"
        back={{ label: 'Back to field recordings', onClick: onBack }}
        actions={download('Save all')}
        selection={
          selected.length
            ? {
                label: `${selected.length} selected`,
                onClear: () => setSelected([]),
                actions: download('Save CSV'),
              }
            : undefined
        }
      />
      <MarkerList markers={markers} selected={selected} toggle={toggle} />
    </div>
  );
}

function MobileAppBarDemo() {
  const [current, setCurrent] = useState<Recording | null>(recordings[0]);
  const app = useRef<HTMLDivElement>(null);

  function open(recording: Recording | null) {
    setCurrent(recording);
    app.current?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={app}
      tabIndex={-1}
      role="group"
      aria-label={current?.name ?? 'Field recordings'}
      style={{
        maxInlineSize: '24rem',
        minBlockSize: 'calc(min(55dvh, 23rem) + var(--s2g-space-12) + var(--s2g-space-2))',
        marginInline: 'auto',
        background: 'var(--s2g-page)',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    >
      {current ? (
        <CueSheet recording={current} onBack={() => open(null)} />
      ) : (
        <>
          <MobileAppBar heading="Field recordings" headingAs="h3" />
          <Stack style={{ padding: 'var(--s2g-space-4)' }}>
            {recordings.map((recording) => (
              <Button
                key={recording.file}
                onClick={() => open(recording)}
                style={{ minBlockSize: 'var(--s2g-space-12)' }}
              >
                {recording.name}
              </Button>
            ))}
          </Stack>
        </>
      )}
    </div>
  );
}

export default {
  group: 'Navigation',
  render: MobileAppBarDemo,
  icon: 'M3 3h18v18H3z M3 11h18 M8 5l-2 2 2 2 M11 7h3 M18 7h.1',
} satisfies Example;
