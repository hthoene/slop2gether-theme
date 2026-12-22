import type { ReactNode } from 'react';

function Mark({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <g className="sash-mark">
      <circle cx={x} cy={y} r="11" />
      <text x={x} y={y + 4} textAnchor="middle">
        {children}
      </text>
    </g>
  );
}

export const parts = [
  { x: 24, y: 48, line: 'M35 48h46', href: '#sash-cord-nail', name: 'Pulley' },
  { x: 24, y: 112, line: 'M35 112h34', href: '#sash-weights-cord', name: 'Cord' },
  { x: 24, y: 262, line: 'M35 262h29', href: '#sash-weights-fit', name: 'Weight' },
  { x: 24, y: 348, line: 'M35 348h56', href: '#sash-cord-pocket', name: 'Pocket' },
  { x: 336, y: 120, line: 'M325 120h-38', href: '#sash-cord-upper', name: 'Upper sash' },
  { x: 336, y: 206, line: 'M325 206h-38', href: '#sash-free-paint', name: 'Meeting rails' },
  { x: 336, y: 290, line: 'M325 290h-38', href: '#sash-cord-lower', name: 'Lower sash' },
  { x: 336, y: 348, line: 'M325 348h-27', href: '#sash-free-rattle', name: 'Staff bead' },
];

function Panes({ y, columns, rows }: { y: number; columns: number; rows: number }) {
  const width = 172 / columns;
  const height = 130 / rows;
  return Array.from({ length: columns * rows }, (_, index) => (
    <rect
      key={index}
      className="sash-glass"
      x={114 + (index % columns) * width + 2}
      y={y + Math.floor(index / columns) * height + 2}
      width={width - 4}
      height={height - 4}
    />
  ));
}

export function WindowParts() {
  return (
    <svg
      className="sash-drawing"
      viewBox="0 0 360 402"
      role="group"
      aria-label="A closed box sash window from the room. The left box is cut open."
    >
      <path className="sash-wood" d="M50 14h260v364H50z" />
      <path className="sash-void" d="M58 28h34v332H58z" />
      <path className="sash-stile" d="M92 28h8v332h-8z" />
      <path className="sash-wood" d="M42 378h276v12H42z" />
      <path className="sash-light" d="M104 32h192v166H104z" />
      <Panes y={46} columns={3} rows={2} />
      <path className="sash-light" d="M104 192h192v178H104z" />
      <Panes y={208} columns={3} rows={2} />
      <path className="sash-stile" d="M296 28h7v348h-7z M100 28h4v348h-4z" />
      <path className="sash-cord" d="M84 48q0-9 8-9t8 9v36 M84 48v26 M72 48v174" />
      <path className="sash-cord" d="M72 48q0-9 10-9" />
      <circle className="sash-metal" cx="92" cy="48" r="8" />
      <rect className="sash-metal" x="78" y="74" width="12" height="104" rx="3" />
      <rect className="sash-metal" x="62" y="222" width="13" height="116" rx="3" />
      <path className="sash-cut" d="M92 306h8v52h-8z" />
      {parts.map(({ x, y, line, href, name }, index) => (
        // The list beside the drawing holds the same links for the keyboard.
        <a key={name} href={href} tabIndex={-1} aria-hidden="true">
          <title>{name}</title>
          <path className="sash-leader" d={line} />
          <Mark x={x} y={y}>
            {index + 1}
          </Mark>
        </a>
      ))}
    </svg>
  );
}

export function JambSection({ paint = false }: { paint?: boolean }) {
  return (
    <svg
      className="sash-drawing"
      viewBox="0 0 360 248"
      role="img"
      aria-label={
        paint
          ? 'Section through one side of the window. Two knife cuts run between bead and sash.'
          : 'Section through one side of the window, numbered from the room outwards.'
      }
    >
      <text x="190" y="14">
        Outside
      </text>
      <path className="sash-wood" d="M20 22h132v14H20z M20 36h8v160h-8z M20 196h114v14H20z" />
      <path className="sash-void" d="M28 36h94v160H28z" />
      <path className="sash-stile" d="M122 36h12v160h-12z" />
      <path className="sash-leader" d="M34 116h80" />
      <circle className="sash-metal" cx="78" cy="76" r="22" />
      <circle className="sash-metal" cx="78" cy="156" r="22" />
      <path className="sash-light" d="M137 39h50v66h-50z M137 125h50v68h-50z" />
      <path className="sash-glass" d="M187 66h150v7H187z M187 154h150v7H187z" />
      <path className="sash-stile" d="M127 108h22v14h-22z M134 196h20v14h-20z" />
      <text x="190" y="236">
        Room
      </text>
      {paint ? (
        <>
          <path className="sash-cut" d="M137 194.5h17 M137 106.5h12" />
          <path className="sash-leader" d="M154 195l36 9h28 M149 107l14 8h55" />
          <text x="223" y="208">
            First cut
          </text>
          <text x="223" y="119">
            Second cut
          </text>
        </>
      ) : (
        <>
          <text x="58" y="233">
            Box
          </text>
          <path className="sash-leader" d="M154 206h44 M149 115h75" />
          <Mark x={209} y={206}>
            1
          </Mark>
          <Mark x={212} y={176}>
            2
          </Mark>
          <Mark x={235} y={115}>
            3
          </Mark>
          <Mark x={212} y={50}>
            4
          </Mark>
        </>
      )}
    </svg>
  );
}

function Travel({ x, upper }: { x: number; upper: boolean }) {
  const sash = upper ? 30 : 126;
  const weight = upper ? 132 : 58;
  return (
    <g transform={`translate(${x})`}>
      <path className="sash-void" d="M8 20h34v210H8z" />
      <path className="sash-stile" d="M42 20h9v210h-9z" />
      <path className="sash-light" d={`M56 ${sash}h84v100H56z`} />
      <path className="sash-glass" d={`M70 ${sash + 14}h70v70H70z`} />
      <path className="sash-cord" d={`M26 ${weight}V44q0-9 20-9t14 9v${sash - 2}`} />
      <circle className="sash-metal" cx="46" cy="44" r="8" />
      <rect className="sash-metal" x="19" y={weight} width="14" height="78" rx="3" />
      <path
        className="sash-gauge"
        d={upper ? 'M12 210h14 M12 230h14 M19 210v20' : 'M8 44h14 M8 58h14 M15 44v14'}
      />
      <text x="0" y="250">
        {upper ? 'Upper: sash up' : 'Lower: sash down'}
      </text>
      <text x={68} y={upper ? 206 : 74}>
        {upper ? '50 mm above' : '50 mm below'}
      </text>
      <text x={68} y={upper ? 222 : 90}>
        {upper ? 'the box floor' : 'the pulley'}
      </text>
    </g>
  );
}

export function CordLength() {
  return (
    <svg
      className="sash-drawing"
      viewBox="0 0 360 258"
      role="img"
      aria-label="Where the weight hangs when each sash is closed and its cord is cut"
    >
      <Travel x={10} upper={false} />
      <Travel x={200} upper />
    </svg>
  );
}

export function WeightLengths({ iron, lead }: { iron: number; lead: number }) {
  return (
    <svg
      className="sash-drawing"
      viewBox="0 0 360 112"
      role="img"
      aria-label={`At the same weight iron is ${iron} mm long and lead ${lead} mm`}
    >
      {[
        ['Cast iron', iron],
        ['Lead', lead],
      ].map(([name, value], index) => (
        <g key={name} transform={`translate(0 ${index * 54})`}>
          <text x="2" y="14">
            {name}, {value} mm
          </text>
          <path className="sash-cord" d="M2 32h14" />
          <rect
            className="sash-metal"
            x="16"
            y="22"
            width={(Number(value) / iron) * 336}
            height="20"
            rx="4"
          />
        </g>
      ))}
    </svg>
  );
}

const glazing = [
  { name: 'Six over six', detail: '2 mm glass', kilos: '3 kg', columns: 3, rows: 2 },
  { name: 'Two over two', detail: '3 mm glass', kilos: '4.5 kg', columns: 2, rows: 1 },
  { name: 'One over one', detail: '6 mm plate', kilos: '9 kg', columns: 1, rows: 1 },
];

export function GlazingChange() {
  return (
    <svg
      className="sash-drawing"
      viewBox="0 0 360 222"
      role="img"
      aria-label="Glass in one sash grows from 3 to 9 kg as six panes become one. The last has horns."
    >
      {glazing.map(({ name, detail, kilos, columns, rows }, index) => (
        <g key={name} transform={`translate(${index * 124})`}>
          <path className="sash-wood" d="M2 4h106v152H2z" />
          {[10, 79].map((y) => (
            <g key={y}>
              <path className="sash-light" d={`M8 ${y}h94v${y === 10 ? 72 : 71}H8z`} />
              {Array.from({ length: columns * rows }, (_, pane) => (
                <rect
                  key={pane}
                  className="sash-glass"
                  x={14 + ((pane % columns) * 82) / columns + 1}
                  y={y + 6 + (Math.floor(pane / columns) * 58) / rows + 1}
                  width={82 / columns - 2}
                  height={58 / rows - 2}
                />
              ))}
            </g>
          ))}
          {columns === 1 && (
            <path className="sash-light" d="M8 82h9q0 9-5 15H8z M102 82h-9q0 9 5 15h4z" />
          )}
          <text x="2" y="176">
            {name}
          </text>
          <text x="2" y="194">
            {detail}
          </text>
          <text x="2" y="212" className="sash-value">
            {kilos}
          </text>
        </g>
      ))}
    </svg>
  );
}
