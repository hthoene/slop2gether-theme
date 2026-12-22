import { useState } from 'react';
import { Button, MobileNavigationStack, type MobileStackScreen } from '@slop2gether/react';
import { CheckScreen } from './bass-check';
import { DifferenceScreen } from './bass-difference';
import { MarkedBass } from './bass-drawing';
import {
  isFinished,
  loan,
  newHandover,
  openPoints,
  parties,
  pointById,
  points,
  staleParties,
  type Handover,
} from './bass-loan';
import { MarkLegend, recordedMarks, RecordScreen } from './bass-record';
import { SignScreen } from './bass-sign';
import { useHandover, type HandoverStore } from './bass-storage';
import { appStyles, recordStyles } from './bass-styles';

function Overview({ store }: { store: HandoverStore }) {
  const { state, update } = store;
  const [removed, setRemoved] = useState<Handover>();
  const finished = isFinished(state);
  const checked = points.length - openPoints(state.checks).length;
  const stale = staleParties(state).length > 0;

  let status = '';
  if (stale) status = 'The bass was changed after signing. The signatures no longer apply.';
  else if (finished) status = 'Signed by both';
  else if (checked) status = `${checked} of ${points.length} points checked`;

  return (
    <div className="bass-screen">
      <div className="bass-overview">
        <MarkedBass marks={recordedMarks} />
        <div>
          <p className="bass-loan">
            <strong>
              {parties.keeper.name} hands this bass to {parties.borrower.name}.
            </strong>{' '}
            It belongs to {loan.lender} and is due back on {loan.until}.
          </p>
          <p>{loan.description}</p>
          <h4>Known marks</h4>
          <MarkLegend marks={recordedMarks} />
          <p className="bass-quiet">{loan.lastCheck} A French bow and a padded case go with it.</p>
        </div>
      </div>
      <div className="bass-footer">
        <p role="status">{removed && !checked ? 'Entries removed' : status}</p>
        <div>
          {checked > 0 && (
            <Button
              onClick={() => {
                setRemoved(state);
                update({ ...newHandover, open: undefined });
              }}
            >
              Start over
            </Button>
          )}
          {removed && !checked && (
            <Button
              onClick={() => {
                update(removed);
                setRemoved(undefined);
              }}
            >
              Undo
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() => update({ view: finished ? 'record' : 'check', open: undefined })}
          >
            {finished ? 'Open record' : checked ? 'Continue check' : 'Check the bass'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MobileHandover() {
  const store = useHandover();
  const { state, update } = store;
  const { view, open } = state;
  const path: MobileStackScreen[] = [];
  if (view !== 'overview') {
    path.push({ id: 'check', heading: 'Check', children: <CheckScreen store={store} /> });
  }
  if (view === 'check' && open) {
    const { name } = pointById(open);
    path.push({ id: open, heading: name, children: <DifferenceScreen id={open} store={store} /> });
  }
  if (view === 'sign' || view === 'record') {
    path.push({ id: 'sign', heading: 'Sign', children: <SignScreen store={store} /> });
  }
  if (view === 'record') {
    path.push({ id: 'record', heading: 'Record', children: <RecordScreen state={state} /> });
  }

  function back() {
    if (view === 'check' && open) update({ open: undefined });
    else if (view === 'record') update({ view: 'sign' });
    else update({ view: view === 'sign' ? 'check' : 'overview', open: undefined });
  }

  return (
    <div className="bass-app">
      <style>{recordStyles + appStyles}</style>
      <MobileNavigationStack
        headingAs="h3"
        root={{ id: 'bass', heading: loan.bass, children: <Overview store={store} /> }}
        path={path}
        onBack={back}
      />
    </div>
  );
}
