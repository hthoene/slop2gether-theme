import { useLayoutEffect, useRef, useState } from 'react';
import { Button, ContactPicker, MobileAppBar } from '@slop2gether/react';
import { festivalContacts } from './festival-chats';

type NewChatProps = { cancel: () => void; start: (ids: string[]) => void };

export function NewChat({ cancel, start }: NewChatProps) {
  const [people, setPeople] = useState<string[]>([]);
  const picker = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    picker.current
      ?.querySelector<HTMLInputElement>('input[type="search"]')
      ?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing)
          return;
        event.preventDefault();
        event.stopPropagation();
        cancel();
      }}
    >
      <MobileAppBar
        headingAs="h3"
        heading="New chat"
        back={{ label: 'Back to chats', onClick: cancel }}
      />
      <ContactPicker
        ref={picker}
        label="Riverfest crew"
        searchLabel="Search by name or role"
        contacts={festivalContacts}
        multiple
        value={people}
        onValueChange={setPeople}
      />
      <Button variant="primary" disabled={!people.length} onClick={() => start(people)}>
        {people.length > 1 ? 'Open group chat' : 'Open chat'}
      </Button>
    </div>
  );
}
