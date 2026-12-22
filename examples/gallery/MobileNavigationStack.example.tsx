import { useState } from 'react';
import {
  Button,
  Checkbox,
  FormField,
  MobileNavigationStack,
  type MobileStackScreen,
  Stack,
  Textarea,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

type Check = [time: string, band: string, setup: string, ...inputs: string[]];

const checks: Check[] = [
  [
    '14:00',
    'Cedar Trio',
    'Keep the piano lid on the short stick.',
    'Piano L',
    'Piano R',
    'Upright bass',
    'Brush kit',
  ],
  [
    '14:25',
    'June Vale',
    'Leave room for the loop pedal downstage.',
    'Vocal',
    'Guitar DI',
    'Loop return',
  ],
  [
    '14:50',
    'Split Rail',
    'Share the bass cabinet with Cedar Trio.',
    'Kick',
    'Snare',
    'Bass DI',
    'Banjo',
    'Vocal',
  ],
  [
    '15:15',
    'Little Reeds',
    'Set two chairs facing each other.',
    'Clarinet',
    'Accordion L',
    'Accordion R',
  ],
  [
    '15:40',
    'Kite Wire',
    'Check the sampler in stereo before line check.',
    'Sampler L',
    'Sampler R',
    'Baritone sax',
    'Vocal',
  ],
  [
    '16:05',
    'Salt Flats',
    'Move the organ bench to stage left.',
    'Organ L',
    'Organ R',
    'Kick',
    'Overhead',
    'Vocal',
  ],
  [
    '16:30',
    'Afterlight',
    'Run the closing song with both vocal mics open.',
    'Cello',
    'Viola',
    'Lead vocal',
    'Backing vocal',
  ],
  [
    '16:55',
    'Mesa Run',
    'Keep the fiddle out of the drum monitor.',
    'Kick',
    'Snare',
    'Fiddle',
    'Mandolin',
    'Vocal',
  ],
  [
    '17:20',
    'Copper Finch',
    'Place the horn section behind the singer.',
    'Bass DI',
    'Trumpet',
    'Trombone',
    'Lead vocal',
  ],
];

const padding = 'var(--s2g-space-4)';
const divider = 'var(--s2g-border-width) solid var(--s2g-border)';
const target = 'var(--s2g-space-12)';

function ScheduleRow({ check, open }: { check: Check; open: (check: Check) => void }) {
  const [time, band] = check;
  return (
    <li style={{ display: 'flex', alignItems: 'center', borderBlockStart: divider }}>
      <label
        style={{
          display: 'grid',
          placeItems: 'center',
          minBlockSize: target,
          minInlineSize: target,
          marginInlineStart: 'calc(-1 * var(--s2g-space-3))',
          cursor: 'pointer',
        }}
      >
        <Checkbox aria-label={`${band} sound check complete`} />
      </label>
      <time style={{ color: 'var(--s2g-text-secondary)' }}>{time}</time>
      <button
        type="button"
        className="s2g-text-link"
        style={{
          flex: 1,
          minInlineSize: 0,
          minBlockSize: target,
          background: 'none',
          border: 0,
          paddingInline: 'var(--s2g-space-2)',
          cursor: 'pointer',
          font: 'inherit',
          fontWeight: 'var(--s2g-weight-medium)',
        }}
        onClick={() => open(check)}
      >
        {band}
      </button>
    </li>
  );
}

function Schedule({ open }: { open: (check: Check) => void }) {
  return (
    <div style={{ paddingInline: padding }}>
      <Typography variant="caption" style={{ paddingBlock: 'var(--s2g-space-3)' }}>
        Pier Hall · Tick each completed check
      </Typography>
      <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {checks.map((check) => (
          <ScheduleRow key={check[1]} check={check} open={open} />
        ))}
      </ol>
    </div>
  );
}

function InputList({ band, inputs }: { band: string; inputs: string[] }) {
  return (
    <Stack style={{ padding }}>
      <Typography variant="heading" as="h4">
        {band}
      </Typography>
      <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {inputs.map((input, index) => (
          <li key={input} style={{ borderBlockStart: divider, paddingBlock: 'var(--s2g-space-3)' }}>
            <span style={{ marginInlineEnd: padding, color: 'var(--s2g-text-secondary)' }}>
              CH {String(index + 1).padStart(2, '0')}
            </span>
            {input}
          </li>
        ))}
      </ol>
    </Stack>
  );
}

function CheckDetails({
  check,
  notes,
  edit,
  openInputs,
}: {
  check: Check;
  notes: string;
  edit: (value: string) => void;
  openInputs: () => void;
}) {
  const [time, , setup] = check;
  return (
    <Stack style={{ padding }} gap="large">
      <Stack gap="small">
        <Typography variant="caption">Pier Hall · {time} · 25 min</Typography>
        <Typography>{setup}</Typography>
      </Stack>
      <FormField label="Mix notes">
        <Textarea rows={3} value={notes} onChange={(event) => edit(event.target.value)} />
      </FormField>
      <Button style={{ minBlockSize: target }} onClick={openInputs}>
        Input list
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m7 4 6 6-6 6" />
        </svg>
      </Button>
    </Stack>
  );
}

function SoundChecks() {
  const [check, setCheck] = useState<Check>();
  const [showInputs, setShowInputs] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const path: MobileStackScreen[] = [];

  if (check) {
    const [, band, , ...inputs] = check;
    path.push({
      id: band,
      heading: band,
      children: (
        <CheckDetails
          check={check}
          notes={notes[band] ?? ''}
          edit={(value) => setNotes({ ...notes, [band]: value })}
          openInputs={() => setShowInputs(true)}
        />
      ),
    });
    if (showInputs) {
      path.push({
        id: 'inputs',
        heading: 'Input list',
        children: <InputList band={band} inputs={inputs} />,
      });
    }
  }

  return (
    <MobileNavigationStack
      headingAs="h3"
      root={{ id: 'schedule', heading: 'Sound checks', children: <Schedule open={setCheck} /> }}
      path={path}
      onBack={() => (showInputs ? setShowInputs(false) : setCheck(undefined))}
      style={{
        '--s2g-mobile-navigation-height': 'min(65dvh, 25rem)',
        maxInlineSize: '24rem',
        marginInline: 'auto',
        border: divider,
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    />
  );
}

export default {
  group: 'Navigation',
  render: SoundChecks,
  icon: 'M8 3h13v14H8z M4 7v14h13 M15 7l-3 3 3 3 M12 10h6',
} satisfies Example;
