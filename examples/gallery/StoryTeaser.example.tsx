import { Stack, StoryTeaser } from '@slop2gether/react';
import type { Example } from './gallery';
import { tallyArtStyles } from './tally-art-styles';
import { ExchangeClock } from './tally-clock';

const place = '#example-story-teaser';

function StoryTeaserDemo() {
  return (
    <Stack gap="large">
      <style>{tallyArtStyles}</style>
      <StoryTeaser
        rank="lead"
        headingAs="h3"
        title="1,904 letters keep Station Field free of charge"
        href={place}
        summary="The council drops its plan for £2.40 a day by 11 votes to 3."
        meta="By Dilys Marchbank"
        related={[{ href: `${place}-money`, title: 'Where the missing £61,000 may come from' }]}
      />
      <StoryTeaser
        rank="major"
        headingAs="h3"
        title="The Exchange clock goes again on Friday, four minutes fast as ever"
        href={place}
        summary="A retired gas fitter found the fault: three missing teeth."
        media={<ExchangeClock />}
      />
      <StoryTeaser
        headingAs="h3"
        title="The Ense has never been this low in June"
        href={place}
        summary="Farmers start taking turns with irrigation tonight."
      />
      <StoryTeaser
        rank="brief"
        headingAs="h3"
        title="Last bus from Crake Hill now leaves at 22.10"
        href={place}
      />
    </Stack>
  );
}

export default {
  group: 'Layout',
  render: StoryTeaserDemo,
  icon: 'M3 4h18v7H3z M3 15h14 M3 19h9',
} satisfies Example;
