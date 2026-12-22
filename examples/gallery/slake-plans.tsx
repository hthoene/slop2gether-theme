import type { Room, RoomId } from './slake-rooms';

type Box = [x: number, y: number, width: number, height: number];

type Plan = {
  width: number;
  depth: number;
  beds: Box[];
  /** The bathroom, if it is inside the room. */
  bath?: Box;
  windows: Box[];
  door: { x: number; y: number; turn: number };
  /** Upright standing is possible inside this strip. */
  headroom?: Box;
  things?: { box: Box; round?: boolean; label: string }[];
};

/** Measured in metres. All plans share one scale. */
const plans: Record<RoomId, Plan> = {
  loft: {
    width: 6,
    depth: 3.5,
    beds: [[0.3, 1, 2, 1.4]],
    bath: [4.6, 0, 1.4, 1.5],
    windows: [[2.6, 0, 0.8, 0]],
    door: { x: 5.2, y: 3.5, turn: 180 },
    headroom: [0, 0.95, 6, 1.6],
  },
  bins: {
    width: 5,
    depth: 3,
    beds: [
      [0.2, 0.2, 1.95, 0.8],
      [2.6, 0.2, 1.95, 0.8],
    ],
    windows: [[1, 3, 0.8, 0]],
    door: { x: 4.1, y: 3, turn: 180 },
  },
  stone: {
    width: 7,
    depth: 4,
    beds: [
      [0.2, 0.3, 2, 1.6],
      [0.2, 2.9, 2, 0.9],
    ],
    bath: [5, 0, 2, 1.9],
    windows: [
      [0, 2.1, 0, 0.7],
      [2.8, 0, 0.9, 0],
      [3, 4, 0.9, 0],
    ],
    door: { x: 6, y: 4, turn: 180 },
    things: [{ box: [3.2, 1.5, 1.4, 1.4], round: true, label: 'Millstone table' }],
  },
  wheel: {
    width: 4.5,
    depth: 3.8,
    beds: [[0.9, 0.3, 2, 1.5]],
    bath: [2.6, 2, 1.9, 1.8],
    windows: [[0, 1.6, 0, 1.1]],
    door: { x: 1.6, y: 3.8, turn: 180 },
  },
  eel: {
    width: 6.5,
    depth: 4,
    beds: [
      [0.2, 0.3, 2, 1.6],
      [0.2, 2.9, 1.9, 0.8],
    ],
    bath: [4.7, 0, 1.8, 1.7],
    windows: [
      [2.8, 0, 0.9, 0],
      [0, 2, 0, 0.7],
    ],
    door: { x: 5.2, y: 4, turn: 180 },
    things: [
      { box: [2.7, 3.3, 1.8, 0.6], label: 'Kitchen' },
      { box: [3.9, 0.1, 0.5, 0.5], label: 'Stove' },
    ],
  },
};

const rect = ([x, y, width, height]: Box) => ({ x, y, width, height });

function Bed({ box }: { box: Box }) {
  const [x, y, width, height] = box;
  return (
    <g>
      <rect {...rect(box)} rx="0.06" className="slake-linen" />
      <rect x={x + 0.08} y={y + 0.1} width="0.36" height={height - 0.2} rx="0.08" />
      <path d={`M${x + width * 0.36} ${y}v${height}`} />
    </g>
  );
}

function Bath({ box }: { box: Box }) {
  const [x, y, width, height] = box;
  return (
    <g>
      <rect {...rect(box)} className="slake-tiles" />
      <circle cx={x + 0.35} cy={y + 0.35} r="0.2" className="slake-linen" />
      <rect
        x={x + width - 0.85}
        y={y + 0.12}
        width="0.75"
        height={Math.min(1.4, height - 0.24)}
        rx="0.12"
        className="slake-linen"
      />
    </g>
  );
}

/** Set `--slake-metre` to the length of one metre. It keeps every plan comparable. */
export function RoomPlan({ room, labelled = false }: { room: Room; labelled?: boolean }) {
  const { width, depth, beds, bath, windows, door, headroom, things } = plans[room.id];
  const edge = 0.15;
  return (
    <svg
      className="slake-plan"
      viewBox={`${-edge} ${-edge} ${width + edge * 2} ${depth + edge * 2}`}
      style={{ inlineSize: `calc(var(--slake-metre) * ${width + edge * 2})` }}
      role="img"
      aria-label={`Floor plan of ${room.name}, ${width} by ${depth} metres`}
    >
      <rect width={width} height={depth} className="slake-plan-floor" />
      {headroom && <rect {...rect(headroom)} className="slake-headroom" />}
      {bath && <Bath box={bath} />}
      {beds.map((box) => (
        <Bed key={box.join()} box={box} />
      ))}
      {things?.map(({ box, round, label }) => (
        <rect key={label} {...rect(box)} rx={round ? box[2] / 2 : 0.04} className="slake-thing" />
      ))}
      <rect width={width} height={depth} className="slake-plan-wall" />
      {windows.map(([x, y, w, h]) => (
        <path key={`${x} ${y}`} d={`M${x} ${y}h${w}v${h}`} className="slake-plan-window" />
      ))}
      <g transform={`translate(${door.x} ${door.y}) rotate(${door.turn})`}>
        <path d="M0 0h0.84" className="slake-plan-gap" />
        <path d="M0 0v0.84A0.84 0.84 0 0 0 0.84 0" />
      </g>
      {labelled &&
        [
          ...(bath ? [{ box: bath, label: 'Bath' }] : []),
          ...(things ?? []),
          ...(headroom ? [{ box: [3, 1.6, 1.4, 0.4] as Box, label: 'Upright here' }] : []),
        ].map(({ box, label }) => (
          <text key={label} x={box[0] + box[2] / 2} y={box[1] + box[3] / 2 + 0.07}>
            {label}
          </text>
        ))}
    </svg>
  );
}
