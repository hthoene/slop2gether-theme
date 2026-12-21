import { useEffect, useId, useRef, useState } from 'react';
import { Button, Dialog, IconButton, ResultRow } from '@slop2gether/react';
import type { Example } from './gallery';

const darkrooms = [
  {
    name: 'Ferry Lane Darkroom',
    description: 'Print black and white negatives up to 6 × 7 cm on a De Vere enlarger.',
    rate: '£9 per hour · Chemistry included',
    details:
      'Bring your own paper. The first session starts with a 20-minute induction at the print bench.',
  },
  {
    name: 'Arch 12 Colour Lab',
    description: 'Make colour prints from 35 mm film with a shared RA-4 processor.',
    rate: '£32 per half day · Paper sold by the sheet',
    details:
      'Book a morning or afternoon slot. Processing stops 30 minutes before the session ends.',
  },
];

function SaveDarkroom({ name }: { name: string }) {
  const [saved, setSaved] = useState(false);
  return (
    <IconButton
      label={`Save ${name}`}
      title={saved ? 'Remove from saved darkrooms' : 'Save darkroom'}
      aria-pressed={saved}
      variant={saved ? 'primary' : 'secondary'}
      onClick={() => setSaved(!saved)}
    >
      <svg
        viewBox="0 0 24 24"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M5 3h14v18l-7-5-7 5z" />
      </svg>
    </IconButton>
  );
}

function ResultRowDemo() {
  const [selected, setSelected] = useState<(typeof darkrooms)[number]>();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  useEffect(() => {
    if (selected) dialog.current?.showModal();
  }, [selected]);

  return (
    <>
      <ul className="s2g-result-list" aria-label="Darkrooms for hire">
        {darkrooms.map((room) => (
          <ResultRow
            key={room.name}
            title={
              <button type="button" aria-haspopup="dialog" onClick={() => setSelected(room)}>
                {room.name}
              </button>
            }
            description={room.description}
            metadata={room.rate}
            action={<SaveDarkroom name={room.name} />}
          />
        ))}
      </ul>
      <Dialog ref={dialog} aria-labelledby={title} onClose={() => setSelected(undefined)}>
        <h3 className="s2g-dialog-title" id={title}>
          {selected?.name}
        </h3>
        <p className="s2g-dialog-description">{selected?.details}</p>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.requestClose()}>Close</Button>
        </div>
      </Dialog>
    </>
  );
}

export default {
  fullWidth: true,
  group: 'Data',
  render: ResultRowDemo,
  icon: 'M3 5h10M3 10h8M3 15h18M3 20h13M16 4h5v7l-2.5-2L16 11z',
} satisfies Example;
