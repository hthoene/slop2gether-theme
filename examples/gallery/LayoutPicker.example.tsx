import type { Example } from './gallery';
import { SlideLayouts } from './meridian-layouts';
import { Frame, frameStyles, useDeck } from './meridian-slides';

function PhotoStudy() {
  const { deck, index, edit } = useDeck();
  return (
    <div
      style={{ container: 'meridian / inline-size', display: 'grid', gap: 'var(--s2g-space-4)' }}
    >
      <style>{frameStyles}</style>
      <Frame slide={deck[index]} />
      <SlideLayouts slide={deck[index]} edit={edit} />
    </div>
  );
}

export default {
  group: 'Choices',
  render: PhotoStudy,
  icon: 'M3 4h18v16H3z M11 4v16 M11 12h10',
} satisfies Example;
