import type { MendedObject } from './ostrey-collection';
import { paragraphs } from './ostrey-text';

export const patched: readonly MendedObject[] = [
  {
    id: 'chart',
    name: 'Chart of Ostrey Sound',
    line: 'An envelope pasted over the hole and the depths written back in',
    how: 'patched',
    of: 'leather',
    by: 'family',
    broke: 1887,
    mended: 1888,
    place: 'hame',
    mender: 'voe-elias',
    others: [],
    size: '64 × 48 cm',
    given: 'Given by Constance Voe in 1974. It is the oldest repair in the collection.',
    story: paragraphs(`
      Charts wear out where they are folded, and this one was folded at the narrowest part of the
      sound. In November 1887 Elias Voe unrolled it in a squall and his thumb went through the
      exact place he needed.

      He got home by looking over the side. That winter he slit open an envelope, pasted it over
      the hole and wrote the depths back in from memory, twenty-three of them, in the same
      slanting hand he used for his accounts.

      The sound was surveyed again in 1931. All but two of his figures were within half a fathom.
      The two that were not had been dredged in between.
    `),
    related: [
      ['jib', 'Captain Voe’s sail, patched with something else that was lying about.'],
      ['hymn-book', 'Here the memory was not quite as good.'],
      ['clock', 'Another instrument that people’s lives hung on, put right by its owner.'],
    ],
  },
  {
    id: 'bucket',
    name: 'The lighthouse bucket',
    line: 'A disc of tin soldered over the rust',
    how: 'patched',
    of: 'metal',
    by: 'trade',
    broke: 1912,
    mended: 1913,
    place: 'kettle-ness',
    mender: 'anders-josef',
    others: ['sand-peter'],
    size: '29 cm high, 11 litres',
    given: 'Collected when the light was automated in 1978.',
    story: paragraphs(`
      All the water at Kettle Ness was carried up 96 steps, and a bucket with a hole in it arrives
      with the wrong amount. Peter Sand plugged the hole with soap for a year.

      In June 1913 fog closed in while the tinker was visiting and he had to stay for three days.
      He soldered this patch in the first hour. Then he mended the lamp-oil cans, the gutter, a
      birdcage and the sundial, and asked whether there was anything else.

      He was paid in cocoa and took his hat off to the fog signal when he left. He came once more,
      in 1914. Nobody on Ostrey knows what happened to him after that.
    `),
    related: [
      ['teapot', 'His best-known work, two summers earlier.'],
      ['clock', 'Peter Sand could mend things himself when it mattered.'],
      ['kettle', 'What the water was for.'],
    ],
  },
  {
    id: 'dinghy',
    name: 'Constance Voe’s dinghy',
    line: 'A temporary copper patch from 1924',
    how: 'patched',
    of: 'wood',
    by: 'trade',
    broke: 1924,
    mended: 1924,
    place: 'strand',
    mender: 'lisk-walter',
    others: ['voe-constance'],
    size: '3.1 m long',
    given: 'Given by Constance Voe in 1974. She rowed it to Hame herself, at seventy-eight.',
    story: paragraphs(`
      Constance Voe delivered the post to the north side by water, because the road went round by
      Sallow and took all day. In April 1924 she found the only rock in the bay that her father’s
      chart did not show.

      Walter Lisk had a boat on the slip and no time. He bedded a sheet of copper in tar and
      canvas and nailed it over the broken plank with forty-two copper nails. His day book says,
      “Voe dinghy, temporary, 3 shillings.”

      He asked about it every spring, and every spring she said it was dry. The planks on either
      side have been replaced since. The patch has not.
    `),
    related: [
      ['spectacles', 'The same copper nails, on someone’s nose.'],
      ['chart', 'Her father’s chart, which has the rock added in pencil.'],
      ['oar', 'Walter Lisk when he had the time.'],
    ],
  },
  {
    id: 'window',
    name: 'The schoolroom window',
    line: 'The lid of a biscuit tin for the fourth pane',
    how: 'patched',
    of: 'clay',
    by: 'neighbour',
    broke: 1941,
    mended: 1941,
    place: 'hame',
    mender: 'marrow-nell',
    others: ['fell-oona', 'marrow-bess'],
    size: '71 × 58 cm',
    given: 'Saved when the school got new windows in 1970.',
    story: paragraphs(`
      A mine drifted on to the beach at Hame in January 1941 and went off at breakfast time. It
      hurt nobody and broke every window on the seaward side. Glass was not to be had until the
      war was over.

      Most panes were boarded up. Nell Marrow, who was thirteen, thought that was gloomy. She
      brought the lid of a biscuit tin from her mother’s shop, cut it to size with the bread knife
      and puttied it in with the picture facing the class. It shows a steamer on a Swiss lake.

      For five years Miss Fell told children who were dreaming to stop looking out of the window
      at Switzerland. When the glass came in 1946 the class voted to keep the tin.
    `),
    related: [
      ['flag', 'It flew just above this window.'],
      ['wireless', 'Nell Marrow twenty years later, still improvising in the shop.'],
      ['teapot', 'Her mother’s pot. The biscuits went with it.'],
    ],
  },
  {
    id: 'accordion',
    name: 'Pia Varr’s accordion',
    line: 'The folds patched with her grandfather’s gloves',
    how: 'patched',
    of: 'leather',
    by: 'family',
    broke: 1946,
    mended: 1947,
    place: 'nether-wick',
    mender: 'varr-pia',
    others: ['varr-nils'],
    size: '38 cm high, 24 bass buttons',
    given: 'Given by Pia Varr in 2001, when she moved on to a larger one.',
    story: paragraphs(`
      A mouse got into the case over the winter of 1946 and ate through five folds of the bellows.
      Whatever Pia Varr played, the accordion breathed along with her and slightly behind.

      Bellows leather has to be thin and must not crack. Nothing on the island would do until her
      grandfather Nils laid his good gloves on the table. She cut the fingers open and glued one
      over the corner of each fold. The thumbs were left over and he wore them to be funny.

      You can still see a row of stitching on the third patch. It ran along the side of his bow
      hand.
    `),
    related: [
      ['fiddle', 'Her grandfather’s instrument. They played together until 1949.'],
      ['boot', 'Patched five years later, with rubber.'],
      ['hymn-book', 'Another tight place for glue.'],
    ],
  },
  {
    id: 'boot',
    name: 'Brodie Hume’s left boot',
    line: 'Three patches cut from a bicycle tube',
    how: 'patched',
    of: 'leather',
    by: 'family',
    broke: 1952,
    mended: 1952,
    place: 'hame',
    mender: 'hume-brodie',
    others: ['quill-amos'],
    size: 'Size 9, 34 cm high',
    given: 'Given by Brodie Hume in 1980. He kept the right one in case.',
    story: paragraphs(`
      There has been exactly one bicycle on Ostrey. Dr Quill had it sent over in 1951, rode it for
      a summer and met the same cattle grid three times. After that it was a source of materials.

      Brodie Hume worked on the pier with one foot in the water. When the left boot let it in he
      roughened the rubber with a nail file and glued on a piece of the doctor’s inner tube, stood
      it under the leg of the table overnight and went to work.

      The second patch is from the following week and the third from the week after that, when he
      had found out where the water was really coming from.
    `),
    related: [
      ['shovel', 'What he was holding in the winter of 1963.'],
      ['umbrella', 'How the doctor travelled before the bicycle and after it.'],
    ],
  },
];
