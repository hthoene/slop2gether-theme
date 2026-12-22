import type { Template } from './gallery';
import { MultiStepForm } from './multi-step-form';

export default {
  name: 'Multi-step form',
  order: 380,
  fullWidth: true,
  selector:
    'MultiStepForm FormSteps ErrorSummary ResponsiveGrid FormField TextField Select Textarea ' +
    'Card DescriptionList wizard',
  useWhen:
    'Try Next with empty fields to see errors. Review and edit your workshop registration before submitting locally.',
  icon: 'M6 3h12v18H6z M9 7h6 M9 11h6 M9 15l2 2 4-4',
  render: MultiStepForm,
} satisfies Template;
