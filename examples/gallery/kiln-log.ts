import type { AnswerSource } from '@slop2gether/react';

export const kilnSources: AnswerSource[] = [
  {
    id: 'log-41',
    title: 'Kiln log, firing 41',
    place: 'Remarks',
    quote: 'Top shelf reached cone 6 bent flat. Bottom shelf only just cone 5.',
  },
  {
    id: 'glaze',
    title: 'Glaze card, Fen Green',
    place: 'Firing range',
    quote: 'Cone 5 to 6. Runs badly above cone 6.',
  },
  {
    id: 'manual',
    title: 'Controller manual',
    place: 'Page 12',
    quote: 'A hold at the end evens out the temperature between top and bottom.',
  },
];

export const kilnAnswer = `The top shelf [got hotter than the bottom](source:log-41). Fen Green \
[runs above cone 6](source:glaze), which explains the drips on the bowls.

| Shelf | Cone | Fen Green |
| --- | ---: | --- |
| Top | 6, flat | ran on 7 of 9 bowls |
| Middle | 6 | clean |
| Bottom | 5 | clean, slightly dry |

For firing 42 I would change two things:

1. Move the bowls to the **middle** shelf.
2. Lower the peak and [add a hold at the end](source:manual). Twenty minutes [should be enough](source:).

\`\`\`controller
RAMP 1   100 C/h   to  600 C
RAMP 2   150 C/h   to 1200 C
HOLD     20 min
\`\`\`
`;

/** Uneven but repeatable portions, the way real answers arrive. */
export const kilnPortion = (position: number) => 3 + ((position * 7919) % 13);
