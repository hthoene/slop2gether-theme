import { useEffect, useState } from 'react';
import { Button, EmptyState, SyncStatus, type SyncState } from '@slop2gether/react';
import { timeOf, titleOf, type Decision, type Entry } from './wall-book';
import { statusLabels } from './wall-gaps';
import { canReopen, changedParts, parts, syncState } from './wall-merge';
import type { WallStore } from './wall-store';

const list = new Intl.ListFormat('en');

function describeChange({ gap, base }: Entry) {
  if (!gap) return 'Deleted';
  if (!base) return 'New gap';
  if (!base.gap) return 'Kept after it was deleted';
  const labels = changedParts(base.gap, gap).map(({ label }) => label.toLowerCase());
  return labels.length ? `Changed ${list.format(labels)}` : 'Changed back';
}

type Row = { id: string; title: string; change: string; at: number; order: number };

/** Sent rows keep their place until the screen closes, so nothing moves under a finger. */
function useRows(store: WallStore) {
  const pending = store.world.book.entries.filter(({ change }) => change);
  const [rows, setRows] = useState<readonly Row[]>([]);
  const fresh = pending.map((entry) => ({
    id: entry.id,
    title: titleOf(entry),
    change: describeChange(entry),
    at: entry.change!.at,
    order: entry.change!.order,
  }));
  const merged = [...rows.filter((row) => !fresh.some(({ id }) => id === row.id)), ...fresh].sort(
    (a, b) => a.order - b.order,
  );
  const key = JSON.stringify(merged);
  useEffect(() => setRows(JSON.parse(key) as Row[]), [key]);
  return merged;
}

function ChangeRow({
  row,
  store,
  decideOn,
}: {
  row: Row;
  store: WallStore;
  decideOn: (id: string) => void;
}) {
  const entry = store.world.book.entries.find(({ id }) => id === row.id);
  const state: SyncState = entry ? syncState(entry, store.sending) : 'synced';
  return (
    <li className="wall-change">
      <div>
        <strong>{row.title}</strong>
        <span>
          {row.change}, {timeOf(row.at)}
        </span>
        <SyncStatus state={state} labels={statusLabels} />
        {state === 'failed' && <span>{entry!.error}</span>}
      </div>
      {state === 'failed' && (
        <Button aria-label={`Try again, ${row.title}`} onClick={() => store.retry([row.id])}>
          Try again
        </Button>
      )}
      {state === 'conflict' && (
        <Button
          variant="primary"
          aria-label={`Compare versions, ${row.title}`}
          onClick={() => decideOn(row.id)}
        >
          Compare
        </Button>
      )}
    </li>
  );
}

function outcome({ entry, result }: Decision) {
  const { theirs, choices } = entry.conflict!;
  const { by } = theirs;
  if (!entry.gap) {
    return [result ? `Kept, with the changes from ${by}` : `Deleted, although ${by} changed it`];
  }
  if (!theirs.gap) return [result ? `Kept, although ${by} deleted it` : `Deleted, as ${by} did`];
  const { gap } = entry;
  const other = theirs.gap;
  return parts
    .filter(({ id }) => choices[id])
    .map(({ id, label, read }) => {
      if (id === 'picture') {
        return `Picture: ${choices[id] === 'mine' ? 'yours' : `from ${by}`}`;
      }
      if (choices[id] === 'both') return `${label}: both kept`;
      const [used, left] = choices[id] === 'mine' ? [gap, other] : [other, gap];
      return `${label}: ${read(used) || 'none'} (not used: ${read(left) || 'none'})`;
    });
}

function Decisions({ store, decideOn }: { store: WallStore; decideOn: (id: string) => void }) {
  const { book } = store.world;
  if (!book.decisions.length) return null;
  return (
    <section className="wall-decisions" aria-label="Your decisions">
      <h4>Your decisions</h4>
      <ul>
        {book.decisions.map((decision) => (
          <li className="wall-change" key={decision.id}>
            <div>
              <strong>
                {titleOf(decision.entry)}, {timeOf(decision.at)}
              </strong>
              {outcome(decision).map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>
            {canReopen(book, decision) ? (
              <Button
                aria-label={`Change decision, ${titleOf(decision.entry)}`}
                onClick={() => store.reopen(decision) && decideOn(decision.entry.id)}
              >
                Change
              </Button>
            ) : (
              <span className="wall-quiet">Edited since</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ChangesScreen({
  store,
  decideOn,
}: {
  store: WallStore;
  decideOn: (id: string) => void;
}) {
  const rows = useRows(store);
  const waiting = store.world.book.entries.filter(({ change }) => change).map(({ id }) => id);
  const failed = store.world.book.entries.filter(({ error }) => error).map(({ id }) => id);
  return (
    <div className="wall-screen">
      {rows.length ? (
        <>
          <div className="wall-order">
            <p>
              {rows.some(({ id }) => waiting.includes(id))
                ? 'Changes go out in this order.'
                : 'These changes have been sent.'}
            </p>
            {failed.length > 1 && (
              <Button onClick={() => store.retry(failed)}>Try all {failed.length} again</Button>
            )}
          </div>
          <ol className="wall-changes">
            {rows.map((row) => (
              <ChangeRow key={row.id} row={row} store={store} decideOn={decideOn} />
            ))}
          </ol>
        </>
      ) : (
        <EmptyState
          compact
          headingAs="h4"
          heading="No changes are waiting"
          description={`This phone last matched the shared book at ${store.lastSync}.`}
        />
      )}
      <Decisions store={store} decideOn={decideOn} />
    </div>
  );
}
