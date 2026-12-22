import { useState } from 'react';
import {
  DescriptionList,
  Hero,
  IllustratedStep,
  IllustratedSteps,
  Section,
  SegmentedControl,
  SiteFooter,
  SiteHeader,
  Stack,
  TextLink,
} from '@slop2gether/react';

function TomatoPrint() {
  return (
    <svg viewBox="0 0 460 260" aria-hidden="true">
      <path
        fill="#e83920"
        d="M75 48C4 70 7 172 63 210c35 24 68 20 90 14 82 22 161-87 102-151Q219 26 156 45
        C120 30 96 37 75 48Z"
      />
      <path
        fill="#b92319"
        d="M64 74Q5 168 106 209 23 196 31 122q4-29 33-48m146-11q90 73-25 144 64-71 25-144"
      />
      <path fill="#fff1c1" d="M65 105q13-49 57-45-34 11-57 45m-8 9 5-6-4 14-4 1Z" />
      <path
        fill="#366436"
        d="M150 47Q134 11 109 11l-2 9q28 4 33 31-37-23-76-10 42 0 59 17Q90 62 83 92
        q33-28 60-25-3 20 17 41-6-29-2-42 32-1 54 19-9-24-40-31l53-20q-35-3-63 11l22-34Z"
      />
      <g transform="translate(296 146) rotate(-17)">
        <ellipse rx="128" ry="98" cy="8" fill="#ad271c" />
        <ellipse rx="130" ry="94" fill="#fc5b36" stroke="#dc301c" strokeWidth="5" />
        <ellipse rx="117" ry="84" fill="none" stroke="#ffac69" strokeWidth="4" />
        <g transform="scale(1 .72)">
          {[0, 72, 144, 216, 288].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path fill="#c52a19" d="M-50-85Q-3-121 50-85Q52-59 8-35Q-18-22-50-85" />
              <path fill="#ffb16b" d="M-18-12Q-10-47-28-63Q0-84 26-61L16-13 0 12Z" />
              {[-32, -14, 6, 25, 42].map((tilt, index) => (
                <ellipse
                  key={tilt}
                  transform={`translate(${index * 15 - 30} ${-82 + (index - 2) ** 2 * 4}) rotate(${tilt})`}
                  rx="4"
                  ry="8"
                  fill="#ffe59c"
                />
              ))}
            </g>
          ))}
          <circle r="26" fill="#ffe59c" />
        </g>
      </g>
    </svg>
  );
}

function quantities(servings: number) {
  const measure = (amount: number, unit: string) => `${amount * servings}\u00a0${unit}`;
  return {
    tomatoes: measure(200, 'g'),
    salt: measure(1, 'g'),
    bread: measure(75, 'g'),
    vinegar: measure(5, 'ml'),
    oil: measure(15, 'ml'),
    capers: measure(10, 'g'),
    basil: measure(6, 'leaves'),
  };
}

type Amounts = ReturnType<typeof quantities>;

function Ingredients({ amounts }: { amounts: Amounts }) {
  return (
    <DescriptionList
      compact
      items={[
        { id: 'tomatoes', label: 'Ripe tomatoes', value: amounts.tomatoes },
        { id: 'salt', label: 'Fine sea salt', value: amounts.salt },
        { id: 'bread', label: 'Day-old sourdough', value: amounts.bread },
        { id: 'vinegar', label: 'Red wine vinegar', value: amounts.vinegar },
        { id: 'oil', label: 'Olive oil', value: amounts.oil },
        { id: 'capers', label: 'Drained capers', value: amounts.capers },
        { id: 'basil', label: 'Fresh basil', value: amounts.basil },
      ]}
    />
  );
}

function Method({ amounts, title: Title }: { amounts: Amounts; title: 'h3' | 'h5' }) {
  return (
    <IllustratedSteps>
      <IllustratedStep>
        <Title>Catch the tomato juice</Title>
        <p>
          Cut {amounts.tomatoes} tomatoes into wedges over a large bowl. Toss with {amounts.salt}{' '}
          salt and leave in a sieve over the bowl while you toast the bread.
        </p>
      </IllustratedStep>
      <IllustratedStep>
        <Title>Toast the sourdough</Title>
        <p>
          Tear {amounts.bread} sourdough into bite-sized pieces. Toss in a wide, dry frying pan over
          medium heat for 5&nbsp;minutes until the edges are golden. Work in batches if crowded.
        </p>
      </IllustratedStep>
      <IllustratedStep>
        <Title>Dress the bread</Title>
        <p>
          Whisk {amounts.vinegar} red wine vinegar and {amounts.oil} olive oil into the tomato
          juice. Stir in {amounts.capers} capers. Fold in the bread and tomatoes.
        </p>
      </IllustratedStep>
      <IllustratedStep>
        <Title>Let it soak</Title>
        <p>
          Rest for 10&nbsp;minutes. Once the bread is juicy inside but still crisp at the edges,
          tear {amounts.basil} of basil over the salad and serve.
        </p>
      </IllustratedStep>
    </IllustratedSteps>
  );
}

const layout = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  columnGap: 'var(--s2g-space-10)',
  borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
} as const;

export function MagazineRecipe({ embedded = false }: { embedded?: boolean }) {
  const [servings, setServings] = useState('2');
  const amounts = quantities(Number(servings));
  const Content = embedded ? 'div' : 'main';
  const headingAs = embedded ? 'h4' : 'h2';

  return (
    <div
      style={{
        maxWidth: '60rem',
        marginInline: 'auto',
        paddingInline: 'clamp(var(--s2g-space-2), 4%, var(--s2g-space-8))',
        background: 'var(--s2g-page)',
      }}
    >
      <SiteHeader
        id="vine-and-crumb"
        tabIndex={-1}
        brand={{ label: 'Vine & Crumb', href: '#vine-and-crumb' }}
        navigationLabel="Recipe"
        links={[
          { href: '#panzanella-ingredients', label: 'Ingredients' },
          { href: '#panzanella-method', label: 'Method' },
        ]}
      />
      <Content>
        <Hero
          heading="Tomato & caper panzanella"
          headingAs={embedded ? 'h3' : 'h1'}
          description="Save every drop of juice from the tomatoes. It makes the dressing for this Tuscan bread salad."
          actions={
            <Stack gap="small">
              <strong>25&nbsp;min total</strong>
              <Stack direction="row">
                <span>Prep 10&nbsp;min</span>
                <span>Cook 5&nbsp;min</span>
                <span>Rest 10&nbsp;min</span>
              </Stack>
            </Stack>
          }
          media={<TomatoPrint />}
          style={{ paddingBlock: 'var(--s2g-space-8)' }}
        />
        <div style={layout}>
          <Section
            id="panzanella-ingredients"
            tabIndex={-1}
            heading="Ingredients"
            headingAs={headingAs}
            style={{ flex: '1 1 17rem', paddingBlockEnd: 0 }}
          >
            <Stack>
              <Stack direction="row" justify="space-between">
                <strong>Servings</strong>
                <SegmentedControl
                  label="Servings"
                  value={servings}
                  onValueChange={setServings}
                  items={['1', '2', '3', '4'].map((value) => ({ value, label: value }))}
                />
              </Stack>
              <Ingredients amounts={amounts} />
            </Stack>
          </Section>
          <Section
            id="panzanella-method"
            tabIndex={-1}
            heading="Method"
            headingAs={headingAs}
            style={{ flex: '2 1 24rem' }}
          >
            <Method amounts={amounts} title={embedded ? 'h5' : 'h3'} />
          </Section>
        </div>
      </Content>
      <SiteFooter navigationLabel="Magazine" groups={[]}>
        <Stack direction="row" justify="space-between">
          <span>Vine &amp; Crumb · The August issue</span>
          <TextLink href="#vine-and-crumb">Back to top</TextLink>
        </Stack>
      </SiteFooter>
    </div>
  );
}
