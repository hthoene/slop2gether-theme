import {
  ArticleHeader,
  Figure,
  Prose,
  Quotation,
  RelatedReading,
  Stack,
  Typography,
} from '@slop2gether/react';

const recording = 'https://www.nasa.gov/podcasts/curious-universe/only-on-earth/';
const reconstruction = 'https://science.nasa.gov/svs/earthrise-the-45th-anniversary/';
const space = 'clamp(var(--s2g-space-4), 4%, var(--s2g-space-8))';
const measure = '40rem';

function Masthead() {
  return (
    <Stack
      direction="row"
      justify="space-between"
      gap="small"
      style={{
        paddingBlockEnd: 'var(--s2g-space-3)',
        borderBlockEnd: 'var(--s2g-border-width) solid var(--s2g-border)',
      }}
    >
      <Typography as="span" variant="heading">
        Contact Sheet
      </Typography>
      <span>Photography journal · No. 08</span>
    </Stack>
  );
}

function Opening({ headingAs }: { headingAs: 'h1' | 'h3' }) {
  return (
    <Stack direction="row" align="start" style={{ gap: space }}>
      <ArticleHeader
        headingAs={headingAs}
        heading="Earthrise, a minute earlier"
        intro={
          'Before the blue of Earth made it onto film, Bill Anders caught the planet ' +
          'in black and white. The gap between two photographs tells the story of a scramble ' +
          'inside Apollo\u00a08.'
        }
        byline="By the Contact Sheet editors"
        dateTime="2026-12-21"
        dateLabel="21 December 2026"
        style={{
          flex: '1 1 21rem',
          '--s2g-article-header-max-width': '100%',
          '--s2g-article-header-title-size': 'clamp(2rem, 14cqi, 4rem)',
        }}
      />
      <Figure
        caption="The first color exposure, taken on Christmas Eve 1968."
        credit="Bill Anders / NASA · AS08-14-2383"
        style={{ flex: '1.3 1 24rem', marginBlockStart: 'var(--s2g-space-2)' }}
      >
        <img
          src="earthrise/apollo8.jpg"
          width="1041"
          height="1000"
          style={{ aspectRatio: '4 / 3', objectFit: 'cover' }}
          alt="A blue and white Earth hangs in black space above a sloping gray lunar horizon."
        />
      </Figure>
    </Stack>
  );
}

function Story({ subheading }: { subheading: 'h2' | 'h4' }) {
  return (
    <Prose as="div" style={{ maxInlineSize: measure }}>
      <p>
        On the cabin tape you can hear the instant Bill Anders spots Earth.{' '}
        <Quotation inline cite={recording}>
          Oh my god, look at that picture over there!
        </Quotation>{' '}
        He has a camera in his hands, a long lens on it and the wrong film.
      </p>
      <p>
        Apollo&nbsp;8 is coming around the far side of the Moon for the fourth time. Frank Borman
        starts to roll the spacecraft. At the right window, where Anders has been photographing the
        ground, a sliver of Earth slips into view. He gets one shot off.
      </p>
      <Figure
        style={{ marginBlock: 'var(--s2g-space-6)' }}
        caption="In the first exposure, the lunar ridge still cuts across the bottom of Earth."
        credit="Bill Anders / NASA · AS08-13-2329"
      >
        <img
          src="earthrise/first-frame.jpg"
          width="720"
          height="480"
          loading="lazy"
          alt="In monochrome, a swirl of clouds appears to rest on a ridge of cratered rock."
        />
      </Figure>
      <Quotation
        cite={recording}
        attribution="Bill Anders to Jim Lovell, aboard Apollo&nbsp;8"
        style={{ '--s2g-quotation-size': 'clamp(1.375rem, 5cqi, 2rem)' }}
      >
        “You got a color film, Jim? Hand me a roll of color! Quick! Quick!”
      </Quotation>
      <p>
        Listen to how fast he repeats that last word. The spacecraft is still turning. By the time
        Anders can shoot in color, Earth has slipped out of his side window. Lovell can see it
        through the hatch. Anders moves the camera and makes two more exposures.
      </p>
      <p>
        In the first of those, the one at the top of this page, there’s room to fit another Earth in
        the black between the planet and the Moon. It took about a minute to open up that gap.
      </p>
      <Reconstruction headingAs={subheading} />
    </Prose>
  );
}

function Reconstruction({ headingAs: Heading }: { headingAs: 'h2' | 'h4' }) {
  return (
    <>
      <Heading>The camera nobody had to touch</Heading>
      <p>
        How do we know which window Anders used? A second camera was pointing straight down. Every
        twenty seconds it took a picture of the Moon. While the men hunted for film, it kept a
        record of the roll in a sequence of crater rims.
      </p>
      <p>
        Decades later, NASA’s visualization team matched those rims to a map made by the Lunar
        Reconnaissance Orbiter. They could turn a model of Apollo&nbsp;8 until the ground lined up
        in each frame, then look out through all five windows. Only one offered a view of Earth at
        the instant of the first exposure. It was the window by Anders’s right shoulder.
      </p>
      <p>
        The photographs that finally put us in the cabin with Anders are the ones in which you can’t
        see Earth at all.
      </p>
    </>
  );
}

export function MagazineFeature({ embedded = false }: { embedded?: boolean }) {
  const subheading = embedded ? 'h4' : 'h2';
  return (
    <article style={{ background: 'var(--s2g-page)', padding: space }}>
      <Stack style={{ maxInlineSize: '64rem', marginInline: 'auto', gap: 'var(--s2g-space-8)' }}>
        <Masthead />
        <Opening headingAs={embedded ? 'h3' : 'h1'} />
        <Story subheading={subheading} />
        <RelatedReading
          heading="From the NASA archives"
          headingAs={subheading}
          style={{ maxInlineSize: measure, '--s2g-section-padding': '0' }}
          items={[
            {
              title: 'Hear the crew on the cabin tape',
              href: recording,
              summary: 'The opening of Only on Earth pairs the recording with a transcript.',
            },
            {
              title: 'Watch Earth rise through the windows of Apollo 8',
              href: reconstruction,
              summary:
                'NASA’s reconstruction follows the roll in real time alongside the photographs.',
            },
          ]}
        />
      </Stack>
    </article>
  );
}
