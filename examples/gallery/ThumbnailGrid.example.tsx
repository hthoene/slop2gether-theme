import { useState } from 'react';
import {
  Button,
  SelectionActions,
  ThumbnailGrid,
  type ThumbnailGridGroup,
} from '@slop2gether/react';
import type { Example } from './gallery';
import { samples } from './lunar-proofs';

const missions = [
  { id: 'apollo8', label: 'Apollo 8, December 1968', match: 'earthrise/' },
  { id: 'apollo11', label: 'Apollo 11, July 1969', match: 'apollo/' },
];

function MissionPrints() {
  const [selected, setSelected] = useState([samples[0].src]);
  const [current, setCurrent] = useState(samples[0].src);
  const [ordered, setOrdered] = useState<string[]>([]);
  const groups: ThumbnailGridGroup[] = missions.map(({ id, label, match }) => ({
    id,
    label,
    items: samples
      .filter(({ src }) => src.startsWith(match))
      .map(({ src, title }) => ({
        id: src,
        label: title + (ordered.includes(src) ? ', print ordered' : ''),
        preview: <img src={src} alt="" loading="lazy" />,
        caption: (
          <>
            <span>{title}</span>
            {ordered.includes(src) && <span>Ordered</span>}
          </>
        ),
      })),
  }));

  return (
    <>
      <ThumbnailGrid
        aria-label="Mission photographs"
        style={{
          '--s2g-thumbnail-size': '8.5rem',
          '--s2g-thumbnail-grid-background': 'var(--s2g-surface)',
        }}
        groups={groups}
        selectedIds={selected}
        currentId={current}
        onSelectionChange={(ids, id) => {
          setSelected(ids);
          setCurrent(id);
        }}
      />
      <SelectionActions
        aria-label="Print actions"
        count={selected.length}
        onClear={() => setSelected([])}
      >
        <Button
          variant="primary"
          onClick={() => setOrdered([...new Set([...ordered, ...selected])])}
        >
          Order prints
        </Button>
      </SelectionActions>
    </>
  );
}

export default {
  group: 'Choices',
  render: MissionPrints,
  icon: 'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z M15 17l1.5 1.5 3-3',
} satisfies Example;
