import { useState } from 'react';
import type { FocalPoint } from '@slop2gether/react';

export type Slide = {
  layout?: 'text' | 'photo' | 'full' | 'center';
  id: string;
  title: string;
  caption: string;
  notes: string;
  image?: { src: string; alt: string; credit?: string; focus: FocalPoint };
};

const slides: Slide[] = [
  {
    id: 'orbit',
    notes:
      'Wait for two guesses before revealing the horizon. Ask which edge made Earth feel farther away.',
    title: 'A sense of scale',
    caption: 'Cover the lunar horizon with your hand. Does Earth look closer now?',
    image: {
      src: 'earthrise/apollo8.jpg',
      focus: { x: 62, y: 34 },
      alt: 'Blue Earth just above the pale slope of the Moon',
      credit: 'NASA / Apollo 8',
    },
  },
  {
    id: 'module',
    layout: 'photo',
    notes:
      'Point to the window on the left. Ask the group to compare its width with the diameter of Earth.',
    title: 'Shift the foreground',
    caption: 'Keep your eye on Earth. How much of the frame does the spacecraft take up?',
    image: {
      src: 'apollo/eagle.jpg',
      focus: { x: 60, y: 21 },
      alt: 'The lunar module fills the frame below a tiny Earth',
      credit: 'NASA / Apollo 11',
    },
  },
  {
    id: 'figure',
    layout: 'full',
    notes: 'Give everyone a moment to count. Would the ladder look as tall without the astronaut?',
    title: 'Find a yardstick',
    caption: 'Use the astronaut as a unit of height. How tall is the ladder behind him?',
    image: {
      src: 'apollo/aldrin.jpg',
      focus: { x: 46, y: 54 },
      alt: 'An astronaut stands near the ladder of the lunar module',
      credit: 'NASA / Apollo 11',
    },
  },
  {
    id: 'print',
    notes: 'Trace the ridges of the sole. Ask for a second clue before moving on to the exercise.',
    title: 'Leave a trace',
    caption: 'The astronaut is out of sight. Which marks still tell you the size of the stones?',
    image: {
      src: 'apollo/bootprint.jpg',
      focus: { x: 50, y: 50 },
      alt: 'A bootprint among small stones in lunar dust',
      credit: 'NASA / Apollo 11',
    },
  },
  {
    id: 'exercise',
    notes:
      'Allow three minutes for the pairs to shoot. Ask each pair to show both frames side by side.',
    title: 'Your turn',
    caption:
      'Photograph a stone twice. Include a hand in just one frame. Show the other image first.',
  },
];

function Copy({
  field,
  slide,
  edit,
}: {
  field: 'title' | 'caption';
  slide: Slide;
  edit?: (slide: Slide) => void;
}) {
  const title = field === 'title';
  const limit = title ? 42 : 120;
  const text = slide[field];
  const label = title ? 'Slide title' : 'Slide caption';
  return (
    <span className={`meridian-${field}`} data-long={text.length > (title ? 24 : 96) || undefined}>
      <span aria-hidden={!!edit}>
        {text}
        {'\u200b'}
      </span>
      {edit && (
        <textarea
          aria-label={label}
          placeholder={title ? 'Title' : 'Caption'}
          aria-description={`Up to ${limit} characters`}
          maxLength={limit}
          value={text}
          onChange={(event) => edit({ ...slide, [field]: event.target.value })}
        />
      )}
    </span>
  );
}

export function Frame({ slide, edit }: { slide: Slide; edit?: (slide: Slide) => void }) {
  const { image, layout = 'text' } = slide;
  return (
    <span className="meridian-frame">
      <span className="meridian-layout" data-photo={!!image} data-layout={layout}>
        <span className="meridian-copy">
          <span className="meridian-imprint">Meridian / Photo studies</span>
          <Copy field="title" slide={slide} edit={edit} />
          <Copy field="caption" slide={slide} edit={edit} />
          {image?.credit && <span className="meridian-credit">{image.credit}</span>}
        </span>
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            draggable={false}
            style={{
              objectPosition: layout === 'full' ? 'center' : `${image.focus.x}% ${image.focus.y}%`,
            }}
          />
        )}
      </span>
    </span>
  );
}

export function useDeck() {
  const [deck, setDeck] = useState(slides);
  const [id, select] = useState(deck[0].id);
  const index = deck.findIndex((entry) => entry.id === id);
  const slide = deck[index];

  function insert(copy: boolean) {
    const next = {
      ...(copy ? slide : { title: '', caption: '', notes: '' }),
      id: `page-${deck.length}`,
    };
    const updated = deck.slice();
    updated.splice(index + 1, 0, next);
    setDeck(updated);
    select(next.id);
  }

  function move(value: string, to: number) {
    const updated = deck.slice();
    const [item] = updated.splice(
      deck.findIndex((entry) => entry.id === value),
      1,
    );
    updated.splice(to, 0, item);
    setDeck(updated);
    select(value);
  }

  function edit(changes: Partial<Slide>) {
    setDeck((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry)),
    );
  }

  const navigator = {
    items: deck.map((entry) => ({
      value: entry.id,
      label: entry.title.trim() || 'Untitled slide',
      preview: <Frame slide={entry} />,
    })),
    value: id,
    onValueChange: select,
    onMove: move,
  };

  return { deck, index, select, insert, edit, navigator };
}

export const frameStyles = `
  .meridian-frame {
    display: block;
    container-type: inline-size;
    font-family: var(--s2g-font-sans);
    text-align: start;
  }
  .meridian-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-block-size: 62.5cqi;
    background: #d7e3fa;
    color: #141d2a;
    font-size: 3.8cqi;
    line-height: 1.32;
    font-weight: 450;
  }
  .meridian-layout[data-photo=true] {
    background: #f5f0e5;
    grid-template-columns: 48% 52%;
    font-size: 3cqi;
  }
  .meridian-layout[data-layout=photo] { grid-template-columns: 52% 48%; }
  .meridian-layout[data-layout=photo] > img { order: -1; }
  .meridian-layout[data-layout=full] {
    grid-template-columns: 58% 42%;
    background: #090a0d;
    color: #f5f0e5;
    font-size: 2.8cqi;
  }
  .meridian-layout[data-layout=full] > img {
    order: -1;
    object-fit: contain;
    padding: 3cqi;
    box-sizing: border-box;
  }
  .meridian-layout[data-layout=full] .meridian-copy { padding-inline-start: 1cqi; }
  .meridian-layout[data-layout=full] .meridian-title { font-size: 6cqi; }
  .meridian-layout[data-layout=full] textarea::placeholder { color: #bdc3cf; }
  .meridian-layout[data-layout=center] { text-align: center; }
  .meridian-layout > img {
    width: 100%;
    height: 100%;
    min-height: 0;
    object-fit: cover;
    background: #090a0d;
    color: #fff;
    font-size: 3cqi;
    contain: size;
  }
  .meridian-copy {
    display: grid;
    grid-template-rows: 1fr auto auto 1fr;
    align-items: start;
    min-inline-size: 0;
    padding: 4.5cqi;
    gap: 3.2cqi;
  }
  .meridian-imprint, .meridian-credit {
    font-size: 1.85cqi;
    font-weight: 600;
    letter-spacing: 0.065em;
    text-transform: uppercase;
  }
  .meridian-credit { align-self: end; }
  .meridian-title, .meridian-caption {
    display: block;
    position: relative;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    min-inline-size: 0;
  }
  .meridian-title {
    font: 500 8.4cqi/1.03 Georgia, serif;
    letter-spacing: -0.045em;
  }
  .meridian-title[data-long] { font-size: 6cqi; }
  .meridian-caption[data-long] { font-size: 0.9em; }
  .meridian-copy :has(> textarea) > span { visibility: hidden; }
  .meridian-copy :has(> textarea) { min-block-size: 1lh; }
  .meridian-copy :has(> textarea:placeholder-shown) { min-block-size: 2lh; }
  .meridian-copy textarea {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    resize: none;
    overflow: hidden;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    color: inherit;
    background: transparent;
    font: inherit;
    text-align: inherit;
    letter-spacing: inherit;
    white-space: inherit;
    overflow-wrap: inherit;
    outline-offset: 0.8cqi;
  }
  .meridian-copy textarea::placeholder { color: #515c69; }
  .meridian-copy textarea:hover { outline: 1px dashed currentColor; }
  .meridian-copy textarea:focus { outline: 2px solid currentColor; }
  @container meridian (width < 32rem) {
    .meridian-layout, .meridian-layout[data-photo=true] {
      grid-template-columns: minmax(0, 1fr);
      min-block-size: 120cqi;
      font-size: 5.3cqi;
    }
    .meridian-layout > img { height: 54cqi; }
    .meridian-layout[data-layout=full] > img { padding-block-end: 0; }
    .meridian-layout[data-layout=full] .meridian-copy { padding-inline-start: 5.5cqi; }
    .meridian-layout[data-layout=full] .meridian-title { font-size: 8cqi; }
    .meridian-imprint, .meridian-credit { font-size: 3.3cqi; }
    .meridian-title { font-size: 10cqi; }
    .meridian-title[data-long] { font-size: 8cqi; }
    .meridian-copy { padding: 5.5cqi; gap: 4cqi; }
  }
`;
