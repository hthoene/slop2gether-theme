import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Button,
  EmptyState,
  FormField,
  Highlight,
  type HighlightProps,
  Notice,
  SearchField,
  SegmentedControl,
  Select,
  SettingRow,
  Skeleton,
  Stack,
  Switch,
} from '@slop2gether/react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';

type Member = { id: string; name: string; role: string };
type ListProps = { members: Member[] | 'loading' | 'error'; onRetry: () => void };

type Marking = Pick<HighlightProps, 'query' | 'ignoreAccents'>;

function MemberRow({ member, marking = { query: [] } }: { member?: Member; marking?: Marking }) {
  return (
    <Stack direction="row" role={member && 'listitem'}>
      {member ? <Avatar name={member.name} aria-hidden="true" /> : <Skeleton variant="avatar" />}
      <div style={{ flex: 1 }}>
        <strong>
          {member ? (
            <Highlight {...marking}>{member.name}</Highlight>
          ) : (
            <Skeleton style={{ '--s2g-skeleton-width': '8em' }} />
          )}
        </strong>
        <div style={{ color: 'var(--s2g-text-secondary)' }}>
          {member ? (
            <Highlight {...marking}>{member.role}</Highlight>
          ) : (
            <Skeleton style={{ '--s2g-skeleton-width': '6em' }} />
          )}
        </div>
      </div>
    </Stack>
  );
}

function Results({ members, onRetry, marking }: ListProps & { marking: Marking }) {
  if (members === 'loading') {
    return (
      <Stack aria-busy="true">
        <MemberRow />
        <MemberRow />
        <MemberRow />
      </Stack>
    );
  }
  if (members === 'error') {
    return (
      <Notice variant="error" role="alert" label="Couldn’t load the team">
        <Stack align="start" gap="small">
          Check your connection and try again.
          <Button variant="primary" onClick={onRetry}>
            Retry
          </Button>
        </Stack>
      </Notice>
    );
  }
  if (!members.length) return null;
  return (
    <Stack role="list" aria-label="Team members">
      {members.map((member) => (
        <MemberRow key={member.id} member={member} marking={marking} />
      ))}
    </Stack>
  );
}

function useTeamQuery(sessionKey?: string) {
  const [query, setQuery] = useState(() => {
    try {
      return sessionKey ? (sessionStorage.getItem(sessionKey) ?? '') : '';
    } catch {
      return '';
    }
  });

  function updateQuery(value: string) {
    setQuery(value);
    if (!sessionKey) return;
    try {
      if (value) sessionStorage.setItem(sessionKey, value);
      else sessionStorage.removeItem(sessionKey);
    } catch {
      // Keep searching in memory when the browser blocks storage.
    }
  }

  return [query, updateQuery] as const;
}

export function SearchableList({
  members,
  onRetry,
  roles,
  sessionKey,
}: ListProps & { roles: string[]; sessionKey?: string }) {
  const [query, updateQuery] = useTeamQuery(sessionKey);
  const [selectedRole, setSelectedRole] = useState('');
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const terms = query.match(/\S+/g) ?? [];
  const matchers = terms.map((term) => createHighlightMatcher(term, { ignoreAccents }));
  const matches = Array.isArray(members)
    ? members.filter(
        ({ name, role }) =>
          (!selectedRole || role === selectedRole) &&
          matchers.every((matcher) => matcher.test(name) || matcher.test(role)),
      )
    : members;

  function retry() {
    search.current?.focus();
    onRetry();
  }

  return (
    <Stack>
      <Stack direction="row" align="end">
        <FormField label="Search team members" style={{ flex: '2 1 14rem' }}>
          <SearchField
            ref={search}
            placeholder="Name or role"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
          />
        </FormField>
        <FormField label="Role" style={{ flex: '1 1 12rem' }}>
          <Select value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)}>
            <option value="">All roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </Select>
        </FormField>
      </Stack>
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <Stack style={{ minBlockSize: 'calc(7lh + 3 * var(--s2g-space-4))' }}>
        <div role="status" style={{ margin: 0, color: 'var(--s2g-text-secondary)' }}>
          {matches === 'loading' && 'Loading team members…'}
          {Array.isArray(matches) &&
            matches.length > 0 &&
            `${matches.length} of ${members.length} members`}
          {Array.isArray(matches) && !matches.length && (
            <EmptyState
              headingAs="h3"
              heading={members.length ? 'No matching members' : 'No team members yet'}
              description={
                !members.length
                  ? 'Members will appear here when they join.'
                  : selectedRole
                    ? 'Try another search or select All roles.'
                    : 'Try another name or role, or clear the search.'
              }
            />
          )}
        </div>
        <Results members={matches} onRetry={retry} marking={{ query: terms, ignoreAccents }} />
      </Stack>
    </Stack>
  );
}

const team = [
  { id: 'm1', name: 'Maya Chen', role: 'Product designer' },
  { id: 'm2', name: 'Théo Davis', role: 'Café manager' },
  { id: 'm3', name: 'Avery Patel', role: 'Brand designer' },
];
const roles = [...new Set(team.map((member) => member.role))];

const previews: Record<string, ListProps['members']> = {
  team,
  empty: [],
  loading: 'loading',
  error: 'error',
};

export function SearchableListDemo() {
  const [state, setState] = useState('team');
  const preview = state === 'retrying' ? 'loading' : state;

  useEffect(() => {
    if (state !== 'retrying') return;
    const timer = window.setTimeout(() => setState('team'), 1000);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <Stack>
      <SegmentedControl
        label="List preview"
        value={preview}
        onValueChange={setState}
        items={[
          { value: 'team', label: 'Team' },
          { value: 'loading', label: 'Loading' },
          { value: 'empty', label: 'Empty' },
          { value: 'error', label: 'Error' },
        ]}
      />
      <SearchableList
        sessionKey="s2g-gallery-team-query"
        roles={roles}
        members={previews[preview]}
        onRetry={() => setState('retrying')}
      />
    </Stack>
  );
}
