import type { Template } from './gallery';
import { MobileWallSurvey } from './mobile-wall-survey';
import { resetWallSurvey } from './wall-storage';

export default {
  name: 'Mobile wall survey',
  order: 245,
  fullWidth: true,
  selector:
    'MobileWallSurvey smartphone offline sync conflict merge pending changes fieldwork dry stone ' +
    'walls SyncSummary SyncStatus ConflictReview MobileNavigationStack Toast Notice',
  useWhen:
    'Record gaps in dry stone walls without a signal. Bring the signal back, retry a failed ' +
    'transfer and decide what happens where two people changed the same gap.',
  icon: 'M6 2h12v20H6z M6 10h5v4H6 M11 10h2 M15 14h3v-4 M6 14h12 M11 14l1 3 3-1',
  render: MobileWallSurvey,
  onReset: resetWallSurvey,
} satisfies Template;
