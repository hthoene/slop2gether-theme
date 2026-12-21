import { useState } from 'react';
import { SidebarItem, SideNavigation, Textarea } from '@slop2gether/react';
import type { Example } from './gallery';

const projects = [
  { id: 'studio', name: 'Studio notes', count: 8 },
  { id: 'events', name: 'Events', count: 3 },
  { id: 'research', name: 'Research', count: 12 },
];

function SideNavigationDemo() {
  const [project, setProject] = useState(projects[0]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const links = projects.map((item) => (
    <SidebarItem
      key={item.id}
      href={'#project-' + item.id}
      aria-current={item === project ? 'page' : undefined}
      count={item.count}
      onClick={(event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        setProject(item);
      }}
    >
      {item.name}
    </SidebarItem>
  ));

  return (
    <SideNavigation label="Projects" items={links}>
      <label className="field-demo">
        <strong>{project.name} · Draft</strong>
        <Textarea
          rows={4}
          placeholder="Write a note, then switch projects or change the card width."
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
