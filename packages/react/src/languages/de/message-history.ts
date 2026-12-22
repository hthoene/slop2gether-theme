import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const MessageHistory: ComponentTexts['MessageHistory'] = {
  quoteLabel: ({ sender, text }) => `Ursprüngliche Nachricht von ${sender} anzeigen: ${text}`,
  replyLabel: ({ sender }) => `${sender} antworten`,
  unreadLabel: (count) => `${number(count)} ungelesen`,
  firstUnreadLabel: 'Zur ersten ungelesenen Nachricht',
  latestLabel: 'Neueste',
};
