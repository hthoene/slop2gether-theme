import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  FileInput,
  IconButton,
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
  usePhotoHistory,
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

  .lunar-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: var(--s2g-space-2);
    margin: 0 var(--s2g-space-2) var(--s2g-space-2);
  }

  .lunar-controls > .s2g-icon-button {
    --s2g-control-height: 2.75rem;
  }

  .lunar-tools {
    flex: 1 1 10rem;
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

type PhotoHistory = ReturnType<typeof usePhotoHistory>;

function PhotoPicker({
  photos,
  getEdit,
  current,
  filmstrip,
  open,
}: {
  photos: Photo[];
  getEdit: (src: string) => Edit;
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
        const edit = getEdit(src);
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

function HistoryButton({
  label,
  disabled,
  onClick,
}: {
  label: 'Undo' | 'Redo';
  disabled: boolean;
  onClick: () => void;
}) {
  const tapping = useRef(false);

  return (
    <IconButton
      label={label}
      title={label}
      aria-disabled={disabled}
      onClick={onClick}
      onTouchStart={(event) => {
        tapping.current = event.touches.length === 1;
      }}
      onPointerCancel={() => {
        tapping.current = false;
      }}
      onTouchEnd={(event) => {
        // Chromium can suppress the click immediately after a fast native slider drag.
        if (!tapping.current || !event.cancelable || event.touches.length) return;
        const { clientX, clientY } = event.changedTouches[0];
        const button = event.currentTarget;
        if (!button.contains(document.elementFromPoint(clientX, clientY))) return;
        event.preventDefault();
        button.focus({ preventScroll: true });
        button.click();
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          transform={label === 'Undo' ? undefined : 'translate(24 0) scale(-1 1)'}
          d="M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7v1"
        />
      </svg>
    </IconButton>
  );
}

function PhotoDetail({
  photo,
  edit,
  compare,
  history,
}: {
  photo: Photo;
  edit: Edit;
  compare: boolean;
  history: PhotoHistory;
}) {
  const [tool, select] = useState('adjust');
  const { src, title, alt, width, height } = photo;
  const { crop, values } = edit;
  const { change, move, canUndo, canRedo } = history;
  const cropStyle = {
    '--lunar-filter': photoFilter(values),
    '--s2g-crop-height': 'min(100cqi, max(8rem, 100dvh - 31rem))',
  };
  const edited = <Proof photo={photo} edit={edit} />;

  return (
    <>
      {!compare && (
        <div className="lunar-controls">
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
          <HistoryButton label="Undo" disabled={!canUndo} onClick={() => move(-1)} />
          <HistoryButton label="Redo" disabled={!canRedo} onClick={() => move(1)} />
        </div>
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
  const history = usePhotoHistory(src);
  const edit = history.current(src);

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
      onPointerDownCapture={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        if ((event.target as Element).closest('input[type="range"], .s2g-crop-frame')) {
          history.begin();
        } else {
          history.end();
        }
      }}
      onPointerUp={history.end}
      onPointerCancel={history.end}
      onLostPointerCapture={history.end}
      onKeyUp={history.end}
      onKeyDown={(event) => {
        if (library || event.defaultPrevented) return;
        if ((event.ctrlKey || event.metaKey) && !event.altKey) {
          const key = event.key.toLowerCase();
          if (key === 'z' || (event.ctrlKey && !event.shiftKey && key === 'y')) {
            event.preventDefault();
            history.move(event.shiftKey || key === 'y' ? 1 : -1);
          }
        } else if (
          !event.repeat &&
          event.target instanceof HTMLInputElement &&
          event.target.type === 'range'
        ) {
          history.begin();
        }
        if (event.key === 'Escape') {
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
      <PhotoPicker
        photos={photos}
        getEdit={history.current}
        current={photo}
        filmstrip={!library}
        open={open}
      />
      {!library && <PhotoDetail photo={photo} edit={edit} compare={compare} history={history} />}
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
