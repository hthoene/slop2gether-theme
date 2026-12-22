import type { Example } from './gallery';
import { Handouts } from './meridian-handouts';
import { Frame, frameStyles, useDeck } from './meridian-slides';

function PhotoHandouts() {
  const { deck } = useDeck();
  return (
    <div style={{ display: 'grid', gap: 'var(--s2g-space-3)' }}>
      <style>{frameStyles}</style>
      <Frame slide={deck[0]} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Photo lab · {deck.length} slides</strong>
        <Handouts deck={deck} />
      </div>
    </div>
  );
}

export default {
  group: 'Layout',
  render: PhotoHandouts,
  icon: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
} satisfies Example;
