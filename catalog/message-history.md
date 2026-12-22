# MessageHistory

Keep a chat readable while messages arrive at either end. Load the base and
`message-history.css` or the whole theme. Place [MessageComposer](message-composer.md)
outside the scroll area so the draft and send action stay in reach.

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-message-history">
    <div role="log" aria-label="Film crew" tabindex="0">
      <ol role="list">
        <li tabindex="-1" data-outgoing="true">
          <div class="s2g-message-meta"><bdi>You</bdi><time>18:37</time></div>
          <div class="s2g-message-body" dir="auto">Switching to batteries.</div>
        </li>
        <li tabindex="-1">
          <div class="s2g-message-divider">1 unread</div>
          <div class="s2g-message-meta"><bdi>Iris</bdi><time>18:38</time></div>
          <div class="s2g-message-body" dir="auto">Last ferry just left the island.</div>
        </li>
      </ol>
    </div>
    <div class="s2g-message-jumps">
      <button type="button" class="s2g-button" aria-label="First unread, 1 unread">1 unread</button>
      <button type="button" class="s2g-button">Latest</button>
    </div>
  </div>
</div>
```

CSS supplies the layout. In script, remember the visible message and its offset before changing
the list. Restore that offset after prepending or appending while reading earlier messages.
At the bottom, follow additions instead. Show the jump controls only away from the bottom.
Mark the first unread incoming message and count incoming messages from there. Clear the
marker when the reader reaches the end. Use `aria-current="true"` on the target list item
when showing a search result or the original message behind a quote. For replies, wrap the
body and a [reply icon button](icon-button.md) in `.s2g-message-line`. Place a
`button.s2g-message-quote` with a strong sender label and a preview span inside the body
before the reply text. Use a div for the quote if the original is unavailable.

## React

```tsx
import { MessageHistory, type HistoryMessage } from '@slop2gether/react/message-history';

export function CrewChat({ messages }: { messages: HistoryMessage[] }) {
  return <MessageHistory label="Film crew" messages={messages} initialFirstUnreadId="ferry" />;
}
```

Pass messages oldest first with stable unique string IDs, for example
`{ id: 'ferry', sender: 'Iris', content: 'Last ferry just left the island.' }`.
Set `outgoing` for your own messages. Both `content` and optional `time` accept React nodes.
Prepend older pages and append new arrivals without replacing existing IDs. The
[film crew example](../examples/gallery/MessageHistory.example.tsx) keeps both operations local.

Start at the latest message or pass the ID of the first unread incoming message in the initial
list. Unread state is local to the mounted history. Use a separate key per conversation.

Pass a loaded message ID as `highlightedId` to focus and highlight a search result in context.
Clearing it restores the previous reading position. Reaching the end still clears unread messages.
See [Riverfest chats](../examples/gallery/mobile-messenger.tsx) for returning to search results.

Pass `onReply(id)` to show a reply button beside each message. Copy the original ID, sender
and plain text into the composer draft's `quote` and focus the textarea. Carry that quote
into the sent message. Pass `onQuoteClick(id)` to make previews interactive and set
`highlightedId` to the chosen ID. Load the original first if necessary. Keep the search
destination separate so Back still returns to the results. Translate `replyLabel(message)`
and `quoteLabel(quote)`. Include a timestamp in reply labels to distinguish repeated senders.

Enable [MessageReactions](message-reactions.md) with the history's `reactions` prop.
Supply `options` (emoji and label pairs), `label(message)` for the picker trigger and
`onChange(id, value)` to replace only that message's `reactions` array. Use the same ID
and keep the history mounted to retain the reading position. In HTML, place the reactions
group last inside `.s2g-message-line`, after the body and optional reply button.

For conversations with an AI assistant set `plain` on messages that need the full width, such as an
[AssistantAnswer](assistant-answer.md). Set `live="off"` and let
[AssistantActivity](assistant-activity.md) announce the finished answer. `followSent` moves to the end
whenever a new outgoing message is added. In HTML use `data-plain="true"` and `aria-live="off"`.

Set `--s2g-message-history-height` to change the default 24rem or let the history fill the
remaining space in a bounded flex column with `flex: 1`.

Tab to the log and scroll with the arrow keys, Page Up, Page Down, Home or End. Tab to a jump
button and press Enter or Space to move focus to the target message. Translate `label`,
`unreadLabel(count)`, `firstUnreadLabel` and `latestLabel`.
