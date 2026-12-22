import { useEffect, useRef, useState } from 'react';
import { Button, Checkbox, Dialog, photoCropRect } from '@slop2gether/react';
import { Developed } from './tideline-render';
import { neutralEdit, type Edit, type Photo } from './tideline-photos';
import { formatTone, toneFields, type ToneKey } from './tideline-tone';
import type { Tideline } from './use-tideline';

type Setting = ToneKey | 'crop';

function changedSettings(edit: Edit): Setting[] {
  return toneFields.filter(({ id }) => edit.tone[id] !== 0).map(({ id }) => id);
}

function cropSummary({ width, height }: Photo, { crop }: Edit) {
  if (crop === neutralEdit.crop) return 'Full frame';
  const rect = photoCropRect(width, height, crop);
  const size = `${Math.round(rect.width)} × ${Math.round(rect.height)} px`;
  return crop.rotation ? `${size}, ${crop.rotation}°` : size;
}

export function merge(from: Edit, settings: readonly Setting[], target: Edit): Edit {
  const tone = { ...target.tone };
  for (const id of settings) if (id !== 'crop') tone[id] = from.tone[id];
  return { tone, crop: settings.includes('crop') ? from.crop : target.crop };
}

type Draft = { key: string; settings: Setting[]; targets: string[] };

function startDraft({ current, selected, editOf }: Tideline, others: Photo[], key: string): Draft {
  const chosen = selected.filter((photo) => photo !== current);
  return {
    key,
    settings: changedSettings(editOf(current.id)),
    targets: (chosen.length ? chosen : others).map(({ id }) => id),
  };
}

function ApplyForm({
  app,
  others,
  draft,
  setDraft,
  close,
}: {
  app: Tideline;
  others: Photo[];
  draft: Draft;
  setDraft: (draft: Draft) => void;
  close: () => void;
}) {
  const { current } = app;
  const { settings, targets } = draft;
  const source = app.editOf(current.id);

  function toggle<T>(list: T[], value: T) {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  function row(id: Setting, label: string, value: string) {
    return (
      <label key={id}>
        <Checkbox
          checked={settings.includes(id)}
          onChange={() => setDraft({ ...draft, settings: toggle(settings, id) })}
        />
        <span>{label}</span>
        <span>{value}</span>
      </label>
    );
  }

  function target(photo: Photo) {
    const chosen = targets.includes(photo.id);
    const edit = app.editOf(photo.id);
    return (
      <label key={photo.id}>
        <Developed photo={photo} edit={chosen ? merge(source, settings, edit) : edit} />
        <Checkbox
          checked={chosen}
          onChange={() => setDraft({ ...draft, targets: toggle(targets, photo.id) })}
        />
        <bdi>{photo.name}</bdi>
      </label>
    );
  }

  const count = targets.length === 1 ? '1 photo' : `${targets.length} photos`;
  return (
    <form
      className="s2g-dialog-form"
      onSubmit={(event) => {
        event.preventDefault();
        app.apply(current, targets, (edit) => merge(source, settings, edit));
        close();
      }}
    >
      <div className="s2g-dialog-header">
        <h2 className="s2g-dialog-title" id="tideline-apply">
          Apply settings from {current.name}
        </h2>
      </div>
      <div className="s2g-dialog-body tideline-apply">
        <fieldset>
          <legend>Settings</legend>
          {toneFields.map(({ id, label }) => row(id, label, formatTone(id, source.tone[id])))}
          {row('crop', 'Crop and rotation', cropSummary(current, source))}
        </fieldset>
        <fieldset>
          <legend>Photos, shown with the chosen settings</legend>
          {others.length ? (
            <div className="tideline-targets">{others.map(target)}</div>
          ) : (
            <p>Select more photos in the grid or filmstrip first.</p>
          )}
        </fieldset>
      </div>
      <div className="s2g-dialog-actions">
        <Button onClick={close}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={!targets.length || !settings.length}>
          Apply to {count}
        </Button>
      </div>
    </form>
  );
}

export function ApplyDialog({
  app,
  open,
  onClose,
}: {
  app: Tideline;
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [saved, setDraft] = useState<Draft>();
  const { current, selected, photos } = app;
  const others = photos.filter(
    (photo) => photo !== current && (selected.includes(photo) || photo.scene === current.scene),
  );
  // Reopening keeps the choices until the photo, its settings or the selection change.
  const history = app.historyOf(current.id);
  const key = [current.id, history.steps[history.index].label, ...app.selectedIds].join();
  const draft = saved?.key === key ? saved : startDraft(app, others, key);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <Dialog
      ref={dialog}
      aria-labelledby="tideline-apply"
      stickyHeader
      stickyActions
      style={{ '--s2g-dialog-width': '34rem' }}
      onClose={onClose}
    >
      {open && (
        <ApplyForm
          app={app}
          others={others}
          draft={draft}
          setDraft={setDraft}
          close={() => dialog.current?.close()}
        />
      )}
    </Dialog>
  );
}
