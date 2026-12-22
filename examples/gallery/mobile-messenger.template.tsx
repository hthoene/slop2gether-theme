import type { Template } from './gallery';
import { MobileMessenger } from './mobile-messenger';

export default {
  name: 'Mobile messenger',
  order: 260,
  selector:
    'MobileMessenger smartphone conversations chat messages unread drafts attachments quotes mentions ' +
    'ContactPicker MobileAppBar MobileSearch SegmentedControl Avatar MessageHistory MessageReactions ' +
    'MessageComposer AttachmentPreview AudioAttachment AudioWaveform VoiceRecorder Poll ' +
    'Typography Dialog FormField TextField',
  useWhen:
    'Vote in River stage or choose New poll in any group. Start a direct or group chat. ' +
    'Record a voice message with your microphone, ' +
    'listen back and attach it before sending. You can also attach an audio file. ' +
    'Search for “piano” or type @. ' +
    'Reply with the curved arrow and tap a quote to revisit it. ' +
    'Tap a reaction to toggle it or the smiley to choose an emoji. Tap a photo to enlarge it. ' +
    'Messages, votes, reactions and files stay on this page until reset or reload.',
  icon: 'M6 2h12v20H6z M3 6h12v8H8l-5 3z M9 18h6l6 3V10',
  render: MobileMessenger,
} satisfies Template;
