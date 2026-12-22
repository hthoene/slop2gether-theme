import { useState } from 'react';
import { Button, EditHistory, IconButton, Popover } from '@slop2gether/react';
import { EditProp } from './salt-edit';
import { places, sourceById, type Prop } from './salt-play';
import { currentVersion, editProp, openChanges, type Desk } from './salt-state';
import { changeById } from './salt-script';

type Actions = {
  onOpenSource: (id: string) => void;
  onShowChange: (id: string) => void;
};

/** Where the current details of a prop come from, and what is still open about it. */
function Trace({ prop, desk, onOpenSource, onShowChange }: Actions & { prop: string; desk: Desk }) {
  const { applied } = currentVersion(desk);
  const made = Object.keys(applied)
    .filter((id) => changeById(id).prop === prop)
    .at(-1);
  const source = made && changeById(made).source;
  const open = openChanges(desk).find(({ change }) => change.prop === prop);
  if (!source && !open) return null;
  return (
    <span className="salt-trace">
      {source && (
        <button type="button" className="s2g-text-link" onClick={() => onOpenSource(source)}>
          Changed after {sourceById(source).title.replace('Rehearsal report', 'report')}
        </button>
      )}
      {open && (
        <button type="button" className="s2g-text-link" onClick={() => onShowChange(open.id)}>
          Change proposed
        </button>
      )}
    </span>
  );
}

function Row({ prop, onEdit, ...trace }: Actions & { prop: Prop; desk: Desk; onEdit: () => void }) {
  return (
    <tr>
      <td>{prop.count}</td>
      <th scope="row">
        {prop.name}
        <small>
          <span className="salt-by">{prop.by}. </span>
          {prop.note}
        </small>
        <Trace {...trace} prop={prop.id} />
      </th>
      <td>{prop.scenes}</td>
      <td className="salt-by-column">{prop.by}</td>
      <td>
        <IconButton label={`Edit ${prop.name}`} title={`Edit ${prop.name}`} onClick={onEdit}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinejoin="round">
            <path strokeWidth="1.5" d="m3 13 .7-3L11 2.7l2.3 2.3L6 12.3zM9.5 4.2l2.3 2.3" />
          </svg>
        </IconButton>
      </td>
    </tr>
  );
}

function History({ desk, change }: { desk: Desk; change: (next: (desk: Desk) => Desk) => void }) {
  return (
    <Popover label="History" triggerProps={{ 'aria-disabled': desk.versions.length < 2 }}>
      <EditHistory
        aria-label="History of the props list"
        steps={desk.versions.map(({ id, label }) => ({ id, label }))}
        currentId={desk.version}
        onChange={(version) => change((current) => ({ ...current, version }))}
      />
    </Popover>
  );
}

export function PropsList({
  desk,
  change,
  ...actions
}: Actions & { desk: Desk; change: (next: (desk: Desk) => Desk) => void }) {
  const [editing, setEditing] = useState<Prop>();
  const { list } = currentVersion(desk);
  const open = openChanges(desk);
  const added = open.filter(({ before }) => before === undefined);
  return (
    <>
      <div className="salt-bar">
        <p role="status">
          {list.length} props
          {open.length > 0 && `, ${open.length} ${open.length === 1 ? 'change' : 'changes'} open`}
        </p>
        <History desk={desk} change={change} />
      </div>
      <table className="salt-list">
        <caption>Props list for the run tonight</caption>
        <thead>
          <tr>
            <th scope="col">No.</th>
            <th scope="col">Prop</th>
            <th scope="col">Scenes</th>
            <th scope="col" className="salt-by-column">
              Used by
            </th>
            <td />
          </tr>
        </thead>
        {places.map(({ id, label }) => (
          <tbody key={id}>
            <tr>
              <th scope="rowgroup" colSpan={5}>
                {label}
              </th>
            </tr>
            {list
              .filter(({ place }) => place === id)
              .map((prop) => (
                <Row
                  key={prop.id}
                  prop={prop}
                  desk={desk}
                  onEdit={() => setEditing(prop)}
                  {...actions}
                />
              ))}
          </tbody>
        ))}
      </table>
      {added.map(({ id, label }) => (
        <Button key={id} className="salt-added" onClick={() => actions.onShowChange(id)}>
          New entry proposed: {label.toLowerCase()}
        </Button>
      ))}
      {editing && (
        <EditProp
          prop={editing}
          onSave={(prop) => change((current) => editProp(current, prop))}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  );
}
