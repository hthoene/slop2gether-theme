import { Prose, TableOfContents } from '@slop2gether/react';
import type { Example } from './gallery';

function TableOfContentsDemo() {
  return (
    <TableOfContents
      label="Reseat a chair"
      style={{ '--s2g-table-of-contents-background': 'var(--s2g-surface)' }}
      items={[
        {
          href: '#rush-soak',
          label: 'Soak the rushes',
          items: [{ href: '#rush-test', label: 'Test one round your finger' }],
        },
        {
          href: '#rush-weave',
          label: 'Weave the seat',
          items: [
            { href: '#rush-gusset', label: 'Fill the front corners' },
            { href: '#rush-stuff', label: 'Stuff the pockets' },
          ],
        },
        { href: '#rush-dry', label: 'Let it dry' },
      ]}
    >
      <Prose as="div">
        <h3 id="rush-soak">Soak the rushes</h3>
        <p>
          Lay enough for an afternoon in the bath and cover them with cold water. Turn the bundle
          after two minutes, lift it out and roll it in a wet towel. Leave it there overnight.
        </p>
        <h4 id="rush-test">Test one round your finger</h4>
        <p>
          Wind a rush tightly round one finger. If it creaks or splits along the edge, the bundle
          needs a few more hours in the towel. A rush that is ready feels like soft leather.
        </p>
        <h3 id="rush-weave">Weave the seat</h3>
        <p>
          Twist two rushes into one cord, always away from the nearest corner. Pass it over the
          front rail, up through the middle and over the side rail. Press the air out as you go.
        </p>
        <h4 id="rush-gusset">Fill the front corners</h4>
        <p>
          Most seats are wider at the front. Tie short lengths to the side rails and weave only the
          two front corners until the gap between them matches the back rail.
        </p>
        <h4 id="rush-stuff">Stuff the pockets</h4>
        <p>
          Every ten rounds, turn the chair over and push dry offcuts between the layers with a blunt
          stick. Fill towards the rails. That edge takes the weight and wears through first.
        </p>
        <h3 id="rush-dry">Let it dry</h3>
        <p>Keep the chair out of the sun for two days. Sit on it once the underside is dry.</p>
      </Prose>
    </TableOfContents>
  );
}

export default {
  fullWidth: true,
  group: 'Navigation',
  render: TableOfContentsDemo,
  icon: 'M4 6h12 M8 11h12 M8 16h8 M4 21h12',
} satisfies Example;
