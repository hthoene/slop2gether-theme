import { ArticleHeader } from '@slop2gether/react';
import type { Example } from './gallery';

function ArticleHeaderDemo() {
  return (
    <ArticleHeader
      heading="On Gull Island, the post runs at low tide"
      headingAs="h3"
      intro={
        'I joined Nell Ward on her morning round. We had 38 letters, a box of violin strings ' +
        'and 47 minutes before the sea covered the causeway.'
      }
      byline="By Tessa Reed"
      dateTime="2026-11-12"
      dateLabel="12 November 2026"
    />
  );
}

export default {
  group: 'Layout',
  fullWidth: true,
  render: ArticleHeaderDemo,
  icon: 'M3 4h18v5H3z M3 13h18 M3 17h13 M3 21h5 M12 21h5',
} satisfies Example;
