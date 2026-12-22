import { useState } from 'react';
import { Button, Progress, StatusBar } from '@slop2gether/react';
import type { Example } from './gallery';

const navy = '#193550';
const paper = '#fff1cb';
const red = '#d44628';
const sea = '#357879';
const prints = [
  {
    name: 'West light',
    sky: '#f5ae55',
    drawing: (
      <>
        <circle cx="34" cy="42" r="22" fill={paper} />
        <path d="M56 39h12l7 62H49Z" fill={paper} />
        <path d="M55 49h14l1.5 13h-17ZM52 75h20l1.5 13h-23Z" fill={red} />
        <path d="M53 29l9-8 9 8ZM52 36h20v4H52ZM56 29h12v7H56Z" fill={navy} />
        <path d="M59 30h6v6h-6Z" fill={paper} />
        <path d="M0 113l20-12 21-4 14-8 45 10v31H0Z" fill={navy} />
      </>
    ),
  },
  {
    name: 'Cutter',
    sky: '#8eb8b0',
    drawing: (
      <>
        <path d="M0 79l25-13 20 8 55-16v33H0Z" fill={sea} />
        <path d="M23 95h61l-11 11H31Z" fill={navy} />
        <path d="M47 13v78H9Q37 58 47 13Z" fill={paper} />
        <path d="M51 25l35 66H51Z" fill={red} />
        <path d="M51 25v70" stroke={navy} strokeWidth="2" />
      </>
    ),
  },
  {
    name: 'South pier',
    sky: '#eb7246',
    drawing: (
      <>
        <circle cx="68" cy="60" r="23" fill={paper} />
        <path d="M0 82l36-14 40 14H0ZM0 82h100v48H0Z" fill={navy} />
        <path
          d="M0 72h48v6H0ZM8 72v46m18-46v34m17-34v26"
          fill={navy}
          stroke={navy}
          strokeWidth="4"
        />
        <path d="M12 72V53h21v19Z" fill={paper} />
        <path d="M8 53l14-11 15 11Zm12 19V59h6v13ZM46 29q6 0 7 4 2-4 8-4l-8 7Z" fill={navy} />
      </>
    ),
  },
];

function Print({ index, mirrored }: { index: number; mirrored: boolean }) {
  const { sky, drawing } = prints[index];
  return (
    <svg aria-hidden="true" viewBox="0 0 100 130" width="100%" style={{ display: 'block' }}>
      <g transform={mirrored ? 'translate(100 0) scale(-1 1)' : undefined}>
        <rect width="100" height="130" fill={sky} />
        <rect y="82" width="100" height="48" fill={sea} />
        {drawing}
        <path d="M12 120h27m6 0h8m-19-7h35m6 0h14M5 108h14" stroke={paper} strokeWidth="2" />
      </g>
    </svg>
  );
}

function usePrints() {
  const [selected, setSelected] = useState([1]);
  const [mirrored, setMirrored] = useState(prints.map(() => false));
  const [saved, setSaved] = useState(mirrored);
  const [saving, setSaving] = useState(false);
  const changed = mirrored.some((value, i) => value !== saved[i]);

  function select(index: number) {
    setSelected(
      selected.includes(index) ? selected.filter((i) => i !== index) : [...selected, index],
    );
  }

  function mirror() {
    setMirrored(mirrored.map((value, i) => (selected.includes(i) ? !value : value)));
  }

  async function save() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 2200));
    setSaved(mirrored);
    setSaving(false);
  }

  return { selected, select, mirrored, mirror, changed, saving, save };
}

function StatusBarDemo() {
  const { selected, select, mirrored, mirror, changed, saving, save } = usePrints();
  const [zoom, setZoom] = useState(100);

  return (
    <div
      style={{
        maxInlineSize: '46rem',
        marginInline: 'auto',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-md)',
        overflow: 'clip',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--s2g-space-2)',
          alignItems: 'center',
          padding: 'var(--s2g-space-2)',
        }}
      >
        <strong style={{ flex: '1 1 9rem' }}>Breakwater prints</strong>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s2g-space-2)' }}>
          <Button onClick={mirror} aria-disabled={!selected.length}>
            Mirror
          </Button>
          <Button onClick={save} aria-disabled={!changed || saving}>
            Save
          </Button>
        </div>
      </div>
      <div
        role="group"
        aria-label="Select prints to mirror"
        style={{
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 'var(--s2g-space-3)',
          paddingBlock: 'var(--s2g-space-4)',
          background: 'var(--s2g-page)',
          paddingInline: 'var(--s2g-space-3)',
        }}
      >
        {prints.map(({ name }, i) => (
          <Button
            key={name}
            aria-label={name}
            aria-pressed={selected.includes(i)}
            onClick={() => select(i)}
            style={{
              padding: 0,
              border: 0,
              borderRadius: 0,
              background: 'transparent',
              outlineOffset: 'var(--s2g-space-1)',
              aspectRatio: '10 / 13',
              inlineSize: '100%',
            }}
          >
            <span
              style={{
                inlineSize: `${zoom / 1.25}%`,
                outline: selected.includes(i)
                  ? 'var(--s2g-focus-width) solid var(--s2g-accent-text)'
                  : undefined,
                outlineOffset: 'var(--s2g-border-width)',
              }}
            >
              <Print index={i} mirrored={mirrored[i]} />
            </span>
          </Button>
        ))}
      </div>
      <StatusBar
        documentStatus={
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d={changed ? 'M3 10l7-7 3 3-7 7H3Z' : 'M2 8l4 4 8-8'} />
            </svg>
            <span style={{ inlineSize: '7ch' }}>{changed ? 'Modified' : 'Saved'}</span>
          </>
        }
        activity={
          <span
            style={{
              display: 'flex',
              gap: 'var(--s2g-space-1)',
              alignItems: 'center',
              inlineSize: '6.5rem',
            }}
          >
            <span role="status">{saving ? 'Saving…' : '3 prints'}</span>
            {saving && (
              <Progress
                aria-label="Saving prints"
                style={{ flex: 1, '--s2g-progress-height': 'var(--s2g-space-1)' }}
              />
            )}
          </span>
        }
        selection={`${selected.length} selected`}
        zoom={{
          value: `${zoom}%`,
          controls: {
            onZoomOut: zoom > 75 ? () => setZoom(zoom - 25) : undefined,
            onZoomIn: zoom < 125 ? () => setZoom(zoom + 25) : undefined,
          },
        }}
      />
    </div>
  );
}

export default {
  group: 'Feedback',
  fullWidth: true,
  render: StatusBarDemo,
  icon: 'M3 4h18v16H3z M3 14h18 M6 17h4 M15 17h3',
} satisfies Example;
