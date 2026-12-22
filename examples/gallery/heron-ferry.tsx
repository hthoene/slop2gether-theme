import { useState } from 'react';
import {
  Button,
  ConsentChoices,
  DescriptionList,
  ExternalContent,
  ResponsiveGrid,
  SiteFooter,
  Stack,
  TextLink,
  Typography,
  type ConsentValue,
} from '@slop2gether/react';
import { LandingMap } from './landing-map';

const storageKey = 's2g-gallery-heron-ferry-consent-v1';
const purposes = [
  {
    id: 'maps',
    label: 'Maps',
    description: 'Harrowmap receives your IP address and the area you view.',
  },
  {
    id: 'visits',
    label: 'Visit counts',
    description: 'One cookie for 30 days shows us which pages people open. Only we see it.',
  },
];

function readConsent(): ConsentValue {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (typeof saved !== 'object' || !saved) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, on]) => typeof on === 'boolean'));
  } catch {
    return {};
  }
}

function saveConsent(consent: ConsentValue) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(consent));
  } catch {
    // The choice still applies until the page is closed.
  }
}

function Crossings({ headingAs }: { headingAs: 'h2' | 'h4' }) {
  return (
    <ResponsiveGrid
      style={{ '--s2g-grid-min-width': '16rem', '--s2g-grid-gap': 'var(--s2g-space-8)' }}
    >
      <Stack gap="small">
        <Typography as={headingAs} variant="heading">
          Today’s boats
        </Typography>
        <DescriptionList
          compact
          items={[
            { id: 'saltholm', label: 'From Saltholm', value: '7:00–19:00, on the hour' },
            { id: 'wick', label: 'From Wick Quay', value: '7:30–19:30, at half past' },
          ]}
        />
        <span>The crossing takes 12 minutes. No boats in thick fog.</span>
      </Stack>
      <Stack gap="small">
        <Typography as={headingAs} variant="heading">
          Pay on board
        </Typography>
        <DescriptionList
          compact
          items={[
            { id: 'adult', label: 'Adult', value: '£3.20' },
            { id: 'child', label: 'Under 12', value: 'Free' },
            { id: 'bicycle', label: 'Bicycle', value: '£1.00' },
          ]}
        />
      </Stack>
    </ResponsiveGrid>
  );
}

export function HeronFerry({ embedded = false }: { embedded?: boolean }) {
  const [consent, setConsent] = useState(readConsent);
  const [open, setOpen] = useState(false);
  const [visit, setVisit] = useState(0);
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const headingAs = embedded ? 'h4' : 'h2';
  const Content = embedded ? 'div' : 'main';

  function change(next: ConsentValue) {
    setConsent(next);
    saveConsent(next);
    // Turning maps off also closes a map that was loaded once.
    if (next.maps === false) setVisit(visit + 1);
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        contain: embedded ? 'layout' : undefined,
        blockSize: embedded ? 'min(46rem, 85dvh)' : undefined,
        border: embedded ? 'var(--s2g-border-width) solid var(--s2g-border)' : undefined,
        background: 'var(--s2g-page)',
      }}
    >
      <ConsentChoices
        heading="Allow maps and visit counts?"
        headingAs={embedded ? 'h3' : 'h2'}
        purposes={purposes}
        value={consent}
        onValueChange={change}
        open={open}
        onOpenChange={setOpen}
        scroller={embedded ? scroller : undefined}
        settingsDescription={
          'Changes apply straight away. This device also remembers your answer, ' +
          'which the site needs to stop asking.'
        }
        style={{ '--s2g-consent-choices-width': '52rem' }}
      >
        <p>
          Harrowmap would receive your IP address. We would count which pages you open. Change this
          under Privacy choices at the end of any page.
        </p>
      </ConsentChoices>
      <div
        ref={setScroller}
        style={{ flex: 1, minBlockSize: 0, overflow: embedded ? 'auto' : undefined }}
      >
        <Stack
          gap="large"
          style={{
            maxInlineSize: '52rem',
            marginInline: 'auto',
            padding: 'var(--s2g-space-6) var(--s2g-space-4) 0',
          }}
        >
          <Content>
            <Stack gap="large">
              <Stack gap="small">
                <Typography as={embedded ? 'h3' : 'h1'} variant="title">
                  Heron Ferry
                </Typography>
                <span>On foot or by bicycle across the Arne, every day from March to October.</span>
              </Stack>
              <Crossings headingAs={headingAs} />
              <Stack gap="small">
                <Typography as={headingAs} variant="heading">
                  Find the landing
                </Typography>
                <span>
                  In Saltholm, follow Net Lane from the church down to the water. At Wick Quay,
                  board at the steps beside the crane.
                </span>
                <ExternalContent
                  key={visit}
                  label="Map of both landings"
                  provider="Harrowmap"
                  description="Harrowmap receives your IP address and the area you view."
                  allowed={consent.maps === true}
                  onAlwaysAllow={() => change({ ...consent, maps: true })}
                  style={{ '--s2g-external-content-ratio': '5 / 2' }}
                >
                  <LandingMap />
                </ExternalContent>
              </Stack>
            </Stack>
          </Content>
          <SiteFooter navigationLabel="Heron Ferry" groups={[]}>
            <Stack direction="row" justify="space-between">
              <TextLink href="mailto:crew@heronferry.example">crew@heronferry.example</TextLink>
              <Button onClick={() => setOpen(true)}>Privacy choices</Button>
            </Stack>
          </SiteFooter>
        </Stack>
      </div>
    </div>
  );
}
