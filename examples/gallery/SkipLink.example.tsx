import { useRef, useState } from 'react';
import { Button, FormField, SkipLink, Switch, Textarea } from '@slop2gether/react';
import type { Example } from './gallery';

function SkipLinkDemo() {
  const [locked, setLocked] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);

  return (
    <div className="field-demo skip-demo">
      <p>Press Enter on the link to jump to Notes. A disabled link keeps focus in place.</p>
      <label className="row">
        Disable the skip link
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <div className="skip-preview">
        <Button onClick={() => link.current?.focus()}>Show skip link</Button>
        <SkipLink ref={link} href="#gallery-notes" aria-disabled={locked}>
          Skip to notes
        </SkipLink>
      </div>
      <nav className="row" aria-label="Related examples">
        <a href="#example-button">Button</a>
        <a href="#example-tabs">Tabs</a>
        <a href="#example-dialog">Dialog</a>
      </nav>
      <section id="gallery-notes" tabIndex={-1} aria-label="Notes">
        <FormField label="Notes">
          <Textarea rows={2} placeholder="What did you try?" />
        </FormField>
      </section>
    </div>
  );
}

export default {
  group: 'Navigation',
  render: SkipLinkDemo,
  icon: 'M4 5h16 M4 10h7 M16 9v11m-4-4 4 4 4-4 M4 15h4',
} satisfies Example;
