import {
  Heatmap,
  Hero,
  ResponsiveGrid,
  Section,
  SiteFooter,
  SiteHeader,
  Stack,
  TextLink,
} from '@slop2gether/react';
import { poolOccupancy } from './pool-occupancy';

function PoolHeader() {
  return (
    <SiteHeader
      id="reedbank"
      tabIndex={-1}
      brand={{
        href: '#reedbank',
        label: (
          <Stack direction="row" gap="small">
            <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                d="M1 14q3.5 4 7 0t7 0 7 0 7 0M1 20q3.5 4 7 0t7 0 7 0 7 0M7 10V4m6 6V0m6 10V6"
              />
            </svg>
            Reedbank Pool
          </Stack>
        ),
      }}
      navigationLabel="Plan a swim"
      links={[
        { href: '#reedbank-hours', label: 'Hours' },
        { href: '#reedbank-prices', label: 'Prices' },
        { href: '#reedbank-quiet', label: 'Quiet times' },
        { href: '#reedbank-travel', label: 'Directions' },
      ]}
    />
  );
}

function PoolPlan() {
  return (
    <svg
      viewBox="0 0 500 208"
      role="img"
      aria-label="Pool from the steps: open swim area, slow lane, then fast lane."
      fill="#073b4a"
      fontSize="24"
      fontWeight="600"
      textAnchor="middle"
    >
      <path fill="#8de0de" d="M0 0h500v208H0z" />
      <path fill="#b9ece2" d="M0 120h500v88H0z" />
      {['Fast lane', 'Slow lane'].map((label, index) => (
        <g key={label} transform={`translate(0 ${index * 60})`}>
          <path
            fill="none"
            stroke="#186d7d"
            strokeWidth="5"
            d="M36 16v28m0-14h125m303-14v28m0-14H339"
          />
          <text x="250" y="38">
            {label}
          </text>
          <path stroke="#fff9dc" strokeWidth="8" d="M0 60H500" />
          <path stroke="#da543e" strokeWidth="8" strokeDasharray="12 12" d="M4 60H500" />
        </g>
      ))}
      <path fill="#8de0de" d="M0 144H62v64H0z" />
      <path stroke="#186d7d" strokeWidth="3" d="M16 144v64m16-64v64m16-64v64" />
      <text x="250" y="173">
        Open swim
      </text>
      <path
        d="M392 156q9 8 18 0t18 0 18 0 18 0m-72 16q9 8 18 0t18 0 18 0 18 0"
        fill="none"
        stroke="#186d7d"
        strokeWidth="4"
      />
    </svg>
  );
}

const divider = 'var(--s2g-border-width) solid var(--s2g-border)';
const columns = { '--s2g-grid-min-width': '19rem', '--s2g-grid-gap': 'var(--s2g-space-8)' };

function RatesAndHours({ rows }: { rows: [string, string][] }) {
  return (
    <dl style={{ margin: 0 }}>
      {rows.map(([label, value]) => (
        <div
          key={label}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 'var(--s2g-space-2)',
            borderBlockStart: divider,
            paddingBlock: 'var(--s2g-space-2)',
          }}
        >
          <dt>{label}</dt>
          <dd style={{ margin: 0, whiteSpace: 'nowrap' }}>
            <strong>{value}</strong>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SwimDetails({ headingAs }: { headingAs: 'h2' | 'h4' }) {
  return (
    <ResponsiveGrid style={{ ...columns, rowGap: 0 }}>
      <Section id="reedbank-hours" tabIndex={-1} heading="Opening hours" headingAs={headingAs}>
        <Stack gap="small">
          <RatesAndHours
            rows={[
              ['Monday to Friday', '06:00–20:00'],
              ['Saturday', '07:00–19:00'],
              ['Sunday', '08:00–18:00'],
            ]}
          />
          <span>Last entry is 45 minutes before closing.</span>
        </Stack>
      </Section>
      <Section id="reedbank-prices" tabIndex={-1} heading="Entry prices" headingAs={headingAs}>
        <Stack gap="small">
          <RatesAndHours
            rows={[
              ['Adult (16+)', '£5.50'],
              ['Child (5–15)', '£2.75'],
              ['Under 5', 'Free'],
            ]}
          />
          <span>Bring a £1 coin for the locker. You get it back.</span>
        </Stack>
      </Section>
    </ResponsiveGrid>
  );
}

function QuietTimes({ headingAs }: { headingAs: 'h2' | 'h4' }) {
  return (
    <Section
      id="reedbank-quiet"
      tabIndex={-1}
      heading="Quiet times"
      headingAs={headingAs}
      intro={
        'In our sample week, the pool was at most 12% full at 10:00 on weekdays. ' +
        'At weekends, the quietest readings were at opening time on Saturday (12%) and Sunday (14%).'
      }
      style={{ borderBlock: divider }}
    >
      <Heatmap {...poolOccupancy} />
    </Section>
  );
}

function Directions({ headingAs }: { headingAs: 'h2' | 'h4' }) {
  return (
    <Section id="reedbank-travel" tabIndex={-1} heading="Directions" headingAs={headingAs}>
      <ResponsiveGrid style={columns}>
        <Stack gap="small">
          <strong>8&nbsp;Reedbank Walk, Fenwick Mere</strong>
          <span>
            Take bus&nbsp;6 from the station to Weir Bridge. Follow the towpath for 200&nbsp;m to
            the blue doors just before the boathouse.
          </span>
        </Stack>
        <Stack gap="small">
          <strong>Step-free access</strong>
          <span>
            The path from the stop is level. Two accessible parking spaces face the entrance. Ask at
            the desk for the pool hoist or directions to the accessible changing room.
          </span>
        </Stack>
      </ResponsiveGrid>
    </Section>
  );
}

export function ReedbankPool({ embedded = false }: { embedded?: boolean }) {
  const headingAs = embedded ? 'h4' : 'h2';
  const Content = embedded ? 'div' : 'main';
  return (
    <div
      style={{
        maxWidth: '60rem',
        marginInline: 'auto',
        paddingInline: 'clamp(var(--s2g-space-2), 4%, var(--s2g-space-8))',
        background: 'var(--s2g-page)',
        overflowWrap: 'anywhere',
      }}
    >
      <PoolHeader />
      <Content>
        <Hero
          heading="Public swimming"
          headingAs={embedded ? 'h3' : 'h1'}
          description={
            <>
              Two 25&nbsp;m lanes and an open swim area share the indoor pool all day. Pay per swim
              at the desk. No booking needed.
            </>
          }
          media={<PoolPlan />}
          style={{ paddingBlockStart: 'var(--s2g-space-8)' }}
        />
        <SwimDetails headingAs={headingAs} />
        <QuietTimes headingAs={headingAs} />
        <Directions headingAs={headingAs} />
      </Content>
      <SiteFooter navigationLabel="Pool enquiries" groups={[]}>
        <Stack direction="row" justify="space-between">
          <TextLink href="mailto:desk@reedbank.example">desk@reedbank.example</TextLink>
          <TextLink href="#reedbank">Back to top</TextLink>
        </Stack>
      </SiteFooter>
    </div>
  );
}
