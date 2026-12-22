import type { ReactNode } from 'react';
import type { LayerListState } from '@slop2gether/react';

export const inks = {
  Carbon: '#161820',
  Poppy: '#ff4524',
  Cobalt: '#243cce',
  Lilac: '#c7afff',
  Lemon: '#ffde42',
  Cream: '#fff3d7',
};

export type Ink = keyof typeof inks;
export type Plate = {
  label: string;
  ink: Ink;
  x: number;
  y: number;
  width: number;
  height: number;
  art: ReactNode;
};
export type Artwork = Record<string, Plate>;
export type Poster = LayerListState & { art: Artwork };

function concert(orbit: boolean): Poster {
  const ink = orbit ? 'Carbon' : 'Cream';
  const art: Artwork = {
    title: {
      label: 'Title',
      ink,
      x: 24,
      y: 20,
      width: 432,
      height: 128,
      art: (
        <text
          y="121"
          fontSize="156"
          fontWeight="900"
          letterSpacing="0"
          textLength="425"
          lengthAdjust="spacingAndGlyphs"
        >
          {orbit ? 'Orbit' : 'Drift'}
        </text>
      ),
    },
    billing: {
      label: 'Show details',
      ink,
      x: 28,
      y: 558,
      width: 424,
      height: 58,
      art: (
        <g fontWeight="700">
          <path d="M0 0h424v3H0z" />
          <text y="33" fontSize="24">
            {orbit ? 'Ada Sola Trio' : 'Tess Vale Quartet'}
          </text>
          <text y="33" x="424" textAnchor="end" fontSize="24">
            {orbit ? '08 MAY' : '15 MAY'}
          </text>
          <text y="57" fontSize="15" letterSpacing="2">
            SILT HALL / SPRING SERIES
          </text>
          <text x="424" y="57" textAnchor="end" fontSize="15" letterSpacing="2">
            20:00
          </text>
        </g>
      ),
    },
    lines: orbit
      ? {
          label: 'Rings',
          ink,
          x: 0,
          y: 160,
          width: 480,
          height: 376,
          art: (
            <g fill="none" stroke="currentColor" strokeWidth="5" transform="rotate(-32 240 188)">
              {Array.from({ length: 14 }, (_, i) => (
                <ellipse key={i} cx="240" cy="188" rx={328 - i * 13} ry={109 - i * 7} />
              ))}
            </g>
          ),
        }
      : {
          label: 'Waves',
          ink: 'Lilac',
          x: 0,
          y: 194,
          width: 480,
          height: 342,
          art: (
            <g stroke="currentColor" fill="none" strokeWidth="6">
              {Array.from({ length: 22 }, (_, i) => (
                <path
                  key={i}
                  d={`M-8 ${i * 14 + 25} C160 ${i * 6 - 90} 285 ${i * 5 + 375} 488 ${i * 14 + 10}`}
                />
              ))}
            </g>
          ),
        },
    disc: {
      label: orbit ? 'Planet' : 'Sun',
      ink: orbit ? 'Poppy' : 'Lemon',
      x: orbit ? 65 : 213,
      y: orbit ? 176 : 164,
      width: orbit ? 350 : 220,
      height: orbit ? 350 : 220,
      art: orbit ? <circle cx="175" cy="175" r="175" /> : <circle cx="110" cy="110" r="110" />,
    },
    paper: {
      label: 'Paper',
      ink: orbit ? 'Cream' : 'Cobalt',
      x: 0,
      y: 0,
      width: 480,
      height: 640,
      art: <rect width="480" height="640" />,
    },
  };
  return {
    art,
    items: Object.entries(art).map(([id, plate]) => ({
      id,
      label: plate.label,
      locked: id === 'paper',
      thumbnail: thumbnail(plate),
    })),
    selectedIds: ['disc'],
  };
}

export function thumbnail({ width, height, ink, art }: Plate) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      color={inks[ink]}
      fill="currentColor"
      style={{ background: ink === 'Carbon' ? inks.Cream : inks.Carbon }}
    >
      {art}
    </svg>
  );
}

export const concerts: Record<string, Poster> = { Orbit: concert(true), Drift: concert(false) };

export function layers({ items, selectedIds }: LayerListState) {
  function visit(
    level: typeof items,
    selected = false,
    locked = false,
    hidden = false,
  ): { id: string; selected: boolean; locked: boolean; hidden: boolean }[] {
    return level.flatMap((item) => {
      const active = selected || selectedIds.includes(item.id);
      const fixed = locked || !!item.locked;
      const invisible = hidden || !!item.hidden;
      return item.children
        ? visit(item.children, active, fixed, invisible)
        : [{ id: item.id, selected: active, locked: fixed, hidden: invisible }];
    });
  }
  return visit(items);
}
