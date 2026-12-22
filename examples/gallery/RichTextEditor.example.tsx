import { useRef, useState } from 'react';
import { Button, RichTextEditor, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

const draft = `<p>Nell Ward starts her round with a tide table. On the morning I joined her, the
causeway to Gull Island was clear from 6:52 until 7:39. We had <strong>38 letters</strong>, a box
of violin strings and 47 minutes.</p>
<h2>Shoes in the basket</h2>
<p>She pushes her bicycle barefoot across the first stretch. The stones are slippery there, and wet
boots would last her all day. Nell sorts the post in the order of the doors:</p>
<ol><li>The harbour office, which opens before anyone else is up</li>
<li>Six cottages along the sea wall</li>
<li>The school, where the strings are expected</li></ol>
<blockquote><p>If I can hear the bell buoy, I have ten minutes. If I can’t, I stay for lunch.</p>
</blockquote>
<h3>What the island sends back</h3>
<p>The return bag is lighter. It holds two parcels, a birthday card and a jar of <em>samphire</em>
for the sorting office. Crossing times are in the
<a href="https://example.com/gull-island/tides">harbour’s tide calendar</a>.</p>`;

function ArticleDraft() {
  const editor = useRef<HTMLDivElement>(null);
  const [story, setStory] = useState(draft);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);

  function send() {
    if (story) return setSent(true);
    setError('Write the story before you send it to the editor.');
    editor.current?.focus();
  }

  return (
    <Stack>
      <strong>On Gull Island, the post runs at low tide</strong>
      <RichTextEditor
        ref={editor}
        label="Story"
        placeholder="Start with the moment that made you stay."
        value={story}
        onValueChange={(next) => {
          setStory(next);
          setError(undefined);
        }}
        error={error}
        readOnly={sent}
      />
      <Stack direction="row" gap="small">
        {sent ? (
          <Button onClick={() => setSent(false)}>Continue writing</Button>
        ) : (
          <Button variant="primary" onClick={send}>
            Send to editor
          </Button>
        )}
        <span role="status">{sent && 'Sent. The story is locked while the editor reads it.'}</span>
      </Stack>
    </Stack>
  );
}

export default {
  group: 'Fields',
  fullWidth: true,
  render: ArticleDraft,
  icon: 'M3 4h18v16H3z M3 9h18 M6 6.5h2 M10 6.5h2 M14 6.5h2 M7 13h10 M7 16h6',
} satisfies Example;
