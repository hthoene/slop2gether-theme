import { MilestoneTimeline, Section } from '@slop2gether/react';
import type { Example } from './gallery';

const ink = '#342317';
const paper = '#eed3a0';

function Globe() {
  return (
    <g fill={paper} stroke={ink}>
      <circle r="59" strokeWidth="2" />
      {Array.from({ length: 28 }, (_, i) => {
        const y = 4 * i - 54;
        const x = Math.sqrt(58 ** 2 - y ** 2);
        return (
          <path
            key={i}
            d={`M${-x} ${y}q${x} ${x * 0.26} ${2 * x} 0`}
            fill="none"
            strokeWidth={0.6 + i / 19}
          />
        );
      })}
      <path d="M-32 49A58 58 0 0 0 18-55Q75 32-32 49" fill={ink} />
    </g>
  );
}

function Rings({ divided, front }: { divided: boolean; front: boolean }) {
  const edges = [143, 83];
  return (
    <g transform={front ? 'scale(1 -1)' : undefined}>
      <path
        fill={paper}
        fillRule="evenodd"
        stroke={ink}
        strokeWidth="1.5"
        d={edges.map((r) => `M${-r} 0A${r} ${r * 0.31} 0 0 1 ${r} 0`).join(' ')}
      />
      {divided && (
        <path
          d="M-126 0A126 39 0 0 1 126 0M-116 0A116 36 0 0 1 116 0"
          fill={ink}
          fillRule="evenodd"
        />
      )}
      {Array.from({ length: 13 }, (_, i) => 87 + i * 4.3).map((r) =>
        divided && r > 118 && r < 125 ? null : (
          <path
            key={r}
            d={`M${-r} 0A${r} ${r * 0.31} 0 0 1 ${r} 0`}
            fill="none"
            stroke={ink}
            strokeWidth=".7"
          />
        ),
      )}
    </g>
  );
}

function Saturn({ divided = false }: { divided?: boolean }) {
  return (
    <svg
      role="img"
      aria-label={
        divided
          ? 'A narrow gap separates the outer ring from a wider inner ring.'
          : 'A single tilted ring passes in front of Saturn and behind it.'
      }
      viewBox="-160 -80 320 160"
    >
      <g transform="rotate(-17)">
        <Rings divided={divided} front={false} />
        <Globe />
        <Rings divided={divided} front />
      </g>
    </svg>
  );
}

function MilestoneTimelineDemo() {
  return (
    <Section
      headingAs="h3"
      heading="What Galileo saw beside Saturn"
      style={{ '--s2g-section-padding': 'var(--s2g-space-3) 0' }}
    >
      <MilestoneTimeline
        headingAs="h4"
        items={[
          {
            id: 'companions',
            dateTime: '1610',
            title: 'Three bodies in a row',
            description:
              'Galileo saw a small globe on either side of Saturn. He took the pair for moons.',
            image: (
              <svg
                role="img"
                aria-label="Two smaller discs flank a large one."
                viewBox="-160 -80 320 160"
              >
                <g transform="translate(-86 0) scale(.5)">
                  <Globe />
                </g>
                <g transform="translate(86 0) scale(.5)">
                  <Globe />
                </g>
                <Globe />
              </svg>
            ),
          },
          {
            id: 'disappearance',
            dateTime: '1612',
            title: 'Saturn stands alone',
            description: 'Two years later, Galileo looked again. Both companions had vanished.',
          },
          {
            id: 'ring',
            dateTime: '1659',
            title: 'One ring explains both views',
            description: (
              <>
                In <i>Systema Saturnium</i>, Christiaan Huygens described a thin, flat ring around
                Saturn. When its edge faced Earth, the ring all but disappeared.
              </>
            ),
            image: <Saturn />,
          },
          {
            id: 'division',
            dateTime: '1675',
            title: 'A dark line in the ring',
            description:
              'Giovanni Domenico Cassini spotted the gap we now call the Cassini Division. ' +
              'It separates the A and B rings.',
            image: <Saturn divided />,
          },
        ]}
      />
    </Section>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: MilestoneTimelineDemo,
  icon: 'M3 5h4 M11 5h10 M11 9h6 M3 15h4 M11 15h10 M11 19h6',
} satisfies Example;
