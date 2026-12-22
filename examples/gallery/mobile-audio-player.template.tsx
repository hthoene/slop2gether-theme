import type { Template } from './gallery';
import { MobileAudioPlayer } from './mobile-audio-player';

export default {
  name: 'Mobile audio player',
  order: 360,
  fullWidth: true,
  selector:
    'MobileAudioPlayer MiniPlayer PlaybackQueue BottomNavigation FileInput local recordings music',
  useWhen: 'Open local recordings, bookmark moments, loop passages and arrange what plays next.',
  icon: 'M6 2h12v20H6z M10 7v8l5-4z M10 19h4',
  render: MobileAudioPlayer,
} satisfies Template;
