import type { RoomId } from './slake-rooms';

/** Parts of the section, 40 units to the metre. Room pages show the part around their room. */
const views: Record<RoomId | 'mill', string> = {
  mill: '0 0 1000 640',
  loft: '620 42 380 150',
  bins: '630 176 340 118',
  stone: '630 272 340 118',
  wheel: '470 350 380 240',
  eel: '146 318 266 172',
};

function Bed({ x, y, length = 78, bunk = false }: Record<'x' | 'y', number> & BedSize) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="slake-wood" d={`M0-26V0M${length}-18V0M0-10h${length}`} strokeWidth="3.5" />
      <rect className="slake-linen" x="2" y="-18" width={length - 4} height="8" rx="2" />
      <rect className="slake-linen" x="4" y="-23" width="15" height="6" rx="2.5" />
      <path
        className="slake-cloth"
        d={`M${length * 0.36}-19h${length * 0.62}v9h-${length * 0.62}z`}
      />
      {bunk && (
        <>
          <path
            className="slake-wood"
            d={`M0-58v32M${length}-58v40M0-42h${length}`}
            strokeWidth="3.5"
          />
          <rect className="slake-linen" x="2" y="-50" width={length - 4} height="8" rx="2" />
          <path className="slake-cloth" d={`M26-51h${length - 28}v9H26z`} />
        </>
      )}
    </g>
  );
}

type BedSize = { length?: number; bunk?: boolean };

function Person({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="slake-person">
      <circle cy="-62" r="5.5" />
      <path d="M-6-54q6-4 12 0l2 24h-4l-1 30h-6l-1-30h-4z" />
    </g>
  );
}

function Stairs({ x, y, steps = 9, rise = 96 }: Record<'x' | 'y', number> & StairSize) {
  const run = 58 / steps;
  const height = rise / steps;
  return (
    <g className="slake-stairs">
      <path d={`M${x} ${y}` + `h${run}v${-height}`.repeat(steps)} />
      <path d={`M${x + run} ${y - 34}L${x + 58} ${y - rise - 22}`} />
    </g>
  );
}

type StairSize = { steps?: number; rise?: number };

function Window({ x, y, width = 26 }: Record<'x' | 'y', number> & { width?: number }) {
  const middle = x + width / 2;
  return (
    <g>
      <rect className="slake-pane" x={x} y={y} width={width} height="34" />
      <path d={`M${middle} ${y}v34M${x} ${y + 17}h${width}`} strokeWidth="1" />
    </g>
  );
}

function Wheel() {
  const paddles = Array.from({ length: 16 }, (_, index) => index * 22.5);
  return (
    <g transform="translate(560 472)" className="slake-wheel">
      <circle r="76" />
      <circle r="64" />
      {paddles.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0-92V-62" strokeWidth="5" />
          {angle % 45 === 0 && <path d="M0-64V-9" />}
        </g>
      ))}
      <circle r="10" className="slake-wood-fill" />
      <path d="M0-4h170v8H0z" className="slake-wood-fill" />
    </g>
  );
}

function Water() {
  return (
    <g>
      <path className="slake-sea" d="M0 548h660v52H0z" />
      <path className="slake-ripple" d="M20 560h60M130 572h44M250 562h70M380 576h52M600 566h40" />
      <path className="slake-tide" d="M0 494h650" />
      <text x="152" y="488" textAnchor="end">
        High water
      </text>
      <text x="140" y="542" textAnchor="end">
        Low water
      </text>
    </g>
  );
}

function Dam() {
  return (
    <g>
      <path className="slake-earth" d="M0 600h1000v40H0z" />
      <path className="slake-stone" d="M134 600 172 466h296v134z" />
      <path
        className="slake-joints"
        d="M164 496h304M155 526h313M147 556h321M220 466v30M260 496v30M200 526v30M330 466v30
          M370 496v30M290 526v30M400 526v30M420 466v30M240 556v44M340 556v44"
      />
      <path className="slake-stone" d="M640 474h360v126H640z" />
      <path
        className="slake-joints"
        d="M640 506h360M640 538h360M640 570h360M700 474v32M780 506v32M720 538v32M860 474v32
          M930 506v32M840 538v32M900 570v30M760 570v30"
      />
      <g className="slake-sluice">
        <path
          className="slake-wood"
          d="M424 466v-54M452 466v-54M418 414h40M438 414v46"
          strokeWidth="5"
        />
        <path className="slake-wood-fill" d="M426 440h24v26h-24z" />
        <text x="438" y="402" textAnchor="middle">
          Sluice
        </text>
      </g>
    </g>
  );
}

function EelHouse() {
  return (
    <g transform="translate(56)">
      <path className="slake-room" d="M136 466v-76l88-52 88 52v76z" />
      <path className="slake-wall" d="M130 466v-78h9v78zM309 466v-78h9v78z" />
      <path className="slake-roof" d="m120 396 104-64 104 64-5 8-99-60-99 60z" />
      <path className="slake-wall" d="M272 356v-34h16v44z" />
      <Bed x={148} y={466} length={72} bunk />
      <path className="slake-iron" d="M270 466v-28h28v28zM284 438V360" strokeWidth="3" />
      <path className="slake-glow" d="M276 450h16v9h-16z" />
      <Window x={232} y={398} width={24} />
      <Person x={246} y={466} />
      <path className="slake-stone" d="M318 466h16v-7h-9v-7h-7z" />
    </g>
  );
}

function Loft() {
  return (
    <g>
      <path className="slake-room" d="M660 180v-22l40-54 100-40 100 40 40 54v22z" />
      <path
        className="slake-roof"
        d="M626 186 688 98l112-46 112 46 62 88-9 5-61-83-104-42-104 42-61 83z"
      />
      <path className="slake-wood" d="M716 100h168M752 82v18M848 82v18" strokeWidth="4" />
      <path className="slake-roof" d="M914 96h72l10 12v4h-72z" />
      <path className="slake-room" d="M930 112h60v42h-60z" />
      <circle className="slake-wood" cx="836" cy="112" r="9" fill="none" strokeWidth="3" />
      <path className="slake-chain" d="M836 103h138v330M836 121v0" />
      <circle className="slake-wood" cx="974" cy="108" r="5" fill="none" strokeWidth="2.5" />
      <path className="slake-cloth" d="M960 438h28v24h-28z" />
      <path d="M968 438v-6h12v6M960 446h28" strokeWidth="1.5" />
      <Bed x={702} y={182} length={76} />
      <circle className="slake-pane" cx="800" cy="128" r="15" />
      <path d="M800 113v30M785 128h30" strokeWidth="1" />
      <Person x={812} y={182} />
    </g>
  );
}

function Bins() {
  return (
    <g>
      <path className="slake-room" d="M660 186h280v92H660z" />
      {[668, 772].map((x) => (
        <g key={x}>
          <path className="slake-bin" d={`M${x} 194h96v62l-14 22H${x + 14}l-14-22z`} />
          <path
            className="slake-boards"
            d={`M${x + 24} 194v84M${x + 48} 194v18M${x + 72} 194v84`}
          />
          <rect className="slake-room" x={x + 7} y="212" width="82" height="42" rx="3" />
          <Bed x={x + 9} y={254} length={78} />
          <path className="slake-lamp" d={`M${x + 78} 214v6l-5 7h10l-5-7`} />
        </g>
      ))}
    </g>
  );
}

function StoneFloor() {
  return (
    <g>
      <path className="slake-room" d="M660 286h280v88H660z" />
      <Window x={668} y={304} />
      <Window x={786} y={304} />
      <Bed x={702} y={374} length={80} />
      <Person x={684} y={374} />
      <g className="slake-millstone">
        <path d="M800 374v-8h64v8z" className="slake-wood-fill" />
        <path d="M802 352h60v14h-60zM804 338h56v13h-56z" />
        <path d="M832 338v-10M826 328h12" />
      </g>
      <path className="slake-chain" d="M832 374v52" strokeDasharray="none" />
    </g>
  );
}

function GroundFloor() {
  return (
    <g>
      <path className="slake-room" d="M660 382h280v88H660z" />
      <path className="slake-wall" d="M784 382h7v88h-7z" />
      <rect className="slake-pane" x="650" y="408" width="10" height="34" />
      <Bed x={690} y={470} length={74} />
      <circle className="slake-gear" cx="832" cy="446" r="21" />
      <circle className="slake-wood-fill" cx="832" cy="446" r="5" />
      <path className="slake-gear" d="M808 422h48v6h-48z" />
      <path className="slake-wood" d="M868 446h44M874 446v24M906 446v24" strokeWidth="3.5" />
      <path className="slake-linen" d="M880 446v-7h7v7zM896 446v-5h8v5z" />
    </g>
  );
}

/** A cut through the building, drawn to scale, so floors, stairs and distances are true. */
export function MillSection({ view = 'mill', title }: { view?: RoomId | 'mill'; title: string }) {
  return (
    <svg
      className="slake-section"
      viewBox={views[view]}
      preserveAspectRatio={view === 'mill' ? 'xMaxYMid slice' : 'xMidYMid meet'}
      role="img"
      aria-label={title}
      data-view={view}
    >
      <Water />
      <Dam />
      <EelHouse />
      <path className="slake-room" d="M474 474V384l178-34v124z" />
      <Wheel />
      <path className="slake-roof" d="m462 386 190-38v10l-188 38z" />
      <path className="slake-wall" d="M468 392h8v82h-8z" />
      <Loft />
      <Bins />
      <StoneFloor />
      <GroundFloor />
      <path
        className="slake-wall"
        d="M648 182h12v226h-12zM648 442h12v34h-12zM940 182h12v220h-12z"
      />
      <path className="slake-floor" d="M648 178h304v8H648zM648 278h304v8H648zM648 374h304v8H648z" />
      <path className="slake-floor" d="M640 470h360v7H640z" />
      <Stairs x={876} y={470} />
      <Stairs x={876} y={374} />
      <Stairs x={876} y={278} rise={92} />
      <Person x={918} y={470} />
    </svg>
  );
}
