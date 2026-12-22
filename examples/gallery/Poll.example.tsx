import { useState } from 'react';
import { Poll } from '@slop2gether/react';
import type { Example } from './gallery';

function EncoreVote() {
  const [vote, setVote] = useState<string>();
  return (
    <Poll
      style={{ maxInlineSize: '24rem', marginInline: 'auto' }}
      question="Which encore should close the river stage?"
      options={[
        { value: 'horns', label: 'Fog Horn Rag', otherVotes: 24 },
        { value: 'waltz', label: 'Lockkeeper’s Waltz', otherVotes: 9 },
        { value: 'ferry', label: 'Last Ferry Home', otherVotes: 18 },
      ]}
      value={vote}
      onValueChange={setVote}
    />
  );
}

export default {
  group: 'Fields',
  render: EncoreVote,
  icon: 'M3 4v16h18M7 16h6M7 11h13M7 6h9',
} satisfies Example;
