# Reduce effort and make recovery possible

## What deserves an extra step?

- Use a link for a destination or file and a button for a command. Give each a specific visible
  name and keep that text in its accessible name. Separate opening a record from starring it.
  Nested controls make the outcome of activation ambiguous.
- For a small set of installers, show direct links such as “Windows x86_64”, “macOS Apple silicon”
  and “Linux x86_64” with release and compatibility details. Keep alternatives visible for
  someone installing on another machine. Show a shell command in full beside its copy button,
  explain its effect and allow manual selection if copying fails.
- Let a reversible preference take effect immediately when that matches expectations. Group
  interdependent edits under one save action. For permanent removal, identify the item and what
  else disappears. Offer undo when reliable or confirm before an irreversible change.

## What happens to an unfinished booking?

A coordinator edits booking A, checks booking B, then returns. Store each draft by stable booking
ID above any view that unmounts. Keep saved data separately. Restore the list query, filters,
position and focus on return. Explain if drafts last only until reload. Keep private details
out of URLs and logs.

- Ask only for information that affects the booking. Keep labels visible, mark required fields,
  allow paste and reuse valid information where safe. Group related choices with a legend.
- Make the fix specific. “Choose a collection time before closing at 17:00” belongs beside the
  time field. Associate the message with `aria-describedby` and set `aria-invalid="true"` while
  invalid. For a long form, focus a summary with links to the affected fields. Keep valid values.
- Guard against duplicate submissions. Announce progress through a mounted status region and
  keep the action in place. Confirm only after the save succeeds. If A finishes saving while B
  is open, update A alone. Preserve changes made since the submission.
- If the service fails, keep the draft, explain what remains unsaved and offer retry. A failed
  lookup needs a different recovery from “No bookings yet”, “No matches for Tuesday” or
  “You need edit access”. Offer creation, clearing the filter or an access path as appropriate.
- Move focus inside a modal and contain it while open. Provide a visible way to cancel. Return
  focus to the opener or a logical neighbor. Closing must never silently discard or submit work.

## Can everyone finish?

- Follow the document order with Tab and Shift+Tab. Use native activation and the expected arrow
  keys and Escape for composite widgets. Keep focus visible even under sticky elements. Give
  touch and keyboard alternatives to hover, drag and swipe. Aim for 44 CSS pixels on frequent
  touch controls and leave space between targets.
- At 320 CSS pixels and with zoom, check wrapping, reachable actions and overlays. Check normal
  text at 4.5:1 or better, large text at 3:1 and essential control and state cues at 3:1 against
  adjacent colors. Include hover, focus, errors, images and custom colors. Pair color with text,
  shape or another visible cue.
- Prefer manual image changes with named previous and next buttons. For automatic playback of
  supplementary images, put pause and restart within reach. Begin still with reduced motion.
  Pause on hover and stop on focus, manual choice or enlargement until explicitly restarted.
  Keep the current frame while the next loads, suspend hidden playback and announce only
  deliberate changes. Keep essential text and controls stationary.
- Try a concrete task such as “Move Tuesday's booking to Friday”. Interrupt the save, retry,
  switch records and return. Look for wrong-record feedback, lost work and extra steps.
  Distinguish your own checks from observations with participants.
