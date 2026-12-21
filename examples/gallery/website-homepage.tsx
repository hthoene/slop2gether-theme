import { useState } from 'react';
import {
  Hero,
  Section,
  SegmentedControl,
  SiteFooter,
  SiteHeader,
  Stack,
  TextLink,
} from '@slop2gether/react';
import { NorthPoint } from './north-point';

const studio = 'North Pier Print Room';
const address = 'Unit 4, 12 Press Lane, Brighton BN1 1AA';
const divider = 'var(--s2g-border-width) solid var(--s2g-border)';

function StudioHeader() {
  return (
    <SiteHeader
      id="print-room"
      tabIndex={-1}
      brand={{
        href: '#print-room',
        label: (
          <Stack direction="row" gap="small">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
              <path fill="#df472b" d="M4 16a12 12 0 0 1 24 0Z" />
              <path fill="currentColor" d="M0 19h32l-7 3H0Zm4 6h24l-7 3H4Z" />
            </svg>
            {studio}
          </Stack>
        ),
      }}
      navigationLabel="Print room"
      links={[
        { href: '#north-point', label: 'Featured print' },
        { href: '#linocut', label: 'Workshop' },
        { href: '#visit-studio', label: 'Visit us' },
      ]}
    />
  );
}

function FeaturedPrint() {
  const [ink, setInk] = useState('both');
  return (
    <Hero
      id="north-point"
      tabIndex={-1}
      headingAs="h3"
      heading="North Point in two inks"
      description={
        'We cut the sunset and the headland into separate lino blocks. ' +
        'Select red to see how little red it takes to light up the sea.'
      }
      actions={
        <SegmentedControl
          label="Inks on paper"
          value={ink}
          onValueChange={setInk}
          items={[
            { value: 'both', label: 'Both inks' },
            { value: 'red', label: 'Red' },
            { value: 'blue', label: 'Blue' },
          ]}
        />
      }
      media={<NorthPoint ink={ink} />}
      style={{
        '--s2g-hero-media-basis': '30rem',
        paddingBlock: 'var(--s2g-space-8)',
      }}
    />
  );
}

const calendar = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//North Pier Print Room//Workshops//EN',
  'BEGIN:VEVENT',
  'UID:linocut-20270306@northpier.example',
  'DTSTAMP:20261221T120000Z',
  'DTSTART:20270306T100000Z',
  'DTEND:20270306T120000Z',
  'SUMMARY:Coastal linocut workshop',
  'LOCATION:' + [studio, address].join(', ').replaceAll(',', '\\,'),
  'DESCRIPTION:Free drop-in. Bring a sketch of the coast.',
  'END:VEVENT',
  'END:VCALENDAR',
  '',
].join('\r\n');

function Workshop() {
  return (
    <Section
      id="linocut"
      tabIndex={-1}
      headingAs="h3"
      heading="Coastal linocut workshop"
      intro={
        'Bring a sketch of the coast. We’ll help you cut the skyline and print it over ' +
        'our sunset block. Take your two-colour proof home.'
      }
      style={{ '--s2g-section-max-width': '100%', borderBlockStart: divider }}
    >
      <Stack direction="row" justify="space-between" gap="large">
        <Stack direction="row" gap="large">
          <time dateTime="2027-03-06T10:00:00Z">
            <strong>Saturday 6 March 2027</strong>
            <br />
            10 am–noon
          </time>
          <div>
            <strong>Free drop-in</strong>
            <br />
            Tools, inks and paper provided
          </div>
        </Stack>
        <a
          className="s2g-button"
          data-variant="primary"
          style={{ textDecoration: 'none' }}
          href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar)}
          download="coastal-linocut.ics"
        >
          Add to calendar
        </a>
      </Stack>
    </Section>
  );
}

function VisitStudio() {
  return (
    <SiteFooter id="visit-studio" tabIndex={-1} navigationLabel="Studio contact" groups={[]}>
      <Stack direction="row" align="start" justify="space-between" gap="large">
        <Stack gap="small">
          <strong>Visit the print room</strong>
          <span style={{ textWrap: 'balance' }}>{address}</span>
          <span>Blue door beside the loading bay</span>
        </Stack>
        <Stack gap="small">
          <strong>Open studio</strong>
          <span>Tuesday–Friday, 10&nbsp;am–6&nbsp;pm</span>
          <span>Saturday, 10&nbsp;am–2&nbsp;pm</span>
        </Stack>
        <Stack gap="small" align="start">
          <strong>Get in touch</strong>
          <TextLink href="mailto:prints@northpier.example">prints@northpier.example</TextLink>
          <TextLink href="tel:+441632960042">+44 1632 960042</TextLink>
        </Stack>
      </Stack>
    </SiteFooter>
  );
}

export function WebsiteHomepage() {
  return (
    <div
      style={{
        background: 'var(--s2g-page)',
        paddingInline: 'clamp(var(--s2g-space-3), 4%, var(--s2g-space-8))',
        overflowWrap: 'anywhere',
      }}
    >
      <StudioHeader />
      <FeaturedPrint />
      <Workshop />
      <VisitStudio />
    </div>
  );
}
