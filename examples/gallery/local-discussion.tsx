import { useState } from 'react';
import { CommentThread, type ThreadComment } from '@slop2gether/react';

export function LocalDiscussion({
  label,
  initial = [],
}: {
  label: string;
  initial?: ThreadComment[];
}) {
  const [comments, setComments] = useState(initial);
  const [draft, setDraft] = useState('');
  const [resolved, setResolved] = useState(false);

  return (
    <CommentThread
      label={label}
      comments={comments}
      draft={draft}
      onDraftChange={setDraft}
      resolved={resolved}
      onResolvedChange={setResolved}
      onPost={(text) => {
        setComments([...comments, { id: String(comments.length), author: 'You', text }]);
        setDraft('');
      }}
    />
  );
}
