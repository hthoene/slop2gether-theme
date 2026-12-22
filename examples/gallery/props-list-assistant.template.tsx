import type { Template } from './gallery';
import { PropsListAssistant } from './props-list-assistant';
import { resetDesk } from './salt-state';

export default {
  name: 'Props list with an assistant',
  order: 27,
  fullWidth: true,
  selector:
    'PropsListAssistant AssistantAnswer AssistantSteps AssistantActivity AssistantQuestion ' +
    'ActionApproval ChangeProposal MessageRevision SourceReference AI agent copilot chat theatre',
  useWhen:
    'Update the props list of a play from rehearsal reports together with an AI assistant. Check its ' +
    'sources, accept or reject each change and approve an order before it goes out.',
  icon: 'M3 4h9v16H3z M5.5 8h4 M5.5 12h4 M5.5 16h4 M15 4h6v9h-4l-2 2z M15 19h6',
  render: PropsListAssistant,
  onReset: resetDesk,
} satisfies Template;
