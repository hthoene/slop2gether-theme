import {
  EventSchedule,
  Hero,
  PersonProfile,
  ResponsiveGrid,
  Section,
  SiteFooter,
  SiteHeader,
  Stack,
  TextLink,
} from '@slop2gether/react';
import { Idris, Nell, Ruth } from './canal-portraits';
import { Kingfisher } from './kingfisher';

const day = {
  date: '2027-06-12',
  label: 'Saturday 12 June 2027',
  events: [
    {
      id: 'walk',
      start: '10:00',
      end: '10:45',
      venue: 'Lock gates',
      title: 'Find the fishing perch',
      details: 'Walk the reed beds with Ruth Bell. Look for low branches over clear water.',
    },
    {
      id: 'listening',
      start: '11:00',
      end: '11:30',
      venue: 'Pump house',
      title: 'The lock keeper’s tapes',
      details: 'Idris Lane plays field recordings of the same stretch of canal in 1974.',
    },
    {
      id: 'printing',
      start: '12:00',
      end: '15:30',
      venue: 'Print shed',
      title: 'Print a kingfisher',
      details: 'Print two cards with Nell Park in 20\u00a0minutes. Drop in by 15:10.',
    },
    {
      id: 'exchange',
      start: '15:30',
      end: '16:00',
      venue: 'Print shed',
      title: 'Postcard swap',
      details: 'Take a second proof off the drying line and trade it with another printer.',
    },
  ],
};

function LockHeader() {
  return (
    <SiteHeader
      id="mill-end"
      tabIndex={-1}
      brand={{
        href: '#mill-end',
        label: (
          <Stack direction="row" gap="small">
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
              <path
                fill="currentColor"
                d="M1 2l12 6 12-6v5l-12 6L1 7zm0 10 12 6 12-6v5l-12 6L1 17z"
              />
            </svg>
            Mill End Lock
          </Stack>
        ),
      }}
      navigationLabel="Print day"
      links={[
        { href: '#print-programme', label: 'Programme' },
        { href: '#print-hosts', label: 'Hosts' },
        { href: '#print-visit', label: 'Visit & travel' },
      ]}
    />
  );
}

function Hosts({ headingAs }: { headingAs: 'h2' | 'h4' }) {
  const nameHeading = headingAs === 'h2' ? 'h3' : 'h5';
  return (
    <Section id="print-hosts" tabIndex={-1} heading="Your hosts" headingAs={headingAs}>
      <ResponsiveGrid
        style={{ '--s2g-grid-min-width': '15rem', '--s2g-grid-gap': 'var(--s2g-space-6)' }}
      >
        <PersonProfile
          name="Ruth Bell"
          headingAs={nameHeading}
          jobTitle="Towpath guide"
          portrait={<Ruth />}
        >
          Ruth grew up above the lock office. She maps the perches kingfishers return to each
          spring.
        </PersonProfile>
        <PersonProfile
          name="Idris Lane"
          headingAs={nameHeading}
          jobTitle="Oral historian"
          portrait={<Idris />}
        >
          Idris rescued six reels of tape from the pump house, including the keeper’s dawn patrol.
        </PersonProfile>
        <PersonProfile
          name="Nell Park"
          headingAs={nameHeading}
          jobTitle="Printmaker"
          portrait={<Nell />}
        >
          Nell cut the postcard from Ruth’s sketches. The white flashes on the wing are bare paper.
        </PersonProfile>
      </ResponsiveGrid>
    </Section>
  );
}

function Visit({ headingAs }: { headingAs: 'h2' | 'h4' }) {
  return (
    <Section
      id="print-visit"
      tabIndex={-1}
      heading="Visit & travel"
      headingAs={headingAs}
      style={{ borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)' }}
    >
      <ResponsiveGrid
        style={{ '--s2g-grid-min-width': '19rem', '--s2g-grid-gap': 'var(--s2g-space-6)' }}
      >
        <Stack gap="small">
          <strong>Mill End Lock, Canal Lane, Norford</strong>
          <span>
            From Norford station, take the east exit and follow Canal Lane for 600&nbsp;m. Turn left
            before the bridge. The blue gate opens at 09:45.
          </span>
        </Stack>
        <Stack gap="small">
          <strong>Access & materials</strong>
          <span>
            The towpath walk is 800&nbsp;m on level gravel. Both buildings have step-free entry.
            There’s an accessible toilet in the pump house. Paper, ink and aprons are free.
          </span>
        </Stack>
      </ResponsiveGrid>
    </Section>
  );
}

export function EventWebsite({ embedded = false }: { embedded?: boolean }) {
  const headingAs = embedded ? 'h4' : 'h2';
  return (
    <div
      style={{
        maxWidth: '64rem',
        marginInline: 'auto',
        background: 'var(--s2g-page)',
        paddingInline: 'clamp(var(--s2g-space-3), 4%, var(--s2g-space-8))',
        overflowWrap: 'anywhere',
      }}
    >
      <LockHeader />
      <Hero
        heading="Kingfisher print day"
        headingAs={embedded ? 'h3' : 'h1'}
        description="Follow the towpath to a kingfisher’s perch, then print your own two-colour postcard at the lock."
        media={<Kingfisher />}
        actions={
          <ResponsiveGrid
            style={{
              width: 'min(100%, 28rem)',
              rowGap: 'var(--s2g-space-1)',
              '--s2g-grid-min-width': '11rem',
            }}
          >
            <strong>
              <time dateTime={day.date}>{day.label}</time>
            </strong>
            <strong>10:00–16:00 BST</strong>
            <span>Mill End Lock, Norford</span>
            <span>Free entry, no booking</span>
          </ResponsiveGrid>
        }
        style={{ paddingBlockStart: 'var(--s2g-space-8)' }}
      />
      <EventSchedule
        id="print-programme"
        tabIndex={-1}
        headingAs={headingAs}
        heading="Programme"
        days={[day]}
        style={{ '--s2g-section-padding': 'var(--s2g-space-8) 0 0' }}
      />
      <Hosts headingAs={headingAs} />
      <Visit headingAs={headingAs} />
      <SiteFooter navigationLabel="Print day contact" groups={[]}>
        <Stack direction="row" justify="space-between">
          <TextLink href="mailto:prints@millend.example">prints@millend.example</TextLink>
          <TextLink href="#mill-end">Back to top</TextLink>
        </Stack>
      </SiteFooter>
    </div>
  );
}
