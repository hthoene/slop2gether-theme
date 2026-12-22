import { useState } from 'react';
import {
  Button,
  Checkbox,
  ObjectAlignment,
  Stack,
  type AlignmentCommand,
} from '@slop2gether/react';
import type { Example } from './gallery';

const original = [
  { name: 'Jar', x: 7, y: 7, width: 17, height: 24 },
  { name: 'Bottle', x: 34, y: 33, width: 13, height: 32 },
  { name: 'Bowl', x: 70, y: 75, width: 22, height: 20 },
];
type Pot = (typeof original)[number];

function Glaze({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
    >
      {name === 'Jar' && (
        <>
          <path
            fill="#bb4222"
            d="M22 0H78V10Q100 17 100 38Q100 85 77 100H23Q0 85 0 38Q0 17 22 10Z"
          />
          <path
            stroke="#ffcf92"
            strokeWidth="5"
            fill="none"
            d="M6 38H94M6 67H94M8 60L22 45L36 60L50 45L64 60L78 45L92 60"
          />
          <path fill="#54211c" d="M22 0H78V8H22Z" />
        </>
      )}
      {name === 'Bottle' && (
        <>
          <path
            fill="#244784"
            d="M34 0H66V30C66 43 100 38 100 57V94Q100 100 90 100H10Q0 100 0 94V57C0 38 34 43 34 30Z"
          />
          <path fill="#a5cee1" d="M34 6H66V11H34ZM0 55H100V59H0ZM0 85H100V89H0Z" />
          {[15, 50, 85].map((x) => (
            <ellipse key={x} cx={x} cy="72" rx="12" ry="10" fill="#ffb940" />
          ))}
        </>
      )}
      {name === 'Bowl' && (
        <>
          <path fill="#126256" d="M0 10H100Q97 72 69 87V100H31V87Q3 72 0 10Z" />
          <ellipse cx="50" cy="10" rx="50" ry="10" fill="#083937" />
          {[20, 35, 50, 65, 80].map((x) => (
            <path
              key={x}
              d={`M${x} 30L${(x - 50) * 0.6 + 50} 70`}
              stroke="#c1df9c"
              strokeWidth="5"
            />
          ))}
        </>
      )}
    </svg>
  );
}

const operations = {
  left: ['x', 0],
  centerX: ['x', 0.5],
  right: ['x', 1],
  spaceX: ['x', 'space'],
  top: ['y', 0],
  centerY: ['y', 0.5],
  bottom: ['y', 1],
  spaceY: ['y', 'space'],
} as const;

function arrange(pots: Pot[], selected: string[], command: AlignmentCommand) {
  const [axis, anchor] = operations[command];
  const size = axis === 'x' ? 'width' : 'height';
  const items = pots.filter((pot) => selected.includes(pot.name)).sort((a, b) => a[axis] - b[axis]);
  const start = items[0][axis];
  const end = Math.max(...items.map((item) => item[axis] + item[size]));
  const span = end - start;
  const occupied = items.reduce((sum, item) => sum + item[size], 0);
  // Reopen a collapsed row or column after aligning on the same axis.
  const extent = span > occupied ? span : occupied + 4 * (items.length - 1);
  let cursor = Math.max(0, Math.min(100 - extent, start + (span - extent) / 2));
  const positions = new Map<string, number>();
  for (const item of items) {
    positions.set(item.name, anchor === 'space' ? cursor : start + (span - item[size]) * anchor);
    cursor += item[size] + (extent - occupied) / (items.length - 1);
  }
  return pots.map((pot) => ({ ...pot, [axis]: positions.get(pot.name) ?? pot[axis] }));
}

function PotteryPrint({
  pots,
  selected,
  toggle,
}: {
  pots: Pot[];
  selected: string[];
  toggle: (name: string) => void;
}) {
  return (
    <div className="gallery-pottery" role="group" aria-label="Stoneware print">
      {pots.map(({ name, x, y, width, height }) => (
        <button
          key={name}
          type="button"
          aria-label={name}
          aria-pressed={selected.includes(name)}
          style={{ left: x + '%', top: y + '%', width: width + '%', height: height + '%' }}
          onClick={() => toggle(name)}
        >
          <Glaze name={name} />
        </button>
      ))}
    </div>
  );
}

function ObjectAlignmentDemo() {
  const [history, setHistory] = useState([original]);
  const pots = history[history.length - 1];
  const [selected, setSelected] = useState(original.map((pot) => pot.name));
  function toggle(name: string) {
    setSelected(
      selected.includes(name) ? selected.filter((value) => value !== name) : [...selected, name],
    );
  }
  function apply(command: AlignmentCommand) {
    const next = arrange(pots, selected, command);
    if (next.some(({ x, y }, i) => x !== pots[i].x || y !== pots[i].y))
      setHistory([...history, next]);
  }
  return (
    <Stack style={{ maxInlineSize: '36rem', marginInline: 'auto' }}>
      <Stack direction="row" justify="space-between">
        <strong>Stoneware · Three-colour print</strong>
        <Button
          aria-disabled={history.length === 1}
          onClick={() => setHistory(history.slice(0, -1))}
        >
          Undo
        </Button>
      </Stack>
      <ObjectAlignment
        label="Arrange selected pottery"
        selectionCount={selected.length}
        onCommand={apply}
      />
      <PotteryPrint pots={pots} selected={selected} toggle={toggle} />
      <Stack direction="row" justify="space-between">
        {pots.map(({ name }) => (
          <label key={name} className="s2g-choice">
            <Checkbox checked={selected.includes(name)} onChange={() => toggle(name)} />
            {name}
          </label>
        ))}
      </Stack>
      <div role="status">
        {selected.length} selected · Select two to align or three to space evenly.
      </div>
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: ObjectAlignmentDemo,
  icon: 'M3 2v20M3 5h17v5H3zM3 14h11v5H3z',
  fullWidth: true,
} satisfies Example;
