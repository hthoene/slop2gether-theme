import { ImageComparison } from '@slop2gether/react';
import type { Example } from './gallery';
import { Kingfisher } from './kingfisher';

function ImageComparisonDemo() {
  return (
    <figure style={{ maxInlineSize: '40rem', margin: 'auto' }}>
      <figcaption style={{ marginBlockEnd: 'var(--s2g-space-3)' }}>
        <strong>Kingfisher postcard</strong>
        <div>Check the restored blue and orange inks against the faded scan.</div>
      </figcaption>
      <ImageComparison
        label="Kingfisher postcard restoration"
        original={
          <svg
            viewBox="0 0 600 400"
            role="img"
            aria-label="Faded brown print of a kingfisher perched among reeds"
            style={{ filter: 'grayscale(1) contrast(.58) sepia(.65)' }}
          >
            <Kingfisher />
          </svg>
        }
        edited={<Kingfisher />}
      />
    </figure>
  );
}

export default {
  group: 'Data',
  render: ImageComparisonDemo,
  fullWidth: true,
  icon: 'M12 2v20 M9 5H3v14h6 M15 5h6v14h-6 M3 15l4-4 2 2 M15 12l2-2 4 4',
} satisfies Example;
