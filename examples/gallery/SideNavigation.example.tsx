import { useState } from 'react';
import { Disclosure, SidebarItem, SideNavigation, Textarea, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const folder = (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
    <path d="M1 3h5l2 2h7v8H1z" strokeLinejoin="round" />
  </svg>
);

const active = [
  { id: 'studio', name: 'Studio notes', count: 8 },
  { id: 'events', name: 'Events', count: 3 },
];
const archived = [
  { id: 'research', name: 'Research', count: 12 },
  { id: 'exhibit', name: 'Exhibition', count: 5 },
];

type Project = (typeof active)[number];

function SideNavigationDemo() {
  const [project, setProject] = useState(active[0]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  function hasDraft(item: Project) {
    return Boolean(drafts[item.id]?.trim());
  }

  function link(item: Project) {
    const dirty = hasDraft(item);
    return (
      <SidebarItem
        key={item.id}
        icon={folder}
        href={'#project-' + item.id}
        aria-current={item === project ? 'page' : undefined}
        aria-label={`${item.name}, ${item.count} notes${dirty ? ', unsaved draft' : ''}`}
        count={dirty ? `Draft · ${item.count}` : item.count}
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

  function draftStatus(projects: Project[]) {
    const count = projects.filter(hasDraft).length;
    return {
      dirty: count > 0,
      unsavedLabel:
        count === 1 ? '1 project with an unsaved draft' : `${count} projects with unsaved drafts`,
    };
  }

  function group(summary: string, projects: Project[], open = false) {
    return (
      <Disclosure summary={summary} open={open} {...draftStatus(projects)}>
        {projects.map(link)}
      </Disclosure>
    );
  }

  return (
    <SideNavigation
      label="Projects"
      {...draftStatus([...active, ...archived])}
      items={
        <>
          <Disclosure summary="In progress" open {...draftStatus(active)}>
            {group('Editorial', active, true)}
          </Disclosure>
          {group('Archive', archived)}
        </>
      }
    >
      <div className="field-demo">
        <label className="field-demo">
          <strong>{project.name} · Draft</strong>
          <Textarea
            rows={4}
            placeholder="Write a note, then switch projects or try a narrower card."
            value={drafts[project.id] ?? ''}
            onChange={(event) => setDrafts({ ...drafts, [project.id]: event.currentTarget.value })}
          />
        </label>
        <Typography variant="caption">
          With Studio notes selected, narrow the window and open Projects. Collapse Editorial, then
          In progress. Widen the window to focus In progress.
        </Typography>
      </div>
    </SideNavigation>
  );
}

export default {
  fullWidth: true,
  group: 'Navigation',
  render: SideNavigationDemo,
  icon: 'M3 4h18v16H3z M11 4v16 M6 8h2 M6 12h2 M6 16h2',
} satisfies Example;
