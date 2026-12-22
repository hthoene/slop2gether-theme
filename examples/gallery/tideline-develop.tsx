import { useEffect, useRef, useState } from 'react';
import {
  brightnessBins,
  Button,
  EditHistory,
  Histogram,
  ImageComparison,
  PhotoCrop,
  Slider,
  photoCropRect,
  type LinkedImagesView,
} from '@slop2gether/react';
import { Icon } from './tideline-icons';
import { SingleView } from './tideline-library';
import { neutralEdit, type Edit, type Photo } from './tideline-photos';
import { Developed, render, toBlob, useSample, useSource } from './tideline-render';
import { formatTone, isNeutral, neutralTone, toneFields, type Tone } from './tideline-tone';
import type { Tideline } from './use-tideline';

export type DevelopMode = 'adjust' | 'crop' | 'split';

const percent = (share: number) =>
  share === 0 ? 'none' : share < 0.001 ? '<0.1%' : `${(share * 100).toFixed(1)}%`;

function PhotoHistogram({ photo, edit }: { photo: Photo; edit: Edit }) {
  const data = useSample(photo, edit);
  const bins = brightnessBins(data);
  let black = 0;
  let white = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] + data[i + 1] + data[i + 2] === 0) black += 1;
    else if (Math.max(data[i], data[i + 1], data[i + 2]) === 255) white += 1;
  }
  const total = Math.max(1, data.length / 4);
  const [lost, clipped] = [percent(black / total), percent(white / total)];
  return (
    <Histogram
      bins={bins}
      scale="log"
      startLabel={`Black ${lost}`}
      endLabel={`Clipped ${clipped}`}
      label={`Brightness. Pure black: ${lost}. Clipped highlights: ${clipped}.`}
    />
  );
}

/** Give one drag or one run of key presses a shared key, so it becomes a single step. */
function useGesture() {
  const gesture = useRef({ id: 0, time: 0 });
  return {
    begin() {
      gesture.current.id += 1;
    },
    key(name: string, pointer: boolean) {
      const now = Date.now();
      if (!pointer && now - gesture.current.time > 900) gesture.current.id += 1;
      gesture.current.time = now;
      return name + gesture.current.id;
    },
  };
}

function ToneSliders({ app }: { app: Tideline }) {
  const { currentId, edit: save } = app;
  const edit = app.editOf(currentId);
  const gesture = useGesture();
  const pressed = useRef(false);

  function change(id: keyof Tone, value: number, key?: string) {
    if (edit.tone[id] === value) return;
    const { label } = toneFields.find((field) => field.id === id)!;
    save(
      currentId,
      `${label} ${formatTone(id, value)}`,
      { ...edit, tone: { ...edit.tone, [id]: value } },
      key,
    );
  }

  return (
    <div
      className="tideline-sliders"
      onPointerDown={() => {
        pressed.current = true;
        gesture.begin();
      }}
      onPointerUp={() => (pressed.current = false)}
      onPointerCancel={() => (pressed.current = false)}
    >
      {['Light', 'Color'].map((group) => (
        <fieldset key={group}>
          <legend>{group}</legend>
          {toneFields
            .filter((field) => field.group === group)
            .map(({ id, label, min, max, step }) => (
              <div key={id}>
                <Slider
                  label={label}
                  min={min}
                  max={max}
                  step={step}
                  marks={[0]}
                  value={edit.tone[id]}
                  formatValue={(value) => formatTone(id, value)}
                  onChange={(event) => {
                    const value = Number(event.currentTarget.valueAsNumber.toFixed(1));
                    change(id, value, gesture.key(id, pressed.current));
                  }}
                />
                <Button
                  aria-label={`Reset ${label.toLowerCase()}`}
                  title={`Reset ${label.toLowerCase()}`}
                  style={{ visibility: edit.tone[id] ? undefined : 'hidden' }}
                  onClick={(event) => {
                    event.currentTarget.parentElement!.querySelector('input')!.focus();
                    change(id, 0);
                  }}
                >
                  <Icon name="reset" />
                </Button>
              </div>
            ))}
        </fieldset>
      ))}
    </div>
  );
}

export function DevelopPanel({ app }: { app: Tideline }) {
  const { current, currentId } = app;
  const history = app.historyOf(currentId);
  const edit = app.editOf(currentId);
  const untouched = isNeutral(edit.tone) && edit.crop === neutralEdit.crop;
  return (
    <div className="tideline-panel" role="region" aria-label="Develop settings">
      <PhotoHistogram photo={current} edit={edit} />
      <ToneSliders app={app} />
      <section>
        <header>
          <h3>History of {current.name}</h3>
          <Button
            aria-disabled={untouched}
            onClick={() => untouched || app.edit(currentId, 'Reset all settings', neutralEdit)}
          >
            Reset all
          </Button>
        </header>
        <EditHistory
          aria-label={`History of ${current.name}`}
          steps={history.steps}
          currentId={history.steps[history.index].id}
          onChange={(id) => app.restore(currentId, id)}
        />
      </section>
    </div>
  );
}

function CropStage({ app }: { app: Tideline }) {
  const { current, currentId } = app;
  const { crop, tone } = app.editOf(currentId);
  const { image } = useSource(current.src, true);
  const [preview, setPreview] = useState('');
  const gesture = useGesture();
  const pressed = useRef(false);

  // PhotoCrop needs an image, so encode the uncropped photo with its current tone.
  useEffect(() => {
    if (!image) return;
    let url = '';
    let active = true;
    const timer = setTimeout(async () => {
      const canvas = render(image, current, { tone, crop: neutralEdit.crop }, 1600);
      const blob = await toBlob(canvas, 'image/jpeg');
      if (!active) return;
      url = URL.createObjectURL(blob);
      setPreview(url);
    }, 60);
    return () => {
      active = false;
      clearTimeout(timer);
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }, [image, current, tone]);

  return (
    <div
      className="tideline-crop"
      onPointerDown={() => {
        pressed.current = true;
        gesture.begin();
      }}
      onPointerUp={() => (pressed.current = false)}
      onPointerCancel={() => (pressed.current = false)}
    >
      {preview && (
        <PhotoCrop
          src={preview}
          alt={current.alt}
          width={current.width}
          height={current.height}
          ratios={[
            { label: '1:1', ratio: 1 },
            { label: '4:5', ratio: 4 / 5 },
            { label: '3:2', ratio: 3 / 2 },
            { label: '16:9', ratio: 16 / 9 },
          ]}
          value={crop}
          onValueChange={(next) => {
            const label =
              next.rotation !== crop.rotation
                ? 'Rotate'
                : next.ratio !== crop.ratio
                  ? 'Crop format'
                  : 'Crop';
            app.edit(currentId, label, { tone, crop: next }, gesture.key(label, pressed.current));
          }}
        />
      )}
    </div>
  );
}

export function DevelopStage({
  app,
  mode,
  zoom,
  setZoom,
}: {
  app: Tideline;
  mode: DevelopMode;
  zoom: LinkedImagesView;
  setZoom: (view: LinkedImagesView) => void;
}) {
  const { current, currentId } = app;
  const edit = app.editOf(currentId);
  if (mode === 'crop') return <CropStage key={currentId} app={app} />;
  if (mode === 'adjust') {
    return <SingleView app={app} zoom={zoom} setZoom={setZoom} />;
  }
  const { width, height } = photoCropRect(current.width, current.height, edit.crop);
  return (
    <div className="tideline-split">
      <ImageComparison
        key={currentId}
        label={`${current.name} before and after`}
        original={<Developed photo={current} edit={{ ...edit, tone: neutralTone }} large />}
        edited={<Developed photo={current} edit={edit} large alt={current.alt} />}
        style={{ '--s2g-image-comparison-ratio': `${width} / ${height}` }}
      />
    </div>
  );
}
