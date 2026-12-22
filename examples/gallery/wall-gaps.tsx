import { Button, SyncStatus } from '@slop2gether/react';
import {
  inSharedBook,
  wallOf,
  walls,
  widthOf,
  type Entry,
  type Gap,
  type WallId,
} from './wall-book';
import { syncState } from './wall-merge';
import type { Draft } from './wall-storage';
import type { WallStore } from './wall-store';
import { WallStrip } from './wall-strip';

export const statusLabels = { local: 'On this phone' };

/** Looks up a removed picture in the shared book while there is a signal. */
export function pictureOf(store: WallStore, { id, gap }: Entry) {
  if (gap?.picture !== inSharedBook) return gap?.picture;
  const { demo, server } = store.world;
  return demo.online ? server[id]?.gap?.picture : undefined;
}

export function draftTitle({ gap, metres }: Draft) {
  const { name } = walls.find(({ id }) => id === gap.wall)!;
  return metres.trim() ? `${name}, ${metres} m` : name;
}

function Unfinished({ store, open }: { store: WallStore; open: (id: string) => void }) {
  return Object.entries(store.drafts).map(([id, draft]) => (
    <div className="wall-unfinished" key={id}>
      <span>
        <strong>
          {store.world.book.entries.some((entry) => entry.id === id)
            ? 'Unfinished edit'
            : 'Unfinished gap'}
        </strong>
        <span>{draftTitle(draft)}</span>
      </span>
      <Button aria-label={`Continue ${draftTitle(draft)}`} onClick={() => open(id)}>
        Continue
      </Button>
    </div>
  ));
}

type Shown = Entry & { gap: Gap };

function GapRow({
  store,
  entry,
  current,
  open,
}: {
  store: WallStore;
  entry: Shown;
  current: boolean;
  open: () => void;
}) {
  const { gap } = entry;
  const picture = pictureOf(store, entry);
  return (
    <li>
      <button type="button" className="wall-row" aria-current={current || undefined} onClick={open}>
        <span className="wall-metres">{gap.metres} m</span>
        <span className="wall-facts">
          <span>
            {gap.state}, {widthOf(gap)} wide
          </span>
          <span className="wall-excerpt">{gap.note || 'No note'}</span>
          <SyncStatus state={syncState(entry, store.sending)} labels={statusLabels} />
        </span>
        {picture && <img src={picture} alt="" />}
      </button>
    </li>
  );
}

function WallSection({
  store,
  wall,
  current,
  open,
}: {
  store: WallStore;
  wall: WallId;
  current?: string;
  open: (id: string) => void;
}) {
  const { name, length, start } = walls.find(({ id }) => id === wall)!;
  const entries = store.world.book.entries
    .filter((entry): entry is Shown => entry.gap?.wall === wall)
    .sort((a, b) => a.gap.metres - b.gap.metres);
  const standing = entries.filter(({ gap }) => gap.state !== 'Rebuilt');
  const missing = standing.reduce((sum, { gap }) => sum + gap.width, 0);

  return (
    <section className="wall-section" aria-label={name}>
      <div className="wall-heading">
        <h4>{name}</h4>
        <span>{standing.length ? `${missing.toFixed(1)} m to rebuild` : 'No open gaps'}</span>
      </div>
      <WallStrip wall={wall} gaps={entries} current={current} />
      <div className="wall-ends">
        <span>0 m at {start}</span>
        <span>{length} m</span>
      </div>
      <ul>
        {entries.map((entry) => (
          <GapRow
            key={entry.id}
            store={store}
            entry={entry}
            current={entry.id === current}
            open={() => open(entry.id)}
          />
        ))}
      </ul>
    </section>
  );
}

export function GapList({
  store,
  current,
  open,
  edit,
}: {
  store: WallStore;
  current?: string;
  open: (id: string) => void;
  edit: (id: string) => void;
}) {
  return (
    <div className="wall-list">
      <Unfinished store={store} open={edit} />
      {walls.map(({ id }) => (
        <WallSection key={id} store={store} wall={id} current={current} open={open} />
      ))}
    </div>
  );
}

/** Position along the wall in words, for screens about a single gap. */
export function describePlace(gap: Gap) {
  return `${gap.metres} m from ${wallOf(gap).start}`;
}
