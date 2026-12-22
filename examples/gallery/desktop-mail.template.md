# Desktop mail template

Open `#example-desktop-mail`. Jonna Falk runs Kessel Hut and prepares its opening by mail. A
helicopter brings the supplies on Thursday, the path is under snow and somebody packed forty wheels
of cheese instead of twelve. Nothing is sent. Reset or reload to return to the sample mail.

- Read with ↑ and ↓. Drag the lines between folders, list and reading pane to change their widths.
- Shift+click, Ctrl+click or tick a box to select several conversations. Archive, move, delete and
  mark as unread take one step each. **Undo** or Ctrl+Z leads back to the same rows.
- Search all folders and narrow the results with **Filter**. Remove a filter by its label.
- Reply, then open another message. The draft waits below its conversation, in **Drafts** and in
  the status bar. Closing keeps it. After **Send** you have ten seconds to call it back.
- Press ? for all shortcuts. They stay quiet while you type and single letters can be turned off.

Below 52rem the app shows folders, list and message one at a time. Tick boxes to select by touch.

## Copy it

Copy [DesktopMail](desktop-mail.tsx) and the `hut-*` files it imports into your themed React app.
Render `<DesktopMail />` in a container with room for its height, set on `.hut-window`.

- [hut-mail](hut-mail.ts) and [hut-files](hut-files.ts) hold the people, folders and messages.
- [hut-mailbox](hut-mailbox.ts) changes them. Connect your mail service here. Store drafts on every
  change and let the server hold a sent message until the undo time is over.
- [hut-window](hut-window.ts) decides what is selected, open and focused, also after rows leave.

Sanitize message HTML on the server. [MailBody](hut-body.tsx) renders only the elements that
RichTextEditor writes and drops all others.
