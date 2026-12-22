import { useState } from 'react';
import { Button, Checkbox } from '@slop2gether/react';
import {
  changedPoints,
  checksFrom,
  isComplete,
  isDescribed,
  openPoints,
  points,
  staleParties,
  type Point,
  type PointId,
} from './bass-loan';
import type { HandoverStore } from './bass-storage';

function PointRow({ point, store }: { point: Point; store: HandoverStore }) {
  const { state, mark, describe, update } = store;
  const check = state.checks[point.id];
  const different = check?.answer === 'different';
  const photo = state.photos[check?.difference?.photo ?? ''];

  function toggle(checked: boolean) {
    if (checked) mark([point.id], 'same');
    // Unticking brings back a difference that was described before.
    else if (isDescribed(check)) describe(point.id, {});
    else mark([point.id], undefined);
  }

  return (
    <li>
      <label>
        <Checkbox
          checked={check?.answer === 'same'}
          onChange={(event) => toggle(event.currentTarget.checked)}
        />
        <span>
          <strong>{point.name}</strong>
          <span>{point.known}</span>
        </span>
      </label>
      <Button
        aria-label={`${point.name}: ${different ? 'edit difference' : 'different'}`}
        onClick={() => {
          if (!different) describe(point.id, {});
          update({ open: point.id });
        }}
      >
        {different ? 'Edit' : 'Different'}
      </Button>
      {different && (
        <div className="bass-difference">
          {photo && <img {...photo} alt={`Photo of ${point.name.toLowerCase()}`} />}
          {isDescribed(check) ? (
            <p>
              <strong>Now:</strong> {check.difference?.note.trim() || 'See photo'}
            </p>
          ) : (
            <p className="bass-missing">Add a note or a photo.</p>
          )}
        </div>
      )}
    </li>
  );
}

function markLabel(left: number) {
  if (left === points.length) return 'All as recorded';
  return left === 1 ? 'Last one as recorded' : `Other ${left} as recorded`;
}

function CheckFooter({ store }: { store: HandoverStore }) {
  const { state, mark, update } = store;
  const { checks, signed } = state;
  const [marked, setMarked] = useState<PointId[]>([]);
  const left = openPoints(checks).map(({ id }) => id);
  const [stale] = staleParties(state);
  const agreed = stale && signed[stale]?.agreed;
  const changed = agreed ? changedPoints(agreed, checks).map(({ name }) => name) : [];
  const undescribed = points.find(
    ({ id }) => checks[id]?.answer === 'different' && !isDescribed(checks[id]),
  );

  function next() {
    if (left.length) {
      mark(left, 'same');
      setMarked(left);
    } else if (undescribed) update({ open: undescribed.id });
    else if (isComplete(checks)) update({ view: 'sign' });
  }

  return (
    <div className="bass-footer" data-stale={agreed ? '' : undefined}>
      <p role="status">
        {agreed ? (
          <>
            <strong>Signatures no longer apply.</strong> Changed since: {changed.join(', ')}.
          </>
        ) : (
          `${points.length - left.length} of ${points.length} checked`
        )}
      </p>
      <div>
        {agreed && (
          <Button onClick={() => update({ checks: checksFrom(agreed) })}>Undo changes</Button>
        )}
        {!agreed && !left.length && marked.length > 0 && (
          <Button
            onClick={() => {
              mark(marked, undefined);
              setMarked([]);
            }}
          >
            Undo
          </Button>
        )}
        <Button variant="primary" onClick={next}>
          {left.length ? markLabel(left.length) : agreed ? 'Sign again' : 'Continue to signing'}
        </Button>
      </div>
    </div>
  );
}

export function CheckScreen({ store }: { store: HandoverStore }) {
  return (
    <div className="bass-screen">
      <p className="bass-intro">Tick what still matches the last record.</p>
      <ul className="bass-points">
        {points.map((point) => (
          <PointRow key={point.id} point={point} store={store} />
        ))}
      </ul>
      <CheckFooter store={store} />
    </div>
  );
}
