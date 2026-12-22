import type { Template } from './gallery';
import { TeamInvitationsDemo } from './team-invitations';

export default {
  name: 'Team invitations',
  order: 410,
  selector: 'TeamInvitations TagInput FormField Select Button Notice Stack invite members paste',
  useWhen: 'Invite teammates by email with a shared role. This local demo sends no email.',
  icon: 'M15 20v-2a6 6 0 0 0-12 0v2 M9 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M16 9h6 M19 6v6',
  render: TeamInvitationsDemo,
} satisfies Template;
