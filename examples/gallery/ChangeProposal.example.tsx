import { useState } from 'react';
import { ChangeProposal, SourceReference, type ProposedChange } from '@slop2gether/react';
import type { Example } from './gallery';
import { kilnSources } from './kiln-log';

const plan: ProposedChange[] = [
  {
    id: 'bowls',
    label: 'Nine bowls, Fen Green',
    before: 'Top shelf, edge to edge',
    after: 'Middle shelf, two fingers apart',
    reason: (
      <SourceReference source={kilnSources[0]} number={1}>
        The top shelf runs hotter
      </SourceReference>
    ),
    state: 'pending',
  },
  {
    id: 'cone',
    label: 'Witness cone',
    after: 'One cone 6 on every shelf',
    reason: 'So that the next log has a reading for each shelf.',
    state: 'pending',
  },
  {
    id: 'wax',
    label: 'Waxed test tile',
    before: 'Bottom shelf, front',
    reason: <SourceReference>Wax smoke can dull the glaze</SourceReference>,
    state: 'pending',
  },
];

function KilnProposal() {
  const [changes, setChanges] = useState(plan);
  return (
    <ChangeProposal
      label="Shelf plan for firing 42"
      changes={changes}
      onDecide={(ids, state) =>
        setChanges(
          changes.map((change) => (ids.includes(change.id) ? { ...change, state } : change)),
        )
      }
    />
  );
}

export default {
  group: 'Assistant',
  render: KilnProposal,
  icon: 'M4 7h7 M7.5 3.5v7 M4 17h7 M15 6l2 2 4-4 M15 15l5 5 M20 15l-5 5',
} satisfies Example;
