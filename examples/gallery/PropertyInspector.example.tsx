import { useState } from 'react';
import {
  Button,
  Checkbox,
  FormGroup,
  InspectorField,
  PropertyInspector,
  Stack,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const cloth = [
  { label: 'Atlantic', value: '#15475b' },
  { label: 'Madder', value: '#812f38' },
  { label: 'Kelp', value: '#24534b' },
];
const foil = [
  { label: 'Gold', value: '#ffe1a0' },
  { label: 'Silver', value: '#eef1f4' },
];

const originals = [
  { volume: 'I', title: 'The Salt Road', author: 'Ada Fen', cloth: cloth[0].value, rules: true },
  {
    volume: 'II',
    title: 'Harbour Lights',
    author: 'Kit Dyer',
    cloth: cloth[1].value,
    rules: false,
  },
  {
    volume: 'III',
    title: 'A Winter Tide',
    author: 'Nell West',
    cloth: cloth[2].value,
    rules: true,
  },
].map((book) => ({ ...book, foil: foil[0].value }));

type Book = (typeof originals)[number];

function Spine({ book }: { book: Book }) {
  return (
    <span
      style={{
        display: 'grid',
        gridTemplateColumns: '12% minmax(0, 1fr) 12%',
        alignItems: 'center',
        textAlign: 'center',
        flex: 1,
        minWidth: 0,
        padding: '0.5rem',
        borderRadius: 'var(--s2g-radius-sm)',
        background: book.cloth,
        color: book.foil,
        fontFamily: 'Georgia, serif',
      }}
    >
      <span>{book.volume}</span>
      <span
        style={{
          padding: '0.375rem',
          borderInline: '4px double',
          borderColor: book.rules ? 'currentColor' : 'transparent',
          lineHeight: 1.2,
        }}
      >
        <span style={{ display: 'block', fontSize: 'clamp(1rem, 4cqi, 1.6rem)' }}>
          {book.title || 'Untitled'}
        </span>
        <span style={{ fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          {book.author}
        </span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 32 40"
        width="75%"
        style={{ maxWidth: '2rem', justifySelf: 'center' }}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M10 30 13 13H19L22 30M10 13H22M12 13V7H20V13M10 7 16 2 22 7M16 17V21" />
        <path d="M2 5 9 9 2 13M30 5 23 9 30 13M1 31Q6 28 11 31T21 31T31 31M1 36Q6 33 11 36T21 36T31 36" />
      </svg>
    </span>
  );
}

function BindingFields({ books, edit }: { books: Book[]; edit: (patch: Partial<Book>) => void }) {
  return (
    <>
      <FormGroup legend="Spine text">
        <InspectorField
          label="Title"
          values={books.map((book) => book.title)}
          onValueChange={(title) => edit({ title })}
        />
        <InspectorField
          label="Author"
          values={books.map((book) => book.author)}
          onValueChange={(author) => edit({ author })}
        />
      </FormGroup>
      <FormGroup legend="Binding">
        <InspectorField
          label="Cloth"
          type="select"
          options={cloth}
          values={books.map((book) => book.cloth)}
          onValueChange={(cloth) => edit({ cloth })}
        />
        <InspectorField
          label="Foil"
          type="select"
          options={foil}
          values={books.map((book) => book.foil)}
          onValueChange={(foil) => edit({ foil })}
        />
        <InspectorField
          label="Rules"
          type="checkbox"
          values={books.map((book) => book.rules)}
          onValueChange={(rules) => edit({ rules })}
        />
      </FormGroup>
    </>
  );
}

type SpineChoiceProps = {
  book: Book;
  selection: string[];
  setSelection: (volumes: string[]) => void;
};

function SpineChoice({ book, selection, setSelection }: SpineChoiceProps) {
  const checked = selection.includes(book.volume);
  function toggle() {
    setSelection(
      checked ? selection.filter((volume) => volume !== book.volume) : [...selection, book.volume],
    );
  }
  return (
    <label className="s2g-choice" style={{ alignItems: 'center', padding: 0 }}>
      <Checkbox
        aria-label={`Volume ${book.volume}, ${book.title || 'Untitled'}`}
        checked={checked}
        style={{ margin: 0 }}
        onChange={toggle}
      />
      <Spine book={book} />
    </label>
  );
}

function PropertyInspectorDemo() {
  const [books, setBooks] = useState(originals);
  const [selection, setSelection] = useState(['I', 'II']);
  const selected = books.filter((book) => selection.includes(book.volume));
  const summary = selected.length === 1 ? '1 spine selected' : `${selected.length} spines selected`;

  function edit(patch: Partial<Book>) {
    setBooks((current) =>
      current.map((book) => (selection.includes(book.volume) ? { ...book, ...patch } : book)),
    );
  }

  return (
    <Stack direction="row" align="stretch" gap="large">
      <Stack style={{ flex: '2 1 22rem', containerType: 'inline-size' }}>
        <Stack direction="row" justify="space-between">
          <Typography variant="heading">Tidewater Library</Typography>
          <Button onClick={() => setBooks(originals)}>Reset spines</Button>
        </Stack>
        <Stack gap="small" role="group" aria-label="Select book spines">
          {books.map((book) => (
            <SpineChoice
              key={book.volume}
              book={book}
              selection={selection}
              setSelection={setSelection}
            />
          ))}
        </Stack>
        <Typography variant="caption">
          Select one or more spines. Mixed values stay different until you edit that field.
        </Typography>
      </Stack>
      <PropertyInspector style={{ flex: '1 1 19rem' }} summary={summary}>
        {selected.length ? (
          <BindingFields books={selected} edit={edit} />
        ) : (
          <Typography style={{ padding: 'var(--s2g-space-4)' }}>
            Select a spine to edit its properties.
          </Typography>
        )}
      </PropertyInspector>
    </Stack>
  );
}

export default {
  fullWidth: true,
  group: 'Fields',
  render: PropertyInspectorDemo,
  icon: 'M3 4h18v16H3z M12 4v16 M15 8h3 M15 12h3 M15 16h3',
} satisfies Example;
