import { useState } from 'react';
import { Stack, Toolbar, type ToolbarItem } from '@slop2gether/react';
import type { Example } from './gallery';

const inks = [
  { name: 'Persimmon', color: '#f55324' },
  { name: 'Pine', color: '#005241' },
  { name: 'Saffron', color: '#ffb524' },
  { name: 'Indigo', color: '#1d3056' },
];
const paper = '#fff2d6';
const blocks = ['Orange', 'Sprig', 'Blossom'];
type Tile = { block: number; ink: number; turn: number };

const original: Tile[] = [
  { block: 1, ink: 1, turn: 1 },
  { block: 0, ink: 0, turn: 0 },
  { block: 2, ink: 3, turn: 2 },
  { block: 0, ink: 2, turn: 1 },
  { block: 2, ink: 3, turn: 0 },
  { block: 1, ink: 1, turn: 3 },
  { block: 2, ink: 3, turn: 2 },
  { block: 1, ink: 1, turn: 3 },
  { block: 0, ink: 0, turn: 3 },
];

function Block({ block, ink, turn }: Tile) {
  const color = inks[ink].color;
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" width="100%" style={{ display: 'block' }}>
      <g transform={`rotate(${turn * 90} 50 50)`} fill={color}>
        <rect width="100" height="100" fill={block === 2 ? color : paper} />
        {block === 0 && (
          <>
            <path
              d="M48 22Q29 24 20 4Q42 1 48 22M50 23Q59 0 85 5Q74 24 50 23"
              fill={inks[1].color}
            />
            <circle cx="50" cy="58" r="37" />
            <path d="M50 27a31 31 0 0 1 0 62z" fill={paper} />
            {[0, 36, 72, 108, 144].map((angle) => (
              <path
                key={angle}
                d="M51 53L52 30Q59 30 65 34Z"
                transform={`rotate(${angle} 50 58)`}
              />
            ))}
          </>
        )}
        {block === 1 && (
          <>
            <path d="M3 97Q36 74 77 19Q46 73 3 97M54 43Q57 3 96 4Q94 39 54 43" />
            <path d="M28 72Q-4 49 19 8Q46 39 28 72M32 73Q62 44 95 58Q75 91 32 73" />
            <circle cx="42" cy="27" r="6" fill={inks[0].color} />
            <circle cx="75" cy="89" r="8" fill={inks[2].color} />
          </>
        )}
        {block === 2 && (
          <>
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <ellipse
                key={angle}
                cx="50"
                cy="26"
                rx="13"
                ry="21"
                fill={paper}
                transform={`rotate(${angle} 50 50)`}
              />
            ))}
            <circle cx="50" cy="50" r="14" fill={inks[2].color} />
            <circle cx="45" cy="45" r="5" fill={inks[0].color} />
          </>
        )}
      </g>
    </svg>
  );
}

function icon(path: string) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

const tools = {
  Turn: icon('M20 10a8 8 0 1 0-2 8M20 4v6h-6'),
  Ink: icon('M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM9 14q0 3 3 3'),
  Block: icon('M3 16h18v4H3zM6 16v-4h3V6a3 3 0 0 1 6 0v6h3v4'),
};
type Tool = keyof typeof tools;

function apply(tool: Tool, tile: Tile) {
  switch (tool) {
    case 'Turn':
      return { ...tile, turn: (tile.turn + 1) % 4 };
    case 'Ink':
      return { ...tile, ink: (tile.ink + 1) % inks.length };
    case 'Block':
      return { ...tile, block: (tile.block + 1) % blocks.length };
  }
}

function Print({
  tiles,
  tool,
  edit,
}: {
  tiles: Tile[];
  tool: Tool;
  edit: (tiles: Tile[]) => void;
}) {
  function tileLabel(tile: Tile, index: number) {
    const details = [blocks[tile.block], inks[tile.ink].name, `${tile.turn * 90}°`];
    return `${tool} tile ${index + 1}, ${details.join(', ')}`;
  }

  return (
    <div
      role="group"
      aria-label="Orange grove print"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}
    >
      {tiles.map((tile, index) => (
        <button
          key={index}
          type="button"
          className="s2g-button"
          aria-label={tileLabel(tile, index)}
          style={{
            padding: 0,
            border: 0,
            borderRadius: 0,
            minBlockSize: 0,
            minInlineSize: 0,
            outlineOffset: '-4px',
            outlineColor: tile.block === 2 && [1, 3].includes(tile.ink) ? paper : inks[3].color,
          }}
          onClick={() =>
            edit(tiles.map((current, i) => (i === index ? apply(tool, tile) : current)))
          }
        >
          <Block {...tile} />
        </button>
      ))}
    </div>
  );
}

function usePrint() {
  const [history, setHistory] = useState([original]);
  const [step, setStep] = useState(0);
  const tiles = history[step];

  function edit(next: Tile[]) {
    setHistory([...history.slice(0, step + 1), next]);
    setStep(step + 1);
  }

  const undo: ToolbarItem = {
    id: 'undo',
    label: 'Undo',
    icon: icon('M9 4L3 10l6 6M3 10h11a6 6 0 0 1 6 6v3'),
    disabled: step === 0,
    onClick: () => setStep(step - 1),
  };
  const redo: ToolbarItem = {
    id: 'redo',
    label: 'Redo',
    icon: icon('M15 4l6 6-6 6M21 10H10a6 6 0 0 0-6 6v3'),
    disabled: step === history.length - 1,
    onClick: () => setStep(step + 1),
  };
  const mirror: ToolbarItem = {
    id: 'reverse',
    label: 'Reverse rows',
    onClick: () => edit(tiles.map((_, i) => tiles[i + 2 - 2 * (i % 3)])),
  };
  const reset: ToolbarItem = {
    id: 'reset',
    label: 'Reset',
    disabled: tiles === original,
    onClick: () => edit(original),
  };

  return { tiles, edit, undo, redo, mirror, reset };
}

function ToolbarDemo() {
  const [tool, setTool] = useState<Tool>('Turn');
  const { tiles, edit, undo, redo, mirror, reset } = usePrint();
  return (
    <Stack style={{ maxInlineSize: '32rem', marginInline: 'auto' }}>
      <strong>Orange grove · Block print</strong>
      <Toolbar
        label="Print actions"
        groups={[
          { id: 'history', label: 'History', items: [undo, redo] },
          { id: 'print', label: 'Whole print', items: [mirror, reset] },
        ]}
      />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'auto minmax(0, 1fr)',
          alignItems: 'start',
          gap: 'var(--s2g-space-3)',
        }}
      >
        <Toolbar
          label="Tile tools"
          orientation="vertical"
          groups={[
            {
              id: 'tile',
              label: 'Edit a tile',
              items: (Object.keys(tools) as Tool[]).map((id) => ({
                id,
                label: id,
                icon: tools[id],
                pressed: tool === id,
                onClick: () => setTool(id),
              })),
            },
          ]}
        />
        <Print tiles={tiles} edit={edit} tool={tool} />
      </div>
      <div role="status">
        Pick a tile to{' '}
        {{ Turn: 'turn it clockwise', Ink: 'change its ink', Block: 'swap its block' }[tool]}.
      </div>
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: ToolbarDemo,
  icon: 'M2 6h20v12H2zM6 10v4M10 10v4M14 6v12M18 10v4',
  fullWidth: true,
} satisfies Example;
