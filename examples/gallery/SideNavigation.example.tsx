import { useState } from 'react';
import { Disclosure, SidebarItem, SideNavigation, Textarea } from '@slop2gether/react';
import type { Example } from './gallery';

const active = [
  { id: 'studio', name: 'Studio notes', count: 8 },
  { id: 'events', name: 'Events', count: 3 },
];
const archived = [
  { id: 'research', name: 'Research', count: 12 },
  { id: 'exhibit', name: 'Exhibition', count: 5 },
];

function SideNavigationDemo() {
  const [project, setProject] = useState(active[0]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  function link(item: (typeof active)[number]) {
    const hasDraft = Boolean(drafts[item.id]?.trim());
    return (
      <SidebarItem
        key={item.id}
        href={'#project-' + item.id}
        aria-current={item === project ? 'page' : undefined}
        aria-label={`${item.name}, ${item.count} notes${hasDraft ? ', unsaved draft' : ''}`}
        count={hasDraft ? `Draft · ${item.count}` : item.count}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setProject(item);
        }}
      >
        {item.name}
      </SidebarItem>
    );
  }

  return (
    <SideNavigation
      label="Projects"
      items={
        <>
          <Disclosure summary="In progress" open>
            {active.map(link)}
          </Disclosure>
          <Disclosure summary="Archive">{archived.map(link)}</Disclosure>
        </>
      }
    >
      <label className="field-demo">
        <strong>{project.name} · Draft</strong>
        <Textarea
          rows={4}
          placeholder="Write a note, then switch projects or try a narrower card."
          value={drafts[project.id] ?? ''}
          onChange={(event) => setDrafts({ ...drafts, [project.id]: event.currentTarget.value })}
        />
      </label>
    </SideNavigation>
  );
}

export default {
  group: 'Navigation',
  render: SideNavigationDemo,
  icon: 'M3 4h18v16H3z M11 4v16 M6 8h2 M6 12h2 M6 16h2',
} satisfies Example;
