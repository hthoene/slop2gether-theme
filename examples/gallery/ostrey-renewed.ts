import type { MendedObject } from './ostrey-collection';
import { paragraphs } from './ostrey-text';

export const renewed: readonly MendedObject[] = [
  {
    id: 'clock',
    name: 'The watch-room clock',
    line: 'A minute hand cut from a sardine tin',
    how: 'renewed',
    of: 'metal',
    by: 'family',
    broke: 1908,
    mended: 1909,
    place: 'kettle-ness',
    mender: 'sand-peter',
    others: [],
    size: '33 cm high',
    given: 'Collected when the light was automated in 1978. It was two minutes fast.',
    story: paragraphs(`
      A keeper writes down when the lamp is lit and when it is put out, to the minute, every day.
      In December 1908 the minute hand of the watch-room clock dropped off and could not be found.
      The official replacement would take four months.

      Peter Sand cut a hand from a sardine tin with nail scissors and blackened it over a candle.
      It weighed less than the brass one, and the clock began to gain two minutes a day.

      The replacement arrived in April and he put it in a drawer. He had got used to setting the
      clock at noon. The log records the correction for another 25 years, always in the same
      words: “Clock fast. Lamp correct.”
    `),
    related: [
      ['kettle', 'His wife Marit’s repair, from the kitchen below.'],
      ['wireless', 'A later instrument that also needed a home-made part.'],
      ['chart', 'Accuracy without the proper equipment, twenty years earlier.'],
    ],
  },
  {
    id: 'cup',
    name: 'Bess Marrow’s cup',
    line: 'A handle whittled from a broomstick',
    how: 'renewed',
    of: 'clay',
    by: 'family',
    broke: 1912,
    mended: 1920,
    place: 'hame',
    mender: 'marrow-jonah',
    others: ['marrow-bess'],
    size: '7 cm high',
    given: 'From the shop at Hame when it closed in 1986.',
    story: paragraphs(`
      The handle came off in 1912. Bess Marrow would not hear of throwing the cup out, and for
      eight years it stood beside the teapot and held string.

      Her husband Jonah baked for the island and had an hour every night while the oven cooled. In
      the winter of 1920 he spent several of them on a piece of broomstick. The handle is held by
      two brass pins through the wall of the cup, sealed with beeswax.

      It is much too big. Jonah had made it to fit his own hand. Bess said that this explained why
      he had been so keen, and they shared the cup from then on.
    `),
    related: [
      ['teapot', 'It stood beside this cup for all of those eight years.'],
      ['window', 'Their daughter Nell’s work with a bread knife.'],
      ['doll', 'Another household object with a wooden limb.'],
    ],
  },
  {
    id: 'kettle',
    name: 'The kettle at Kettle Ness',
    line: 'A cotton reel for a lid knob',
    how: 'renewed',
    of: 'metal',
    by: 'family',
    broke: 1933,
    mended: 1933,
    place: 'kettle-ness',
    mender: 'sand-marit',
    others: ['sand-peter'],
    size: '24 cm high, 4 litres',
    given: 'Left to the collection by Marit Sand in 1967.',
    story: paragraphs(`
      The headland was called Kettle Ness long before anybody lived on it, so the Sands had heard
      every joke there is about their kettle.

      Its knob burned away in 1933. Peter Sand made one from cork, which caught fire, and one from
      a brass cartridge, which got so hot that he dropped the lid down the stairs. Marit watched
      both attempts. Then she put a bolt through an empty cotton reel.

      Wood stays cool, the rim keeps your fingers off the lid and there was always another one in
      the sewing box. This is the fourth reel. The label on top still says “No. 40 White”.
    `),
    related: [
      ['sock', 'What became of the thread and the patience.'],
      ['clock', 'Peter Sand was better with clocks.'],
      ['teapot', 'Where the island drank its tea if it was not at the lighthouse.'],
    ],
  },
  {
    id: 'doll',
    name: 'Tove’s doll',
    line: 'A clothes peg for a left leg',
    how: 'renewed',
    of: 'wood',
    by: 'family',
    broke: 1939,
    mended: 1939,
    place: 'hame',
    mender: 'hume-magnus',
    others: ['hume-tove'],
    size: '32 cm tall',
    given: 'Given by Tove Hume in 2006 together with her daughter’s horse.',
    story: paragraphs(`
      The doll was called Mrs Pettersen and she lost her leg down the gap between the pier and the
      boat. Tove Hume, aged seven, wanted the steamer stopped.

      Her grandfather Magnus had retired from the ferry and had time. He offered to carve a leg to
      match. Tove had read about a sea captain, however, and asked for a wooden one that looked
      wooden. He used a clothes peg and painted a boot on the end of it.

      After that Mrs Pettersen commanded a succession of boxes. The other leg is worn flat at the
      knee from kneeling to look at charts.
    `),
    related: [
      ['horse', 'It belonged to Tove’s daughter Dory, who also accepted no ordinary leg.'],
      ['oar', 'What Magnus Hume did before he retired.'],
      ['cup', 'Also mended by someone with a free evening and a piece of wood.'],
    ],
  },
  {
    id: 'barrow',
    name: 'The Tallow wheelbarrow',
    line: 'A pram wheel where the iron one had been',
    how: 'renewed',
    of: 'metal',
    by: 'trade',
    broke: 1953,
    mended: 1954,
    place: 'sallow',
    mender: 'corrie-edith',
    others: ['tallow-hob'],
    size: '1.5 m long',
    given: 'Given by the Tallows in 1990. It carried the other gifts to the pier.',
    story: paragraphs(`
      The iron wheel cracked in the autumn of 1953 under a load of turnips. Casting a new one
      meant sending a pattern to the mainland, and the foundry wanted an order for six.

      Hob Tallow brought the pieces to Edith Corrie. She looked past him at the pram on his cart,
      which had carried five Tallow children and was on its way to the tip. The front axle needed
      one new bush.

      A pram is sprung and a barrow is not, so the turnips now travelled better than the man
      pushing them. The wheel squeaked like the pram had, and for years people at Sallow looked up
      when it went by.
    `),
    related: [
      ['chair', 'Hob Tallow’s earlier trip to a workshop, chair on his back.'],
      ['shovel', 'Edith Corrie again, short of iron.'],
      ['horse', 'More transport for children, repaired four years later.'],
    ],
  },
  {
    id: 'wireless',
    name: 'The shop wireless',
    line: 'A toothpaste cap for a tuning knob',
    how: 'renewed',
    of: 'wood',
    by: 'family',
    broke: 1960,
    mended: 1961,
    place: 'hame',
    mender: 'marrow-nell',
    others: [],
    size: '44 × 31 × 22 cm',
    given: 'From the shop at Hame when it closed in 1986. It still works.',
    story: paragraphs(`
      At ten to six every evening the shop filled up for the shipping forecast. Nobody spoke. When
      the tuning knob split in 1960 Nell Marrow turned the bare spindle with pliers, and the whole
      room listened to her do it.

      She tried a cork, a thimble and a button. The cap of a toothpaste tube turned out to have
      the right number of ridges and gripped the spindle as if it had been made for it.

      The dial has a stripe of nail varnish at the forecast. It was put there so that anyone could
      find the station if Nell was out in a boat, and once, in 1968, somebody had to.
    `),
    related: [
      ['window', 'Nell Marrow’s first contribution to public life, aged thirteen.'],
      ['teapot', 'It went round during the forecast.'],
      ['clock', 'At the lighthouse the forecast was checked against this.'],
    ],
  },
];
