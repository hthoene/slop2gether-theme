# Designing for the task

When someone comes for a file, let them download it. When they come to compare, let them
see the evidence together. When they come to read, give the story room. Use these principles
for complete websites, application workflows and the examples that teach people how to build them.

## Before choosing a component

Write a short scenario using the visitor's words. For example, “I have a Windows laptop.
I need the current installer and I want to know whether it supports my machine.”
Record the starting point, the information needed to decide and the observable result.
Walk the current version first so a redesign preserves any shortcuts people already use.

1. Mark each choice, lookup, stretch of scrolling, wait, repeated entry and switch of view.
2. Identify the work the interface can do. Show the unit, preserve the query, carry a
   selection forward or provide the destination directly.
3. Keep steps that prevent a costly mistake, obtain informed consent or clarify a real
   ambiguity. Name the consequence before the person commits.
4. Compare the paths. A short sequence of clear decisions can take less effort than one
   crowded screen. Count errors, uncertainty and recovery work alongside clicks.

These are design defaults. Use observations from the actual audience to refine them.
[GOV.UK's design principles](https://www.gov.uk/guidance/government-design-principles)
and [Nielsen's usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
explain why visible choices, familiar language, feedback and user control matter.

## Choose a presentation by what people need to do

| Visitor goal            | Start with                                                    | When to add interaction                                                                                       |
| ----------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Read an article         | Headings, paragraphs, lists, figures and meaningful links     | Add section links when readers need to jump to a topic.                                                       |
| Pick one of a few files | Direct, descriptive download links                            | Add a finder for a large compatibility matrix. Keep common builds visible.                                    |
| Compare options         | Aligned rows and columns, or small charts with visible values | Add filtering when the set is large. Keep selected options together.                                          |
| Look up a fact          | A heading and a direct answer, or a description list          | Add search when scanning the whole collection becomes expensive.                                              |
| Read independent views  | A clear section order and in-page links                       | Use tabs for frequently revisited, independent views.                                                         |
| Browse projects         | A sequence of images, captions and descriptive links          | Add enlargement for detail. Provide buttons alongside gestures.                                               |
| Change a preference     | A labelled value and its effect                               | Use a switch for an immediate reversible change. Group edits with an explicit save when they belong together. |
| Remove something        | State the item and scope                                      | Offer undo when reliable. Confirm high-impact actions that cannot be undone.                                  |

## Direct actions and defaults

- Use an anchor with a real destination for a file or page. Use a button for an operation
  such as copying a command. Keep labels meaningful out of context. Include the action and
  visible label in the accessible name. Follow [USWDS button guidance](https://designsystem.digital.gov/components/button/).
- Group equivalent alternatives together. For three builds, show Linux x86_64, Windows
  x86_64 and macOS Apple silicon as direct links with the release and compatibility nearby.
  One activation of any link should request the corresponding file. Avoid an intermediate
  selector and a second generic button. Offer all versions, checksums and instructions nearby.
- A device hint may highlight a likely match. Preserve the alternatives for people installing
  on another machine. Never start a download or accept terms based on a guess.
- Keep the main outcome visually distinct from secondary paths. A group of equivalent file
  links can share emphasis. Label the destination of an external link. Avoid repeated calls
  to action that compete for attention within the same view.
- Put the consequence beside the control. For a command, show the full text, wrap long
  arguments safely, preserve the copied string and explain side effects before execution.
  Give immediate success feedback or a usable manual fallback.

## Comparisons and progressive disclosure

People should be able to answer a comparison question without remembering the previous screen.
[GOV.UK's tabs guidance](https://design-system.service.gov.uk/components/tabs/) gives comparison
as a reason to avoid tabs. Its [table guidance](https://design-system.service.gov.uk/components/table/)
covers scanning, headers and numeric alignment.

- Keep the same options in the same order. Put each measurement and its unit in a column
  heading. Use a caption or an accessible table name, scoped row and column headers,
  right-aligned tabular numerals and precision that matches the data.
- A performance comparison might show idle memory in MiB, startup in seconds and throughput
  in items per second. Explain which direction is better for each. Show the time period,
  dataset, relevant hardware and source. Label sample data. Keep uncertainty and missing
  readings distinct from zero. Do not rank unlike test conditions as if they were equivalent.
- Use bars to show magnitude with a zero baseline and a common scale for each comparable
  series. Show numeric values in text. Separate unlike units. Ensure equal track widths
  for values that share a scale. Never depend on color, hover or motion for meaning.
- At narrow widths, shorten labels without losing their meaning. Move secondary context
  below the table. If necessary, stack complete comparisons by metric, repeating the names
  and units. For a genuinely wide data grid, contain scrolling and keep orientation clear.
  Avoid shrinking text until it becomes difficult to read.
- Keep decisive facts visible. Disclose optional methodology, specialist settings and rare
  exceptions on demand. A disclosure label should predict what it reveals. Use a segmented
  control when changing one current setting. Keep related evidence together.

## Websites people come to read

Start with the question a visitor brings. A programme needs dates, places and times.
A portfolio needs the work, who made it and what to look for. A report needs a clear
finding and evidence. Use the actual subject to determine the page order and the weight
of each section.

- Begin with semantic HTML. For a short story, a heading, introduction, figure and paragraphs
  may be enough. Set a comfortable reading width around 65 characters as a starting point.
  Let photographs, charts and pull quotes use more space when the content benefits.
- Build a heading outline that still makes sense without styling. Use section links for a
  long page. Give each image a purpose, reserve its dimensions and keep the subject visible
  after cropping. Describe meaningful details in alternative text. Use empty alt text for
  decorative images. Give context and credit in a caption.
- Size groups to their content. Keep a closing time, price or unit together when wrapping.
  Check phone reading order and avoid forcing a zigzag layout. Keep contact details and
  directions near the visit information. Make the next relevant destination easy to find.
- Use cards for independent items with distinct destinations. Use a shared list for scanning
  repeated information. A divider, alignment or white space often provides enough separation.
  See [USWDS cards](https://designsystem.digital.gov/components/card/).
- Research current examples before designing. Try replacing the name and a few nouns.
  If the page would suit an unrelated organization, replace vague claims with specific
  details, imagery or a better sequence. Repeated badges, identical panels and decorative
  effects are prompts to examine the layout. They cannot establish who made it.
  See [Anthropic's front-end design discussion](https://claude.com/resources/articles/improving-frontend-design-through-skills).
- Inspect the page across section boundaries. Remove repeated headings, redundant promotions
  and unnecessary controls. Evaluate the standalone page separately from its gallery frame.

## Movement, galleries and feedback

Keep a useful first frame. Motion can reveal another view of a place, show which item changed
or confirm an action. Keep the headline, links and reading position stable. Use Studio motion
tokens for brief control feedback. Never delay access until an animation finishes.

- Default to manual navigation. Use automatic rotation only for supplementary material.
  Every essential action and fact must remain available regardless of the current image.
- Put a visible pause or start button first in the carousel controls. Name the action it
  performs. Pause on pointer hover. Stop on keyboard focus, manual navigation or enlargement.
  Require an explicit restart after focus, a manual choice or a user pause.
- Start still with reduced motion. Suspend work outside the viewport or in a hidden tab.
  Keep the current frame while the next image decodes. Handle a failed load without leaving a
  blank space. Avoid eager loading of an entire photo collection.
- Offer previous and next buttons alongside swipe gestures. Provide meaningful names for
  thumbnails and expose the current image. Keep keyboard focus on the activated control.
  Suppress live announcements during automatic playback. Announce intentional changes politely.
- Let Escape and a deliberate backdrop click close the enlarged view. Restore focus to the
  opener. Preserve the selected image, including images changed in the enlarged view.

See the [WAI carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) and
[WCAG 2.2.2 guidance](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).
The pause control and static reduced-motion start are project defaults for all automatic galleries.

## Forms, navigation and recovery

- Ask for information when it affects the outcome. Keep labels visible, give examples for
  unfamiliar formats, support paste and offer previously entered values when valid and safe.
  [WCAG 3.3.7 guidance](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)
  describes exceptions such as security or information that has expired.
- Preserve drafts by record and filters by view. Keep a stable way back from detail to
  results. Restore position and focus to the same item, or a logical neighbor if removed.
  Use shareable URLs for useful public views. Keep sensitive input out of URLs and logs.
- Distinguish loading, empty collections, no matches, missing permission and service failure.
  A filtered empty state should show the query and an easy way to clear filters. A failed
  request should offer retry while preserving valid work.
- Explain errors next to the field, associate them programmatically and link a summary to
  affected fields in a long form. Keep entered values. Explain service issues separately.
  See [GOV.UK error messages](https://design-system.service.gov.uk/components/error-message/).
- On save, prevent duplicate submissions, keep the button size and cursor stable and expose
  progress to assistive technology. Confirm success after it happens. Retain the draft on
  failure. Keep important errors visible until resolved.
- For a destructive action, identify the object, scope and reversibility. Keep cancellation
  easy. Escape and backdrop dismissal must never confirm a change or silently lose a draft.

## Input, accessibility and speed

- Follow native link and button semantics and the keyboard model of each composite widget.
  Use themed menus, submenus and pickers. Maintain logical focus order and visible focus
  through updates. Ensure sticky areas leave focused controls visible.
- Provide pointer targets large enough for touch. Prefer 44 CSS pixels for frequent touch
  controls. [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
  sets a 24 by 24 CSS pixel minimum with exceptions including spacing and inline text.
  Provide alternatives to hover, drag and swipe.
- Check normal text contrast of at least 4.5:1 and large text at least 3:1. Aim for 3:1
  for essential control boundaries and state indicators against adjacent colors. Check focus,
  hover, selection and error states in both modes, on custom accents and on every image.
  See [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Reserve space for media, changing labels and loading states. Keep useful content available
  while supplementary data loads. Prioritize the initial visible image and defer distant media.
  Treat [Core Web Vitals](https://web.dev/articles/vitals) as field targets at the 75th
  percentile by device class. Aim for LCP at or below 2.5 seconds, INP at or below 200 ms
  and CLS at or below 0.1. A local rendering check cannot establish field performance.

## Review a real task before delivery

Use the same starting point and goal as the original flow. For example, ask someone to get the
Windows build, find which option starts fastest, or pause a photograph to examine it.
Avoid naming the control they should use. [GOV.UK usability research guidance](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)
explains how to observe the task with participants.

- Can a new visitor identify the purpose, find the primary path and tell when it succeeded?
- Which choices, waits and memory demands changed? Does each extra step justify its cost?
- Are the relevant alternatives visible together? Are units, sources and caveats clear?
- Try keyboard and touch, a 320 CSS pixel viewport, zoom, long translations, both modes,
  reduced motion and a slow or missing image. Can the visitor still finish?
- Try an error, a retry, cancellation and a return visit where relevant. Check focus and drafts.
- Record what was actually observed, remaining limitations and the evidence for any claim.
  Distinguish engineering checks from sessions with participants.
