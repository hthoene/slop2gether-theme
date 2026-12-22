import type { Template } from './gallery';
import { SettingsPage } from './settings-page';

export default {
  name: 'Workspace settings',
  order: 40,
  fullWidth: true,
  selector: 'SettingsPage Tabs SettingRow Disclosure DescriptionList FormSaveBar Profile Alerts',
  useWhen:
    'Review and revert individual changes across both tabs. ' +
    'Undo discard is available until your next edit. Saves last until reset or reload.',
  icon: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10 M7 4h4v4H7z M13 10h4v4h-4z M7 16h4v4H7z',
  render: SettingsPage,
} satisfies Template;
