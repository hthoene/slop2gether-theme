import { Prose, SourceReference } from '@slop2gether/react';
import type { Example } from './gallery';
import { kilnSources } from './kiln-log';

function KilnSources() {
  const [log, glaze] = kilnSources;
  return (
    <Prose style={{ '--s2g-prose-font-size': 'var(--s2g-font-size-body)' }}>
      <p>
        In firing 41 the top shelf{' '}
        <SourceReference source={log} number={1}>
          got hotter than the bottom
        </SourceReference>
        . The glaze{' '}
        <SourceReference source={glaze} number={2}>
          runs above cone 6
        </SourceReference>
        . It would also <SourceReference>come out darker with a slower cooling</SourceReference>.
      </p>
    </Prose>
  );
}

export default {
  group: 'Assistant',
  render: KilnSources,
  icon: 'M3 6h12 M3 11h8 M3 16h6 M14 11h7v8h-7z M17.5 13.5v3',
} satisfies Example;
