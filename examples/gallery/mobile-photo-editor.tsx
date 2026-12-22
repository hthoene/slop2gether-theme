import { useLayoutEffect, useRef, useState, type HTMLAttributes } from 'react';
import {
  Button,
  FileInput,
  Filmstrip,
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
import { ProofHistogram } from './photo-histogram';
import { photoFilter, proofPresets, proofTools } from './photo-tools';

const editorStyles = `
  .lunar-picker {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: var(--s2g-space-2);
    gap: var(--s2g-space-1);
  }

  .lunar-picker > div {
    position: relative;
    min-inline-size: 0;
  }

  .lunar-picker .lunar-title {
    align-self: stretch;
    display: grid;
    align-content: center;
    min-block-size: 2.75rem;
    padding-inline-end: calc(2.75rem + var(--s2g-space-1));
    text-align: start;
  }

  .lunar-title > span {
    display: flex;
    min-inline-size: 0;
    gap: var(--s2g-space-1);
  }

  .lunar-title bdi {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .lunar-pair small,
  .lunar-title > small {
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
  }

  .lunar-picker .s2g-icon-button {
    position: absolute;
    inset-inline-end: var(--s2g-space-1);
    inset-block-end: var(--s2g-space-1);
  }

  .lunar-pair .s2g-icon-button,
  .lunar-picker .s2g-icon-button {
    --s2g-control-height: 2.75rem;
    background: var(--s2g-surface);
    border-color: transparent;
  }

  .lunar-pair .s2g-icon-button:hover,
  .lunar-picker .s2g-icon-button:hover {
    background: var(--s2g-surface-sunken);
  }

  .lunar-filter {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2);
    margin: var(--s2g-space-2);
  }

  .lunar-filter .s2g-segmented-control {
    flex: 1 1 auto;
  }

  .lunar-filter label {
    min-block-size: 2.75rem;
    padding-inline: var(--s2g-space-2);
    font-variant-numeric: tabular-nums;
  }

  .lunar-comparison {
    margin: var(--s2g-space-2);
  }

  .lunar-comparison > label {
    min-block-size: 2.75rem;
    padding-inline: var(--s2g-space-1);
  }

  .lunar-pair {
    display: grid;
    gap: var(--s2g-space-2);
    padding-inline: var(--s2g-space-2);
  }

  .lunar-pair figure {
    min-inline-size: 0;
    margin: 0;
  }

  .lunar-pair figcaption {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
  }

  .lunar-pair .lunar-title {
    flex: 1;
    min-inline-size: 0;
    font-weight: var(--s2g-weight-semibold);
  }

  .lunar-pair .lunar-proof {
    block-size: clamp(9rem, 50dvh - 12rem, min(100cqi, 16rem));
    background: var(--s2g-surface-sunken);
  }

  @container (width >= 34rem) {
    .lunar-pair {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .lunar-pair .lunar-proof {
      block-size: clamp(12rem, 100dvh - 23rem, 50cqi);
    }
  }

  @media (max-height: 38rem) {
    .lunar-pair {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .lunar-pair figcaption {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0;
      font-size: var(--s2g-font-size-sm);
    }

    .lunar-pair .s2g-icon-button {
      grid-area: 1 / 2 / 3;
    }
  }

  .lunar-filter .s2g-icon-button {
    --s2g-control-height: 2.75rem;
  }

  .lunar-editor .s2g-filmstrip-track > button:has(.lunar-mark) {
    position: relative;
  }

  .lunar-mark {
    position: absolute;
    inset-inline-end: var(--s2g-focus-offset);
    inset-block-end: var(--s2g-focus-offset);
    inline-size: var(--s2g-space-3);
    color: var(--s2g-text);
    background: var(--s2g-surface);
    border-radius: var(--s2g-radius-xs);
  }

  .lunar-editor .s2g-mobile-app-bar-actions {
    max-inline-size: 100%;
  }

  .lunar-editor .s2g-mobile-app-bar-actions button[aria-busy='true'] {
    background: var(--s2g-surface);
  }

  @container (width < 21rem) {
    .lunar-picker .lunar-title,
    .lunar-comparison,
    .lunar-filter {
      font-size: var(--s2g-font-size-sm);
    }

    .lunar-editor:not(:has(.lunar-pair)) .s2g-mobile-app-bar {
      flex-wrap: wrap;
    }

    .lunar-editor:not(:has(.lunar-pair)) .s2g-mobile-app-bar-actions {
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

  .lunar-picker > div > :first-child {
    inline-size: 100%;
    min-inline-size: 0;
    padding: var(--s2g-focus-offset);
    flex-direction: column;
    justify-content: start;
    background: transparent;
    border-color: transparent;
  }

  .lunar-picker .lunar-proof {
    aspect-ratio: 1;
    background: var(--s2g-surface-sunken);
    overflow: clip;
    border-radius: var(--s2g-radius-xs);
  }

  .lunar-editor .s2g-photo-adjustments > .s2g-photo-preview {
    grid-template-rows: minmax(9rem, min(100cqi, 100dvh - 37rem)) auto;
    block-size: auto;
  }

  .lunar-presets {
    --s2g-filmstrip-size: clamp(3.5rem, 20cqi - 0.35rem, 4.5rem);
    inline-size: 100%;
    padding-block-start: var(--s2g-space-1);
    background: var(--s2g-surface);
  }

  .lunar-presets .s2g-filmstrip-track {
    gap: var(--s2g-space-1);
  }

  .lunar-presets .s2g-filmstrip-track > button {
    display: grid;
    grid-template-rows: 1fr auto;
    gap: var(--s2g-space-1);
    block-size: calc(var(--s2g-filmstrip-size) + 1.25rem);
    font: inherit;
    font-size: var(--s2g-font-size-sm);
    color: var(--s2g-text);
  }

  .lunar-presets .s2g-filmstrip-track > button > :last-child {
    text-box: trim-both cap alphabetic;
    margin-block: var(--s2g-space-1);
  }

  .lunar-editor .s2g-photo-preview .lunar-proof {
    block-size: 100%;
  }

  .lunar-editor .s2g-histogram {
    --s2g-histogram-height: 2.5rem;
    margin: 0 var(--s2g-space-3) var(--s2g-space-1);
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
    flex: 1 1 9rem;
  }

  @container (width < 16.5rem) {
    .lunar-tools {
      flex-basis: 100%;
    }
  }

  .lunar-tools > label {
    flex: 1;
    min-block-size: 2.75rem;
  }

  .lunar-transfer {
    display: grid;
    grid-template-columns: minmax(0, 1fr) repeat(2, 4.5rem);
    align-items: center;
    gap: var(--s2g-space-2);
    padding: var(--s2g-space-2);
    --s2g-control-height: 2.75rem;
  }

  .lunar-transfer [role='status'] {
    font-size: var(--s2g-font-size-sm);
    color: var(--s2g-text-secondary);
  }

  .lunar-transfer bdi {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: var(--s2g-text);
  }

  @container (width < 17rem) {
    .lunar-transfer {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      text-align: center;
    }

    .lunar-transfer [role='status'] {
      grid-column: 1 / -1;
    }
  }

  .lunar-transfer button > span,
  .lunar-filter label > span,
  .lunar-comparison label > span,
  .lunar-tools > label > span,
  .lunar-editor .s2g-mobile-app-bar-actions button > span {
    text-box: trim-both cap alphabetic;
  }
`;

type PhotoHistory = ReturnType<typeof usePhotoHistory>;

type Library = ReturnType<typeof usePhotoLibrary>;

function Heart({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M12 21 3.8 13A5.9 5.9 0 0 1 12 4.5 5.9 5.9 0 0 1 20.2 13Z" />
    </svg>
  );
}

function FavoriteButton({ library, photo }: { library: Library; photo: Photo }) {
  const { favorites, filtered, toggleFavorite } = library;
  const active = favorites.has(photo.src);
  return (
    <IconButton
      label={`Favorite ${photo.title}`}
      title={active ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={active}
      onClick={({ currentTarget }) => {
        const card = currentTarget.parentElement;
        if (
          filtered &&
          favorites.size > 1 &&
          card?.parentElement?.classList.contains('lunar-picker')
        ) {
          const neighbor = card.nextElementSibling ?? card.previousElementSibling;
          neighbor?.querySelector<HTMLButtonElement>('[aria-pressed]')?.focus();
        }
        toggleFavorite(photo);
      }}
      {...useSliderTap()}
    >
      <Heart filled={active} />
    </IconButton>
  );
}

function PhotoTitle({ title, edited }: { title: string; edited?: boolean }) {
  const [name, suffix] = title.split(/ (\(\d+\))$/);
  return (
    <span className="lunar-title">
      <span title={title}>
        <bdi>{name}</bdi>
        {suffix}
      </span>
      {edited && <small>Edited</small>}
    </span>
  );
}

function PhotoPicker({
  library,
  getEdit,
  filmstrip,
}: {
  library: Library;
  getEdit: (src: string) => Edit;
  filmstrip: boolean;
}) {
  const { visible, total, photo: current, open, favorites, filtered, filter } = library;
  const { reference, favoriteCount } = library;
  const items = visible.map((photo) => {
    const edit = getEdit(photo.src);
    const edited = isEdited(edit);
    const favorite = favorites.has(photo.src);
    return {
      photo,
      edited,
      value: photo.src,
      label: photo.title + (edited ? ', edited' : '') + (favorite ? ', favorite' : ''),
      preview: (
        <>
          <Proof photo={photo} edit={edit} lazy />
          {filmstrip && !filtered && favorite && <Heart className="lunar-mark" filled />}
        </>
      ),
    };
  });

  return (
    <>
      <div className="lunar-filter">
        <SegmentedControl
          label={reference ? 'Filter other photos' : 'Filter photos'}
          items={[
            {
              value: 'all',
              label: (
                <span>
                  {reference ? 'All others' : 'All'} ({total})
                </span>
              ),
            },
            {
              value: 'favorites',
              label: <span>Favorites ({favoriteCount})</span>,
              disabled: !favoriteCount,
            },
          ]}
          value={filtered ? 'favorites' : 'all'}
          onValueChange={(value) => filter(value === 'favorites')}
        />
        {filmstrip && !reference && <FavoriteButton library={library} photo={current} />}
      </div>
      {filmstrip ? (
        <Filmstrip
          label="Filmstrip"
          items={items}
          value={current.src}
          onValueChange={(src) => open(visible.find((photo) => photo.src === src)!)}
          style={{ margin: 'var(--s2g-space-1)' }}
        />
      ) : (
        <div role="group" aria-label="Photo library" className="lunar-picker">
          {items.map(({ photo, edited, label, preview }) => (
            <div key={photo.src}>
              <Button
                onClick={() => open(photo)}
                data-current={photo === current || undefined}
                aria-label={label}
              >
                {preview}
                <PhotoTitle title={photo.title} edited={edited} />
              </Button>
              <FavoriteButton library={library} photo={photo} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function useSliderTap(): Pick<
  HTMLAttributes<HTMLElement>,
  'onTouchStart' | 'onPointerCancel' | 'onTouchEnd'
> {
  const tapping = useRef(false);

  return {
    onTouchStart: (event) => {
      tapping.current = event.touches.length === 1;
    },
    onPointerCancel: () => {
      tapping.current = false;
    },
    onTouchEnd: (event) => {
      // Chromium can suppress the click immediately after a fast native slider drag.
      if (!tapping.current || !event.cancelable || event.touches.length) return;
      const { clientX, clientY } = event.changedTouches[0];
      const button = (event.target as Element).closest('button');
      if (!button?.contains(document.elementFromPoint(clientX, clientY))) return;
      event.preventDefault();
      button.focus({ preventScroll: true });
      button.click();
    },
  };
}

function TransferAdjustments({ history, title }: { history: PhotoHistory; title: string }) {
  const { copiedFrom, copy, paste, canPaste } = history;
  return (
    <div className="lunar-transfer">
      <div role="status">
        {copiedFrom ? 'Copied from' : 'Adjustments'}
        <bdi title={copiedFrom}>{copiedFrom ?? 'No copy yet'}</bdi>
      </div>
      <Button aria-label="Copy adjustments" onClick={() => copy(title)} {...useSliderTap()}>
        <span>Copy</span>
      </Button>
      <Button
        aria-label="Paste adjustments"
        aria-disabled={!canPaste}
        onClick={paste}
        {...useSliderTap()}
      >
        <span>Paste</span>
      </Button>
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
  return (
    <IconButton
      label={label}
      title={label}
      aria-disabled={disabled}
      onClick={onClick}
      {...useSliderTap()}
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

function Presets({ photo, edit, history }: { photo: Photo; edit: Edit; history: PhotoHistory }) {
  const { preset, custom, apply } = history;
  const options: Record<string, Edit['values']> = custom
    ? { ...proofPresets, Custom: custom }
    : proofPresets;

  return (
    <Filmstrip
      className="lunar-presets"
      label="Photo presets"
      previousLabel="Previous preset"
      nextLabel="Next preset"
      items={Object.entries(options).map(([label, values]) => ({
        label,
        value: label,
        preview: (
          <>
            <Proof photo={photo} edit={{ crop: edit.crop, values }} />
            <span>{label}</span>
          </>
        ),
      }))}
      value={preset}
      onValueChange={(label) => apply(options[label])}
      {...useSliderTap()}
    />
  );
}

function Comparison({ library, history }: { library: Library; history: PhotoHistory }) {
  const { photo, reference, comparePhotos, visible } = library;
  return (
    <>
      <SegmentedControl
        className="lunar-comparison"
        label="Compare"
        items={[
          { value: 'edits', label: <span>Before &amp; after</span> },
          {
            value: 'photos',
            label: <span>Two photos</span>,
            disabled: !reference && visible.length < 2,
            disabledReason: library.filtered ? 'Show all photos first' : 'Open another photo first',
          },
        ]}
        value={reference ? 'photos' : 'edits'}
        onValueChange={(value) => comparePhotos(value === 'photos')}
      />
      {reference ? (
        <div className="lunar-pair">
          {[reference, photo].map((item, index) => (
            <figure key={index}>
              <figcaption>
                <small>{index ? 'Selected' : 'Reference'}</small>
                <PhotoTitle title={item.title} />
                <FavoriteButton library={library} photo={item} />
              </figcaption>
              <Proof key={item.src} photo={item} edit={history.current(item.src)} />
            </figure>
          ))}
        </div>
      ) : (
        <ImageComparison
          label={photo.title}
          original={<img src={photo.src} alt={photo.alt} />}
          edited={<Proof photo={photo} edit={history.current(photo.src)} />}
          style={{ '--s2g-image-comparison-ratio': '1', paddingBlockEnd: 'var(--s2g-space-2)' }}
        />
      )}
    </>
  );
}

function PhotoDetail({
  library,
  edit,
  compare,
  history,
}: {
  library: Library;
  edit: Edit;
  compare: boolean;
  history: PhotoHistory;
}) {
  const [tool, select] = useState('adjust');
  const { photo } = library;
  const { src, title, alt, width, height } = photo;
  const { crop, values } = edit;
  const { change, move, canUndo, canRedo } = history;
  const cropStyle = {
    '--lunar-filter': photoFilter(values),
    '--s2g-crop-height': 'min(100cqi, max(8rem, 100dvh - 35rem))',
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
      {!compare && <ProofHistogram key={src} photo={photo} edit={edit} />}
      <div hidden={compare || tool !== 'adjust'}>
        <PhotoAdjustments
          tools={proofTools(values)}
          onValueChange={(id, value) => change({ ...edit, values: { ...values, [id]: value } })}
        >
          {edited}
          <Presets photo={photo} edit={edit} history={history} />
        </PhotoAdjustments>
        <TransferAdjustments history={history} title={title} />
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
      {compare && <Comparison library={library} history={history} />}
    </>
  );
}

export function MobilePhotoEditor() {
  const [view, setView] = useState<'library' | 'edit' | 'compare'>('library');
  const file = useRef<HTMLInputElement>(null);
  const collection = usePhotoLibrary(() => {
    if (view === 'library') setView('edit');
  });
  const { photo, openFiles, status, reference, comparePhotos, swap } = collection;
  const previous = useRef(view);
  const app = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { src } = photo;
  const library = view === 'library';
  const compare = view === 'compare';
  const history = usePhotoHistory(src);
  const edit = history.current(src);

  function leaveComparison(next: 'edit' | 'library') {
    comparePhotos(false);
    setView(next);
  }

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
          leaveComparison(compare ? 'edit' : 'library');
        }
      }}
      style={{
        containerType: 'inline-size',
        maxInlineSize: reference ? '48rem' : '24rem',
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
        heading={library ? 'Lunar proofs' : reference ? 'Compare' : photo.title}
        back={
          library
            ? undefined
            : { label: 'Photo library', onClick: () => leaveComparison('library') }
        }
        actions={
          library ? (
            <Button
              aria-busy={status.opening}
              aria-disabled={status.opening}
              onClick={() => file.current?.click()}
            >
              <span>Open photos</span>
            </Button>
          ) : (
            <>
              <Button
                ref={toggle}
                onClick={() => (compare ? leaveComparison('edit') : setView('compare'))}
              >
                <span>{compare ? 'Edit' : 'Compare'}</span>
              </Button>
              {reference ? (
                <Button onClick={swap}>
                  <span>Swap</span>
                </Button>
              ) : (
                <Button onClick={() => downloadProof(photo, edit)}>
                  <span>Save PNG</span>
                </Button>
              )}
            </>
          )
        }
      />
      {library && (
        <>
          <div hidden>
            <FileInput
              ref={file}
              multiple
              accept="image/*"
              aria-label="Open photos"
              onChange={({ currentTarget }) => {
                const selected = Array.from(currentTarget.files ?? []);
                currentTarget.value = '';
                if (selected.length) void openFiles(selected);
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
          <div role="status" style={{ paddingInline: 'var(--s2g-space-4)' }}>
            {status.opening && 'Opening photos…'}
            {status.added > 0 &&
              `Added ${status.added} ${status.added === 1 ? 'photo' : 'photos'}.`}
          </div>
          {status.failed.length > 0 && (
            <Notice
              variant="error"
              role="alert"
              label={`Couldn’t open ${status.failed.length} ${status.failed.length === 1 ? 'file' : 'files'}`}
              style={{ margin: 'var(--s2g-space-2)' }}
            >
              <div style={{ maxBlockSize: '6lh', overflow: 'auto' }}>
                {status.failed.map((name, index) => (
                  <div key={index}>
                    <bdi>{name}</bdi>
                  </div>
                ))}
              </div>
              Try a JPEG or PNG copy.
            </Notice>
          )}
        </>
      )}
      <PhotoPicker library={collection} getEdit={history.current} filmstrip={!library} />
      {!library && (
        <PhotoDetail library={collection} edit={edit} compare={compare} history={history} />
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
          : reference
            ? 'Use the filmstrip to change the selected photo.'
            : src.startsWith('blob:')
              ? `On device · ${photo.width} × ${photo.height} px`
              : 'NASA · Apollo 8 & 11'}
      </div>
    </section>
  );
}
