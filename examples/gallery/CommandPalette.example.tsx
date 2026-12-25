import { useRef, useState } from 'react';
import {
  Button,
  Checkbox,
  CommandPalette,
  FormGroup,
  SegmentedControl,
  SettingRow,
  Switch,
  type CommandPaletteItem,
} from '@slop2gether/react';
import type { Example } from './gallery';

const issues = [
  { title: 'Café guide', status: 'Draft' },
  { title: 'Montréal cafés', status: 'Scheduled' },
  { title: 'A new workspace', status: 'Sent' },
];

const actions = [
  {
    value: 'All',
    group: 'Filter by status',
    label: 'Show all issues',
    keywords: 'reset',
    shortcut: ['Alt', '1'],
  },
  {
    value: 'Draft',
    group: 'Filter by status',
    label: 'Show drafts',
    description: 'Café guide · No delivery date set',
    shortcut: ['Alt', '2'],
  },
  {
    value: 'Scheduled',
    group: 'Filter by status',
    label: 'Show scheduled issues',
    description: 'Montréal cafés · Queued for delivery',
    shortcut: ['Alt', '3'],
  },
  {
    value: 'Sent',
    group: 'Filter by status',
    label: 'Show sent issues',
    description: 'Delivery complete',
    keywords: 'published',
    shortcut: ['Alt', '4'],
  },
  {
    value: 'reverse',
    group: 'Sort',
    label: 'Reverse issue order',
    shortcut: [['Ctrl', 'K'], ['R']],
  },
];

function CommandPaletteDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [locked, setLocked] = useState(false);
  const [ignoreAccents, setIgnoreAccents] = useState(true);
  const [filter, setFilter] = useState('All');
  const [pinned, setPinned] = useState(['Draft']);
  const [recent, setRecent] = useState(['All', 'Draft']);
  const [reverse, setReverse] = useState(false);
  const visible = issues.filter(({ status }) => filter === 'All' || status === filter);
  if (reverse) visible.reverse();
  const commands = actions.map((action) => ({
    ...action,
    disabledReason:
      action.value === 'reverse' ? 'Needs at least two issues' : 'Filter already active',
    disabled: action.value === 'reverse' ? visible.length < 2 : action.value === filter,
  }));

  function run(action: string) {
    setRecent((previous) => [action, ...previous.filter((value) => value !== action)].slice(0, 2));
    if (action === 'reverse') setReverse(!reverse);
    else setFilter(action);
  }

  return (
    <>
      <FormGroup
        legend="Pinned commands"
        hint="Check commands in the order you want them to appear."
      >
        <div className="row">
          {actions.map(({ value, label }) => (
            <label key={value} className="s2g-choice">
              <Checkbox
                aria-disabled={locked}
                checked={pinned.includes(value)}
                onChange={(event) =>
                  setPinned(
                    event.target.checked ? [...pinned, value] : pinned.filter((id) => id !== value),
                  )
                }
              />
              {label}
            </label>
          ))}
        </div>
      </FormGroup>
      <p>
        Open the palette and press Tab to reach the active command’s pin. Use Up and Down to reach
        other pins, including “Show all issues” when it’s unavailable. Press Enter to toggle a pin
        or Tab to leave the group. Choose “Clear history” to keep only pinned commands at the top.
        Search for “show delivery” to match names and descriptions, or “Alt+2” for drafts. Try
        “Ctrl+K R” or “Control” to find the shortcut for reversing the order. Search for “already
        active” to find the current filter. Choose “Show drafts” with Alt+2, reopen the palette and
        search for “reverse two” to see why you can’t reverse the order.
      </p>
      <SettingRow
        label="Ignore accents"
        description="Search for “cafe” or narrow it to “cafe Alt+2” for drafts."
      >
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow
        label="Lock commands"
        description="Keep search and Close available while commands, pins and history are locked."
      >
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <Button
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          dialog.current?.showModal();
        }}
      >
        Open commands
      </Button>
      <CommandPalette
        ref={dialog}
        label="Newsletter commands"
        style={{ '--s2g-command-results-height': '26rem' }}
        aria-disabled={locked}
        unavailableMessage={locked ? 'Commands, pins and history are locked.' : undefined}
        items={commands}
        ignoreAccents={ignoreAccents}
        formatResults={(total, available) =>
          `${total} ${total === 1 ? 'command' : 'commands'} found · ${available} available`
        }
        shortcutLabels={{ keyNames: { Alt: 'Alt key', Ctrl: 'Control' } }}
        pinnedValues={pinned}
        onPinnedValuesChange={setPinned}
        recentValues={recent}
        onClearRecent={() => setRecent([])}
        onAction={run}
        onKeyDown={(event) => {
          if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.defaultPrevented || event.nativeEvent.isComposing || event.repeat) return;
          const command = commands.find(({ shortcut }) => shortcut?.[1] === event.key);
          if (locked || !command || command.disabled) return;
          event.preventDefault();
          event.currentTarget.close();
          run(command.value);
        }}
      />
      <div role="status">
        {visible.map(({ title, status }) => (
          <div key={title}>
            {title} · {status}
          </div>
        ))}
      </div>
    </>
  );
}

const topics = [
  { title: 'Ferry timetable', tags: 'boat harbour travel' },
  { title: 'Market day stalls', tags: 'food shopping' },
  { title: 'Night train notes', tags: 'rail travel' },
  { title: 'Orchard walks', tags: 'apples hiking' },
  { title: 'Pottery workshop', tags: 'clay craft' },
  { title: 'Rooftop concerts', tags: 'music evening' },
];
const places = ['Quillhaven', 'Marrowby', 'Ostrel', 'Tindle Bay', 'Fennick'];
const seasons = ['Winter', 'Autumn', 'Summer', 'Spring'];
const archive = Array.from({ length: 30 }, (_, index) => 2025 - index).flatMap((year) =>
  seasons.flatMap((season) =>
    places.flatMap((place) =>
      topics.map(({ title, tags }) => ({
        value: `${title}, ${place}, ${season} ${year}`,
        label: `${title} in ${place}`,
        description: `${season} ${year}`,
        group: 'Archive',
        tags,
      })),
    ),
  ),
);

type Connection = 'normal' | 'slow' | 'failing';
const failed = new Set<string>();

/** Stands in for a server. Shorter searches take longer, so answers arrive out of order. */
async function searchArchive(query: string, connection: Connection) {
  const wait = Math.max(150, 1500 - 300 * query.length);
  await new Promise((resolve) => setTimeout(resolve, connection === 'slow' ? wait + 2000 : wait));
  if (connection === 'failing' && !failed.has(query)) {
    failed.add(query);
    throw new Error('Archive unavailable');
  }
  failed.delete(query);
  const words = query.toLowerCase().split(/\s+/);
  return archive
    .filter(({ value, tags }) =>
      words.every((word) => `${value} ${tags}`.toLowerCase().includes(word)),
    )
    .slice(0, 20)
    .map(({ value, label, description, group }) => ({ value, label, description, group }));
}

function useArchive(connection: Connection) {
  const request = useRef<AbortController>(undefined);
  const [results, setResults] = useState<CommandPaletteItem[]>([]);
  const [state, setState] = useState<'ready' | 'loading' | 'error'>('ready');

  function search(text: string, delay = 200) {
    request.current?.abort();
    const query = text.trim();
    if (!query) {
      setResults([]);
      setState('ready');
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    // Start loading with the edit, so the wait before the request never looks like an answer.
    setState('loading');
    const timer = setTimeout(async () => {
      try {
        const found = await searchArchive(query, connection);
        if (signal.aborted) return;
        setResults(found);
        setState('ready');
      } catch {
        if (signal.aborted) return;
        setResults([]);
        setState('error');
      }
    }, delay);
    signal.addEventListener('abort', () => clearTimeout(timer));
  }

  return { results, state, search, cancel: () => request.current?.abort() };
}

const archiveCommands = [
  { value: 'write', label: 'Write a new issue', group: 'Commands' },
  { value: 'random', label: 'Open a random issue', group: 'Commands' },
];

function ArchiveSearchDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [connection, setConnection] = useState<Connection>('normal');
  const [query, setQuery] = useState('');
  const [opened, setOpened] = useState<CommandPaletteItem[]>([]);
  const [message, setMessage] = useState('No issue opened yet.');
  const { results, state, search, cancel } = useArchive(connection);

  function open(issue: CommandPaletteItem) {
    setMessage(`Opened “${issue.label}”, ${issue.description}.`);
    setOpened((previous) =>
      [issue, ...previous.filter(({ value }) => value !== issue.value)].slice(0, 3),
    );
  }

  return (
    <>
      <p>
        Search {archive.length.toLocaleString('en')} issues that a simulated server keeps. Try
        “ferry 2019”, “boat” for a match outside the title, “new” for a command and “submarine” for
        no match. Opened issues appear first the next time.
      </p>
      <SegmentedControl
        label="Archive connection"
        value={connection}
        onValueChange={(value) => setConnection(value as Connection)}
        items={[
          { value: 'normal', label: 'Normal' },
          { value: 'slow', label: 'Slow' },
          { value: 'failing', label: 'Fails once' },
        ]}
      />
      <Button aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        Search the archive
      </Button>
      <CommandPalette
        ref={dialog}
        label="Newsletter archive"
        searchLabel="Search issues and commands"
        emptyMessage="No issues or commands found."
        items={[...archiveCommands, ...opened]}
        recentValues={opened.map(({ value }) => value)}
        recentLabel="Recently opened"
        results={results}
        loading={state === 'loading'}
        error={state === 'error'}
        errorMessage="Could not search the archive."
        onRetry={() => search(query, 0)}
        onQueryChange={(text) => {
          setQuery(text);
          search(text);
        }}
        onClose={cancel}
        onAction={(value) => {
          const issue = [...opened, ...results].find((item) => item.value === value);
          if (issue) open(issue);
          else if (value === 'random') open(archive[Math.floor(Math.random() * archive.length)]);
          else setMessage('Started a new issue.');
        }}
      />
      <p role="status">{message}</p>
    </>
  );
}

function CommandPaletteExamples() {
  return (
    <>
      <CommandPaletteDemo />
      <h3>Search on a server</h3>
      <ArchiveSearchDemo />
    </>
  );
}

export default {
  group: 'Actions',
  render: CommandPaletteExamples,
  icon: 'M3 4h18v16H3z M7 9l3 3-3 3 M13 15h4',
} satisfies Example;
