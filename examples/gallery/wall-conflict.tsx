import { useState } from 'react';
import { ConflictReview, type ConflictReviewProps } from '@slop2gether/react';
import { inSharedBook, me, timeOf, type Entry, type Gap, type Version } from './wall-book';
import { PhoneFull } from './wall-gap';
import { clashes, parts } from './wall-merge';
import type { WallStore } from './wall-store';

type Part = (typeof parts)[number];

function show({ id, read }: Part, gap: Gap | null) {
  if (!gap) return '';
  if (id !== 'picture') return read(gap) || 'No note';
  if (gap.picture === inSharedBook) return 'In the shared book';
  return gap.picture ? <img src={gap.picture} alt="Fallen stretch" /> : 'No picture';
}

function settle(base: Gap | null | undefined, mine: Gap, theirs: Gap, { by }: Version) {
  const open = clashes(base, mine, theirs);
  return parts
    .filter((part) => !open.includes(part))
    .map((part) => {
      const { id, label, read } = part;
      if (read(mine) === read(theirs)) {
        return { id, label, value: show(part, mine), detail: 'The same in both' };
      }
      const theirsOnly = !base || read(mine) === read(base);
      const value = show(part, theirsOnly ? theirs : mine);
      return {
        id,
        label,
        value,
        detail: theirsOnly ? `Only ${by} changed this` : 'Only you changed this',
      };
    });
}

function compare({
  gap,
  base,
  conflict,
}: Entry): Partial<ConflictReviewProps> & Pick<ConflictReviewProps, 'fields'> {
  const { theirs } = conflict!;
  if (!gap || !theirs.gap) {
    const fields = parts.map((part) => ({
      id: part.id,
      label: part.label,
      mine: show(part, gap),
      theirs: show(part, theirs.gap),
    }));
    return { fields };
  }
  const other = theirs.gap;
  const fields = clashes(base?.gap, gap, other).map((part) => ({
    id: part.id,
    label: part.label,
    mine: show(part, gap),
    theirs: show(part, other),
    both: part.id === 'note' && gap.note && other.note ? 'Yours first, then theirs' : undefined,
  }));
  return { fields, settled: settle(base?.gap, gap, other, theirs) };
}

export function ConflictScreen({
  store,
  entry,
  leave,
}: {
  store: WallStore;
  entry: Entry;
  leave: () => void;
}) {
  const [refused, setRefused] = useState(false);
  const { theirs, choices } = entry.conflict!;

  function apply() {
    if (store.settle(entry)) leave();
    else setRefused(true);
  }

  return (
    <div className="wall-conflict">
      <p>
        {!theirs.gap
          ? `You changed this gap. ${theirs.by} deleted it. Nothing happens until you choose.`
          : entry.gap
            ? `You and ${theirs.by} both changed this gap. Nothing is replaced until you choose.`
            : `You deleted this gap. ${theirs.by} changed it. Nothing happens until you choose.`}
      </p>
      {refused && (
        <PhoneFull store={store} retry={apply}>
          Your decision could not be stored. Both versions are still here.
        </PhoneFull>
      )}
      <ConflictReview
        label="Compare both versions"
        mine={{
          label: 'This phone',
          person: `${me} (you)`,
          time: timeOf(entry.change!.at),
          deleted: !entry.gap,
        }}
        theirs={{
          label: 'Shared book',
          person: theirs.by,
          time: timeOf(theirs.at),
          deleted: !theirs.gap,
          note: theirs.reason && `“${theirs.reason}”`,
        }}
        {...compare(entry)}
        choices={choices}
        onChoicesChange={(next) => store.choose(entry, next)}
        onApply={apply}
        labels={{
          whole: 'Whole gap',
          keep: 'Keep the gap',
          remove: 'Delete the gap',
          settled: 'No decision needed',
        }}
      />
    </div>
  );
}
