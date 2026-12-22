import type { Template } from './gallery';
import { MobileWeather } from './mobile-weather';

export default {
  name: 'Mobile weather',
  order: 300,
  fullWidth: true,
  selector:
    'MobileWeather smartphone Gullmere Bay weekly forecast rain wind temperature sunrise sunset ' +
    'HourlyForecast SegmentedControl Stack Typography',
  useWhen:
    'Compare daylight, rain chances and wind for seven coastal walks. ' +
    'Choose a walk to see the hourly forecast from its start time.',
  icon: 'M12 3v2M4 6l2 2M2 13h2M20 6l-2 2M7 13a5 5 0 0 1 10-1 M7 20a3 3 0 0 1 0-6 5 5 0 0 1 10 0 3 3 0 0 1 0 6Z',
  render: MobileWeather,
} satisfies Template;
