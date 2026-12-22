import { useState } from 'react';
import { FrontPage, Stack, StoryTeaser, Switch } from '@slop2gether/react';
import type { Example } from './gallery';
import { tallyArtStyles } from './tally-art-styles';
import { ConvoyDrawing } from './tally-convoy-art';
import { CornStreet } from './tally-street';

const place = '#example-front-page';

function FrontPageDemo() {
  const [picture, setPicture] = useState(true);
  return (
    <Stack gap="large">
      <style>{tallyArtStyles}</style>
      <label className="row">
        Picture for the lead
        <Switch checked={picture} onChange={(event) => setPicture(event.target.checked)} />
      </label>
      <FrontPage
        lead={
          <StoryTeaser
            rank="lead"
            headingAs="h3"
            title="We counted all 412 new street trees. 177 are dead"
            href={place}
            summary={
              'After ninety days of water a young tree is on its own, unless someone has a ' +
              'watering can.'
            }
            media={picture ? <CornStreet /> : undefined}
          />
        }
        second={[
          <StoryTeaser
            key="convoy"
            rank="major"
            headingAs="h3"
            title="214 tonnes cross Marrowby at walking pace"
            href={place}
            media={<ConvoyDrawing close />}
          />,
          <StoryTeaser
            key="river"
            headingAs="h3"
            title="The Ense has never been this low in June"
            href={place}
            summary="The gauge at Mill Weir is 25 centimetres below the usual level."
          />,
        ]}
        more={[
          <StoryTeaser
            key="cricket"
            rank="major"
            headingAs="h3"
            title="Marrowby are all out for 31, and win"
            href={place}
            summary="Noor Haddix, seventeen, took six wickets for nine runs."
            style={{ '--s2g-front-page-share': 2 }}
          />,
          <StoryTeaser
            key="library"
            headingAs="h3"
            title="Library opens on Sundays from July, without heating"
            href={place}
          />,
        ]}
      />
    </Stack>
  );
}

export default {
  group: 'Layout',
  fullWidth: true,
  render: FrontPageDemo,
  icon: 'M3 3h11v11H3z M17 3h4 M17 7h4 M17 11h4 M3 18h5 M11 18h10 M3 21h5 M11 21h6',
} satisfies Example;
