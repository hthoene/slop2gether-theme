import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Button,
  EmptyState,
  FormField,
  Highlight,
  Notice,
  SearchField,
  SegmentedControl,
  Skeleton,
  Stack,
} from '@slop2gether/react';
import { highlightPattern } from '@slop2gether/theme/components/highlight.mjs';

type Member = { id: string; name: string; role: string };
type ListProps = { members: Member[] | 'loading' | 'error'; onRetry: () => void };

function MemberRow({ member, terms = [] }: { member?: Member; terms?: string[] }) {
  return (
    <Stack direction="row" role={member && 'listitem'}>
      {member ? <Avatar name={member.name} aria-hidden="true" /> : <Skeleton variant="avatar" />}
      <div style={{ flex: 1 }}>
        <strong>
          {member ? (
            <Highlight query={terms}>{member.name}</Highlight>
          ) : (
            <Skeleton style={{ '--s2g-skeleton-width': '8em' }} />
          )}
        </strong>
        <div style={{ color: 'var(--s2g-text-secondary)' }}>
          {member ? (
            <Highlight query={terms}>{member.role}</Highlight>
          ) : (
            <Skeleton style={{ '--s2g-skeleton-width': '6em' }} />
          )}
        </div>
      </div>
    </Stack>
  );
}

function Results({ members, onRetry, terms }: ListProps & { terms: string[] }) {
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
        <MemberRow key={member.id} member={member} terms={terms} />
      ))}
    </Stack>
  );
}

export function SearchableList({ members, onRetry }: ListProps) {
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const terms = query.match(/\S+/g) ?? [];
  const patterns = terms.map(highlightPattern);
  const matches = Array.isArray(members)
    ? members.filter(({ name, role }) =>
        patterns.every((pattern) => pattern.test(name) || pattern.test(role)),
      )
    : members;

  function retry() {
    search.current?.focus();
    onRetry();
  }

  return (
    <Stack>
      <FormField label="Search team members">
        <SearchField
          ref={search}
          placeholder="Name or role"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </FormField>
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
                members.length
                  ? 'Try another name or role, or clear the search.'
                  : 'Members will appear here when they join.'
              }
            />
          )}
        </div>
        <Results members={matches} onRetry={retry} terms={terms} />
      </Stack>
    </Stack>
  );
}

const team = [
  { id: 'm1', name: 'Maya Chen', role: 'Product designer' },
  { id: 'm2', name: 'Theo Davis', role: 'Engineer' },
  { id: 'm3', name: 'Avery Patel', role: 'Brand designer' },
];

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
      <SearchableList members={previews[preview]} onRetry={() => setState('retrying')} />
    </Stack>
  );
}
