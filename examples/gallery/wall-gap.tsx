import { Button, DescriptionList, Notice, SegmentedControl, SyncStatus } from '@slop2gether/react';
import { inSharedBook, states, timeOf, widthOf, type Entry, type Gap } from './wall-book';
import { describePlace, pictureOf, statusLabels } from './wall-gaps';
import { syncState } from './wall-merge';
import { removablePictures, type WallStore } from './wall-store';
import { WallStrip } from './wall-strip';

const list = new Intl.ListFormat('en');

/** Says what is at stake and offers the one step that makes room. */
export function PhoneFull({
  store,
  children,
  retry,
}: {
  store: WallStore;
  children: string;
  retry?: () => void;
}) {
  const count = removablePictures(store.world).length;
  const pictures = count === 1 ? '1 sent picture' : `${count} sent pictures`;
  return (
    <Notice variant="warning" label="This phone is full" role="alert">
      <div className="wall-full">
        <p>{children}</p>
        {count > 0 ? (
          <>
            <p>The shared book already has {pictures}. The copies here can go.</p>
            <Button onClick={() => store.freeSpace() && retry?.()}>Remove {pictures}</Button>
          </>
        ) : (
          <p>Remove something else from the phone, or leave out the picture.</p>
        )}
      </div>
    </Notice>
  );
}

function statusDetail({ change, base }: Entry) {
  if (change) return `changed ${timeOf(change.at)}`;
  return base && `${base.by}, ${timeOf(base.at)}`;
}

export function GapScreen({
  store,
  entry,
  edit,
  leave,
}: {
  store: WallStore;
  entry: Entry & { gap: Gap };
  edit: () => void;
  leave: () => void;
}) {
  const { gap, error, combined } = entry;
  const picture = pictureOf(store, entry);
  const neighbours = store.world.book.entries.filter(
    (item): item is Entry & { gap: Gap } => item.gap?.wall === gap.wall,
  );
  return (
    <div className="wall-screen wall-form">
      <SyncStatus
        announce
        state={syncState(entry, store.sending)}
        labels={statusLabels}
        detail={statusDetail(entry)}
      />
      {error && (
        <div className="wall-error">
          <p>{error} Your change is still on this phone.</p>
          <Button onClick={() => store.retry([entry.id])}>Try again</Button>
        </div>
      )}
      {combined && (
        <p>
          {combined.by} changed the {list.format(combined.fields)} at {timeOf(combined.at)}. Both
          changes are kept.
        </p>
      )}
      {picture ? (
        <img className="wall-picture" src={picture} alt={`Fallen stretch ${describePlace(gap)}`} />
      ) : (
        gap.picture === inSharedBook && (
          <p className="wall-quiet">
            The picture is in the shared book. It appears here when there is a signal.
          </p>
        )
      )}
      <div>
        <WallStrip wall={gap.wall} gaps={neighbours} current={entry.id} />
        <p className="wall-quiet">{describePlace(gap)}</p>
      </div>
      <SegmentedControl
        label="State"
        items={states.map((state) => ({ value: state, label: state }))}
        value={gap.state}
        onValueChange={(value) =>
          store.save(entry.id, { ...gap, state: states.find((state) => state === value)! })
        }
      />
      <DescriptionList
        items={[
          { id: 'width', label: 'Width', value: widthOf(gap) },
          { id: 'note', label: 'Note', value: gap.note || 'No note' },
        ]}
      />
      <div className="wall-footer">
        <Button onClick={() => store.remove(entry.id) && leave()}>Delete</Button>
        <Button variant="primary" onClick={edit}>
          Edit
        </Button>
      </div>
    </div>
  );
}
