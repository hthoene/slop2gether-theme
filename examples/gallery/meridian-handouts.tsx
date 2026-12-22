import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Dialog, PrintPreview, SegmentedControl } from '@slop2gether/react';
import { Frame, type Slide } from './meridian-slides';

const densities = [1, 2, 4] as const;

type Density = (typeof densities)[number];

function HandoutPages({
  deck,
  perPage,
  direction,
}: {
  deck: Slide[];
  perPage: Density;
  direction: string;
}) {
  const sheets = useRef<HTMLOListElement>(null);
  const [widths, setWidths] = useState<number[]>([]);

  // The slide grows taller with long copy. Fit that same aspect ratio into both page trees.
  useLayoutEffect(() => {
    const frames = sheets.current?.querySelectorAll('.meridian-frame');
    if (!frames) return;
    setWidths(
      Array.from(frames, (frame) => {
        const { width, height } = frame.getBoundingClientRect();
        return (100 * width) / height;
      }),
    );
  }, [deck, perPage]);

  const items = deck.map((slide, index) => (
    <div
      key={slide.id}
      style={{ maxInlineSize: widths[index] ? widths[index] + 'cqb' : undefined }}
    >
      <Frame slide={slide} />
    </div>
  ));
  const props = { className: 'meridian-pages', label: 'Meridian handouts', perPage, items };
  return (
    <>
      <PrintPreview {...props} ref={sheets} />
      {createPortal(
        <div data-s2g-theme="daylight" data-s2g-print-root="" dir={direction}>
          <PrintPreview {...props} />
        </div>,
        document.body,
      )}
    </>
  );
}

export function Handouts({ deck }: { deck: Slide[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState('');
  const [perPage, setPerPage] = useState<Density>(2);
  const pages = Math.ceil(deck.length / perPage);

  function show() {
    if (!dialog.current) return;
    dialog.current.showModal();
    dialog.current.querySelector<HTMLInputElement>('input:checked')?.focus();
    setDirection(getComputedStyle(dialog.current).direction);
  }

  return (
    <>
      <style>{handoutStyles}</style>
      <Button aria-haspopup="dialog" onClick={show}>
        Handouts
      </Button>
      <Dialog
        className="meridian-handouts"
        aria-label="Handouts"
        ref={dialog}
        stickyHeader
        onClose={() => setDirection('')}
      >
        <div className="s2g-dialog-header">
          <div>
            <strong className="s2g-dialog-title">Handouts</strong>
            <div role="status">
              A4 · {pages} {pages === 1 ? 'page' : 'pages'} · No speaker notes
            </div>
          </div>
          <div className="meridian-density">
            Slides per page
            <SegmentedControl
              label="Slides per page"
              items={densities.map((n) => ({ value: String(n), label: n }))}
              value={String(perPage)}
              onValueChange={(value) => {
                const count = densities.find((n) => String(n) === value);
                if (count) setPerPage(count);
                body.current?.scrollTo(0, 0);
              }}
            />
          </div>
          <div className="meridian-actions">
            <Button onClick={() => dialog.current?.close()}>Close</Button>
            <Button variant="primary" onClick={() => window.print()}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z" />
              </svg>
              Print
            </Button>
          </div>
        </div>
        <div
          className="s2g-dialog-body"
          role="region"
          aria-label="Print preview"
          tabIndex={0}
          ref={body}
        >
          {direction && <HandoutPages deck={deck} perPage={perPage} direction={direction} />}
        </div>
      </Dialog>
    </>
  );
}

const handoutStyles = `
  .meridian-handouts.s2g-dialog {
    --s2g-dialog-width: 62rem;
    background: var(--s2g-surface-sunken);
  }
  .meridian-handouts [role=status] {
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
  }
  .meridian-handouts .s2g-dialog-body {
    align-content: start;
    scrollbar-gutter: stable both-edges;
  }
  .s2g-print-preview.meridian-pages > li > div {
    container-type: size;
    align-self: stretch;
    display: grid;
    align-items: center;
  }
  .meridian-pages > li > div > div {
    inline-size: 100%;
    margin-inline: auto;
  }
  .meridian-density, .meridian-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--s2g-space-2);
  }
  .meridian-density label { min-inline-size: 2.75rem; }
  .meridian-handouts .s2g-print-preview[data-per-page="2"] { --s2g-preview-width: 21rem; }
  .meridian-handouts .s2g-print-preview[data-per-page="4"] { --s2g-preview-width: 36rem; }
  @media (width < 44rem) {
    .meridian-handouts .s2g-dialog-header { gap: var(--s2g-space-2); }
    .meridian-density { width: 100%; justify-content: space-between; }
  }
  @media (width < 28rem) {
    .meridian-actions { width: 100%; }
    .meridian-density .s2g-segmented-control { flex: auto; }
    .meridian-actions button { flex: 1; }
    .meridian-handouts .s2g-dialog-body { scrollbar-gutter: auto; }
  }
`;
