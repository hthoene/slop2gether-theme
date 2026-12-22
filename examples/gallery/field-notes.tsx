import { useRef, useState } from 'react';
import { Button, TextDiff, VersionHistory, type TextDiffDecisions } from '@slop2gether/react';
import { checkedNotes, dateLabel } from './coast-atlas';
import { discussion, DiscussionEditor, type Discussion } from './local-discussion';

const notebook = `West bank, below the old eel trap
05:12  One kingfisher on the willow snag.
05:16  Dived twice in the lee of the bank.
05:20  Second bird calling from the sluice?
05:27  The snag is empty. Light rain begins.
05:43  A fish flashes under the footbridge.
05:48  Bird returns with a minnow.
06:02  Low flight along the drain.
06:09  Perched on the second fence post.
06:18  A boat nudges the reeds flat.
06:25  Last call just above the weir.
Sketch the forked willow for plate 07.`;

const initialThreads = {
  1: discussion([
    {
      id: 'clock',
      author: 'Mara',
      text: 'Was the recorder two minutes fast, or did we first see the bird at 05:14?',
    },
  ]),
};

const versions = [
  { id: '3', label: 'v3 · Audio check', detail: '17 May 2026 · Mara', text: checkedNotes },
  { id: '2', label: 'v2 · Notebook', detail: '16 May 2026 · Eli', text: notebook },
  {
    id: '1',
    label: 'v1 · First sighting',
    detail: '16 May 2026 · Eli',
    text: notebook.split('\n').slice(0, 5).join('\n'),
  },
];

type Pair = { before: string; after: string };
type Review = Pair & { decisions: TextDiffDecisions; threads: Record<number, Discussion> };

export function pairName({ before, after }: Pair) {
  return `v${before} → v${after}`;
}

export function useFieldNotes() {
  const [history, setHistory] = useState(versions);
  const [pair, setPair] = useState<Pair>({ before: '2', after: '3' });
  const [reviews, setReviews] = useState<Record<string, Review>>(() => ({
    [pairName(pair)]: { ...pair, decisions: {}, threads: initialThreads },
  }));
  const key = pairName(pair);
  const review = reviews[key] ?? { ...pair, decisions: {}, threads: {} };
  const threads = Object.values(reviews).flatMap((record) =>
    Object.entries(record.threads).map(([change, discussion]) => ({
      file: 'survey' as const,
      id: pairName(record) + ':' + change,
      pair: record,
      number: Number(change),
      discussion,
    })),
  );

  function select({ before, after }: Pair) {
    setPair({ before, after });
  }

  function returnToCurrent() {
    if (pair.after !== history[0].id) select({ before: pair.before, after: history[0].id });
  }

  function update(patch: Partial<Pick<Review, 'decisions' | 'threads'>>) {
    setReviews({ ...reviews, [key]: { ...review, ...patch } });
  }

  return { history, setHistory, select, returnToCurrent, reviews, review, threads, update };
}

export function FieldNotes({
  notes,
  revision,
  onRestore,
}: {
  notes: ReturnType<typeof useFieldNotes>;
  revision: number;
  onRestore: (modified: string, bytes: number) => void;
}) {
  const { history, setHistory, select, reviews, review, update } = notes;
  const [current] = history;
  const before = history.find(({ id }) => id === review.before)!;
  const after = history.find(({ id }) => id === review.after)!;
  const archived = after !== current;
  const previous = Object.values(reviews).filter(
    (record) =>
      record.after !== current.id &&
      (Object.keys(record.decisions).length ||
        Object.values(record.threads).some((thread) => thread.draft || thread.comments.length)),
  );
  const sidebar = useRef<HTMLDivElement>(null);

  function compare(pair: Pair) {
    select(pair);
    requestAnimationFrame(() =>
      sidebar.current?.querySelector<HTMLElement>('input:checked, button')?.focus(),
    );
  }

  function restore() {
    const id = String(history.length + 1);
    const modified = new Date().toISOString();
    const version = {
      id,
      label: `v${id} · Restored from v${before.id}`,
      detail: dateLabel({ modified }) + ' · You',
      text: before.text,
    };
    setHistory([version, ...history]);
    compare({ before: current.id, after: id });
    onRestore(modified, new TextEncoder().encode(version.text).length);
  }

  return (
    <div className="atlas-versions">
      <div ref={sidebar}>
        {archived ? (
          <>
            <strong>Earlier review · {pairName(review)}</strong>
            <Button onClick={() => compare({ before: before.id, after: current.id })}>
              Compare with current v{current.id}
            </Button>
          </>
        ) : (
          <>
            <VersionHistory
              label="Version history"
              versions={history}
              selectedId={before.id}
              onSelectionChange={(id) => select({ before: id, after: current.id })}
              onRestore={before.text !== current.text ? restore : undefined}
              labels={{ restore: `Restore v${before.id} as new version` }}
            />
            {previous.length > 0 && (
              <>
                <strong>Earlier reviews</strong>
                <div className="atlas-reviews">
                  {previous.map((record) => (
                    <Button key={pairName(record)} onClick={() => compare(record)}>
                      {pairName(record)}
                      {Object.values(record.threads).some((thread) => thread.draft) && ' · Draft'}
                    </Button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
      <TextDiff
        key={pairName(review) + ':' + revision}
        review={{ decisions: review.decisions, onChange: (decisions) => update({ decisions }) }}
        renderDiscussion={(change) => (
          <DiscussionEditor
            label={`Field note change ${change}`}
            value={review.threads[change] ?? discussion()}
            onChange={(value) => update({ threads: { ...review.threads, [change]: value } })}
          />
        )}
        label="Kingfisher sightings along the west bank"
        labels={{ before: before.label, after: after.label }}
        before={before.text}
        after={after.text}
      />
    </div>
  );
}
