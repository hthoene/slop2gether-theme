'use client';

import { useState } from 'react';

type EditDrafts = Readonly<Record<string, string>>;

export type TagDraftProps = {
  draft?: string;
  onDraftChange?: (draft: string) => void;
  editDrafts?: EditDrafts;
  onEditDraftsChange?: (drafts: Record<string, string>) => void;
};

function keep(drafts: EditDrafts, test: (tag: string) => boolean) {
  return Object.fromEntries(Object.entries(drafts).filter(([tag]) => test(tag)));
}

export function useTagDrafts(
  { draft, onDraftChange, editDrafts, onEditDraftsChange }: TagDraftProps,
  value: readonly string[],
) {
  const [ownDraft, setOwnDraft] = useState('');
  const [ownEdits, setOwnEdits] = useState<EditDrafts>({});
  const edits = editDrafts ?? ownEdits;

  // An app that knows the drafts decides about those of missing tags. Otherwise they end here.
  if (!editDrafts && !onEditDraftsChange) {
    const missing = Object.keys(ownEdits).some((tag) => !value.includes(tag));
    if (missing) setOwnEdits(keep(ownEdits, (tag) => value.includes(tag)));
  }

  function changeEdits(next: Record<string, string>) {
    if (!editDrafts) setOwnEdits(next);
    onEditDraftsChange?.(next);
  }

  return {
    draft: draft ?? ownDraft,
    changeDraft(text: string) {
      if (draft === undefined) setOwnDraft(text);
      onDraftChange?.(text);
    },
    edits,
    changeEdit(tag: string, text: string | null) {
      changeEdits(text === null ? keep(edits, (key) => key !== tag) : { ...edits, [tag]: text });
    },
    /** End the drafts of tags that a change to the list renames or removes. */
    endEdits(next: readonly string[]) {
      const ended = value.filter((tag) => Object.hasOwn(edits, tag) && !next.includes(tag));
      if (ended.length) changeEdits(keep(edits, (tag) => !ended.includes(tag)));
    },
  };
}

/** Expand the list when a hidden tag receives a draft from the app. It can be collapsed again. */
export function useDraftReveal(
  value: readonly string[],
  edits: EditDrafts,
  editing: boolean,
  visibleCount: number,
  expand: () => void,
) {
  const [known, setKnown] = useState<string[]>([]);
  if (!editing) return;
  const open = value.filter((tag) => Object.hasOwn(edits, tag));
  const added = open.filter((tag) => !known.includes(tag));
  if (!added.length && open.length === known.length) return;
  setKnown(open);
  if (added.some((tag) => value.indexOf(tag) >= visibleCount)) expand();
}
