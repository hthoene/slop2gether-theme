import type { MendedObject } from './ostrey-collection';
import { paragraphs } from './ostrey-text';

export const spliced: readonly MendedObject[] = [
  {
    id: 'oar',
    name: 'The ferry oar',
    line: 'Half a metre of ash let into a spruce shaft',
    how: 'spliced',
    of: 'wood',
    by: 'trade',
    broke: 1903,
    mended: 1903,
    place: 'little-ostrey',
    mender: 'lisk-walter',
    others: ['hume-magnus', 'orme-silas'],
    size: '2.9 m long',
    given: 'Given by the Hume family in 1975. Its partner is part of a ladder.',
    story: paragraphs(`
      Little Ostrey is an island for five hours of every tide. For those five hours Magnus Hume
      rowed people across. In May 1903 the oar broke in mid-channel with the minister aboard, and
      Magnus brought the boat home over the stern with what remained.

      Walter Lisk cut both ends on a long slant and let in half a metre of ash. A slanted joint
      gives the glue twelve times the width of the shaft to hold on to. The two were planed
      together until a thumb could not find the change.

      Ash is heavier than spruce, though, and the boat pulled to the left ever after. Magnus cut a
      notch in the mended oar and offered it to any passenger who looked strong.
    `),
    related: [
      ['ladder', 'The other oar of this pair is its fifth rung.'],
      ['hymn-book', 'The minister’s book had already crossed the same water once without a boat.'],
      ['chair', 'Walter Lisk’s slanted joint again, in a chair leg.'],
    ],
  },
  {
    id: 'fiddle',
    name: 'Nils Varr’s fiddle',
    line: 'A new neck of ship’s mahogany',
    how: 'spliced',
    of: 'wood',
    by: 'trade',
    broke: 1917,
    mended: 1921,
    place: 'nether-wick',
    mender: 'lisk-walter',
    others: ['varr-nils', 'varr-pia'],
    size: '59 cm long',
    given: 'Lent by Pia Varr. It leaves the case for weddings.',
    story: paragraphs(`
      It broke in 1917 on the night before Nils Varr went to the war. Somebody sat on it. He put
      both pieces in a pillowcase and told his wife that he would see to it when he got back,
      which took him until 1919. Then for two years he did not feel like it.

      Walter Lisk had never touched an instrument. He had half a handrail from the wrecked Adela,
      dense old mahogany, and he carved the neck by copying the broken one with his eyes shut, by
      feel. That, he said, was how it would be used.

      Fiddlers who try it say that the lowest string is louder than it ought to be. Nils played it
      at every wedding on the island until 1949.
    `),
    related: [
      ['accordion', 'His granddaughter Pia mended this with his gloves.'],
      ['pot', 'The Adela’s boiler went to Cold Yard.'],
      ['oar', 'The kind of work Walter Lisk usually did.'],
    ],
  },
  {
    id: 'chair',
    name: 'The chair the calf ate',
    line: 'One leg pieced out with driftwood',
    how: 'spliced',
    of: 'wood',
    by: 'trade',
    broke: 1926,
    mended: 1926,
    place: 'sallow',
    mender: 'lisk-walter',
    others: ['tallow-hob'],
    size: '94 cm high',
    given: 'Given by the Tallows in 1990, with its folded card.',
    story: paragraphs(`
      A calf born too early spent February 1926 in the kitchen at Sallow. It was fed from a bottle
      every three hours, and between bottles it worked on the nearest chair. By March one leg was
      a hand’s width shorter than the others.

      Hob Tallow carried the chair to the boatyard on his back. Walter Lisk sawed the leg off
      above the tooth marks and joined on a length of driftwood pine, bleached almost white. He
      asked whether the calf had been any good. It had won second prize.

      Driftwood goes on drying for years. This piece shrank, the chair began to rock, and somebody
      folded a seed merchant’s card under the foot. The card is now part of the chair.
    `),
    related: [
      ['horse', 'The other lost leg in the collection, with a mistake of its own.'],
      ['barrow', 'Hob Tallow brought this one to the smith in pieces.'],
      ['oar', 'The same joint, made to be invisible.'],
    ],
  },
  {
    id: 'bat',
    name: 'The low-tide cricket bat',
    line: 'A new wedge where the handle meets the blade',
    how: 'spliced',
    of: 'wood',
    by: 'neighbour',
    broke: 1934,
    mended: 1934,
    place: 'hame',
    mender: 'lisk-kit',
    others: ['fell-oona'],
    size: '84 cm long',
    given: 'Given by the school in 1972 along with a scorebook that has water stains.',
    story: paragraphs(`
      Ostrey has one flat field and it is under the sea twice a day. School matches were played on
      the sand and ended when the fielders were standing in water. Miss Fell kept the tide table
      in the scorebook.

      The handle came loose in the summer term of 1934. Kit Lisk had left school at fourteen and
      was five years into learning his father’s trade. He cut a V-shaped wedge from an ash offcut,
      glued it in on a Friday and told nobody to touch it before Monday.

      They used it on Saturday. It held, but you can see where the glue had not finished: the
      wedge sits a hair to one side. Kit pointed it out to people for the rest of his life.
    `),
    related: [
      ['flag', 'It flew over the same school and was mended by the same teacher.'],
      ['ladder', 'Kit Lisk sixteen years later, with nothing to one side.'],
      ['football', 'The other game played on this beach.'],
    ],
  },
  {
    id: 'ladder',
    name: 'The chapel ladder',
    line: 'Its fifth rung is a piece of ferry oar',
    how: 'spliced',
    of: 'wood',
    by: 'trade',
    broke: 1949,
    mended: 1950,
    place: 'little-ostrey',
    mender: 'lisk-kit',
    others: ['orme-lena', 'hume-magnus'],
    size: '3.8 m, eleven rungs',
    given: 'Still in use at the chapel. This drawing was made there in 2011.',
    story: paragraphs(`
      The chapel on Little Ostrey loses slates every winter and the ladder lives behind the door.
      In November 1949 the fifth rung broke under Lena Orme, who was sixty-five and fixing the
      roof herself. She came down with it and finished the slates from the sixth.

      Kit Lisk had an old ferry oar in the yard, the partner of one his father had mended. He cut
      the rung from its shaft, where forty years of hands had already polished it.

      An oar is oval and the other rungs are round. Lena said it was the best thing about it. In
      the dark your foot knows exactly where you are.
    `),
    related: [
      ['oar', 'Half of the pair that this rung came from.'],
      ['hymn-book', 'Lena Orme’s own repair, made when she was fourteen.'],
      ['horse', 'Kit Lisk’s next job for a smaller customer.'],
    ],
  },
  {
    id: 'horse',
    name: 'The rocking horse with two left legs',
    line: 'A foreleg copied exactly from the wrong side',
    how: 'spliced',
    of: 'wood',
    by: 'trade',
    broke: 1958,
    mended: 1958,
    place: 'hame',
    mender: 'lisk-kit',
    others: ['hume-dory', 'hume-tove'],
    size: '96 cm long, 71 cm high',
    given: 'Given by Dory Hume in 2006. She rode it once more before letting go.',
    story: paragraphs(`
      Dory Hume was four and rode in all weathers. In January 1958 the horse went down the front
      steps with her on it. Dory lost a tooth and the horse lost its right foreleg, and the tide
      took the leg.

      Kit Lisk took the horse to the yard, clamped it on its side and copied the leg that was
      left. He got every curve of it. When he stood the horse up he saw that he had copied it
      exactly, instead of the other way round.

      He offered to start again. Dory inspected it and said that the horse was turning a corner.
      It has been turning ever since.
    `),
    related: [
      ['doll', 'It belonged to Dory’s mother, Tove, and also lost a leg.'],
      ['chair', 'Kit’s father Walter, replacing a leg that had been eaten.'],
      ['bat', 'Kit Lisk’s first public mistake.'],
    ],
  },
];
