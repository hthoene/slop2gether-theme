import {
  PortfolioSection,
  SiteFooter,
  SiteHeader,
  Stack,
  StorySection,
  TextLink,
} from '@slop2gether/react';
import { HalfMoon, NightBus, SeedLibrary } from './quilt-studies';

const email = 'nell@ward.example';

function QuiltHeader() {
  return (
    <SiteHeader
      id="nell-ward"
      tabIndex={-1}
      brand={{
        href: '#nell-ward',
        label: (
          <Stack direction="row" gap="small">
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
              <path fill="currentColor" d="M0 0H15V15ZM30 30H15V15Z" />
              <path fill="#ed482b" d="M30 0V15H15ZM0 30V15H15Z" />
            </svg>
            Nell Ward
          </Stack>
        ),
      }}
      navigationLabel="Textile portfolio"
      links={[
        { href: '#night-bus', label: 'Making Night Bus' },
        { href: '#quilt-commissions', label: 'Commissions' },
      ]}
    />
  );
}

function WallQuilts() {
  return (
    <PortfolioSection
      headingAs="h3"
      heading="Wall quilts from worn clothes"
      intro={
        'Each quilt arrived at my Bristol studio as a bag of clothes and a story about the ' +
        'person who wore them.'
      }
      style={{ '--s2g-portfolio-size': '13rem', '--s2g-portfolio-gap': 'var(--s2g-space-6)' }}
      projects={[
        {
          id: 'half-moon',
          title: 'Half Moon',
          image: <HalfMoon />,
          weight: 0.75,
          details: 'Cotton shirts · 60\u00a0×\u00a080\u00a0cm',
        },
        {
          id: 'seed-library',
          title: 'Seed Library',
          image: <SeedLibrary />,
          weight: 0.75,
          details: 'Linen dresses · 90\u00a0×\u00a0120\u00a0cm',
        },
        {
          id: 'night-bus-quilt',
          title: 'Night Bus',
          image: <NightBus />,
          weight: 1.5,
          details: 'Denim and cotton twill · 180\u00a0×\u00a0120\u00a0cm',
        },
      ]}
    />
  );
}

function BusStory() {
  return (
    <StorySection
      id="night-bus"
      tabIndex={-1}
      headingAs="h3"
      heading="The yellow cross on Night Bus"
      image={<NightBus detail />}
      caption="Night Bus, detail. Two belt loops from a pair of yellow jeans mark the stop."
      style={{
        borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
        '--s2g-story-section-image-width': '50%',
      }}
    >
      <p style={{ textBox: 'trim-start cap alphabetic' }}>
        On the back of a bus ticket, two sisters drew the route their mum drove for twenty years.
        They marked one stop with a cross. That was where they’d wait to ride the last stretch home
        with her.
      </p>
      <p>
        Her work jeans gave me six shades of blue. I unpicked the back pockets to get a seventh. The
        denim underneath was so dark I could use it for the houses with the lights out.
      </p>
      <p>
        I pinned the red strip to the quilt and sent a photo. One sister rang straight back. “We
        waited before the bend.” I moved the cross two windows to the left and stitched it down.
      </p>
    </StorySection>
  );
}

export function PortfolioPage() {
  return (
    <div
      style={{
        maxInlineSize: '64rem',
        marginInline: 'auto',
        paddingInline: 'clamp(var(--s2g-space-3), 4%, var(--s2g-space-8))',
        background: 'var(--s2g-page)',
      }}
    >
      <QuiltHeader />
      <WallQuilts />
      <BusStory />
      <SiteFooter
        id="quilt-commissions"
        tabIndex={-1}
        navigationLabel="Quilt enquiries"
        groups={[]}
      >
        <Stack direction="row" justify="space-between" gap="large">
          <Stack gap="small">
            <strong>Commission a wall quilt</strong>
            <span>Send a photo of the clothes and the width of your wall.</span>
          </Stack>
          <TextLink href={'mailto:' + email} style={{ paddingBlock: 'var(--s2g-space-3)' }}>
            {email}
          </TextLink>
        </Stack>
      </SiteFooter>
    </div>
  );
}
