import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  FileInput,
  ImageComparison,
  MobileAppBar,
  Notice,
  PhotoAdjustments,
  PhotoCrop,
  SegmentedControl,
} from '@slop2gether/react';
import {
  downloadProof,
  isEdited,
  neutral,
  Proof,
  usePhotoLibrary,
  type Edit,
  type Photo,
} from './lunar-proofs';
import { photoFilter, proofTools } from './photo-tools';

const editorStyles = `
  .lunar-picker {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: var(--s2g-space-2);
    gap: var(--s2g-space-1);
  }

  .lunar-picker[data-strip] {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: minmax(2.75rem, 1fr);
    overflow-x: auto;
  }

  .lunar-picker .lunar-title {
    display: flex;
    max-inline-size: 100%;
    padding-block-end: var(--s2g-space-2);
    gap: var(--s2g-space-1);
  }

  .lunar-title > :first-child {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .lunar-editor .s2g-mobile-app-bar-actions {
    max-inline-size: 100%;
  }

  .lunar-editor .s2g-mobile-app-bar-actions button[aria-busy='true'] {
    background: var(--s2g-surface);
  }

  @container (width < 21rem) {
    .lunar-editor .s2g-mobile-app-bar {
      flex-wrap: wrap;
    }

    .lunar-editor .s2g-mobile-app-bar-actions {
      flex-basis: 100%;
      justify-content: center;
    }
  }

  @container (width < 15rem) {
    .lunar-editor .s2g-crop-ranges .s2g-slider > :is(input, [data-marks]) {
      grid-area: 2 / 1 / 3 / -1;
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

  .lunar-picker .lunar-proof {
    aspect-ratio: 1;
    background: var(--s2g-surface-sunken);
    overflow: clip;
    border-radius: var(--s2g-radius-xs);
  }

  .lunar-picker[data-strip] .lunar-proof {
    block-size: var(--s2g-space-10);
  }

  .lunar-editor .s2g-photo-preview .lunar-proof {
    block-size: 100%;
  }

  .lunar-editor .s2g-crop-frame img {
    filter: var(--lunar-filter);
  }

  .lunar-tools {
    margin: 0 var(--s2g-space-2) var(--s2g-space-2);
  }

  .lunar-tools > label {
    flex: 1;
    min-block-size: 2.75rem;
  }

  .lunar-tools > label > span,
  .lunar-editor .s2g-mobile-app-bar-actions button > span {
    text-box: trim-both cap alphabetic;
  }
`;

type Edits = Record<string, Edit>;

function PhotoPicker({
  photos,
  edits,
  current,
  filmstrip,
  open,
}: {
  photos: Photo[];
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
        const edit = edits[src] ?? neutral;
        const edited = isEdited(edit);
        const selected = item === current;
        return (
          <Button
            key={src}
            onClick={() => open(item)}
            aria-current={(filmstrip && selected) || undefined}
            data-current={selected || undefined}
            aria-label={title + (edited ? ', edited' : '')}
          >
            <Proof photo={item} edit={edit} />
            {!filmstrip && (
              <span className="lunar-title">
                <span title={title}>{title}</span>
                {edited && (
                  <span style={{ color: 'var(--s2g-text-secondary)', whiteSpace: 'nowrap' }}>
                    · Edited
                  </span>
                )}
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
  edit,
  compare,
  change,
}: {
  photo: Photo;
  edit: Edit;
  compare: boolean;
  change: (edit: Edit) => void;
}) {
  const [tool, select] = useState('adjust');
  const { src, title, alt, width, height } = photo;
  const { crop, values } = edit;
  const cropStyle = {
    '--lunar-filter': photoFilter(values),
    '--s2g-crop-height': 'min(100cqi, max(8rem, 100dvh - 31rem))',
  };
  const edited = <Proof photo={photo} edit={edit} />;

  return (
    <>
      {!compare && (
        <SegmentedControl
          className="lunar-tools"
          label="Editing tool"
          items={[
            { value: 'adjust', label: <span>Adjust</span> },
            { value: 'crop', label: <span>Crop</span> },
          ]}
          value={tool}
          onValueChange={select}
        />
      )}
      <div hidden={compare || tool !== 'adjust'}>
        <PhotoAdjustments
          tools={proofTools(values)}
          onValueChange={(id, value) => change({ ...edit, values: { ...values, [id]: value } })}
          style={{ '--s2g-photo-preview-height': 'min(100cqi, max(6rem, 100dvh - 23rem))' }}
        >
          {edited}
        </PhotoAdjustments>
      </div>
      {!compare && tool === 'crop' && (
        <PhotoCrop
          src={src}
          alt={alt}
          width={width}
          height={height}
          value={crop}
          onValueChange={(crop) => change({ ...edit, crop })}
          style={cropStyle}
        />
      )}
      {compare && (
        <ImageComparison
          label={title}
          original={<img src={src} alt={alt} />}
          edited={edited}
          style={{ '--s2g-image-comparison-ratio': '1', paddingBlockEnd: 'var(--s2g-space-2)' }}
        />
      )}
    </>
  );
}

export function MobilePhotoEditor() {
  const [edits, setEdits] = useState<Edits>({
    'earthrise/apollo8.jpg': {
      ...neutral,
      values: { brightness: -15, contrast: 12, saturate: 45 },
    },
  });
  const [view, setView] = useState<'library' | 'edit' | 'compare'>('library');
  const file = useRef<HTMLInputElement>(null);
  const { photo, photos, open, openFile, status } = usePhotoLibrary(() => {
    if (view === 'library') setView('edit');
  });
  const previous = useRef(view);
  const app = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { src } = photo;
  const library = view === 'library';
  const compare = view === 'compare';
  const edit = edits[src] ?? neutral;

  useLayoutEffect(() => {
    if (!library) {
      app.current
        ?.querySelector('[aria-current]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [library, photo]);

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
          setView(compare ? 'edit' : 'library');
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
          library ? (
            <Button
              aria-busy={status === 'opening'}
              aria-disabled={status === 'opening'}
              onClick={() => file.current?.click()}
            >
              <span>Open photo</span>
            </Button>
          ) : (
            <>
              <Button ref={toggle} onClick={() => setView(compare ? 'edit' : 'compare')}>
                <span>{compare ? 'Edit' : 'Compare'}</span>
              </Button>
              <Button onClick={() => downloadProof(photo, edit)}>
                <span>Save PNG</span>
              </Button>
            </>
          )
        }
      />
      {library && (
        <>
          <div hidden>
            <FileInput
              ref={file}
              accept="image/*"
              aria-label="Open photo"
              onChange={({ currentTarget }) => {
                const selected = currentTarget.files?.[0];
                currentTarget.value = '';
                if (selected) void openFile(selected);
              }}
            />
          </div>
          <p
            style={{
              margin: 'var(--s2g-space-3) var(--s2g-space-4)',
              fontSize: 'var(--s2g-font-size-sm)',
            }}
          >
            Photos stay on this device. Save a PNG copy before leaving to keep your edits.
          </p>
          {status === 'failed' && (
            <Notice
              variant="error"
              role="alert"
              label="Can’t open this photo"
              style={{ margin: 'var(--s2g-space-2)' }}
            >
              Try a different file, such as a JPEG or PNG. Your edits are still here.
            </Notice>
          )}
        </>
      )}
      <PhotoPicker photos={photos} edits={edits} current={photo} filmstrip={!library} open={open} />
      {!library && (
        <PhotoDetail
          photo={photo}
          edit={edit}
          compare={compare}
          change={(next) => setEdits({ ...edits, [src]: next })}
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
        {library
          ? 'Samples · NASA Apollo 8 & 11'
          : src.startsWith('blob:')
            ? `On device · ${photo.width} × ${photo.height} px`
            : 'NASA · Apollo 8 & 11'}
      </div>
    </section>
  );
}
