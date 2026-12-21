import { EmptyState, type EmptyStateProps } from '@slop2gether/react';

type PageNotFoundProps = {
  overviewHref: string;
  headingAs?: EmptyStateProps['headingAs'];
};

export function PageNotFound({ overviewHref, headingAs = 'h1' }: PageNotFoundProps) {
  return (
    <EmptyState
      headingAs={headingAs}
      heading="We can’t find that page"
      description="Check the address or look for the page in the overview."
      action={
        <>
          <a className="s2g-button" data-variant="primary" href={overviewHref}>
            Back to overview
          </a>
          <small
            style={{
              display: 'block',
              marginBlockStart: 'var(--s2g-space-3)',
              fontSize: 'var(--s2g-font-size-sm)',
              color: 'var(--s2g-text-secondary)',
            }}
          >
            Error 404
          </small>
        </>
      }
    />
  );
}

export function PageNotFoundDemo() {
  return <PageNotFound overviewHref="#gallery-overview" headingAs="h3" />;
}
