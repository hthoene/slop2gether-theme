import type { MendedObject } from './ostrey-collection';
import { paragraphs } from './ostrey-text';

export const sewn: readonly MendedObject[] = [
  {
    id: 'jib',
    name: 'Jib of the Constance',
    line: 'A square of flour sack where the canvas wore through',
    how: 'sewn',
    of: 'cloth',
    by: 'trade',
    broke: 1908,
    mended: 1908,
    place: 'nether-wick',
    mender: 'rusk-ina',
    others: ['voe-elias'],
    size: '3.4 m along the luff',
    given: 'Found in the rafters of the Voe boathouse in 1974 and given by the family.',
    story: paragraphs(`
      The Constance carried the mail when the steamer would not, and her jib took the worst of it.
      In the October gales of 1908 the canvas rubbed through against the forestay, a hole the size
      of a dinner plate, with eleven bags of mail still on the quay.

      Ina Rusk had no sailcloth left. She had a flour sack from the shop, washed soft. She doubled
      it and sewed it down with the tarred twine she used for nets, in two rows: small stitches
      inside, long ones outside, so that if one row gave the other would hold.

      Hold the sail to the light and the miller’s name is still there, back to front. Captain Voe
      sailed under it for nine more winters and told visitors it was the owner’s flag.
    `),
    related: [
      ['chart', 'The same captain, twenty years earlier, mending with what was in his pocket.'],
      [
        'umbrella',
        'Ina Rusk again at sixty-six. This time she left the hole half open on purpose.',
      ],
    ],
  },
  {
    id: 'jersey',
    name: 'Sam Garrow’s jersey',
    line: 'The right arm knitted again, in the wrong blue',
    how: 'sewn',
    of: 'cloth',
    by: 'family',
    broke: 1931,
    mended: 1931,
    place: 'nether-wick',
    mender: 'garrow-ruth',
    others: ['garrow-sam'],
    size: '68 cm from neck to hem',
    given: 'Worn until 1969. Given by Wren Garrow, who had been using it as a boat cushion.',
    story: paragraphs(`
      The winch on the Patience caught Sam Garrow by the cuff in March 1931. The wool ripped all
      the way to the shoulder, which is the reason he kept the arm that was in it.

      Ruth cut the rest of the sleeve away, picked up the stitches at the shoulder and knitted
      down towards the wrist. Working in that direction meant she could redo a worn cuff later
      without touching anything above it, and she did, twice.

      The new wool came on the mail boat a shade too dark. She offered to dye the whole jersey to
      match. Sam said to leave it. He liked knowing which arm had been the lucky one.
    `),
    related: [
      ['football', 'Mended by Sam and Ruth’s granddaughter Wren when she was twelve.'],
      ['sock', 'Also knitted afresh rather than darned, six winters running.'],
    ],
  },
  {
    id: 'sock',
    name: 'The sock with six heels',
    line: 'A new heel every autumn, from whatever wool there was',
    how: 'sewn',
    of: 'cloth',
    by: 'family',
    broke: 1944,
    mended: 1944,
    place: 'kettle-ness',
    mender: 'sand-marit',
    others: [],
    size: '41 cm, to fit a size 10 foot',
    given: 'Left to the collection by Marit Sand in 1967, pinned to a note reading “count them”.',
    story: paragraphs(`
      Marit Sand knitted a pair of sea socks in 1938. By the next autumn the heels had gone. Wool
      was about to become hard to get, so she cut out only the heel and knitted a new one into the
      gap.

      She did the same every year until 1944. Each time she left a few rows of the old heel
      standing at the edge, and you can count them now like rings in a tree: grey, brown, grey
      again, navy, a green that used to be a cushion, and cream.

      The other sock went to sea on her son-in-law and did not come back. He did, in one boot, and
      never explained it.
    `),
    related: [
      ['kettle', 'From the same kitchen at the lighthouse, and the same sewing box.'],
      ['jersey', 'Ruth Garrow used the same trick: knit downwards, so the worn end can be redone.'],
    ],
  },
  {
    id: 'umbrella',
    name: 'The doctor’s umbrella',
    line: 'A split panel darned like a net, so the wind goes through',
    how: 'sewn',
    of: 'cloth',
    by: 'neighbour',
    broke: 1948,
    mended: 1948,
    place: 'hame',
    mender: 'rusk-ina',
    others: ['quill-amos'],
    size: '104 cm across when open',
    given: 'Left behind in the waiting room at Hame pier in 1959. Nobody dared to throw it out.',
    story: paragraphs(`
      Dr Quill walked to his patients, and on Ostrey that meant walking into the wind. He went
      through three umbrellas in his first winter and ordered the fourth from a firm that supplied
      racecourses.

      When that one split too he took it to Ina Rusk, who had made nets for forty years. She
      closed the tear with silk line, but with netting knots instead of a tight darn. It looks
      unfinished. Rain hardly gets in, and a gust goes straight out through it.

      He asked why she had not sewn it shut. “Because then it will go somewhere else,” she said.
      It never split again.
    `),
    related: [
      ['jib', 'Ina Rusk’s earlier answer to the same wind, sewn as tight as she could.'],
      ['spectacles', 'The doctor’s other casualty, mended in the middle of the night.'],
      ['boot', 'The patches on this boot came from his bicycle, which lasted one summer.'],
    ],
  },
  {
    id: 'flag',
    name: 'The flag on School Hill',
    line: 'Hemmed shorter nine times until it was nearly square',
    how: 'sewn',
    of: 'cloth',
    by: 'family',
    broke: 1956,
    mended: 1956,
    place: 'hame',
    mender: 'fell-oona',
    others: [],
    size: '90 × 84 cm. It began at 90 × 150 cm.',
    given: 'Handed over by the school when the pier got a telephone in 1964.',
    story: paragraphs(`
      The steamer only put in at Hame if somebody asked. The way to ask was to hoist this flag
      above the school before ten in the morning, where the mate could find it with a glass.

      A flag in constant wind dies from its loose end inwards. Whenever the edge had frayed as far
      as the white cross, Miss Fell cut a strip off, turned a new hem and had an older pupil sew
      it as a lesson. There are nine hands in those hems. Only the last can be seen, and it is her
      own, from 1956.

      By then the captain had complained that he could no longer tell it from a tea towel. The
      parish bought a new one. It lasted fourteen months, because nobody hemmed it.
    `),
    related: [
      ['window', 'From the schoolroom just below, with a view of Switzerland.'],
      ['bat', 'Miss Fell’s other piece of school equipment that nobody could afford twice.'],
    ],
  },
  {
    id: 'football',
    name: 'Football from the Strand',
    line: 'One seam closed with a sail needle in eleven stitches',
    how: 'sewn',
    of: 'leather',
    by: 'neighbour',
    broke: 1962,
    mended: 1962,
    place: 'strand',
    mender: 'garrow-wren',
    others: ['rusk-ina'],
    size: '22 cm across, a little less since the repair',
    given: 'Given by Wren Garrow in 1998, inflated.',
    story: paragraphs(`
      The crew of a survey ship had challenged the island to a match on Saturday. On Wednesday the
      only ball on Ostrey went over the wall at the top of the beach and came down on barbed wire.
      The next boat was nine days off.

      Wren Garrow, who was twelve, said she could sew it if they picked her. She had a sail needle
      that had belonged to Ina Rusk and she had watched it being used. The seam needed eleven
      stitches. She pulled each one tight with her teeth, and the marks are in the leather.

      Ostrey lost by seven goals to two. Wren played on the left wing and got one of the two. The
      ball was used for six more years and always curved slightly to the right.
    `),
    related: [
      ['creel', 'Wren Garrow nine years on, with her own boat and no needle at all.'],
      ['jib', 'What Ina Rusk could do with the same needle.'],
      ['bat', 'The island’s other sport, also played against the tide.'],
    ],
  },
];
