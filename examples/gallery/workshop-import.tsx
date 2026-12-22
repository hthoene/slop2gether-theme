import { useLayoutEffect, useRef, useState } from 'react';
import { Button, ColumnMapping, DataTable, Notice, Stack } from '@slop2gether/react';
import { CsvError, previewCsv, readCsv, sample } from './workshop-csv';
import { materialCost, money, type Material } from './workshop-materials';

type Draft = ReturnType<typeof readCsv> & { filename: string };
type ImportProps = {
  title: string;
  onClose: () => void;
  onAppend: (materials: Omit<Material, 'id'>[]) => void;
};

function PreviewTable({ preview }: Pick<ReturnType<typeof previewCsv>, 'preview'>) {
  return (
    <DataTable compact caption="Import preview" stickyColumnHeaders className="workshop-preview">
      <thead>
        <tr>
          <th scope="col">Line</th>
          <th scope="col">Material</th>
          <th scope="col" data-numeric>
            Qty
          </th>
          <th scope="col" data-numeric>
            Each
          </th>
        </tr>
      </thead>
      <tbody>
        {preview.map(({ line, issues, material, units, price }) => (
          <tr key={line}>
            <th scope="row">{line}</th>
            <td aria-invalid={!!issues[0]}>{material.name || '—'}</td>
            <td data-numeric aria-invalid={!!issues[1]}>
              {units || '—'}
            </td>
            <td data-numeric aria-invalid={!!issues[2]}>
              {issues[2] ? price || '—' : money(material.cents)}
            </td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

function CsvPreview({
  draft,
  onChange,
  onAppend,
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onAppend: ImportProps['onAppend'];
}) {
  const { fields, preview, errors } = previewCsv(draft);
  const materials = preview.map((row) => row.material);
  const valid = preview.length > 0 && !errors.length;
  const count = preview.length === 1 ? '1 row' : `${preview.length} rows`;

  return (
    <>
      <ColumnMapping
        label={`Match columns from ${draft.filename}`}
        columns={draft.columns}
        fields={fields}
        onMappingChange={(name, value) =>
          onChange({ ...draft, mapping: { ...draft.mapping, [name]: value } })
        }
      />
      {errors.length > 0 && (
        <Notice variant="error" role="alert" label="Check the mapping or reopen a corrected CSV">
          <div className="workshop-errors" tabIndex={0}>
            {errors.map((error) => (
              <div key={error}>{error}</div>
            ))}
          </div>
        </Notice>
      )}
      {preview.length > 0 && <PreviewTable preview={preview} />}
      <Stack direction="row">
        <Button variant="primary" disabled={!valid} onClick={() => valid && onAppend(materials)}>
          {valid ? `Append ${count}` : 'Append rows'}
        </Button>
        <span role="status">
          {valid
            ? `Adds ${money(materialCost(materials))}`
            : errors.length
              ? 'Resolve all errors to continue.'
              : 'Match all three columns to preview rows.'}
        </span>
      </Stack>
    </>
  );
}

function useCsvFile() {
  const [draft, setDraft] = useState<Draft>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load(source: File) {
    if (loading) return;
    setLoading(true);
    setError('');
    setDraft(undefined);
    try {
      if (source.size > 1024 * 1024) throw new CsvError('Choose a CSV file up to 1 MB.');
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await source.arrayBuffer());
      setDraft({ ...readCsv(text), filename: source.name });
    } catch (reason) {
      setError(
        reason instanceof CsvError
          ? reason.message
          : 'Check that you can open this file and save it as UTF-8 CSV.',
      );
    } finally {
      setLoading(false);
    }
  }

  return { draft, setDraft, error, loading, load };
}

export function WorkshopImport({ title, onClose, onAppend }: ImportProps) {
  const file = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const { draft, setDraft, error, loading, load } = useCsvFile();
  useLayoutEffect(() => choose.current?.focus(), []);

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <strong>Import materials into {title}</strong>
        <Button onClick={onClose}>Cancel</Button>
      </Stack>
      <input
        hidden
        ref={file}
        type="file"
        accept=".csv,text/csv"
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (selected) void load(selected);
        }}
      />
      <Stack gap="small">
        <Stack direction="row" gap="small">
          <Button ref={choose} aria-disabled={loading} onClick={() => file.current?.click()}>
            Choose CSV
          </Button>
          <Button
            aria-disabled={loading}
            onClick={() => void load(new File([sample], 'drawer-parts.csv'))}
          >
            Use sample
          </Button>
        </Stack>
        <span className="workshop-format">
          Local only. UTF-8 with headers, commas or semicolons. Up to 500 rows, 100 columns and
          1&nbsp;MB.
        </span>
      </Stack>
      {loading && <span role="status">Reading file…</span>}
      {error && (
        <Notice role="alert" variant="error" label="Cannot read CSV">
          {error}
        </Notice>
      )}
      {draft && <CsvPreview draft={draft} onChange={setDraft} onAppend={onAppend} />}
    </Stack>
  );
}
