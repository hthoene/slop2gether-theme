import { useState } from 'react';
import { FeatureSection, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const ink = '#253e50';
const paper = '#fff6dd';
const thread = '#ce3823';

function Pamphlet() {
  return (
    <svg
      viewBox="0 0 360 180"
      role="img"
      aria-label="An open booklet with red thread knotted at the centre of the fold"
      stroke={ink}
      strokeLinejoin="round"
    >
      <g transform="translate(181 94) skewX(-12)">
        <path fill={ink} d="M-146-62Q-73-87 0-63Q71-87 146-62V71Q69 50 0 76Q-74 50-146 71Z" />
        {[6, 3, 0].map((y) => (
          <path
            key={y}
            transform={`translate(0 ${y})`}
            fill={paper}
            d="M-140-64Q-73-86 0-64Q73-86 140-64V57Q73 35 0 57Q-73 35-140 57Z"
          />
        ))}
        <path fill="#e6d9bb" stroke="none" d="M0-64Q10-68 25-70Q7-6 20 52L0 57Z" />
        <path d="M0-64V57" />
        <g fill={ink} stroke="none">
          <circle cx="-85" cy="-34" r="13" fill="#ec814d" />
          <path d="M-124 0L-104-15-93-11-60-35-43-15-21-9V2Q-72-9-124 0Z" />
          <path fill={paper} d="M-81-18L-60-35-48-20-58-24-64-20-64-26Z" />
          <path d="M-124 4Q-62-4-21 7L-101 5ZM-105 11L-75 9-57 12ZM-90 17L-76 15-61 17Z" />
          <path d="M42-37Q55-39 60-33Q64-42 78-43Q64-38 61-28Q54-35 42-37Z" />
        </g>
        <path d="M32-7Q76-16 116-6M32 0Q76-9 116 1M32 7Q76-2 116 8M32 14Q65 7 92 11" fill="none" />
        {[-48, -4, 40].map((y) => (
          <circle key={y} cy={y} r="3" />
        ))}
        <path
          d="M0-48V40M-2-6L2-2M-19 9Q-14-2 0-4Q8-7 12-20"
          stroke={thread}
          strokeWidth="3.5"
          fill="none"
        />
      </g>
    </svg>
  );
}

function SideStitch() {
  return (
    <svg
      viewBox="0 0 360 180"
      role="img"
      aria-label="Four loops of red thread wrap around the left edge of a stack of loose prints"
      stroke={ink}
      strokeLinejoin="round"
    >
      <g transform="translate(80 14) skewX(-14)">
        {[15, 12, 9, 6, 3, 0].map((y) => (
          <rect key={y} x={y / 3} y={y} width="232" height="132" fill={paper} />
        ))}
        <path d="M34 0V132" strokeDasharray="3 2" />
        <g transform="translate(74 12)" fill={ink}>
          <circle cx="87" cy="50" r="38" fill="#ec814d" stroke="none" />
          <path d="M0 104Q56 90 114 4" strokeWidth="2" fill="none" />
          <path d="M29 92Q4 77 19 52Q34 74 29 92Q58 84 78 100Q43 107 29 92Z" />
          <path d="M55 73Q36 63 45 21Q63 43 55 73Q95 58 110 74Q83 87 55 73Z" />
          <path d="M78 49Q65 28 79 4Q90 26 78 49Q113 32 133 45Q109 58 78 49Z" />
          <path d="M96 27Q100 0 132 0Q123 18 96 27Z" />
        </g>
        {[15, 49, 83, 117].map((y) => (
          <g key={y}>
            <circle cx="18" cy={y} r="3" />
            <path d={`M18 ${y}h-18l5 15`} fill="none" stroke={thread} strokeWidth="4" />
          </g>
        ))}
        <path d="M18 0V132L23 147" stroke={thread} strokeWidth="4" />
      </g>
    </svg>
  );
}

function FeatureSectionDemo() {
  const [illustrated, setIllustrated] = useState(true);
  return (
    <div className="field-demo">
      <label className="row">
        Show stitching diagrams
        <Switch
          checked={illustrated}
          onChange={(event) => setIllustrated(event.currentTarget.checked)}
        />
      </label>
      <FeatureSection
        heading="Choosing a binding"
        headingAs="h3"
        style={{ '--s2g-section-padding': 'var(--s2g-space-3) 0' }}
        items={[
          {
            id: 'pamphlet',
            name: 'Pamphlet stitch',
            description:
              'For a short zine, we nest the folded sheets and sew through the crease. ' +
              'The centre spread opens flat, so a drawing can run across both pages.',
            media: illustrated && <Pamphlet />,
          },
          {
            id: 'side',
            name: 'Japanese stab binding',
            description:
              'We can bind loose prints into an album without folding them. ' +
              'Leave a generous inner margin so the stitches clear the artwork.',
            media: illustrated && <SideStitch />,
          },
        ]}
      />
    </div>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: FeatureSectionDemo,
  icon: 'M3 5h9 M3 9h6 M16 5h5v4h-5z M3 15h9 M3 19h6 M16 15h5v4h-5z',
} satisfies Example;
