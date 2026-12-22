import { FootnoteReference } from '@slop2gether/react';
import { CordLength, JambSection } from './sash-drawings';
import { Drawing, Heading } from './sash-text';

export const freeNotes = [
  {
    id: 'sash-free-note-soap',
    content:
      'A plain white candle works as well. Avoid spray oil. It darkens the pine and holds grit, ' +
      'and new paint will not stick to it.',
  },
  {
    id: 'sash-free-note-coin',
    content:
      'We use a two-pence piece at the bottom and a folded postcard at the top. The staff bead ' +
      'is allowed to lean by that much.',
  },
];

export function FreeSash() {
  return (
    <>
      <p>
        Push up on the meeting rail with both palms. If nothing gives, it is paint. If the sash
        starts and then binds, it is the runs. Never lever against the glazing bars.
      </p>
      <Heading id="sash-free-paint" />
      <p>
        Each coat of paint bridges the gap between sash and bead. Paint from before the 1970s may
        contain lead, so cut it and scrape it damp. Do not sand it dry or burn it off.
      </p>
      <Drawing caption="Seen from above. The first cut frees the lower sash, the second the upper.">
        <JambSection paint />
      </Drawing>
      <ol>
        <li>Mist the joint with water and lay a sheet of polythene on the sill.</li>
        <li>
          Draw a sharp knife down between the staff bead and the lower sash, on both sides. Hold the
          blade against the sash so a slip marks the bead, which is cheap to replace.
        </li>
        <li>Cut along the sill and between the two meeting rails. Slide the catch open first.</li>
        <li>
          Tap a wide filling knife into the cut and rock it. Work up the stile a hand’s width at a
          time until the sash moves.
        </li>
        <li>
          For the upper sash, make the second cut along the parting bead. Then repeat from outside,
          where it is usually painted in from the street.
        </li>
      </ol>
      <Heading id="sash-free-runs" />
      <p>
        Move the sash to where it binds and look for a shiny patch on the pulley stile. Scrape the
        ridges of old paint there back to timber, then rub a dry bar of soap along the whole run.
        <FootnoteReference note="sash-free-note-soap" />
      </p>
      <p>
        A sash that only binds between November and March is taking up damp. Leave the plane alone
        until summer. Find the bare end grain or failed putty that lets the water in.
      </p>
      <Heading id="sash-free-rattle" />
      <p>
        A rattle means the staff bead stands too far from the lower sash. Prise it off, close the
        window and set it back against the sash with a thin spacer between them.
        <FootnoteReference note="sash-free-note-coin" /> Pin it at the middle first, run the sash,
        then pin the ends.
      </p>
    </>
  );
}

export const cordNotes = [
  {
    id: 'sash-cord-note-four',
    content:
      'All four cords went in together and have run the same number of times. The beads and the ' +
      'first sash take most of the hour. A second cord adds about ten minutes.',
  },
  {
    id: 'sash-cord-note-pocket',
    content:
      'On many windows the pocket was never screwed. It was sawn at an angle and held by the ' +
      'parting bead, so look for two faint slanting cuts under the paint.',
  },
  {
    id: 'sash-cord-note-stretch',
    content:
      'New waxed cotton gives by roughly a finger’s width in every two metres during the first ' +
      'weeks. The 50\u00a0mm of clearance covers it.',
  },
  {
    id: 'sash-cord-note-screws',
    content:
      'Clout nails 25\u00a0mm long. Screws hold just as well but the next person has to find every ' +
      'head under the paint.',
  },
];

export function BrokenCord() {
  return (
    <>
      <p>
        When one cord has gone, change all four while the window is open.
        <FootnoteReference note="sash-cord-note-four" /> Allow a morning for the first window.
      </p>
      <Heading id="sash-cord-ready" />
      <ul>
        <li>Waxed cotton cord, two metres for each corner of a window up to 1.8&nbsp;m high</li>
        <li>A wide chisel, pincers, a knife and a hammer</li>
        <li>25&nbsp;mm clout nails, and oval nails for the beads</li>
        <li>A bent nail tied to a metre of string, called a mouse</li>
        <li>Two trestles with a blanket over them</li>
      </ul>
      <p>
        Weigh up the lift before you start. A single pane one metre wide can bring a sash to
        20&nbsp;kg, and it comes out above the sill. Have a second person hold it while the cords
        are off.
      </p>
      <Heading id="sash-cord-apart" />
      <p>
        Everything comes out into the room, in the order of the drawing. The two linings and the box
        stay where they are.
      </p>
      <Drawing
        caption={
          'Seen from above: 1 staff bead, 2 lower sash, 3 parting bead, 4 upper sash. ' +
          'Each weight hangs level with its own sash.'
        }
      >
        <JambSection />
      </Drawing>
      <Heading id="sash-cord-lower" part />
      <ol>
        <li>
          Cut the paint along the staff beads. Start the chisel at the middle of a side bead, where
          it bows most easily, and spring it out of its mitres.
        </li>
        <li>Raise the lower sash a little and swing one side into the room.</li>
        <li>
          Grip the cord above the sash, pull out its nails and lower the weight slowly until it
          rests. Tie a knot in the end so it cannot vanish over the pulley.
        </li>
        <li>Do the same on the other side and stand the sash on the trestles.</li>
      </ol>
      <Heading id="sash-cord-upper" part />
      <ol>
        <li>
          Slide the upper sash down. Pull the parting bead from its groove with pincers, starting at
          the bottom. It is thin and often breaks. New bead is sold by the metre.
        </li>
        <li>Swing the sash out past the groove and free its two cords in the same way.</li>
      </ol>
      <Heading id="sash-cord-pocket" />
      <p>
        The pocket is a loose piece near the foot of the pulley stile. Take out its screw if it has
        one and lift it from the bottom.
        <FootnoteReference note="sash-cord-note-pocket" /> Reach in and draw out the weights. The
        one nearer the room belongs to the lower sash.
      </p>
      <p>
        Chalk each weight with its place before you put it down, such as “upper left”. The pairs
        look alike and differ by half a kilo. If one is missing, look up its size in{' '}
        <a href="#sash-weights-balance">Weights for each sash</a>.
      </p>
      <Heading id="sash-cord-cut" />
      <p>
        Hold the sash against the frame and mark on the pulley stile where its cord groove ends.
        Drop the mouse over the pulley, catch it at the pocket and pull the new cord through. Tie
        the weight on and put it back in the box.
      </p>
      <Drawing caption="Pull the weight to this height before you cut. The two sashes need opposite ends of the box.">
        <CordLength />
      </Drawing>
      <ol>
        <li>
          Lower sash: pull until the weight touches the pulley, then let it down by 50&nbsp;mm. Push
          a nail through the cord into the stile to hold it.
        </li>
        <li>
          Upper sash: lift the weight 50&nbsp;mm off the floor of the box and pin the cord there.
        </li>
        <li>
          Cut level with your mark.
          <FootnoteReference note="sash-cord-note-stretch" />
        </li>
      </ol>
      <Heading id="sash-cord-hang" />
      <p>Hang the upper sash first. Once its parting beads are in, hang the lower one.</p>
      <Heading id="sash-cord-nail" part />
      <p>
        Lay the cord in the groove and fix it with four nails.
        <FootnoteReference note="sash-cord-note-screws" /> Keep the top nail below the height of the
        pulley when the sash is fully raised. A cord nailed higher cannot bend over the wheel and
        stops the sash short.
      </p>
      <Heading id="sash-cord-test" part />
      <p>
        Pull out the holding nails and run each sash through its full travel. Listen at the box. A
        knock at the top means the cord is too short, a dull thud at the bottom that it is too long.
        Both are easy to correct while the pocket is open.
      </p>
      <Heading id="sash-cord-close" />
      <p>
        Refit the pocket, tap in the parting beads without glue and pin the staff beads as described
        in <a href="#sash-free-rattle">Reset the staff bead</a>. Keep paint off the cord. A painted
        cord cracks where it bends and will be the next one to go.
      </p>
    </>
  );
}
