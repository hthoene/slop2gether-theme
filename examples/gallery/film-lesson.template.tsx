import type { Template } from './gallery';
import { TwineLesson } from './twine-lesson';

export default {
  name: 'Film lesson',
  order: 97,
  fullWidth: true,
  selector:
    'TwineLesson VideoPlayer Transcript IllustratedSteps SiteHeader ArticleHeader SegmentedControl ' +
    'DataTable SiteFooter video tutorial how-to captions subtitles chapters craft cord website',
  useWhen:
    'Teach a manual skill with a captioned film, a transcript beside it and steps that work on their ' +
    'own. Each step starts the film at the right moment.',
  icon: 'M2 4h13v10H2z M7 6.5v5l4-2.5z M18 5h4 M18 9h4 M18 13h4 M2 18h20',
  render: () => <TwineLesson embedded />,
} satisfies Template;
