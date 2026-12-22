import { useState, type ReactNode } from 'react';
import { LayerList, Typography, type LayerListItem, type LayerListState } from '@slop2gether/react';
import type { Example } from './gallery';

const ink = '#102f39';
const paper = '#ffeacc';
const vermilion = '#f24b29';
const frame = '0 0 480 480';

const plates = new Map<string, ReactNode>([
  [
    'gulls',
    <g fill={ink}>
      <path d="M288 98q21-1 35 9 10-17 37-21-26 9-35 31-13-13-37-19" />
      <path d="M361 62q12-2 23 5 9-10 26-9-17 4-24 16-10-8-25-12" />
      <path d="M385 119q17-4 26 1 11-11 27-9-15 2-26 15-12-6-27-7" />
    </g>,
  ],
  [
    'beacon',
    <g fill={ink}>
      <path d="M104 330l24-190h47l23 190z" />
      <path fill={paper} d="M132 141h29l8 163h-57z" />
      <path fill={vermilion} d="M129 166l33-6 2 38-40 8zM119 246l47-10 2 44-54 9z" />
      <path d="M113 130h75l-11 15h-52zM128 128V96h46v33zM119 97l32-26 31 26z" />
      <path stroke={ink} strokeWidth="3" d="M151 79V54M116 132v-15h70v15m-62-14v14m54-14v14" />
      <path fill="#ffc554" d="M133 102h11v21h-11zM148 102h12v21h-12z" />
      <path d="M141 151h5v9h-5zM138 212h6v12h-6zM136 274h9v23h-9z" />
      <path d="M45 314v-40l28-28h41l14 28v40z" />
      <path fill={paper} d="M47 274l26-24 18 24v36H47z" />
      <path d="M61 282h12v28H61zM70 264h5v7h-5z" />
    </g>,
  ],
  [
    'rocks',
    <g fill={ink}>
      <path
        d="M0 271l19 13 41 16 28-6 19 2 46-8 39 5 22-4 15 13 15 3 23 29 24 11 8 19 52 13 9 17
      45 16 17 20 24 5 34 31v14H0z"
      />
      <path
        fill="#286168"
        d="M0 301l40 6 46 27-50-14 40 22-76-11zM213 309l34 26 7 15 20 11-31-5z
      M108 334l83 54 62 4-76-15-36-32zM88 406l52 23 34 2 97 49H168zM341 405l51 19 31 34z"
      />
      <path fill={paper} d="M160 300l50-6 25 15-24-9zM266 341l20 9 8 13zM316 374l31 7 9 12z" />
    </g>,
  ],
  [
    'tide',
    <g>
      <path fill="#327980" d="M0 277h480v203H0z" />
      <path fill="#245560" d="M0 341l480-18v157H0z" />
      {Array.from({ length: 42 }, (_, i) => (
        <path
          key={i}
          fill={i % 3 ? paper : '#79b0a7'}
          d={`M${((i * 137) % 540) - 60} ${281 + ((i * i * 23) % 185)}l${30 + i * 2} -2 -17 ${(i % 5) + 2}z`}
        />
      ))}
      <path
        fill={paper}
        d="M245 349l50 6-14 4 17 3 75 13-27-1 22 17-28-13-54-12z
      M384 396l59 14-26-1 28 19 35 9v9l-57-17z"
      />
    </g>,
  ],
  ['sun', <circle cx="250" cy="219" r="127" fill={vermilion} />],
  [
    'sky',
    <g>
      <path fill="#ffcc8d" d="M0 0h480v480H0z" />
      <path
        fill={paper}
        d="M0 0h480v55L0 125zM0 139l220-25L0 148zM480 174l-162 25 162-8z
      M480 225l-84 7 84 1zM0 224l88-21-88 8z"
      />
    </g>,
  ],
]);

function layer(id: string, label: string, viewBox = frame): LayerListItem {
  return {
    id,
    label,
    thumbnail: (
      <svg viewBox={viewBox} style={{ background: paper }}>
        {plates.get(id)}
      </svg>
    ),
  };
}

const initial: LayerListState = {
  items: [
    layer('gulls', 'Gulls', '266 0 200 200'),
    {
      id: 'point',
      label: 'North Point',
      children: [
        layer('beacon', 'Lighthouse', '-25 34 300 300'),
        layer('rocks', 'Cliff face', '60 190 300 300'),
      ],
    },
    layer('tide', 'Sea', '200 200 280 280'),
    layer('sun', 'Sun'),
    { ...layer('sky', 'Sky'), locked: true },
  ],
  selectedIds: ['tide'],
};

function paint(items: LayerListState['items']): ReactNode {
  return [...items]
    .reverse()
    .map(({ id, hidden, children }) =>
      hidden ? null : <g key={id}>{children ? paint(children) : plates.get(id)}</g>,
    );
}

function LayerListDemo() {
  const [state, setState] = useState(initial);
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--s2g-space-4)',
        maxWidth: '56rem',
        marginInline: 'auto',
      }}
    >
      <div style={{ flex: '1.2 1 18rem', minWidth: 0, alignSelf: 'center' }}>
        <svg
          role="img"
          aria-label="North Point at sunset"
          viewBox={frame}
          style={{ display: 'block', width: '100%', background: 'var(--s2g-surface-sunken)' }}
        >
          {paint(state.items)}
        </svg>
      </div>
      <div style={{ flex: '1 1 18rem', minWidth: 0 }}>
        <Typography variant="caption" style={{ marginBlockEnd: 'var(--s2g-space-2)' }}>
          Move Sea below Sun, then use Multi-select to group them.
        </Typography>
        <LayerList {...state} aria-label="North Point layers" onChange={setState} />
      </div>
    </div>
  );
}

export default {
  group: 'Data',
  render: LayerListDemo,
  fullWidth: true,
  icon: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
} satisfies Example;
