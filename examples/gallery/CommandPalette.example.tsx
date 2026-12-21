import { useRef, useState } from 'react';
import {
  Button,
  Checkbox,
  CommandPalette,
  FormGroup,
  SettingRow,
  Switch,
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

export default {
  group: 'Actions',
  render: CommandPaletteDemo,
  icon: 'M3 4h18v16H3z M7 9l3 3-3 3 M13 15h4',
} satisfies Example;
