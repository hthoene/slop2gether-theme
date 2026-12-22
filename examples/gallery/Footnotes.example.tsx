import { FootnoteReference, Footnotes, Prose } from '@slop2gether/react';
import type { Example } from './gallery';

const notes = [
  {
    id: 'ferry-bell-founder',
    content:
      'The harbour accounts name the founder as Ellis Crane and charge eleven shillings for ' +
      'carting the old bell to the yard.',
  },
  {
    id: 'ferry-bell-fog',
    content: (
      <>
        <p>Three strokes, a pause, then two. Skippers counted the pause to judge the distance.</p>
        <p>The pattern is painted inside the door of the ticket hut.</p>
      </>
    ),
  },
];

function FootnotesDemo() {
  return (
    <Footnotes notes={notes} headingAs="h3" style={{ '--s2g-footnotes-max-width': '40rem' }}>
      <Prose as="div" style={{ '--s2g-prose-max-width': '40rem', marginInline: 0 }}>
        <p>
          The bell at the ferry steps cracked in the frost of 1883 and was recast the next spring.
          <FootnoteReference note="ferry-bell-founder" /> It rang for every late boat until the
          electric horn arrived. On foggy mornings the ticket clerk still rings it by hand.
          <FootnoteReference note="ferry-bell-fog" />
        </p>
      </Prose>
    </Footnotes>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: FootnotesDemo,
  icon: 'M4 5h11 M4 10h9 M18 4v7m-2-5 2-2 M4 16h16 M4 20h12',
} satisfies Example;
