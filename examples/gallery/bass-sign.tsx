import { useState } from 'react';
import { Button, emptySignature, SignatureField, type SignatureValue } from '@slop2gether/react';
import {
  agreement,
  changedPoints,
  differences,
  isFinished,
  isSigned,
  loan,
  parties,
  partyIds,
  points,
  staleParties,
  type Party,
} from './bass-loan';
import type { HandoverStore } from './bass-storage';

function PartySignature({
  party,
  store,
  missing,
}: {
  party: Party;
  store: HandoverStore;
  missing: boolean;
}) {
  const { state, update } = store;
  const { signed, checks } = state;
  const entry = signed[party];
  const stale = staleParties(state).includes(party);
  const locked = stale || isFinished(state);
  const { name, field } = parties[party];
  const [round, setRound] = useState(0);
  const changed = stale ? changedPoints(entry!.agreed, checks).map((point) => point.name) : [];

  function sign(value: SignatureValue) {
    const next = { value, at: new Date().toISOString(), agreed: agreement(checks) };
    update({ signed: { ...signed, [party]: next }, finished: false });
  }

  let error: string | undefined;
  if (stale) error = `No longer applies. Changed after signing: ${changed.join(', ')}.`;
  else if (missing && !isSigned(entry)) error = `${name} still needs to sign.`;

  return (
    <div>
      <SignatureField
        key={round}
        id={`bass-sign-${party}`}
        label={field}
        required
        readOnly={locked}
        error={error}
        value={entry?.value ?? emptySignature}
        onValueChange={sign}
      />
      {locked && (
        <Button
          onClick={() => {
            update({ signed: { ...signed, [party]: undefined }, finished: false });
            setRound(round + 1);
            requestAnimationFrame(() => document.getElementById(`bass-sign-${party}`)?.focus());
          }}
        >
          Sign again
        </Button>
      )}
    </div>
  );
}

export function SignScreen({ store }: { store: HandoverStore }) {
  const { state, update } = store;
  const [tried, setTried] = useState(false);
  const found = differences(state.checks);
  const same = points.length - found.length;

  function finish() {
    const stale = staleParties(state);
    const missing = partyIds.find(
      (party) => !isSigned(state.signed[party]) || stale.includes(party),
    );
    if (!missing) return update({ finished: true, view: 'record' });
    setTried(true);
    const field = document.getElementById(`bass-sign-${missing}`);
    field?.closest('fieldset')?.scrollIntoView({ block: 'center' });
    field?.focus({ preventScroll: true });
  }

  return (
    <div className="bass-screen">
      <div className="bass-agreed">
        <p>
          {found.length
            ? `${same} of ${points.length} points as last recorded. Different today:`
            : `All ${points.length} points are as last recorded.`}
        </p>
        {found.length > 0 && (
          <ul>
            {found.map(({ point, note, photo }) => (
              <li key={point.id}>
                <strong>{point.name}</strong> {note.trim() || 'See photo'}
                {note.trim() && photo && ' (with photo)'}
              </li>
            ))}
          </ul>
        )}
        <p>
          {parties.borrower.name} returns the bass to {loan.lender} by {loan.until}.
        </p>
      </div>
      <div className="bass-signatures">
        {partyIds.map((party) => (
          <PartySignature key={party} party={party} store={store} missing={tried} />
        ))}
      </div>
      <div className="bass-footer">
        <div>
          <Button variant="primary" onClick={finish}>
            {isFinished(state) ? 'Show record' : 'Finish handover'}
          </Button>
        </div>
      </div>
    </div>
  );
}
