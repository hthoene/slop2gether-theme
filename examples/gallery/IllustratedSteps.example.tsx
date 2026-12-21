import { IllustratedStep, IllustratedSteps, Section } from '@slop2gether/react';
import type { Example } from './gallery';

const thread = '#ba3518';
const ink = '#193b42';

const descriptions = {
  holes: 'Three holes on the fold, with the outer holes equally far from the ends.',
  start: 'Inside the booklet, the short tail points left and the needle exits the top hole.',
  finish: 'The long stitch spans all three holes with a loose end on either side.',
};

function Stitch({ stage }: { stage: keyof typeof descriptions }) {
  return (
    <svg viewBox="0 0 300 180" role="img" aria-label={descriptions[stage]}>
      <path fill={ink} d="M17 13H283V174H17Z" />
      <path fill="#28736b" d="M17 10H283V170H17Z" />
      <path fill="#aed4bb" d="M21 13H279V167H21Z" />
      <path fill="#c6a778" d="M26 9Q88 4 150 14Q212 4 274 9V164Q214 158 150 169Q86 158 26 164Z" />
      <path fill="#fffae7" d="M30 7Q94 1 150 14Q206 1 270 7V161Q206 155 150 167Q94 155 30 161Z" />
      <path fill="#f3e5c4" d="M30 7Q94 1 150 14V167Q94 155 30 161Z" />
      <path fill="#d9c49e" d="M133 11 150 14V167L139 165Z" />
      <path stroke="#876d53" d="M150 14V167" />
      {[35, 90, 145].map((y) => (
        <circle key={y} cx="150" cy={y} r="4" fill={ink} />
      ))}
      {stage === 'holes' ? (
        <g fill={ink} fontSize="16" fontWeight="600">
          <path
            stroke={ink}
            fill="none"
            d="M161 13h19m-9 0v22m-10 0h19M161 145h19m-9 0v20m-10 0h19"
          />
          <text x="186" y="30">
            2 cm
          </text>
          <text x="186" y="155">
            2 cm
          </text>
        </g>
      ) : (
        <g stroke={thread} fill="none" strokeWidth="4" strokeLinecap="round">
          <path d="M148 90C113 101 92 61 54 88" />
          {stage === 'start' ? (
            <path d="M150 35C245 3 171 76 189 91" />
          ) : (
            <path d="M150 35V145M152 90Q175 111 189 91" />
          )}
          <path stroke={ink} fill={ink} strokeWidth="1" d="M188 89Q185 92 190 93L244 54Z" />
        </g>
      )}
    </svg>
  );
}

function IllustratedStepsDemo() {
  return (
    <Section
      headingAs="h3"
      heading="Bind a pocket notebook"
      intro={
        <>
          For a three-hole stitch, gather four A5 sheets, an A5 cover, a cutting mat, an awl, a
          needle and 45&nbsp;cm of linen thread.
        </>
      }
      style={{
        '--s2g-section-max-width': '50rem',
        '--s2g-section-padding': 'var(--s2g-space-3) 0',
      }}
    >
      <IllustratedSteps>
        <IllustratedStep illustration={<Stitch stage="holes" />}>
          <h4>Pierce the fold</h4>
          <p>
            Fold each sheet in half and nest the pages inside the folded cover. Open the booklet on
            a cutting mat. Pierce all layers at the center of the fold and 2&nbsp;cm from each end.
          </p>
        </IllustratedStep>
        <IllustratedStep illustration={<Stitch stage="start" />}>
          <h4>Start in the middle</h4>
          <p>
            Thread the needle. Sew from the inside out through the middle hole, leaving a 7&nbsp;cm
            tail to the left. Come back in through the top hole.
          </p>
        </IllustratedStep>
        <IllustratedStep illustration={<Stitch stage="finish" />}>
          <h4>Make one long stitch</h4>
          <p>
            Skip the middle hole and sew out through the bottom one. Return through the middle, to
            the right of the long stitch. Avoid piercing the thread already there.
          </p>
        </IllustratedStep>
        <IllustratedStep>
          <h4>Tie the ends over the stitch</h4>
          <p>
            With one end on each side, pull gently along the fold until the thread lies flat. Tie
            right over left, then left over right. Trim both tails to 1&nbsp;cm.
          </p>
        </IllustratedStep>
      </IllustratedSteps>
    </Section>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: IllustratedStepsDemo,
  icon: 'M3 5l2-1v6M3 10h4M3 15a2 2 0 1 1 3 2l-3 3h4M11 5h10M11 9h6M11 15h10M11 19h6',
} satisfies Example;
