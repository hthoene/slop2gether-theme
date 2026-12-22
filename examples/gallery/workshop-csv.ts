import { validateName, validatePrice, validateQuantity } from './workshop-materials';

export const sample = `Item,Unit price,Units,Stock code
"Drawer slide, 18""",12.80,4,SL-18
Beech knob,2.25,8,BK-30
"Brass screw, 16 mm",0.15,32,BS-16`;

export class CsvError extends Error {}

type RecordRow = { line: number; cells: string[] };

function readRows(text: string) {
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const rows: RecordRow[] = [];
  let separator = '';
  let line = 1;
  let row: RecordRow = { line, cells: [] };
  let start = 0;
  let quoted = false;
  function fail(reason: string): never {
    throw new CsvError(`Line ${row.line}, column ${row.cells.length + 1}. ${reason}`);
  }
  for (let i = 0; i <= source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (!char) fail('Close the quoted field.');
      if (char === '\n') line++;
      if (char === '"') {
        if (source[i + 1] === '"') i++;
        else quoted = false;
      }
    } else if (char === '"') {
      if (i !== start) fail('Quote the entire field and double any inside quotes.');
      quoted = true;
    } else if (!char || char === '\n' || (separator ? char === separator : /[,;]/.test(char))) {
      if (char && char !== '\n') separator = char;
      const raw = source.slice(start, i);
      if (raw.startsWith('"') && !raw.endsWith('"')) fail('Remove text after the closing quote.');
      const cell = raw.startsWith('"') ? raw.slice(1, -1).replaceAll('""', '"') : raw;
      if (row.cells.length || raw.trim() || char === separator) {
        if (row.cells.length === 100) fail('Use up to 100 columns.');
        row.cells.push(cell.trim());
      }
      start = i + 1;
      if (!char || char === '\n') {
        if (row.cells.length) rows.push(row);
        if (rows.length > 501) throw new CsvError('Use up to 500 materials per file.');
        row = { line: ++line, cells: [] };
      }
    }
  }
  return rows;
}

const destinations = [
  { name: 'name', label: 'Material', headers: ['material', 'name', 'item', 'description'] },
  { name: 'qty', label: 'Quantity', headers: ['quantity', 'qty', 'units', 'menge'] },
  {
    name: 'price',
    label: 'Unit price (USD)',
    headers: ['price', 'unit price', 'each', 'stückpreis'],
  },
] as const;

type Mapping = Record<string, string>;

export function readCsv(text: string) {
  const [header, ...rows] = readRows(text);
  if (!header || !rows.length) throw new CsvError('Include a header and at least one material.');
  if (header.cells.length < 3) {
    throw new CsvError(
      `Line ${header.line}, column ${header.cells.length + 1}. Include at least three columns.`,
    );
  }
  const columns = header.cells.map((cell, index) => ({
    label:
      cell && header.cells.indexOf(cell) === header.cells.lastIndexOf(cell)
        ? cell
        : `${cell || 'Column'} (${index + 1})`,
    value: String(index),
  }));
  const mapping: Mapping = {};
  for (const { name, headers } of destinations) {
    const matches = columns.filter(({ label }) => headers.some((h) => h === label.toLowerCase()));
    mapping[name] = matches.length === 1 ? matches[0].value : '';
  }
  return { columns, rows, mapping };
}

function decimal(text: string) {
  return /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text) ? Number(text.replace(',', '.')) : NaN;
}

export function previewCsv({ rows, columns, mapping }: ReturnType<typeof readCsv>) {
  const fields = destinations.map(({ name, label }) => {
    const value = mapping[name];
    const repeated =
      value && destinations.some((d) => d.name !== name && mapping[d.name] === value);
    return {
      name,
      label,
      value,
      required: true,
      error: repeated ? 'Use separate columns.' : undefined,
    };
  });
  const ready = fields.every((field) => field.value && !field.error);
  const preview = ready
    ? rows.map(({ line, cells }) => {
        const [name, units, price] = fields.map((field) => cells[Number(field.value)] ?? '');
        const qty = decimal(units);
        const each = decimal(price);
        const errors: string[] = [];
        if (cells.length !== columns.length) {
          const col = Math.min(cells.length, columns.length) + 1;
          errors.push(
            `Line ${line}, column ${col}. Expected ${columns.length} columns, found ${cells.length}.`,
          );
        }
        const issues = [validateName(name), validateQuantity(qty), validatePrice(each, price)];
        issues.forEach((issue, index) => {
          if (!issue) return;
          const col = Number(fields[index].value);
          errors.push(`Line ${line}, column ${col + 1} (${columns[col].label}). ${issue}`);
        });
        return {
          line,
          errors,
          issues,
          units,
          price,
          material: { name, qty, cents: Math.round(each * 100) },
        };
      })
    : [];
  return { fields, preview, errors: preview.flatMap((row) => row.errors) };
}
