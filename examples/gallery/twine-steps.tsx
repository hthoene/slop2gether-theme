import type { ReactNode } from 'react';
import { Button, IllustratedStep, IllustratedSteps } from '@slop2gether/react';

type Watch = (start: number) => void;

function WatchButton({ from, label, time, watch }: WatchProps) {
  return (
    <Button onClick={() => watch(from)} aria-label={`Watch ${label} from ${time}`}>
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
        <path d="M4.7 3v10L12.4 8z" />
      </svg>
      Watch from {time}
    </Button>
  );
}

type WatchProps = { from: number; label: string; time: string; watch: Watch };

function Still({ name, alt }: { name: string; alt: string }) {
  return <img src={`twine/${name}.webp`} width={640} height={400} alt={alt} loading="lazy" />;
}

type Step = { from: number; time: string; heading: string; text: ReactNode; picture: ReactNode };

const steps: Step[] = [
  {
    from: 0,
    time: '0:00',
    heading: 'Tear two strips',
    text: (
      <p>
        Cut off the hem and the buttons first. Then snip 3 cm in from the edge and pull. A torn edge
        follows the weave, so the strip keeps the same width all the way. Leave one strip about 20
        cm shorter than the other.
      </p>
    ),
    picture: <Still name="tear" alt="A strip three centimetres wide tears off below the shirt." />,
  },
  {
    from: 12,
    time: '0:12',
    heading: 'Knot them together',
    text: (
      <p>
        Put both ends side by side and tie them as if they were one. Pull until the knot no longer
        gives. You can also slip it over a nail, which leaves you both hands.
      </p>
    ),
    picture: <Still name="knot" alt="A blue and a pale strip run through one loose knot." />,
  },
  {
    from: 20.7,
    time: '0:20',
    heading: 'Twist away, bring over',
    text: (
      <>
        <p>
          Twist the upper strip away from you until it wants to kink. Keep hold of it, bring it over
          the front and lay it below the other one. The strip that was below is now on top.
        </p>
        <p>
          Move your left thumb up after every turn. From here on it is only these two moves, about
          forty times for each metre.
        </p>
      </>
    ),
    picture: (
      <div className="twine-pair">
        <Still name="away" alt="A thumb rolls the upper strip upwards, away from the body." />
        <Still name="over" alt="The same strip now lies in front and below the other one." />
      </div>
    ),
  },
  {
    from: 43.1,
    time: '0:43',
    heading: 'Add a new strip',
    text: (
      <p>
        Start while the old strip still has a hand’s width left. Lay the new one beside it and twist
        both together. The stub that sticks out can be trimmed later. Because one strip was shorter
        from the start, the joins never meet.
      </p>
    ),
    picture: <Still name="join" alt="A rust-coloured strip lies beside the short blue end." />,
  },
  {
    from: 58.4,
    time: '0:58',
    heading: 'Finish and test',
    text: (
      <p>
        Tie the end with the whole cord and pull hard. If it stays round, it will hold a bean row
        through a wet August. Wind it up dry and hang it in the shed.
      </p>
    ),
    picture: (
      <Still name="coil" alt="The finished cord in rust and cream, wound into a flat coil." />
    ),
  },
];

export function Steps({ as: Heading, watch }: { as: 'h3' | 'h5'; watch: Watch }) {
  return (
    <IllustratedSteps>
      {steps.map(({ from, time, heading, text, picture }) => (
        <IllustratedStep key={from}>
          <Heading>{heading}</Heading>
          {text}
          <div className="twine-picture">{picture}</div>
          <WatchButton from={from} time={time} label={heading} watch={watch} />
        </IllustratedStep>
      ))}
    </IllustratedSteps>
  );
}

const troubles = [
  {
    from: 20.7,
    time: '0:20',
    heading: 'It springs open when you let go',
    text:
      'Both moves went the same way. The strip has to turn away from you and cross towards you. ' +
      'Undo it back to the knot and start slowly.',
  },
  {
    from: 35.3,
    time: '0:35',
    heading: 'One strip winds around the other',
    text:
      'One hand pulls harder. The loose strip then curls around the tight one and slips. Hold both ' +
      'at the same tension and twist each for the same time.',
  },
  {
    from: 46.4,
    time: '0:46',
    heading: 'It pulls apart at a join',
    text:
      'The two ends did not overlap far enough. Go back a hand’s width, lay in a longer piece and ' +
      'twist until the new strip carries on by itself.',
  },
];

export function Troubles({ as: Heading, watch }: { as: 'h3' | 'h5'; watch: Watch }) {
  return troubles.map(({ from, time, heading, text }) => (
    <div key={from} className="twine-trouble">
      <Heading>{heading}</Heading>
      <p>{text}</p>
      <WatchButton from={from} time={time} label="how it should look" watch={watch} />
    </div>
  ));
}
