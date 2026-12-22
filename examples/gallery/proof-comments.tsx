import { useRef, useState } from 'react';
import { ImageComments, type ImagePoint } from '@slop2gether/react';
import { Kingfisher } from './kingfisher';
import { discussion, DiscussionEditor, type Discussion } from './local-discussion';
import { NorthPoint } from './north-point';

type Spot = ImagePoint & { id: string; discussion: Discussion };

function spot(id: string, x: number, y: number, text: string, resolved = false): Spot {
  return {
    id,
    x,
    y,
    discussion: discussion([{ id, author: 'Mara', text }], resolved),
  };
}

const proofs = {
  bird: [
    spot(
      'bill',
      0.83,
      0.305,
      'Can we keep the fine white cut open all the way to the tip of the bill?',
    ),
    spot('reeds', 0.18, 0.77, 'The reeds now clear the trim line.', true),
  ],
  light: [
    spot('water', 0.36, 0.54, 'Leave a sliver of paper between the sun and its first reflection.'),
    spot('lamp', 0.71, 0.22, 'The lantern panes are clear on this pull.', true),
  ],
};

export type Proof = keyof typeof proofs;

export function useProof(proof: Proof) {
  const [spots, setSpots] = useState(proofs[proof]);
  const [selectedId, select] = useState(spots[0].id);
  return { proof, spots, setSpots, selectedId, select };
}

export function ProofComments({ proof }: { proof: Proof }) {
  const state = useProof(proof);
  return <ProofEditor {...state} />;
}

export function ProofEditor({
  proof,
  spots,
  setSpots,
  selectedId,
  select,
}: ReturnType<typeof useProof>) {
  const nextId = useRef(0);
  const title = proof === 'bird' ? 'Kingfisher' : 'North Point';

  function add(point: ImagePoint) {
    const id = 'pin-' + nextId.current++;
    const kept = spots.filter(({ discussion }) => discussion.comments.length || discussion.draft);
    setSpots([...kept, { ...point, id, discussion: discussion() }]);
    select(id);
  }

  return (
    <ImageComments
      label={title}
      pins={spots.map(({ id, x, y, discussion }) => ({
        id,
        x,
        y,
        label:
          discussion.comments[0]?.text ??
          (discussion.draft ? 'Draft · ' + discussion.draft : 'New comment'),
        resolved: discussion.resolved,
      }))}
      selectedId={selectedId}
      onPinSelect={select}
      onAdd={add}
      renderDiscussion={(id) => {
        const spot = spots.find((item) => item.id === id)!;
        return (
          <DiscussionEditor
            defaultWriting
            label={title + ' · Pin ' + (spots.indexOf(spot) + 1)}
            value={spot.discussion}
            onChange={(discussion) =>
              setSpots(spots.map((item) => (item.id === id ? { ...item, discussion } : item)))
            }
          />
        );
      }}
    >
      {proof === 'bird' ? <Kingfisher /> : <NorthPoint ink="both" />}
    </ImageComments>
  );
}
