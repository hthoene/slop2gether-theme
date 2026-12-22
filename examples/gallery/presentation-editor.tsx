import { useRef, type KeyboardEvent } from 'react';
import { Button, Dialog, IconButton, SlideNavigator } from '@slop2gether/react';
import { Frame, frameStyles, useDeck, type Slide } from './meridian-slides';

function SlideShow({
  deck,
  index,
  select,
}: {
  deck: Slide[];
  index: number;
  select: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const slide = deck[index];
  function navigate(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    let next;
    switch (event.key) {
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = deck.length - 1;
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
      case 'PageUp':
        next = index - 1;
        break;
      case 'ArrowDown':
      case 'ArrowRight':
      case 'PageDown':
        next = index + 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (deck[next]) select(deck[next].id);
  }

  return (
    <>
      <Button variant="primary" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6 4v16l13-8Z" />
        </svg>
        Present
      </Button>
      <Dialog className="meridian-show" ref={dialog} aria-label="Slide show" onKeyDown={navigate}>
        <div className="meridian-screen" aria-live="polite" aria-atomic="true">
          <Frame slide={slide} />
        </div>
        <div className="meridian-controls">
          {[-1, 1].map((step) => (
            <IconButton
              key={step}
              label={step < 0 ? 'Previous slide' : 'Next slide'}
              aria-disabled={!deck[index + step]}
              onClick={() => select(deck[index + step].id)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d={step < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
              </svg>
            </IconButton>
          ))}
          <span>
            {index + 1} / {deck.length}
          </span>
          <Button onClick={() => dialog.current?.close()}>Exit</Button>
        </div>
      </Dialog>
    </>
  );
}

export function PresentationEditor() {
  const { deck, index, select, insert, edit, navigator } = useDeck();

  return (
    <div className="meridian">
      <style>{frameStyles + editorStyles}</style>
      <div className="meridian-tools">
        <strong>Meridian · Photo lab</strong>
        <div>
          <Button onClick={() => insert(false)}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M12 4v16M4 12h16" />
            </svg>
            Add slide
          </Button>
          <Button onClick={() => insert(true)}>Duplicate</Button>
        </div>
        <SlideShow deck={deck} index={index} select={select} />
      </div>
      <div className="meridian-workspace">
        <SlideNavigator label="Workshop slides" {...navigator} />
        <div className="meridian-stage">
          <Frame key={navigator.value} slide={deck[index]} edit={edit} />
        </div>
      </div>
    </div>
  );
}

const editorStyles = `
  .meridian { container: meridian / inline-size; }
  .meridian-tools, .meridian-tools > div, .meridian-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2);
  }
  .meridian-tools {
    margin-block-end: var(--s2g-space-3);
  }
  .meridian-tools strong {
    margin-inline-end: auto;
    font-weight: var(--s2g-weight-semibold);
  }
  .meridian-workspace {
    display: grid;
    grid-template-columns: 12rem minmax(0, 1fr);
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-md);
    overflow: clip;
  }
  .meridian-workspace .s2g-slide-navigator {
    padding: var(--s2g-space-2);
    --s2g-slide-height: none;
    min-block-size: 0;
    contain: size;
  }
  .meridian-stage {
    display: grid;
    align-items: center;
    background: var(--s2g-surface-sunken);
    padding: 3cqi;
  }
  .meridian-show.s2g-dialog {
    --s2g-dialog-width: min(96vi, max(16rem, (100dvb - 7rem) * 1.6));
    padding: var(--s2g-space-2);
    gap: var(--s2g-space-2);
  }
  .meridian-screen { container: meridian / inline-size; }
  @media (orientation: landscape) {
    .meridian-screen { container-name: screen; }
  }
  .meridian-controls {
    position: sticky;
    bottom: 0;
    background: var(--s2g-surface-raised);
    justify-content: center;
    font-variant-numeric: tabular-nums;
  }
  .meridian-controls > span { margin-inline: var(--s2g-space-2); }
  @container meridian (width < 46rem) {
    .meridian-workspace { grid-template-columns: minmax(0, 1fr); }
    .meridian-workspace .s2g-slide-navigator {
      --s2g-slide-direction: row;
      --s2g-slide-rotation: -90deg;
      --s2g-slide-width: 9rem;
      contain: none;
    }
    .meridian-tools strong { flex-basis: 100%; }
    .meridian-tools > div { margin-inline-end: auto; }
  }
  @container meridian (width < 32rem) {
    .meridian-workspace .s2g-slide-navigator { --s2g-slide-width: 6.5rem; }
    .meridian-tools strong { flex: 1; }
    .meridian-tools > div { order: 1; flex-basis: 100%; }
    .meridian-tools > div button { flex: auto; }
    .meridian-stage { padding: 0; }
  }
`;
