import type { MendedObject } from './ostrey-collection';
import { paragraphs } from './ostrey-text';

export const bound: readonly MendedObject[] = [
  {
    id: 'hymn-book',
    name: 'The hymn book that went swimming',
    line: 'A spine of sailcloth tape and fish glue',
    how: 'bound',
    of: 'leather',
    by: 'family',
    broke: 1898,
    mended: 1898,
    place: 'little-ostrey',
    mender: 'orme-lena',
    others: ['orme-silas'],
    size: '17 × 11 cm, swollen to 5 cm thick',
    given: 'On loan from the chapel, which has a dry one.',
    story: paragraphs(`
      The minister, Silas Orme, misjudged the tide on Palm Sunday 1898 and waded the last stretch
      to Little Ostrey with the hymn book held above his head. Then he slipped.

      His daughter Lena, who was fourteen, hung the pages over the line in pairs like washing.
      When they were dry she sewed them in order and glued a strip of sailcloth tape down the
      back. The leather had come off in one piece and she put it on again over the top.

      Hymn 214 never turned up. She wrote it out from memory on a sheet of letter paper and got
      one line of the third verse wrong. The congregation learned it from her copy. They sing it
      that way to this day.
    `),
    related: [
      ['ladder', 'Lena Orme half a century later, on the chapel roof.'],
      ['chart', 'More damaged paper with the missing part supplied from memory.'],
      ['oar', 'Why the minister preferred the ferry after this.'],
    ],
  },
  {
    id: 'rake',
    name: 'The Sallow hay rake',
    line: 'Tarred twine wound over a split shaft',
    how: 'bound',
    of: 'wood',
    by: 'family',
    broke: 1919,
    mended: 1919,
    place: 'sallow',
    mender: 'tallow-agnes',
    others: ['tallow-hob'],
    size: '1.9 m long, 62 cm across the head',
    given: 'Given by the Tallows in 1990.',
    story: paragraphs(`
      Hay on Ostrey needs three dry days in a row, and most summers have them once. On the second
      day in 1919 the shaft of the big rake split from the head upwards.

      Agnes Tallow was sixty-one. She sat down on the stubble, pulled a hank of tarred twine from
      her apron and wound it round thirty-four times, pulling each turn against her boot. She
      tucked the end under the last six turns and drew it through so that there is no knot.

      It was meant to last until the evening. It was used until 1955, when the family bought a
      machine, and it was the machine that broke first.
    `),
    related: [
      ['platter', 'For this Agnes Tallow did wait for the tinker.'],
      ['stick', 'The same tucked end, on a repair nobody was hurrying.'],
      ['chair', 'Her son Hob preferred to carry things to the boatyard.'],
    ],
  },
  {
    id: 'axe',
    name: 'The driftwood axe',
    line: 'Fence wire drawn tight below the head',
    how: 'bound',
    of: 'wood',
    by: 'family',
    broke: 1929,
    mended: 1929,
    place: 'cold-yard',
    mender: 'fenn-ike',
    others: [],
    size: '78 cm long',
    given: 'Found in the peat shed at Cold Yard in 1992, still sharp.',
    story: paragraphs(`
      There are no trees on Ostrey. Everything that burns, apart from peat, has been in the sea,
      and it arrives full of salt, sand and ship’s nails. An axe does not have an easy life here.

      Ike Fenn struck a bolt in a hatch cover in the autumn of 1929 and the handle cracked just
      below the head. He wound it with fence wire and then twisted the ends together with pliers,
      a quarter-turn a day for a week, until the wood creaked.

      He meant to order a new handle. There are four pencil marks on the shed wall for the four
      times that he remembered to.
    `),
    related: [
      ['pot', 'The pot that Ike Fenn grew up on.'],
      ['stick', 'His nephew Ollie’s more patient binding.'],
    ],
  },
  {
    id: 'stick',
    name: 'Ollie Fenn’s stick',
    line: 'Waxed cord over a crack and a cartridge for a foot',
    how: 'bound',
    of: 'wood',
    by: 'family',
    broke: 1939,
    mended: 1940,
    place: 'cold-yard',
    mender: 'fenn-ollie',
    others: ['fenn-ike'],
    size: '1.24 m long',
    given: 'Given by Ollie Fenn in 1983. He came to the opening with another stick.',
    story: paragraphs(`
      It is hazel, and hazel has to be brought over from the mainland. Ollie Fenn’s uncle Ike gave
      it to him when he took over the sheep. In December 1939 it went over the edge at Gull Stair
      together with a ewe. The ewe was fine.

      Climbing down for it had to wait for the spring. The stick had cracked along the grain for
      the length of a hand. Ollie rubbed cord with candle wax and laid it on turn by turn over
      three evenings, then dressed it with varnish.

      The foot had worn down as well, so he pushed on a spent shotgun cartridge. It clicks on
      stone. The sheep learned the sound and came to it, and the dog was offended.
    `),
    related: [
      ['axe', 'Uncle Ike’s way of binding wood, with pliers.'],
      ['rake', 'An emergency version of the same winding.'],
      ['boot', 'Another thing that had to keep walking.'],
    ],
  },
  {
    id: 'creel',
    name: 'The last wooden creel',
    line: 'Lashed with rope that washed ashore',
    how: 'bound',
    of: 'wood',
    by: 'family',
    broke: 1971,
    mended: 1971,
    place: 'nether-wick',
    mender: 'garrow-wren',
    others: [],
    size: '66 × 44 × 38 cm',
    given: 'Given by Wren Garrow in 1998. It is the most recent repair in the collection.',
    story: paragraphs(`
      By 1971 everybody else at Nether Wick had changed to steel creels coated in plastic. Wren
      Garrow had twenty wooden ones that had come with the boat, and no money.

      This one lost two of its hazel hoops in a February swell. She steamed new hoops over a
      kettle and lashed them with orange nylon rope, unpicked from a tangle on the beach. It came
      from a trawler that had never landed anything else on Ostrey.

      Nylon does not rot. The hoops have gone soft, the netting has been renewed twice and the
      base is worm-eaten. The lashings could go straight back in the water.
    `),
    related: [
      ['football', 'Wren Garrow’s first repair, at twelve.'],
      ['jib', 'A sail mended in the same village 63 years before.'],
    ],
  },
];
