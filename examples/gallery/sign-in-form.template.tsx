import type { Template } from './gallery';
import { SignInFormDemo } from './sign-in-form';

export default {
  name: 'Sign-in form',
  order: 400,
  selector:
    'SignInForm FormField TextField PasswordField Button Notice Stack login log in email loading error',
  useWhen:
    'Local demo only. Sign in with the sample details or change one to see an error. Never enter real credentials.',
  icon: 'M14 4h6v16h-6 M3 12h12 M10 7l5 5-5 5',
  render: SignInFormDemo,
} satisfies Template;
