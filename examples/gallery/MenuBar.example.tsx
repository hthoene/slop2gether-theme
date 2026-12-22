import { useRef, useState } from 'react';
import { MenuBar, type MenuBarMenu } from '@slop2gether/react/menu-bar';
import type { Example } from './gallery';

const inks = [
  { value: 'tangerine', label: 'Tangerine', sun: '#ff6038', sea: '#142f43', sky: '#fbe6b8' },
  { value: 'lagoon', label: 'Lagoon', sun: '#ffcf58', sea: '#124c54', sky: '#9cdbce' },
  { value: 'orchid', label: 'Orchid', sun: '#ff9399', sea: '#391f4c', sky: '#e8cfea' },
];

const initial = { ink: inks[0], flipped: false };
type Print = typeof initial;

function Art({ ink: { sun, sea, sky }, flipped }: Print) {
  return (
    <>
      <rect width="540" height="640" fill={sky} />
      <g transform={flipped ? 'translate(540 0) scale(-1 1)' : undefined}>
        <circle cx="356" cy="280" r="141" fill={sun} />
        <path fill={sea} d="M0 356l68-8 43-26 46 8 38 32 30 7H0zM540 335l-92 37h92z" />
        <path fill={sea} d="M0 364h540v276H0z" />
        {Array.from({ length: 14 }, (_, i) => (
          <path
            key={i}
            fill={sun}
            d={`M${250 + i * 5 + (i % 3) * 12} ${370 + i * 12}l${191 - i * 9} 3 -5 4z`}
          />
        ))}
        {[
          [175, 454, 1],
          [410, 395, 0.43],
        ].map(([x, y, scale]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
            <path fill="#fffdf3" d="M0-256V-39L-133-19Q-54-106 0-256M10-219L91-22 10-39Z" />
            <path fill={sun} d="M-131-10L111-15 80 7H-96Z" />
            <path fill={sky} d="M-105 19l174-5-81 9zM-72 34l99-4-60 8zM-83 52l65-5 20 4z" />
          </g>
        ))}
      </g>
      <g fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">
        <text x="270" y="106" fill={sea} fontSize="88" letterSpacing="-5">
          LOW TIDE
        </text>
        <text x="270" y="594" fill={sky} fontSize="22" letterSpacing="4">
          WEST INLET / 16 AUG
        </text>
      </g>
    </>
  );
}

function download(svg: SVGSVGElement) {
  const link = document.createElement('a');
  link.href =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(new XMLSerializer().serializeToString(svg));
  link.download = 'low-tide.svg';
  link.click();
}

function menus(index: number, last: number, guides: boolean): MenuBarMenu[] {
  return [
    { value: 'file', label: 'File', items: [{ value: 'export', label: 'Export SVG' }] },
    {
      value: 'edit',
      label: 'Edit',
      items: [
        { value: 'undo', label: 'Undo', disabled: index === 0, shortcut: ['Ctrl', 'Z'] },
        {
          value: 'redo',
          label: 'Redo',
          disabled: index === last,
          shortcut: ['Ctrl', 'Shift', 'Z'],
        },
        { value: 'flip', label: 'Flip scene', separatorBefore: true, shortcut: ['Shift', 'F'] },
        { value: 'ink', label: 'Change inks', children: inks, backLabel: 'Edit' },
      ],
    },
    {
      value: 'view',
      label: 'View',
      items: [{ value: 'guides', label: 'Show margins', checked: guides }],
    },
  ];
}

function MenuBarDemo() {
  const canvas = useRef<SVGSVGElement>(null);
  const [history, setHistory] = useState([initial]);
  const [index, setIndex] = useState(0);
  const [guides, setGuides] = useState(false);
  const print = history[index];

  function action(value: string) {
    if (value === 'export' && canvas.current) download(canvas.current);
    if (value === 'guides') setGuides(!guides);
    if (value === 'undo') setIndex(Math.max(0, index - 1));
    if (value === 'redo') setIndex(Math.min(history.length - 1, index + 1));
    const ink = inks.find((item) => item.value === value);
    if (value === 'flip' || (ink && ink !== print.ink)) {
      const next = ink ? { ...print, ink } : { ...print, flipped: !print.flipped };
      setHistory([...history.slice(0, index + 1), next]);
      setIndex(index + 1);
    }
  }

  return (
    <div style={{ width: '100%', background: 'var(--s2g-surface)', overflowWrap: 'anywhere' }}>
      <MenuBar
        label="Inlet Press"
        menus={menus(index, history.length - 1, guides)}
        onAction={action}
        onKeyDown={(event) => {
          if (event.altKey || event.metaKey || event.nativeEvent.isComposing) return;
          const key = event.key.toLowerCase();
          if (event.ctrlKey && key === 'z') {
            event.preventDefault();
            action(event.shiftKey ? 'redo' : 'undo');
          } else if (!event.ctrlKey && event.shiftKey && key === 'f') {
            event.preventDefault();
            action('flip');
          }
        }}
      />
      <div style={{ padding: 'var(--s2g-space-6)', background: 'var(--s2g-surface-sunken)' }}>
        <div style={{ position: 'relative', maxWidth: '20rem', margin: 'auto' }}>
          <svg
            ref={canvas}
            viewBox="0 0 540 640"
            width="540"
            height="640"
            style={{ display: 'block', width: '100%', height: 'auto' }}
            role="img"
            aria-label="Low Tide concert poster with two sailboats at sunset"
          >
            <Art {...print} />
          </svg>
          {guides && (
            <div
              style={{
                position: 'absolute',
                inset: '6%',
                border: '1px dashed white',
                mixBlendMode: 'difference',
              }}
            />
          )}
        </div>
      </div>
      <div role="status" style={{ padding: 'var(--s2g-space-2) var(--s2g-space-3)' }}>
        low-tide.svg · {print.ink.label} · {print.flipped ? 'Flipped' : 'Original'}
      </div>
    </div>
  );
}

export default {
  group: 'Actions',
  render: MenuBarDemo,
  icon: 'M2 4h20v5H2z M5 9v11h12V9 M8 13h6 M8 16h4',
  fullWidth: true,
} satisfies Example;
