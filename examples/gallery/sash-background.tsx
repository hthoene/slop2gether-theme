import { DataTable, FootnoteReference } from '@slop2gether/react';
import { balance } from './sash-contents';
import { GlazingChange, WeightLengths } from './sash-drawings';
import { Drawing, Heading } from './sash-text';

export const weightNotes = [
  {
    id: 'sash-weights-note-quarter',
    content:
      'Older joinery manuals give half a pound, close to 0.23\u00a0kg. We round up because a new sash ' +
      'gains paint on every redecoration.',
  },
  {
    id: 'sash-weights-note-frame',
    content:
      'For pine stiles and rails of 45 × 45\u00a0mm, dry. Add a third for a deep bottom rail and ' +
      '0.4\u00a0kg for each metre of glazing bar.',
  },
  {
    id: 'sash-weights-note-label',
    content:
      'Common ratings for waxed cotton sold in Britain. Makers differ, so go by the label on the ' +
      'hank where it gives a lower figure.',
  },
];

function BalanceTable() {
  return (
    <DataTable
      caption="One weight on each side, and its length at 45&nbsp;mm diameter"
      compact
      style={{ '--s2g-table-inset': 'var(--s2g-space-2)', '--s2g-table-column-min': '5ch' }}
    >
      <thead>
        <tr>
          <th scope="col">Sash kg</th>
          {['Upper kg', 'Lower kg', 'Iron mm', 'Lead mm'].map((name) => (
            <th key={name} scope="col" data-numeric="">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {balance.map(({ sash, upper, lower, iron, lead }) => (
          <tr key={sash}>
            <th scope="row">{sash}</th>
            <td data-numeric="">{upper.toFixed(2)}</td>
            <td data-numeric="">{lower.toFixed(2)}</td>
            <td data-numeric="">{iron}</td>
            <td data-numeric="">{lead}</td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

const glass = [
  ['Old crown or cylinder, 2\u00a0mm', '5'],
  ['Float, 3\u00a0mm', '7.5'],
  ['Float, 4\u00a0mm', '10'],
  ['Plate or float, 6\u00a0mm', '15'],
  ['Double glazed, 4 + 4\u00a0mm', '20'],
];

const cords = [
  ['6\u00a0mm', '30\u00a0kg'],
  ['7\u00a0mm', '40\u00a0kg'],
  ['8\u00a0mm', '50\u00a0kg'],
];

export function WeightTables() {
  const example = balance.find(({ sash }) => sash === 15)!;
  return (
    <>
      <p>
        Put the sash on bathroom scales, glazed and with its fittings on. Hold it upright, read the
        dial and take off your own weight if you had to stand there with it.
      </p>
      <Heading id="sash-weights-balance" />
      <p>
        Two weights share one sash. The upper pair is a quarter kilo heavier on each side so the
        sash stays up. The lower pair is a quarter kilo lighter so it stays shut.
        <FootnoteReference note="sash-weights-note-quarter" />
      </p>
      <BalanceTable />
      <p>
        Lengths are for the upper, heavier weight. If the upper sash sinks or the lower one creeps
        open, weigh what is in the box before you buy anything. Someone may have swapped a pair.
      </p>
      <Heading id="sash-weights-glass" />
      <p>
        When the new glass is not in yet, measure the panes and add them up. Then add 1&nbsp;kg for
        each metre of stile and rail.
        <FootnoteReference note="sash-weights-note-frame" />
      </p>
      <DataTable caption="Glass, per square metre" compact>
        <thead>
          <tr>
            <th scope="col">Glass</th>
            <th scope="col" data-numeric="">
              kg/m²
            </th>
          </tr>
        </thead>
        <tbody>
          {glass.map(([name, value]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td data-numeric="">{value}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
      <Heading id="sash-weights-worked" part />
      <p>
        A lower sash measures 1000 × 800&nbsp;mm and gets a single 6&nbsp;mm pane of 0.75&nbsp;m².
        The glass weighs 0.75 × 15 = 11.3&nbsp;kg. The four sides add up to 3.6&nbsp;m, so
        3.6&nbsp;kg. Together that is 14.9&nbsp;kg. Read the 15&nbsp;kg row: 7.25&nbsp;kg on each
        side.
      </p>
      <Heading id="sash-weights-fit" />
      <p>
        A weight travels as far as its sash. Measure from the pulley to the floor of the box, take
        off the travel and another 100&nbsp;mm. That is the longest weight that will run free. A box
        of 1450&nbsp;mm with 700&nbsp;mm of travel leaves 650&nbsp;mm.
      </p>
      <Drawing
        caption={
          `Both weigh ${example.upper} kg at 45\u00a0mm diameter. In that box the iron one would jam ` +
          'and the lead one would run.'
        }
      >
        <WeightLengths iron={example.iron} lead={example.lead} />
      </Drawing>
      <p>
        Lead costs more and marks your hands. Wear gloves and wash before you eat. Where even lead
        is too long, order square section. It fills the corners that a round weight leaves empty.
      </p>
      <Heading id="sash-weights-cord" />
      <DataTable caption="Waxed cotton cord" compact>
        <thead>
          <tr>
            <th scope="col">Diameter</th>
            <th scope="col" data-numeric="">
              Heaviest sash
            </th>
          </tr>
        </thead>
        <tbody>
          {cords.map(([size, limit]) => (
            <tr key={size}>
              <th scope="row">{size}</th>
              <td data-numeric="">{limit}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
      <p>
        These are limits for the whole sash on two cords.
        <FootnoteReference note="sash-weights-note-label" /> Check the pulley as well. The cord has
        to sit in the groove without touching its sides, and 8&nbsp;mm rides up on many old wheels.
      </p>
    </>
  );
}

export const historyNotes = [
  {
    id: 'sash-history-note-acts',
    content:
      'The London Building Acts of 1709 and 1774. They applied to the capital. Elsewhere builders ' +
      'followed the look decades later or kept the exposed box.',
  },
  {
    id: 'sash-history-note-tax',
    content:
      'Glass was taxed from 1745 to 1845. A separate tax on the number of windows in a house ran ' +
      'from 1696 to 1851.',
  },
  {
    id: 'sash-history-note-area',
    content:
      'The three drawings share a glazed area of 0.6\u00a0m² for each sash so the weights can be ' +
      'compared. Real windows of each kind vary in size.',
  },
];

export function WindowHistory() {
  return (
    <>
      <p>
        Most oddities of a box sash have a reason that has nothing to do with opening it. Fire, tax
        and the price of glass each left something behind that you can still put a hand on.
      </p>
      <Heading id="sash-history-box" />
      <p>
        Early boxes stood almost flush with the street, with the full width of timber on show. In
        London the frame first had to step back from the face of the wall and later to hide behind
        the brickwork, so that fire had less to climb.
        <FootnoteReference note="sash-history-note-acts" />
      </p>
      <p>
        That is why you can only work from the room. The outer lining is trapped behind brick, and
        everything that moves has to come out past the staff bead.
      </p>
      <Heading id="sash-history-glass" />
      <p>
        Small panes were cut from a spun disc or a split cylinder. Glass was also taxed by weight,
        which kept it thin.
        <FootnoteReference note="sash-history-note-tax" /> When the tax ended and larger sheets
        became affordable, bars disappeared and each remaining pane grew thicker.
      </p>
      <Drawing
        caption={
          <>
            The glass in one sash, at the same size.
            <FootnoteReference note="sash-history-note-area" /> The timber hardly changed while its
            load tripled.
          </>
        }
      >
        <GlazingChange />
      </Drawing>
      <Heading id="sash-history-horns" />
      <p>
        A sash with twelve joints between its bars holds itself square. Take the bars away and all
        of the load hangs from the two corners of the meeting rail. Joiners let the stiles run on
        past that joint so the tenon had solid timber on both sides. The leftover length was shaped
        into a curve, and that is the horn.
      </p>
      <p>
        When you repair a one over one, look at those corners first. If the joint opens when you
        lift the rail, glue and peg it before the sash goes back on new cords.
      </p>
      <Heading id="sash-history-reading" />
      <p>
        Horns suggest a sash made after about 1840. They say nothing certain about the box, since
        sashes were often replaced and old boxes kept. Look inside when the pocket is open. A second
        set of nail holes, or weights that do not match, usually means the sash is the younger part.
      </p>
      <p>
        Then weigh the sash. Heavier glass on the original weights is the most common reason we find
        for a window that has never stayed up. The numbers are in{' '}
        <a href="#sash-weights-balance">Weights for each sash</a>.
      </p>
    </>
  );
}
