import { EmptyState, type EmptyStateProps } from '@slop2gether/react';

type PageNotFoundProps = {
  overviewHref: string;
  headingAs?: EmptyStateProps['headingAs'];
};

export function PageNotFound({ overviewHref, headingAs = 'h1' }: PageNotFoundProps) {
  return (
    <EmptyState
      icon={<strong>404</strong>}
      headingAs={headingAs}
      heading="Page not found"
      description="The page may have moved, or the address may be incorrect."
      action={
        <a className="s2g-button" data-variant="primary" href={overviewHref}>
          Back to overview
        </a>
      }
    />
  );
}

export function PageNotFoundDemo() {
  return <PageNotFound overviewHref="#gallery-overview" headingAs="h3" />;
}
