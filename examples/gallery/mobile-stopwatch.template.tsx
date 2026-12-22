import type { Template } from './gallery';
import { MobileStopwatch } from './mobile-stopwatch';
import { resetRuns } from './run-history';

export default {
  name: 'Mobile stopwatch',
  order: 280,
  fullWidth: true,
  selector:
    'MobileStopwatch smartphone Bendline track training running timer split history compare runs ' +
    'LapTimes Button Dialog',
  useWhen:
    'Start a track session and tap Lap at each crossing. Compare each split with a lap target. ' +
    'Pause to save a run in this browser. Compare two runs by lap and total time, ' +
    'or open one to review its target or delete it.',
  onReset: resetRuns,
  icon: 'M9 2h6m-3 0v3m6 2 2-2M12 9v5l3 2M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  render: MobileStopwatch,
} satisfies Template;
