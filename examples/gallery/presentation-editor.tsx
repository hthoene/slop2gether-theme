import { useRef, useState, type KeyboardEvent } from 'react';
import {
  Button,
  Dialog,
  FormField,
  IconButton,
  SlideNavigator,
  Textarea,
} from '@slop2gether/react';
import { Handouts } from './meridian-handouts';
import { SlideLayouts } from './meridian-layouts';
import { SlidePhoto, photoStyles } from './meridian-photo';
import { Rehearsal, RehearsalTimer, rehearsalStyles } from './meridian-rehearsal';
import { Frame, frameStyles, useDeck, type Slide } from './meridian-slides';

function SlideShow({
  deck,
  index,
  select,
  rehearsal = false,
}: {
  rehearsal?: boolean;
  deck: Slide[];
  index: number;
  select: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const slide = deck[index];
  const [timing, setTiming] = useState(false);

  function open() {
    dialog.current?.showModal();
    setTiming(rehearsal);
  }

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
      <Button variant={rehearsal ? 'secondary' : 'primary'} onClick={open}>
        {!rehearsal && (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 4v16l13-8Z" />
          </svg>
        )}
        {rehearsal ? 'Rehearse' : 'Present'}
      </Button>
      <Dialog
        className={rehearsal ? 'meridian-practice' : 'meridian-show'}
        ref={dialog}
        aria-label={rehearsal ? 'Rehearsal' : 'Slide show'}
        onKeyDown={navigate}
        onClose={() => setTiming(false)}
      >
        {rehearsal ? (
          <Rehearsal slide={slide} next={deck[index + 1]} />
        ) : (
          <div className="meridian-screen" aria-live="polite" aria-atomic="true">
            <Frame slide={slide} />
          </div>
        )}
        <div className="meridian-controls">
          {timing && <RehearsalTimer />}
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
  const slide = deck[index];

  return (
    <div className="meridian">
      <style>{frameStyles + editorStyles + photoStyles + rehearsalStyles}</style>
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
        <div>
          <Handouts deck={deck} index={index} />
          <SlideShow deck={deck} index={index} select={select} rehearsal />
          <SlideShow deck={deck} index={index} select={select} />
        </div>
      </div>
      <div className="meridian-workspace">
        <SlideNavigator label="Workshop slides" {...navigator} />
        <div className="meridian-stage">
          <Frame key={slide.id} slide={slide} edit={edit} />
          <div className="meridian-settings">
            <SlideLayouts slide={slide} edit={edit} />
            <SlidePhoto slide={slide} edit={edit} />
          </div>
          <FormField label="Speaker notes">
            <Textarea
              key={slide.id}
              rows={3}
              placeholder="Add a cue for rehearsal"
              value={slide.notes}
              onChange={(event) => edit({ ...slide, notes: event.target.value })}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}

const editorStyles = `
  .meridian { container: editor / inline-size; }
  .meridian-tools, .meridian-tools > div, .meridian-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2);
  }
  .meridian-tools {
    margin-block-end: var(--s2g-space-3);
  }
  .meridian-tools > strong {
    margin-inline-end: auto;
    font-weight: var(--s2g-weight-semibold);
  }
  .meridian-workspace {
    container: meridian / inline-size;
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
    grid-template-columns: minmax(0, 1fr) 21rem;
    align-items: start;
    background: var(--s2g-surface-sunken);
    padding: min(3cqi, var(--s2g-space-6));
    gap: var(--s2g-space-4);
  }
  .meridian-settings {
    display: grid;
    grid-area: 1 / 2 / span 2;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s2g-space-4);
  }
  .meridian-show.s2g-dialog {
    --s2g-dialog-width: min(96vi, max(16rem, (100dvb - 7rem) * 1.6));
    padding: var(--s2g-space-2);
    gap: var(--s2g-space-2);
  }
  .meridian-show.s2g-dialog::backdrop {
    background: var(--s2g-surface-sunken);
    transition: none;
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
  @container editor (width < 46rem) {
    .meridian-workspace { grid-template-columns: minmax(0, 1fr); }
    .meridian-workspace .s2g-slide-navigator {
      --s2g-slide-direction: row;
      --s2g-slide-rotation: -90deg;
      --s2g-slide-width: 9rem;
      contain: none;
    }
    .meridian-tools > strong { flex-basis: 100%; }
    .meridian-tools > div:first-of-type { margin-inline-end: auto; }
  }
  @container editor (width < 65rem) {
    .meridian-stage { grid-template-columns: minmax(0, 1fr); }
    .meridian-settings {
      grid-area: auto;
      grid-template-columns: minmax(0, 21rem) minmax(0, 1fr);
      align-items: start;
    }
  }
  @container editor (width < 58rem) {
    .meridian-settings { grid-template-columns: minmax(0, 1fr); gap: var(--s2g-space-3); }
    .meridian-settings .s2g-layout-picker { max-inline-size: 21rem; }
  }
  @container editor (width < 32rem) {
    .meridian-workspace .s2g-slide-navigator { --s2g-slide-width: 6.5rem; }
    .meridian-tools > div { flex-basis: 100%; }
    .meridian-tools > div > button { flex: auto; }
    .meridian-stage { padding: 0; gap: 0; }
    .meridian-settings, .meridian-stage > .s2g-form-field { padding: var(--s2g-space-3); }
  }
`;
