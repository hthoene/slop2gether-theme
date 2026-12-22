import { useLayoutEffect, useRef, useState } from 'react';
import { Button, ImageComparison, MobileAppBar, PhotoAdjustments } from '@slop2gether/react';
import { photoFilter, proofTools } from './photo-tools';

const photos = [
  {
    title: 'Earthrise',
    src: 'earthrise/apollo8.jpg',
    alt: 'Blue Earth rising above a sloping lunar horizon',
  },
  {
    title: 'First frame',
    src: 'earthrise/first-frame.jpg',
    alt: 'A black and white glimpse of Earth behind the Moon',
  },
  {
    title: 'Solar wind',
    src: 'apollo/aldrin.jpg',
    alt: 'Buzz Aldrin beside a foil collector in front of the lunar module',
  },
  {
    title: 'Bootprint',
    src: 'apollo/bootprint.jpg',
    alt: 'Ridges of a single bootprint pressed into lunar soil',
  },
  {
    title: 'Eagle',
    src: 'apollo/eagle.jpg',
    alt: 'Earth high above the gold foil and white panels of the lunar module',
  },
  {
    title: 'In orbit',
    src: 'apollo/horizon.jpg',
    alt: 'A half-lit Earth over the cratered far side of the Moon',
  },
];

const editorStyles = `
  .lunar-picker {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: var(--s2g-space-2);
    gap: var(--s2g-space-1);
  }

  .lunar-picker[data-strip] {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  @container (width < 20.25rem) {
    .lunar-picker[data-strip] {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @container (width < 15rem) {
    .lunar-editor .s2g-mobile-app-bar {
      flex-wrap: wrap;
    }

    .lunar-editor .s2g-mobile-app-bar-actions {
      flex-basis: 100%;
      max-inline-size: 100%;
      justify-content: center;
    }

    .lunar-editor .s2g-photo-range {
      flex-wrap: wrap;
      justify-content: center;
    }

    .lunar-editor .s2g-photo-range > .s2g-slider {
      flex-basis: 100%;
      order: -1;
    }
  }

  .lunar-picker > button {
    min-inline-size: 0;
    padding: var(--s2g-focus-offset);
    flex-direction: column;
    justify-content: start;
    background: transparent;
    border-color: transparent;
  }

  .lunar-picker > button[aria-current],
  .lunar-picker > button[aria-current]:enabled:hover {
    background: var(--s2g-accent);
  }

  .lunar-picker img {
    inline-size: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: var(--s2g-radius-xs);
  }

  .lunar-picker[data-strip] img {
    block-size: var(--s2g-space-10);
  }
`;

type Photo = (typeof photos)[number];
type Edits = Record<string, Record<string, number>>;
const neutral = { brightness: 0, contrast: 0, saturate: 0 };

function PhotoPicker({
  edits,
  current,
  filmstrip,
  open,
}: {
  edits: Edits;
  current: Photo;
  filmstrip: boolean;
  open: (photo: Photo) => void;
}) {
  return (
    <div
      role="group"
      aria-label={filmstrip ? 'Filmstrip' : 'Photo library'}
      className="lunar-picker"
      data-strip={filmstrip || undefined}
    >
      {photos.map((item) => {
        const { src, title } = item;
        const values = edits[src] ?? neutral;
        const edited = Object.values(values).some(Boolean);
        const selected = item === current;
        return (
          <Button
            key={src}
            onClick={() => open(item)}
            aria-current={(filmstrip && selected) || undefined}
            data-current={selected || undefined}
            aria-label={title + (edited ? ', edited' : '')}
          >
            <img src={src} alt="" style={{ filter: photoFilter(values) }} />
            {!filmstrip && (
              <span style={{ paddingBlockEnd: 'var(--s2g-space-2)' }}>
                {title}
                {edited && <span style={{ color: 'var(--s2g-text-secondary)' }}> · Edited</span>}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}

function PhotoDetail({
  photo,
  values,
  compare,
  change,
}: {
  photo: Photo;
  values: Record<string, number>;
  compare: boolean;
  change: (id: string, value: number) => void;
}) {
  const { src, title, alt } = photo;
  const edited = <img src={src} alt={alt} style={{ filter: photoFilter(values) }} />;
  if (compare) {
    return (
      <ImageComparison
        label={title}
        original={<img src={src} alt={alt} />}
        edited={edited}
        style={{ '--s2g-image-comparison-ratio': '1', paddingBlockEnd: 'var(--s2g-space-2)' }}
      />
    );
  }
  return (
    <PhotoAdjustments
      tools={proofTools(values)}
      onValueChange={change}
      style={{ '--s2g-photo-preview-height': 'min(100cqi, max(6rem, 100dvh - 19rem))' }}
    >
      {edited}
    </PhotoAdjustments>
  );
}

export function MobilePhotoEditor() {
  const [edits, setEdits] = useState<Edits>({
    'earthrise/apollo8.jpg': { brightness: -15, contrast: 12, saturate: 45 },
  });
  const [photo, setPhoto] = useState(photos[0]);
  const [view, setView] = useState<'library' | 'adjust' | 'compare'>('library');
  const previous = useRef(view);
  const app = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { src } = photo;
  const library = view === 'library';
  const compare = view === 'compare';
  const values = edits[src] ?? neutral;

  useLayoutEffect(() => {
    if (previous.current === view) return;
    previous.current = view;
    const target = library
      ? app.current?.querySelector<HTMLButtonElement>('button[data-current]')
      : toggle.current;
    target?.focus();
  }, [library, view]);

  return (
    <section
      className="lunar-editor"
      ref={app}
      aria-label="Lunar proofs"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !library) {
          event.stopPropagation();
          setView(compare ? 'adjust' : 'library');
        }
      }}
      style={{
        containerType: 'inline-size',
        maxInlineSize: '24rem',
        marginInline: 'auto',
        background: 'var(--s2g-surface)',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    >
      <style>{editorStyles}</style>
      <MobileAppBar
        headingAs="h3"
        heading={library ? 'Lunar proofs' : photo.title}
        back={library ? undefined : { label: 'Photo library', onClick: () => setView('library') }}
        actions={
          !library && (
            <Button ref={toggle} onClick={() => setView(compare ? 'adjust' : 'compare')}>
              {compare ? 'Adjust' : 'Compare'}
            </Button>
          )
        }
      />
      <PhotoPicker
        edits={edits}
        current={photo}
        filmstrip={!library}
        open={(next) => {
          setPhoto(next);
          if (library) setView('adjust');
        }}
      />
      {!library && (
        <PhotoDetail
          photo={photo}
          values={values}
          compare={compare}
          change={(id, value) => setEdits({ ...edits, [src]: { ...values, [id]: value } })}
        />
      )}
      <div
        style={{
          padding: 'var(--s2g-space-2)',
          color: 'var(--s2g-text-secondary)',
          textAlign: 'center',
          fontSize: 'var(--s2g-font-size-sm)',
        }}
      >
        NASA · Apollo 8 &amp; 11
      </div>
    </section>
  );
}
