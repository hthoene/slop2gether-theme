import { useRef, useState } from 'react';
import { SiteFooter, Stack, TextLink, Typography, type TextLinkProps } from '@slop2gether/react';
import type { Example } from './gallery';

const pages = {
  directions: [
    'Directions from the station',
    'Take tram 4 to Mill Street. The yard is opposite the stop.',
  ],
  access: ['Step-free entrance', 'Use the blue gate on Mill Street. The lift is beside the kiln.'],
  collection: ['Collect fired work', 'Bring your firing slip on Fridays between 3 and 6 pm.'],
  wheel: ['Throwing on the wheel', 'Saturdays, 10 am to noon. Turn a ball of clay into a bowl.'],
  glaze: ['Mixing and testing ceramic glazes', 'Wednesdays, 6 to 8 pm. Bring three bisque tiles.'],
  firing: ['Kiln loading', 'Friday, 2 pm. Learn to stack shelves and set the firing schedule.'],
};

function SiteFooterDemo() {
  const preview = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<keyof typeof pages>('wheel');

  function link(id: keyof typeof pages): TextLinkProps {
    return {
      href: '#pottery-' + id,
      children: pages[id][0],
      'aria-current': page === id ? 'page' : undefined,
      onClick(event) {
        event.preventDefault();
        setPage(id);
        preview.current?.focus();
      },
    };
  }

  return (
    <Stack gap="large">
      <div ref={preview} tabIndex={-1} aria-live="polite" aria-atomic="true">
        <Typography as="h3" variant="heading">
          {pages[page][0]}
        </Typography>
        <Typography>{pages[page][1]}</Typography>
      </div>
      <SiteFooter
        navigationLabel="Pottery studio"
        headingAs="h3"
        groups={[
          { heading: 'Classes', links: [link('wheel'), link('glaze'), link('firing')] },
          {
            heading: 'After class',
            links: [
              link('collection'),
              { href: 'mailto:studio@millyard.example', children: 'studio@millyard.example' },
            ],
          },
        ]}
      >
        <Stack gap="small" align="start">
          <Typography as="h3" variant="heading">
            Mill Yard Pottery
          </Typography>
          <p>
            Studio 7, 18 Mill Street
            <br />
            Tuesday to Saturday,{' '}
            <span style={{ display: 'inline-block', maxInlineSize: '100%' }}>10 am to 6 pm</span>
          </p>
          <TextLink {...link('directions')} />
          <TextLink {...link('access')} />
        </Stack>
      </SiteFooter>
    </Stack>
  );
}

export default {
  fullWidth: true,
  group: 'Navigation',
  render: SiteFooterDemo,
  icon: 'M3 4h18v16H3z M3 12h18 M6 16h4 M14 16h4',
} satisfies Example;
