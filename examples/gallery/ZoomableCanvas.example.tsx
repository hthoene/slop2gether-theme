import { useState } from 'react';
import { ZoomableCanvas, type CanvasGuide } from '@slop2gether/react';
import type { Example } from './gallery';

const ink = '#142f43';
const coral = '#cc4327';
const paper = '#fff6db';
const ferry = '#165470';

const stops: [string, number, number, number, number][] = [
  ['Orchard', 74, 321, 0, -23],
  ['Hill Street', 216, 321, 0, -23],
  ['Museum', 365, 246, 0, -23],
  ['Exchange', 492, 246, -62, 33],
  ['Shipyard', 620, 246, 0, -23],
  ['Dunes', 777, 169, 0, -23],
  ['East Pier', 886, 169, 0, -23],
  ['Pines', 338, 480, 0, -23],
  ['Dock Road', 492, 395, -72, 6],
  ['Market', 492, 143, -52, 6],
  ['Airfield', 666, 64, 0, 37],
  ['Gull Island', 785, 429, 0, 35],
];

function Stations() {
  return (
    <g fontSize="18" fontWeight="650" fill={ink} textAnchor="middle">
      {stops.map(([name, x, y, dx, dy]) => (
        <g key={name} transform={`translate(${x} ${y})`}>
          <circle r={name === 'Exchange' ? 13 : 8} fill={paper} stroke={ink} strokeWidth="4" />
          <text x={dx} y={dy}>
            {name}
          </text>
        </g>
      ))}
    </g>
  );
}

function MapKey() {
  return (
    <g fontSize="18" fontWeight="600" transform="translate(48 119)">
      <path stroke={coral} strokeWidth="10" d="M0 0h40" />
      <path stroke={ink} strokeWidth="10" d="M0 36h40" />
      <path stroke={ferry} strokeWidth="6" strokeDasharray="8 8" d="M0 72h40" />
      <text x="54" y="6">
        Coast line
      </text>
      <text x="54" y="42">
        Airport line
      </text>
      <text x="54" y="78">
        Island ferry
      </text>
    </g>
  );
}

function PortAlder() {
  return (
    <svg
      viewBox="0 0 960 540"
      role="img"
      aria-label="Port Alder rail and ferry map. Change at Exchange for the Airfield or at Shipyard for Gull Island."
    >
      <rect width="960" height="540" fill={paper} />
      <path
        fill="#a5d5d9"
        d="M0 400h152l36 36h76l18 18v86H0ZM566 540V349l34-34h136l60-60h164v285Z"
      />
      <path fill={paper} d="M703 435l38-38h87l42 42v46H745l-42-42Z" />
      <path fill="#b5d5a5" d="M239 0h162v86l-87 87h-75ZM744 0h216v63H807Z" />
      <g fill={ink}>
        <text x="46" y="79" fontSize="42" fontWeight="800" letterSpacing="-2">
          Port Alder
        </text>
        <MapKey />
        <text x="54" y="493" fontSize="17" fontStyle="italic" letterSpacing="3">
          West Bay
        </text>
      </g>
      <g fill="none" strokeWidth="14" strokeLinecap="round">
        <path
          stroke={coral}
          d="M74 321h185q12 0 21-9l57-57q9-9 21-9h310q12 0 21-9l59-59q9-9 21-9h117"
        />
        <path
          stroke={ink}
          d="M338 480h57q12 0 21-9l67-67q9-9 9-21V155q0-12 9-21l61-61q9-9 21-9h83"
        />
        <path stroke={ferry} strokeWidth="6" strokeDasharray="6 12" d="M620 246v71l112 112h53" />
      </g>
      <Stations />
    </svg>
  );
}

function ZoomableCanvasDemo() {
  const [guides, setGuides] = useState<CanvasGuide[]>([
    { orientation: 'vertical', position: 492 },
    { orientation: 'horizontal', position: 246 },
  ]);
  return (
    <div style={{ maxInlineSize: '48rem', marginInline: 'auto' }}>
      <ZoomableCanvas
        label="Port Alder · 960 × 540 px"
        width={960}
        height={540}
        guides={{ value: guides, onChange: setGuides }}
      >
        <PortAlder />
      </ZoomableCanvas>
      <p
        style={{
          marginBlock: 'var(--s2g-space-2) 0',
          color: 'var(--s2g-text-secondary)',
          textWrap: 'pretty',
        }}
      >
        The guides meet at Exchange. Move them to Shipyard by setting X to 620. Drag from a ruler or
        tap it to add a guide. Drag the map to pan, pinch or press + and − to zoom.
      </p>
    </div>
  );
}

export default {
  group: 'Layout',
  fullWidth: true,
  render: ZoomableCanvasDemo,
  icon: 'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6 M7 12h10 M12 7v10',
} satisfies Example;
