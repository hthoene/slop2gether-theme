import { useMemo, type ReactNode } from 'react';
import {
  Button,
  EmptyState,
  LinkedImages,
  photoCropRect,
  Rating,
  SegmentedControl,
  ThumbnailGrid,
  type LinkedImagesView,
  type ThumbnailGridGroup,
  type ThumbnailGridItem,
} from '@slop2gether/react';
import { Icon, Stars } from './tideline-icons';
import { sceneTitles, type Edit, type Mark, type Photo } from './tideline-photos';
import { Developed } from './tideline-render';
import { allPhotos, type Filter, type Tideline } from './use-tideline';

export const compareLimit = 8;

function describe({ name, alt }: Photo, { flag, stars }: Mark) {
  const state = flag === 'pick' ? ', picked' : flag ? ', rejected' : '';
  return `${name}, ${alt}${state}${stars ? `, ${stars} out of 5 stars` : ''}`;
}

function useThumbnails(app: Tideline, strip = false) {
  const { visible, markOf, editOf } = app;
  const marks = visible.map(({ id }) => markOf(id));
  const edits = visible.map(({ id }) => editOf(id));
  // Reuse unchanged items so that a slider redraws one thumbnail only.
  const cache = useMemo(() => new Map<string, [Mark, Edit, ThumbnailGridItem]>(), []);
  return visible.map((photo, index) => {
    const [mark, edit] = [marks[index], edits[index]];
    const known = cache.get(photo.id);
    if (known?.[0] === mark && known[1] === edit) return known[2];
    const item: ThumbnailGridItem = {
      id: photo.id,
      label: describe(photo, mark),
      muted: mark.flag === 'reject',
      preview: <Developed photo={photo} edit={edit} />,
      caption: (
        <>
          <bdi>{photo.name}</bdi>
          <span className="tideline-marks">
            {strip && mark.stars > 0 && mark.stars}
            {mark.stars > 0 && <Stars count={strip ? 1 : mark.stars} />}
            {mark.flag && <Icon name={mark.flag} />}
          </span>
        </>
      ),
    };
    cache.set(photo.id, [mark, edit, item]);
    return item;
  });
}

export function Filters({ app }: { app: Tideline }) {
  const { filter, count, changeFilter } = app;
  const choices = [
    ['all', 'All'],
    ['unrated', 'Unrated'],
    ['pick', 'Picked'],
    ['reject', 'Rejected'],
  ] as const;
  return (
    <div className="tideline-filters">
      <SegmentedControl
        label="Show photos"
        value={filter.show}
        onValueChange={(show) => changeFilter({ ...filter, show: show as Filter['show'] })}
        items={choices.map(([value, label]) => ({
          value,
          label: (
            <>
              {label} <span className="tideline-count">{count(value)}</span>
            </>
          ),
        }))}
      />
      <Rating
        legend="At least"
        className="tideline-rating"
        value={filter.stars}
        clearLabel="Any"
        formatValue={(stars) => `At least ${stars} ${stars === 1 ? 'star' : 'stars'}`}
        onValueChange={(stars) => changeFilter({ ...filter, stars })}
      />
    </div>
  );
}

export function CullBar({
  app,
  targets,
  steps,
  children,
}: {
  app: Tideline;
  targets: Photo[];
  steps?: boolean;
  children?: ReactNode;
}) {
  const marks = targets.map(({ id }) => app.markOf(id));
  const ids = targets.map(({ id }) => id);
  const shared = (flag: Mark['flag']) =>
    marks.length > 0 && marks.every((mark) => mark.flag === flag);
  const stars = marks.every((mark) => mark.stars === marks[0]?.stars) ? (marks[0]?.stars ?? 0) : 0;
  const index = app.visible.indexOf(app.current);
  const locked = !targets.length;

  function flag(value: 'pick' | 'reject') {
    app.mark(ids, { flag: shared(value) ? undefined : value }, app.advance);
  }

  return (
    <div className="tideline-cull" role="group" aria-label="Rate photos">
      {steps && (
        <span className="tideline-steps">
          <Button
            aria-label="Previous photo"
            aria-disabled={index < 1}
            onClick={() => app.step(-1)}
          >
            <Icon name="previous" />
          </Button>
          <Button
            aria-label="Next photo"
            aria-disabled={index >= app.visible.length - 1}
            onClick={() => app.step(1)}
          >
            <Icon name="next" />
          </Button>
        </span>
      )}
      <span>
        <Button
          aria-label="Reject"
          title="Reject (X)"
          aria-pressed={shared('reject')}
          disabled={locked}
          onClick={() => flag('reject')}
        >
          <Icon name="reject" />
          <span>Reject</span>
        </Button>
        <Button
          aria-label="Pick"
          title="Pick (P)"
          aria-pressed={shared('pick')}
          disabled={locked}
          onClick={() => flag('pick')}
        >
          <Icon name="pick" />
          <span>Pick</span>
        </Button>
      </span>
      <Rating
        legend="Stars"
        className="tideline-rating"
        disabled={locked}
        value={stars}
        clearLabel="Clear"
        onValueChange={(value) => app.mark(ids, { stars: value }, app.advance)}
      />
      {children}
    </div>
  );
}

export function LibraryGrid({
  app,
  open,
  compare,
}: {
  app: Tideline;
  open: (id: string) => void;
  compare: (ids: string[]) => void;
}) {
  const items = useThumbnails(app);
  const groups: ThumbnailGridGroup[] = [];
  app.visible.forEach((photo, index) => {
    let group = groups.at(-1);
    if (group?.id !== photo.scene) {
      group = { id: photo.scene, label: sceneTitles[photo.scene], items: [] };
      groups.push(group);
    }
    group.items = [...group.items, items[index]];
  });
  for (const group of groups) {
    const ids = group.items.slice(0, compareLimit).map(({ id }) => id);
    if (ids.length > 1) {
      group.actions = (
        <Button
          aria-label={`Compare ${ids.length} photos, ${group.label}`}
          onClick={() => compare(ids)}
        >
          Compare {ids.length}
        </Button>
      );
    }
  }
  if (!groups.length) {
    return (
      <div className="tideline-empty">
        <EmptyState
          heading="No photos match these filters"
          description="Your ratings are unchanged. Show all photos to continue sorting."
        />
        <Button onClick={() => app.changeFilter(allPhotos)}>Show all photos</Button>
      </div>
    );
  }
  return (
    <ThumbnailGrid
      aria-label="Photos"
      wrapGroups
      groups={groups}
      selectedIds={app.selectedIds}
      currentId={app.currentId}
      onSelectionChange={app.select}
      onOpen={open}
    />
  );
}

export function Strip({ app }: { app: Tideline }) {
  const items = useThumbnails(app, true);
  return (
    <ThumbnailGrid
      aria-label="Filmstrip"
      className="tideline-strip"
      orientation="horizontal"
      groups={[{ id: 'strip', label: 'Filmstrip', hideLabel: true, items }]}
      selectedIds={app.selectedIds}
      currentId={app.currentId}
      onSelectionChange={app.select}
    />
  );
}

type ViewerProps = {
  app: Tideline;
  zoom: LinkedImagesView;
  setZoom: (view: LinkedImagesView) => void;
};

const zoomHelp =
  'Click or press Enter to zoom in or fit. Drag or press Shift and an arrow key to pan. ' +
  'Pinch or press plus or minus to zoom.';

function linkedImage(photo: Photo, edit: Edit, caption?: ReactNode) {
  const { width, height } = photoCropRect(photo.width, photo.height, edit.crop);
  return {
    id: photo.id,
    label: `${photo.name}, ${photo.alt}`,
    width,
    height,
    image: <Developed photo={photo} edit={edit} large alt={photo.alt} />,
    caption,
  };
}

export function SingleView({ app, zoom, setZoom, tools }: ViewerProps & { tools?: ReactNode }) {
  const { current } = app;
  return (
    <LinkedImages
      aria-label="Photo"
      items={[
        linkedImage(
          current,
          app.editOf(current.id),
          <span className="tideline-facts">
            <strong>{current.name}</strong>
            <span className="tideline-description">{current.alt}</span>
            <span>{current.details}</span>
            {current.credit && <span>Photo: {current.credit}</span>}
          </span>,
        ),
      ]}
      view={zoom}
      onViewChange={setZoom}
      tools={tools}
      labels={{ instructions: zoomHelp }}
    />
  );
}

export function CompareView({ app, zoom, setZoom }: ViewerProps) {
  const compared = app.selected.slice(0, compareLimit);
  if (compared.length < 2) {
    return (
      <div className="tideline-empty">
        <EmptyState
          heading="Select at least two photos"
          description="In the grid, use Compare next to a scene or select photos with Shift or Ctrl."
        />
      </div>
    );
  }
  const current = compared.find(({ id }) => id === app.currentId) ?? compared[0];
  return (
    <LinkedImages
      aria-label="Compared photos"
      className="tideline-compare"
      items={compared.map((photo) => {
        const mark = app.markOf(photo.id);
        return linkedImage(
          photo,
          app.editOf(photo.id),
          <span className="tideline-facts">
            <strong>{photo.name}</strong>
            <span className="tideline-marks">
              {mark.stars > 0 && <Stars count={mark.stars} />}
              {mark.flag && (
                <>
                  <Icon name={mark.flag} />
                  <span>{mark.flag === 'pick' ? 'Picked' : 'Rejected'}</span>
                </>
              )}
            </span>
            <span className="tideline-exposure">{photo.details}</span>
            <Button
              aria-label={`Remove ${photo.name} from the comparison`}
              title="Remove from comparison"
              onClick={() => {
                const rest = app.selectedIds.filter((id) => id !== photo.id);
                const next = compared.find(({ id }) => id !== photo.id)!.id;
                app.select(rest, photo.id === current.id ? next : current.id);
              }}
            >
              <Icon name="remove" />
            </Button>
          </span>,
        );
      })}
      currentId={current.id}
      onCurrentChange={(id) => app.select(app.selectedIds, id)}
      view={zoom}
      onViewChange={setZoom}
      tools={<CullBar app={app} targets={[current]} />}
      labels={{ instructions: zoomHelp }}
    />
  );
}
