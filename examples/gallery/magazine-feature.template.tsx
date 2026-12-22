import type { Template } from './gallery';
import { MagazineFeature } from './magazine-feature';

export default {
  name: 'Magazine feature',
  order: 80,
  fullWidth: true,
  selector:
    'MagazineFeature ArticleHeader Prose Figure Quotation RelatedReading website reportage photography',
  useWhen: 'Read how Apollo 8 captured Earthrise on two rolls of film and hear the crew on tape.',
  icon: 'M3 4h18v16H3z M6 8h5 M6 11h4 M14 7h4v5h-4z M6 16h12',
  render: () => <MagazineFeature embedded />,
} satisfies Template;
