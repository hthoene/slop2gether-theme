import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Button,
  Dialog,
  PageRangeField,
  parsePageRange,
  PrintPreview,
  SegmentedControl,
} from '@slop2gether/react';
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

export function Handouts({ deck, index = 0 }: { deck: Slide[]; index?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState('');
  const [perPage, setPerPage] = useState<Density>(2);
  const [scope, setScope] = useState('all');
  const [range, setRange] = useState('');
  const selection = parsePageRange(range, deck.length);
  const slides = deck.filter((_, position) => {
    if (scope === 'current') return position === index;
    if (scope === 'custom') return selection.includes(position + 1);
    return true;
  });
  const pages = Math.ceil(slides.length / perPage);

  useLayoutEffect(() => {
    body.current?.scrollTo(0, 0);
  }, [scope, range, perPage, direction]);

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
              {slides.length} {slides.length === 1 ? 'slide' : 'slides'} · {pages}{' '}
              {pages === 1 ? 'page' : 'pages'} · A4 · No speaker notes
            </div>
          </div>
          <div className="meridian-actions">
            <Button onClick={() => dialog.current?.close()}>Close</Button>
            <Button variant="primary" disabled={!pages} onClick={() => window.print()}>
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
          <div className="meridian-selection">
            <div>
              <span>Slides</span>
              <SegmentedControl
                label="Slides"
                items={[
                  { value: 'all', label: 'All' },
                  { value: 'current', label: `Current (${index + 1})` },
                  { value: 'custom', label: 'Custom' },
                ]}
                value={scope}
                onValueChange={setScope}
              />
            </div>
            {scope === 'custom' && (
              <PageRangeField
                label={`Slide numbers (1–${deck.length})`}
                count={deck.length}
                value={range}
                onChange={(event) => setRange(event.target.value)}
              />
            )}
            <div className="meridian-density">
              <span>Slides per page</span>
              <SegmentedControl
                label="Slides per page"
                items={densities.map((n) => ({ value: String(n), label: n }))}
                value={String(perPage)}
                onValueChange={(value) => {
                  const count = densities.find((n) => String(n) === value);
                  if (count) setPerPage(count);
                }}
              />
            </div>
          </div>
        </div>
        <div
          className="s2g-dialog-body"
          role="region"
          aria-label="Print preview"
          tabIndex={0}
          hidden={!pages}
          ref={body}
        >
          {direction && <HandoutPages deck={slides} perPage={perPage} direction={direction} />}
        </div>
      </Dialog>
    </>
  );
}

const handoutStyles = `
  .meridian-handouts.s2g-dialog {
    --s2g-dialog-width: 62rem;
    --handout-height: 49rem;
    block-size: var(--handout-height);
    background: var(--s2g-surface-sunken);
  }
  .meridian-handouts:has(.s2g-dialog-body[hidden]) {
    block-size: fit-content;
    margin-block-start: max(var(--s2g-space-3), (100dvb - var(--handout-height)) / 2);
  }
  .meridian-handouts.s2g-dialog .s2g-dialog-body[hidden] { display: none; }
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
  .meridian-selection, .meridian-actions {
    display: flex;
    gap: var(--s2g-space-2);
    flex-wrap: wrap;
  }
  .meridian-selection {
    inline-size: 100%;
    align-items: start;
    gap: var(--s2g-space-3);
  }
  .meridian-selection > div {
    display: grid;
    gap: var(--s2g-space-1);
    min-inline-size: 0;
  }
  .meridian-selection span, .meridian-selection .s2g-form-field > label {
    font-size: var(--s2g-font-size-sm);
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
  }
  .meridian-selection .s2g-page-range-field { flex: 1 1 13rem; }
  .meridian-selection .s2g-text-field {
    min-block-size: calc(var(--s2g-control-height) + 2 * (var(--s2g-space-1) + var(--s2g-border-width)));
  }
  .meridian-density { margin-inline-start: auto; }
  .meridian-density label { min-inline-size: 2.75rem; }
  .meridian-handouts .s2g-print-preview {
    inline-size: 100%;
    margin-inline: auto;
  }
  .meridian-handouts .s2g-print-preview[data-per-page="2"] {
    --s2g-preview-width: 21rem;
    max-inline-size: 48rem;
  }
  .meridian-handouts .s2g-print-preview[data-per-page="2"]:has(> li:only-child) {
    max-inline-size: 23rem;
  }
  .meridian-handouts .s2g-print-preview[data-per-page="4"] { --s2g-preview-width: 36rem; }
  .meridian-handouts .s2g-print-preview:is([data-per-page="4"], [data-per-page="1"]:has(> li:only-child)) {
    max-inline-size: 46rem;
  }
  @media (width < 46rem) {
    .meridian-handouts .s2g-dialog-header, .meridian-selection { gap: var(--s2g-space-2); }
    .meridian-selection > div { inline-size: 100%; }
    .meridian-selection .meridian-density {
      grid-template-columns: auto 1fr;
      align-items: center;
      gap: var(--s2g-space-2);
    }
    .meridian-selection .s2g-segmented-control label { padding-inline: var(--s2g-space-2); }
  }
  @media (width < 30rem) {
    .meridian-actions { width: 100%; }
    .meridian-actions button { flex: 1; }
    .meridian-handouts .s2g-dialog-body { scrollbar-gutter: auto; }
  }
`;
