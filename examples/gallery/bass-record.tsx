import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button, SignatureMark } from '@slop2gether/react';
import { MarkedBass, type NumberedMark } from './bass-drawing';
import {
  differences,
  formatTime,
  knownMarks,
  loan,
  parties,
  partyIds,
  points,
  type Handover,
} from './bass-loan';
import { recordStyles } from './bass-styles';

function newMarks(state: Handover): (NumberedMark & { text: string })[] {
  return differences(state.checks)
    .filter(({ x, y }) => x !== undefined && y !== undefined)
    .map(({ point, note, x, y }, index) => ({
      number: knownMarks.length + index + 1,
      x: x!,
      y: y!,
      fresh: true,
      text: `${point.name}: ${note.trim() || 'see photo'}`,
    }));
}

export function MarkLegend({ marks }: { marks: readonly (NumberedMark & { text: string })[] }) {
  return (
    <ol className="bass-legend">
      {marks.map(({ number, text, fresh }) => (
        <li key={number} value={number}>
          <span className={fresh ? 'bass-mark bass-mark-new' : 'bass-mark'} aria-hidden="true">
            {number}
          </span>
          <span>
            {fresh && <strong>New · </strong>}
            {text}
          </span>
        </li>
      ))}
    </ol>
  );
}

export const recordedMarks = knownMarks.map((mark, index) => ({ ...mark, number: index + 1 }));

/** Plain markup with inline media, so the same record can be read, printed and saved as a file. */
function BassRecord({ state, standalone }: { state: Handover; standalone?: boolean }) {
  const Title = standalone ? 'h1' : 'h4';
  const Heading = standalone ? 'h2' : 'h5';
  const found = differences(state.checks);
  const marks = [...recordedMarks, ...newMarks(state)];
  const times = partyIds.map((party) => state.signed[party]!.at).sort();
  return (
    <article className="bass-record">
      <header>
        <Title>
          {loan.bass} handed to {parties.borrower.name}
        </Title>
        <p>
          {formatTime(times[1])}
          <br />
          Lent by {loan.lender}. Due back {loan.until}.
        </p>
      </header>
      <section>
        <Heading>
          {found.length
            ? `${found.length} ${found.length === 1 ? 'difference' : 'differences'} from the last record`
            : 'Everything as last recorded'}
        </Heading>
        {found.map(({ point, note, photo }) => (
          <div className="bass-found" key={point.id}>
            <p>
              <strong>{point.name}</strong>
              <br />
              {note.trim() || 'See photo.'}
            </p>
            {photo && state.photos[photo] && (
              <img {...state.photos[photo]} alt={`Photo of ${point.name.toLowerCase()}`} />
            )}
          </div>
        ))}
        <dl>
          {points
            .filter(({ id }) => state.checks[id]?.answer === 'same')
            .map(({ id, name, known }) => (
              <div key={id}>
                <dt>{name}</dt>
                <dd>{known}</dd>
              </div>
            ))}
        </dl>
      </section>
      <section className="bass-record-marks">
        <Heading>Marks on the bass</Heading>
        <MarkedBass marks={marks} />
        <MarkLegend marks={marks} />
      </section>
      <section className="bass-record-signed">
        <Heading>Signatures</Heading>
        <div>
          {partyIds.map((party) => {
            const { name, role } = parties[party];
            const { value, at } = state.signed[party]!;
            return (
              <div key={party}>
                <SignatureMark value={value} label={`Signature of ${name}`} />
                <p>
                  <strong>{name}</strong> {role}
                  <br />
                  {value.method === 'type' ? 'Typed' : 'Drawn'} {formatTime(at)}
                </p>
              </div>
            );
          })}
        </div>
        <p>The signatures are entries in this record. They do not prove who made them.</p>
      </section>
    </article>
  );
}

function saveFile(record: HTMLElement, at: string) {
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    `<title>${loan.bass} handover</title><style>${recordStyles}</style></head>` +
    `<body class="bass-file">${record.outerHTML}</body></html>`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  link.download = `bass-7-handover-${at.slice(0, 10)}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function RecordScreen({ state }: { state: Handover }) {
  const sheet = useRef<HTMLDivElement>(null);
  return (
    <div className="bass-screen">
      <BassRecord state={state} />
      {createPortal(
        <div ref={sheet} data-s2g-theme="daylight" data-s2g-print-root="" dir="ltr" lang="en">
          <BassRecord state={state} standalone />
        </div>,
        document.body,
      )}
      <div className="bass-footer">
        <div>
          <Button onClick={() => window.print()}>Print</Button>
          <Button
            variant="primary"
            onClick={() =>
              saveFile(
                sheet.current!.querySelector<HTMLElement>('.bass-record')!,
                state.signed.borrower!.at,
              )
            }
          >
            Download record
          </Button>
        </div>
      </div>
    </div>
  );
}
