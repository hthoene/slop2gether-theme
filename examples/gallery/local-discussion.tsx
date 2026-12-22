import { useState } from 'react';
import { CommentThread, type ThreadComment } from '@slop2gether/react';

export function discussion(comments: ThreadComment[] = [], resolved = false): Discussion {
  return { comments, resolved, draft: '' };
}

export function LocalDiscussion({
  label,
  initial = [],
}: {
  label: string;
  initial?: ThreadComment[];
}) {
  const [value, setValue] = useState(() => discussion(initial));
  return <DiscussionEditor label={label} value={value} onChange={setValue} />;
}

export type Discussion = { comments: ThreadComment[]; draft: string; resolved: boolean };

export function DiscussionEditor({
  label,
  value,
  onChange,
  defaultWriting,
}: {
  label: string;
  value: Discussion;
  onChange: (value: Discussion) => void;
  defaultWriting?: boolean;
}) {
  const { comments } = value;
  return (
    <CommentThread
      tabIndex={-1}
      label={label}
      {...value}
      defaultWriting={defaultWriting}
      onDraftChange={(draft) => onChange({ ...value, draft })}
      onResolvedChange={(resolved) => onChange({ ...value, resolved })}
      onPost={(text) =>
        onChange({
          ...value,
          comments: [...comments, { id: String(comments.length), author: 'You', text }],
          draft: '',
        })
      }
    />
  );
}
