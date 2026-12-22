import type { HistoryMessage, MessageReaction } from '@slop2gether/react';

export const thumbsUp = { emoji: '👍', label: 'Thumbs up' };
export const heart = { emoji: '❤️', label: 'Love' };
export const applause = { emoji: '👏', label: 'Applause' };

export const reactionOptions = [
  thumbsUp,
  heart,
  applause,
  { emoji: '😂', label: 'Laughing' },
  { emoji: '👀', label: 'Eyes' },
  { emoji: '🎉', label: 'Celebrate' },
];

export function reactTo<T extends HistoryMessage>(
  messages: T[],
  id: string,
  reactions: MessageReaction[],
) {
  return messages.map((message) => (message.id === id ? { ...message, reactions } : message));
}
