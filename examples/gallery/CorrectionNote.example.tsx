import { CorrectionNote } from '@slop2gether/react';
import type { Example } from './gallery';

function CorrectionNoteDemo() {
  return (
    <div>
      <CorrectionNote
        dateTime="2027-06-08T11:30+01:00"
        dateLabel="8 June 2027, 11.30"
        link={{ href: '#example-correction-note', title: 'Go to the corrected paragraph' }}
      >
        We first reported 182 dead trees. It is 177. Five honey locusts on Mill Rise had no leaves
        in May because the species is late.
      </CorrectionNote>
      <CorrectionNote
        kind="clarification"
        dateTime="2027-06-08T09:15+01:00"
        dateLabel="8 June 2027, 09.15"
      >
        The £48 a month is for 20 working days. Our first version did not say so.
      </CorrectionNote>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: CorrectionNoteDemo,
  icon: 'M4 5h16 M4 19h16 M4 10h9 M4 14h5 M12 15l7-7 2 2-7 7h-2z',
} satisfies Example;
