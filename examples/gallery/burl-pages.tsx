import { memo, useState } from 'react';
import { ActionMenu, Button, MobileAppBar, ReorderableList } from '@slop2gether/react';
import { formatDay, type Page } from './burl-book';
import { canShare } from './burl-export';
import { PagePicture } from './burl-paper';

export type PageAction = 'rename' | 'copy' | 'png' | 'svg' | 'share' | 'delete';

export function pageActions() {
  return [
    { value: 'rename', label: 'Rename' },
    { value: 'copy', label: 'Duplicate' },
    { value: 'png', label: 'Save as PNG', separatorBefore: true },
    { value: 'svg', label: 'Save as SVG' },
    ...(canShare() ? [{ value: 'share', label: 'Share picture' }] : []),
    {
      value: 'delete',
      label: 'Delete page',
      variant: 'destructive' as const,
      separatorBefore: true,
    },
  ];
}

type PageTileProps = {
  page: Page;
  open: (id: string) => void;
  act: (action: PageAction, page: Page) => void;
};

const PageTile = memo(function PageTile({ page, open, act }: PageTileProps) {
  return (
    <li>
      <button type="button" className="burl-open" data-page={page.id} onClick={() => open(page.id)}>
        <PagePicture page={page} />
        <span>{page.name}</span>
        <time dateTime={page.day}>{formatDay(page.day)}</time>
      </button>
      <ActionMenu
        className="burl-more"
        label={`Actions for ${page.name}`}
        iconOnly
        items={pageActions()}
        onAction={(value) => act(value as PageAction, page)}
      />
    </li>
  );
});

type PagesProps = Omit<PageTileProps, 'page'> & {
  pages: readonly Page[];
  add: () => void;
  arrange: (ids: readonly string[]) => void;
};

/** All pages of the book as they lie on the table. */
export function Pages({ pages, open, act, add, arrange }: PagesProps) {
  const [sorting, setSorting] = useState(false);
  return (
    <div className="burl-pages">
      <MobileAppBar
        heading="Spoon book"
        headingAs="h3"
        actions={
          <button type="button" onClick={add}>
            New page
          </button>
        }
      />
      <div className="burl-table" tabIndex={0} role="group" aria-label="Pages">
        <div className="burl-about">
          <p>
            Runa Selwyn carves spoons from pruned branches and driftwood. {pages.length}{' '}
            {pages.length === 1 ? 'page' : 'pages'}, kept on this device only.
          </p>
          {pages.length > 1 && (
            <Button aria-pressed={sorting} onClick={() => setSorting(!sorting)}>
              {sorting ? 'Done' : 'Change order'}
            </Button>
          )}
        </div>
        {!pages.length && (
          <div className="burl-empty">
            <p>No pages left in the book.</p>
            <Button variant="primary" onClick={add}>
              New page
            </Button>
          </div>
        )}
        {sorting ? (
          <ReorderableList
            aria-label="Page order"
            items={pages.map(({ id, name }) => ({ id, label: name }))}
            onReorder={(items) => arrange(items.map(({ id }) => id))}
            renderLabel={({ id, label }) => (
              <span className="burl-sort">
                <PagePicture page={pages.find((page) => page.id === id)!} />
                {label}
              </span>
            )}
          />
        ) : (
          <ul className="burl-grid" role="list">
            {pages.map((page) => (
              <PageTile key={page.id} {...{ page, open, act }} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
