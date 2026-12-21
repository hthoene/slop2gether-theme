import { FaqSection } from '@slop2gether/react';
import type { Example } from './gallery';

function FaqSectionDemo() {
  return (
    <FaqSection
      heading="Pocket zine workshop"
      headingAs="h3"
      style={{ '--s2g-section-padding': 'var(--s2g-space-3) 0' }}
      items={[
        {
          id: 'materials',
          summary: 'What should I bring?',
          open: true,
          children: 'Bring a short poem or a few sketches. We supply A4 paper, pens and scissors.',
        },
        {
          id: 'layout',
          summary: 'Do I need to arrange all eight pages in the right order before the workshop?',
          children:
            'No. We’ll fold a blank sheet and number each page before we unfold it to make a template.',
        },
        {
          id: 'colour',
          summary: 'Can I print in colour?',
          children:
            'The studio copier prints in black and white. You can add colour by hand after printing.',
        },
        {
          id: 'copies',
          summary: 'How many copies can I take home?',
          children: 'You’ll leave with your original and five copies to swap or give away.',
        },
      ]}
    />
  );
}

export default {
  group: 'Layout',
  render: FaqSectionDemo,
  icon: 'M3 5h11 M17 4l2 2 2-2 M3 9h8 M3 14h11 M17 13l2 2 2-2 M3 19h8',
} satisfies Example;
