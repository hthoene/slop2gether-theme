import { TextLink } from '@slop2gether/react';
import type { Example } from './gallery';

function TextLinkDemo() {
  return (
    <p>
      Use <TextLink href="#example-tabs">tabs</TextLink> to switch views. To show the path to the
      current page, try{' '}
      <TextLink href="#example-breadcrumbs">@slop2gether/react/breadcrumbs</TextLink>.
    </p>
  );
}

export default {
  group: 'Navigation',
  render: TextLinkDemo,
  icon: 'M4 5h16 M12 5v11 M8 16h8 M4 20h16',
} satisfies Example;
