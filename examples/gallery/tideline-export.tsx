import { useEffect, useRef, useState } from 'react';
import {
  BatchRename,
  Button,
  Dialog,
  FormField,
  FormGroup,
  Notice,
  NumberField,
  Progress,
  SegmentedControl,
  initialRenameRule,
  photoCropRect,
  planBatchRename,
} from '@slop2gether/react';
import type { Photo } from './tideline-photos';
import { decodePhoto, render, toBlob } from './tideline-render';
import { zipFiles } from './tideline-zip';
import type { Tideline } from './use-tideline';

const formats = {
  jpeg: { label: 'JPEG', type: 'image/jpeg', extension: '.jpg' },
  png: { label: 'PNG', type: 'image/png', extension: '.png' },
};

const sizes = [
  { value: 'full', label: 'Full size' },
  { value: '1080', label: '1080 px' },
  { value: '640', label: '640 px' },
  { value: 'custom', label: 'Custom' },
];

type Result = { saved: number; failed: string[]; file?: string };

function download(blob: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

function useDraft(app: Tideline) {
  const [scope, setScope] = useState<'selected' | 'picked'>('picked');
  const [format, setFormat] = useState<keyof typeof formats>('jpeg');
  const [size, setSize] = useState('full');
  const [custom, setCustom] = useState('800');
  const [renaming, setRenaming] = useState(true);
  const [rule, setRule] = useState({ ...initialRenameRule, base: 'Tideline' });
  const picked = app.photos.filter((photo) => app.markOf(photo.id).flag === 'pick');
  const photos = scope === 'picked' ? picked : app.selected;
  const { extension } = formats[format];
  const used = new Set<string>();
  const items = photos.map((photo) => {
    const stem = photo.name.replace(/\.[^.]+$/, '');
    let name = stem + extension;
    // Photos from different folders can share a name.
    for (let copy = 2; used.has(name.toLowerCase()); copy += 1)
      name = `${stem} (${copy})${extension}`;
    used.add(name.toLowerCase());
    return { id: photo.id, parent: 'export', name };
  });
  const plan = planBatchRename(items, rule);
  const edge = size === 'full' ? Infinity : Number(size === 'custom' ? custom : size);
  const badSize = !(edge >= 16 && (edge === Infinity || (Number.isInteger(edge) && edge <= 12000)));
  const badNames = renaming && (!!plan.issue || plan.errors > 0);
  const names = items.map(({ id, name }) => (renaming ? (plan.changes.get(id) ?? name) : name));
  return {
    ...{ scope, setScope, format, setFormat, size, setSize, custom, setCustom },
    ...{ renaming, setRenaming, plan, setRule, picked, photos, names, edge, badSize, badNames },
  };
}

type Draft = ReturnType<typeof useDraft>;

function useExport(app: Tideline, { photos, names, edge, format }: Draft) {
  const [done, setDone] = useState<number>();
  const [result, setResult] = useState<Result>();
  const stopped = useRef(false);

  async function save(photo: Photo) {
    const image = await decodePhoto(photo.src);
    return toBlob(render(image, photo, app.editOf(photo.id), edge), formats[format].type);
  }

  async function start() {
    stopped.current = false;
    setResult(undefined);
    const files: { name: string; blob: Blob }[] = [];
    const failed: string[] = [];
    for (const [index, photo] of photos.entries()) {
      setDone(index);
      // Let the progress and the cancel button respond between photos.
      await new Promise((resolve) => setTimeout(resolve));
      if (stopped.current) break;
      try {
        files.push({ name: names[index], blob: await save(photo) });
      } catch {
        failed.push(photo.name);
      }
    }
    if (!stopped.current) {
      const single = files.length === 1 && !failed.length;
      const file = single ? files[0].name : 'tideline-photos.zip';
      if (files.length) download(single ? files[0].blob : await zipFiles(files), file);
      setResult({ saved: files.length, failed, file });
      if (files.length) {
        app.setMessage(`Exported ${files.length === 1 ? '1 photo' : files.length + ' photos'}`);
      }
    }
    setDone(undefined);
  }

  return {
    done,
    result,
    start,
    stop: () => (stopped.current = true),
    clear: () => setResult(undefined),
  };
}

function sizeHint({ photos, edge }: Draft, app: Tideline) {
  let longest = 0;
  let text = '';
  for (const photo of photos) {
    const { width, height } = photoCropRect(photo.width, photo.height, app.editOf(photo.id).crop);
    const scale = Math.min(1, edge / Math.max(width, height));
    if (Math.max(width, height) * scale <= longest) continue;
    longest = Math.max(width, height) * scale;
    text = `Largest: ${Math.round(width * scale)} × ${Math.round(height * scale)} px. `;
  }
  return text + 'Photos are never enlarged.';
}

function ExportFields({ app, draft }: { app: Tideline; draft: Draft }) {
  const { custom, badSize, plan } = draft;
  return (
    <>
      <FormGroup legend="Photos">
        <SegmentedControl
          label="Photos"
          value={draft.scope}
          onValueChange={(value) => draft.setScope(value as Draft['scope'])}
          items={[
            { value: 'picked', label: `Picked (${draft.picked.length})` },
            { value: 'selected', label: `Selected (${app.selected.length})` },
          ]}
        />
      </FormGroup>
      <FormGroup legend="Format">
        <SegmentedControl
          label="Format"
          value={draft.format}
          onValueChange={(value) => draft.setFormat(value as Draft['format'])}
          items={Object.entries(formats).map(([value, { label }]) => ({ value, label }))}
        />
      </FormGroup>
      <FormGroup legend="Longest edge" hint={badSize ? undefined : sizeHint(draft, app)}>
        <SegmentedControl
          label="Longest edge"
          value={draft.size}
          onValueChange={draft.setSize}
          items={sizes}
        />
      </FormGroup>
      {draft.size === 'custom' && (
        <FormField
          label="Custom longest edge"
          error={badSize ? 'Enter a whole number from 16 to 12000.' : undefined}
        >
          <NumberField
            unit="px"
            min={16}
            max={12000}
            step={1}
            value={custom}
            onChange={(event) => draft.setCustom(event.currentTarget.value)}
          />
        </FormField>
      )}
      <FormGroup legend="File names">
        <SegmentedControl
          label="File names"
          value={draft.renaming ? 'rename' : 'keep'}
          onValueChange={(value) => draft.setRenaming(value === 'rename')}
          items={[
            { value: 'rename', label: 'Rename' },
            { value: 'keep', label: 'Keep names' },
          ]}
        />
      </FormGroup>
      {draft.renaming && draft.photos.length > 0 && (
        <BatchRename
          plan={plan}
          onChange={draft.setRule}
          labels={{ hint: 'The format sets the file extension.' }}
        />
      )}
    </>
  );
}

function ExportResult({ result }: { result: Result }) {
  const { saved, failed, file } = result;
  if (failed.length) {
    return (
      <Notice
        variant="error"
        label={
          failed.length === 1
            ? '1 photo was not exported'
            : `${failed.length} photos were not exported`
        }
      >
        {failed.join(', ')} could not be read or is too large at this size. Open the file again or
        choose a smaller size.
        {saved > 0 && ` The other ${saved} are in ${file}.`}
      </Notice>
    );
  }
  return (
    <Notice label={saved === 1 ? '1 photo exported' : `${saved} photos exported`}>
      Look for {file} in your downloads.
    </Notice>
  );
}

export function ExportDialog({
  app,
  open,
  onClose,
}: {
  app: Tideline;
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const draft = useDraft(app);
  const task = useExport(app, draft);
  const { photos } = draft;
  const busy = task.done !== undefined;
  const count = photos.length === 1 ? '1 photo' : `${photos.length} photos`;

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <Dialog
      ref={dialog}
      aria-labelledby="tideline-export"
      stickyHeader
      stickyActions
      style={{ '--s2g-dialog-width': '36rem' }}
      onClose={() => {
        task.stop();
        task.clear();
        onClose();
      }}
    >
      {open && (
        <form
          className="s2g-dialog-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy) void task.start();
          }}
        >
          <div className="s2g-dialog-header">
            <h2 className="s2g-dialog-title" id="tideline-export">
              Export photos
            </h2>
          </div>
          <div className="s2g-dialog-body tideline-export">
            <ExportFields app={app} draft={draft} />
          </div>
          <div className="tideline-outcome" role="status">
            {task.result && <ExportResult result={task.result} />}
            {!photos.length && (
              <p>Pick photos with P in the grid, or select some, to export them.</p>
            )}
          </div>
          {busy && (
            <Progress
              label="Developing photos"
              value={task.done}
              max={photos.length}
              formatValue={(value, max) => `${value} of ${max}`}
            />
          )}
          <div className="s2g-dialog-actions">
            <Button onClick={() => (busy ? task.stop() : dialog.current?.requestClose())}>
              {busy ? 'Stop' : task.result ? 'Done' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={busy}
              disabled={!photos.length || draft.badSize || draft.badNames}
            >
              Export {count}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
