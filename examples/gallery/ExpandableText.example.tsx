import { useState } from 'react';
import {
  Button,
  ExpandableText,
  FormField,
  SearchField,
  SegmentedControl,
  SettingRow,
  Stack,
  Switch,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const previewLengths = [
  { value: '1', label: '1 line' },
  { value: '3', label: '3 lines' },
  { value: '5', label: '5 lines' },
];

const workshops = [
  {
    id: 'print',
    title: 'Print a poster',
    description:
      'Follow a café poster from the first pencil marks to the final print. At the type cabinet, choose ' +
      'a handful of wooden letters and arrange them in a frame.\n\n' +
      'Roll ink onto the type, lay a sheet of paper on top and turn the wheel of the press. ' +
      'Take your print home on a piece of card so the ink can dry on the way.',
  },
  {
    id: 'bind',
    title: 'Bind a notebook',
    description:
      'Pick a cover from the studio’s collection of marbled papers. Fold a stack of blank sheets ' +
      'in half and use a paper guide to mark three holes along the spine.\n\n' +
      'Thread a needle with waxed linen and stitch the pages to the cover. Tie the ends together ' +
      'inside the book and trim the edges with a ruler and knife.',
  },
];

function ExpandableTextDemo() {
  const [search, setSearch] = useState('cafe print cover');
  const [ignoreAccents, setIgnoreAccents] = useState(true);
  const [lines, setLines] = useState('3');
  const [locked, setLocked] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);
  const allOpen = expanded.length === workshops.length;
  const previewProps = {
    'aria-disabled': locked,
    lines: Number(lines),
    highlightQuery: search.split(/\s+/).filter(Boolean),
    ignoreAccents,
  };

  return (
    <Stack>
      <FormField label="Find words in descriptions">
        <SearchField value={search} onChange={(event) => setSearch(event.currentTarget.value)} />
      </FormField>
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <SegmentedControl
        label="Preview length"
        items={previewLengths}
        value={lines}
        onValueChange={setLines}
      />
      <SettingRow label="Lock individual previews">
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <Stack direction="row" gap="small">
        <Button
          aria-disabled={allOpen}
          onClick={() => !allOpen && setExpanded(workshops.map(({ id }) => id))}
        >
          Expand all
        </Button>
        <Button aria-disabled={!expanded.length} onClick={() => expanded.length && setExpanded([])}>
          Collapse all
        </Button>
      </Stack>
      {workshops.map(({ id, title, description }) => (
        <Stack key={id} gap="small">
          <Typography as="h3" variant="heading">
            {title}
          </Typography>
          <ExpandableText
            {...previewProps}
            expanded={expanded.includes(id)}
            onExpandedChange={(open) =>
              setExpanded((ids) => (open ? [...ids, id] : ids.filter((item) => item !== id)))
            }
          >
            {description}
          </ExpandableText>
        </Stack>
      ))}
      <Stack gap="small">
        <Typography as="h3" variant="heading">
          Admission
        </Typography>
        <ExpandableText {...previewProps}>Free entry.</ExpandableText>
      </Stack>
    </Stack>
  );
}

export default {
  group: 'Layout',
  render: ExpandableTextDemo,
  icon: 'M4 5h16 M4 10h16 M4 15h8 M14 16l3 3 4-4',
} satisfies Example;
