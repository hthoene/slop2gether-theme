import { useState } from 'react';
import { MessageReactions, Stack, type MessageReaction } from '@slop2gether/react';
import { heart, reactionOptions, thumbsUp } from './chat-reactions';
import type { Example } from './gallery';

function SoundCheck() {
  const [value, setValue] = useState<MessageReaction[]>([
    { ...thumbsUp, count: 3, selected: true },
    { ...heart, count: 1 },
  ]);
  return (
    <Stack gap="small">
      <strong>Kit · 18:07</strong>
      <span>Line three is clear. Ready for the horns.</span>
      <MessageReactions
        label="React to Kit at 18:07"
        value={value}
        options={reactionOptions}
        onChange={setValue}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: SoundCheck,
  icon: 'M21 12a9 9 0 1 1-9-9M8 14q4 5 8 0M9 10h.01M15 10h.01M19 2v6m-3-3h6',
} satisfies Example;
