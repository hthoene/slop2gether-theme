import { SlideNavigator } from '@slop2gether/react';
import type { Example } from './gallery';
import { Frame, frameStyles, useDeck } from './meridian-slides';

function WorkshopOutline() {
  const { deck, index, navigator } = useDeck();
  return (
    <div style={{ container: 'meridian / inline-size' }}>
      <style>{frameStyles}</style>
      <Frame slide={deck[index]} />
      <SlideNavigator
        label="Photo studies"
        style={{
          '--s2g-slide-direction': 'row',
          '--s2g-slide-width': '6rem',
          '--s2g-slide-rotation': '-90deg',
          marginBlockStart: 'var(--s2g-space-3)',
        }}
        {...navigator}
      />
    </div>
  );
}

export default {
  group: 'Navigation',
  render: WorkshopOutline,
  icon: 'M3 4h18v16H3zM9 4v16M3 12h6M12 9h6M12 13h4',
} satisfies Example;
