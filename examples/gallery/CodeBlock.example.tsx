import { useState } from 'react';
import {
  Checkbox,
  CodeBlock,
  FormField,
  NumberField,
  ResponsiveGrid,
  SearchField,
  Stack,
} from '@slop2gether/react';
import type { Example } from './gallery';

const styles = `/* Cards keep a readable width */
.workshop-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--s2g-space-3);
  align-items: start;
}`;

const booking = `import { createBooking } from './bookings';

// Two places stay free for walk-ins.
export function Places({ workshop }: { workshop: Workshop }) {
  const free = workshop.places - workshop.booked.length;
  return (
    <button disabled={free <= 2} onClick={() => createBooking(workshop.id)}>
      {free > 2 ? \`Book one of \${free - 2} places\` : 'Ask at the door'}
    </button>
  );
}`;

const maxStart = Number.MAX_SAFE_INTEGER - (styles.split('\n').length - 1);

function CodeBlockDemo() {
  const [firstLine, setFirstLine] = useState(98);
  const valid = Number.isSafeInteger(firstLine) && firstLine > 0 && firstLine <= maxStart;
  const startLine = valid ? firstLine : 1;
  const [previewLines, setPreviewLines] = useState(3);
  const [lineNumbers, setLineNumbers] = useState(true);
  const [highlight, setHighlight] = useState(true);
  const [colors, setColors] = useState(true);
  const [locked, setLocked] = useState(false);
  const [search, setSearch] = useState('grid gap s2g start');
  const terms = search.split(/\s+/).filter(Boolean);

  return (
    <Stack>
      <ResponsiveGrid style={{ '--s2g-grid-min-width': '10rem' }}>
        <FormField
          label="First line number"
          error={valid ? null : 'Enter a positive whole number that fits the excerpt.'}
        >
          <NumberField
            min={1}
            max={maxStart}
            defaultValue={98}
            onChange={(event) => setFirstLine(event.currentTarget.valueAsNumber)}
          />
        </FormField>
        <FormField label="Preview lines">
          <NumberField
            min={1}
            defaultValue={3}
            onChange={(event) => setPreviewLines(event.currentTarget.valueAsNumber)}
          />
        </FormField>
      </ResponsiveGrid>
      <Stack direction="row" gap="small">
        <label className="s2g-choice">
          <Checkbox
            checked={lineNumbers}
            onChange={(event) => setLineNumbers(event.target.checked)}
          />
          Line numbers
        </label>
        <label className="s2g-choice">
          <Checkbox checked={highlight} onChange={(event) => setHighlight(event.target.checked)} />
          Highlight lines {startLine + 1}–{startLine + 2} and {startLine + 4}
        </label>
        <label className="s2g-choice">
          <Checkbox checked={colors} onChange={(event) => setColors(event.target.checked)} />
          Syntax colors
        </label>
        <label className="s2g-choice">
          <Checkbox checked={locked} onChange={(event) => setLocked(event.target.checked)} />
          Lock code controls
        </label>
      </Stack>
      <FormField label="Find words in all snippets">
        <SearchField value={search} onChange={(event) => setSearch(event.currentTarget.value)} />
      </FormField>
      <CodeBlock
        label="styles.css"
        aria-disabled={locked}
        text={styles}
        language={colors ? 'css' : undefined}
        lineNumbers={lineNumbers}
        startLine={startLine}
        highlightLines={highlight ? [[startLine + 1, startLine + 2], startLine + 4] : []}
        previewLines={previewLines}
        hiddenMatchesLabel={(count) =>
          count === 1 ? '1 hidden line matches' : `${count} hidden lines match`
        }
        highlightQuery={terms}
        defaultWrap
        copyButtonProps={{ children: 'Copy CSS' }}
      />
      <CodeBlock
        label="places.tsx"
        aria-disabled={locked}
        text={booking}
        language={colors ? 'tsx' : undefined}
        highlightQuery={terms}
        copyButtonProps={{ children: 'Copy component' }}
      />
      <CodeBlock
        label="Terminal"
        aria-disabled={locked}
        text="npm exec --offline -- s2g-find-component --example react CodeBlock --json"
        previewLines={previewLines}
        highlightQuery={terms}
        defaultWrap
        copyButtonProps={{ children: 'Copy command' }}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: CodeBlockDemo,
  icon: 'M7 6l-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18',
} satisfies Example;
