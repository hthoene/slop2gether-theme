# Component gallery

After installing dependencies at the repository root, run `npm --prefix examples/gallery run build`.
Then run `npm --prefix examples/gallery start` and open the printed address. To use another port, run
`node examples/gallery/serve.mjs 9000`. Any static server for `examples/gallery/dist/` works too, also
below a subpath. Opening `index.html` from disk does not, because browsers block modules there.

The overview loads first. Each example and template follows when its card comes close or when you
open its address, and stays loaded with your inputs. Source code and CSS variables load when you open
them or turn on **Include code**. If something can't load, its card offers **Try again**.

The gallery starts in Studio’s Keynote mode. Choose **System** to follow your device while editing. Changing
the device appearance switches between Keynote (dark) and Daylight (light) without resetting
inputs or filters. Select either theme directly to stop following the device.

Each mode starts with Graphite. Choose a preset or enter a custom accent. Switching modes
keeps both choices. **Reset accent to Graphite** restores only the active mode.
Open **Compare theme variables** to see how each choice affects `--s2g-primary` and
`--s2g-primary-hover`. Compare both backgrounds with `--s2g-on-primary`. The catalog and CLI
show the package defaults. To reuse a color, [set the accent](../../AGENTS.md#use-one-component-and-adjust-it-locally)
on the corresponding theme container.

Use the star on a card to add or remove a favorite. Combine **Favorites** with a group and search
to narrow the results without losing edits. The gallery remembers favorites across reloads when
browser storage is available.

The width menu caps each card at the chosen width. Cards shrink further when space is limited.
Reset all restores every example, including hidden ones. Reloading also clears the gallery
settings except favorites.

The sections below cover selected templates. For every template, **Code examples** shows all
TypeScript files to copy together.

## Workspace settings template

Choose **Templates** or open `#example-workspace-settings`. Edit **Profile** and **Alerts**,
then use **Save all** to update the in-memory settings or **Discard all** to restore the
last saved values across both tabs. Reset or reload to return to the sample data.

Copy [SettingsPage](settings-page.tsx) from **Code examples** and render it inside your
themed container with the theme CSS loaded. For persistent settings, replace the sample
values with your data and update the saved snapshot only after a successful save.

## Website homepage template

Choose **Templates** or open `#example-website-homepage`. Switch inks on the featured print,
follow the workshop link and choose **Add to calendar** to download an offline calendar event.

Copy [WebsiteHomepage](website-homepage.tsx) and [NorthPoint](north-point.tsx) into the same
directory in your themed React app. Replace the artwork, contact details and event, including
the calendar times in UTC. On a standalone page use `h1` for the print and `h2` for the workshop.

## Online shop template

Choose **Templates** or open `#example-online-shop`. Compare six brooms on one scale, choose a
head and handle, then change your basket and place a sample order. The basket and
delivery details stay on this device, in the browser's local storage, until you order or reset.
A reload drops products and options that are no longer available and says so. Without storage
access the shop works in memory. No payment details are requested and nothing is sent.

Copy [OnlineShop](online-shop.tsx) and the `shop-*` files it imports into your themed React app.
Render `<OnlineShop />` for a standalone page. Replace the products, stock and delivery rules in
[shop-brooms](shop-brooms.ts) and the generated drawings in [shop-drawings](shop-drawings.ts). Rename the storage key in [shop-storage](shop-storage.ts).
A real shop must check prices and stock on the server and place the order there.

## Magazine feature template

Choose **Templates** or open `#example-magazine-feature`. Follow the two exposures of Earthrise
and use the closing links to hear the crew and explore NASA’s reconstruction.

Copy [MagazineFeature](magazine-feature.tsx) into your themed React app and serve the
[earthrise](earthrise/) directory beside the page. Render `<MagazineFeature />` inside
`main` for a standalone article. The gallery sets `embedded` to fit its heading hierarchy.
When replacing the photographs, update their dimensions, descriptions, captions and credits.
The two local photographs are by Bill Anders / NASA, from
[Apollo 8 Earthrise](https://www.nasa.gov/image-article/apollo-8-earthrise/) and
[Earthrise Revisited](https://science.nasa.gov/earth/earth-observatory/earthrise-revisited-82693/).

## Mobile photo editor template

Open `#example-mobile-photo-editor` and choose a sample in **Lunar proofs** or select
**Open photos** to choose pictures from your device. A single photo opens directly in the editor.
For multiple files, pick a photo from the top of the library, then switch photos in the filmstrip.
The library lists any files it couldn’t open. Photos and edits stay on this device until you leave
the editor template or reload. Nothing is uploaded.

Adjust light, contrast or color. The histogram samples the current crop from black to white.
A logarithmic height scale keeps details visible even when dark sky dominates the frame.
In **Crop**, rotate the photo, choose a ratio and zoom in.
Drag the image or use the sliders to position it. **Reset** affects only the crop and rotation or the
selected adjustment. **Compare** shows the original beside the combined edit. Choose **Edit**
to return to the same tool. **Save PNG** downloads the edited crop at source resolution
while editing or in **Before & after**. The original stays unchanged. The library and filmstrip
show each edit until reset or reload.

Copy [MobilePhotoEditor](mobile-photo-editor.tsx), [lunar-proofs](lunar-proofs.tsx),
[photo-tools](photo-tools.tsx), [photo-histogram](photo-histogram.tsx) and
[photo-export](photo-export.ts) into your themed React app.
Serve [earthrise](earthrise/) and [apollo](apollo/) beside the page.
The Apollo 8 photographs are credited above. NASA supplied the Apollo 11 photographs of
[Aldrin](https://science.nasa.gov/resource/apollo-11-mission-image-astronaut-edwin-aldrin/),
[the bootprint](https://science.nasa.gov/resource/apollo-11-bootprint/),
[Eagle](https://science.nasa.gov/earth/earth-observatory/apollo-11-landing-site-39408/) and
[Earth from orbit](https://science.nasa.gov/resource/apollo-11-mission-image-view-of-moon-limb-with-earth-on-the-horizon/).

## Mobile instrument handover template

Open `#example-mobile-handover`. Edda Varga lends a double bass to Rowan Pike. Compare the bass
with its last record, then tick single points or choose **All as recorded**. **Different** takes a
note, a photo from your device and a spot on the drawing. After both have signed, **Finish handover**
opens the record. Print it or download one HTML file that contains the photos and signatures.
Changing a point after signing voids both signatures until you undo the change or sign again.

Entries stay in this browser tab across reloads and are never uploaded. The signatures are inputs.
They do not prove who signed. See [SignatureField](../../catalog/signature-field.md).

Copy [MobileHandover](mobile-handover.tsx), the `bass-*` files beside it and
[perspective](perspective.ts) into your themed React app. Replace the points, drawing and people
in [bass-loan](bass-loan.ts) and [bass-drawing](bass-drawing.tsx).

## Event website template

Choose **Templates** or open `#example-event-website`. Follow **Programme** to find each
session’s time and meeting point. On narrow screens open **Menu** to jump to **Visit & travel**.

Copy [EventWebsite](event-website.tsx), [Kingfisher](kingfisher.tsx) and the
[portraits](canal-portraits.tsx) together into your themed React app. Render `<EventWebsite />`
for a standalone page. Replace the sample day, hours, hosts, artwork, directions and email.
Keep admission and access details visible even when the navigation collapses.

## Online handbook template

Open `#example-online-handbook` under **Templates**. Start from a fault or a part of the window,
then use **In this chapter** to jump between sections. Open a note at its number and choose
**Print this chapter** for a version on paper with all notes at the end.

Copy [SashHandbook](sash-handbook.tsx) and its `sash-*` files into the same directory in your
themed React app. Render `<SashHandbook />` for a standalone site. Replace the text, drawings
and section list in [sash-contents](sash-contents.ts), and connect the chapters to your router
so each has its own URL.

## Portfolio page template

Open `#example-portfolio-page` under **Templates**. Compare three quilts, follow **Making
Night Bus** to the stitch detail or jump to **Commissions** for the artist’s email address.

Copy [PortfolioPage](portfolio-page.tsx) and [the quilt illustrations](quilt-studies.tsx) into
the same directory in your themed React app. Use `h1` for the collection and `h2` for the story
on a standalone page. Replace the sample work, story and email address. Match each project’s
`weight` to its image width divided by its height to align the captions.

## File upload template

Choose **Templates** or open `#example-file-upload`. Pick or drop files to start a local simulation.
Choose **Pause** on one file while the others continue. **Resume** continues from the same
percentage. **Cancel** followed by **Retry** restarts the file from zero.

Copy [FileUpload](file-upload.tsx) from **Code examples** into a themed React app. The simulation
keeps only file names and sizes. For real uploads, keep each file by ID before clearing the input and
connect the controls and progress updates to your upload service.

## Searchable list template

Choose **Templates** or open `#example-searchable-list`. Search for `designer Maya` to see both
terms highlighted. Each member must match every term in their name or role, in any order and
regardless of case. Try `cafe theo` and turn on **Ignore accents** to highlight “Café” and
“Théo” in their original spelling. Select **Product designer** to exclude Théo, then **All roles**
to restore the match with the same query and accent setting.
Select **Error** and choose **Retry** to return focus to the search field
and see the same match after loading. Try `writer` for no matches.
Select **Empty** to see a team without members, or **Loading** to inspect the placeholders.

Copy [SearchableList](searchable-list.tsx) from **Code examples** into a themed React app.
Pass an array of members, `'loading'` or `'error'` as `members` and your load function as
`onRetry`. Pass the team's distinct role names as `roles` even while loading.
Keep the list mounted across requests to preserve the filters. To restore the query
after a page reload in the same tab, pass a unique `sessionKey` as in the demo. The sample team and
`SearchableListDemo` are only needed for the interactive preview.

## Activity history template

Choose **Templates** or open `#example-activity-history`. Search for `notes draft` to see
both terms highlighted across two days. Each event must contain every term in its title or
details, in any order and regardless of case. Select **6 Mar** to see only the approval.
Choose **4–5 Mar**, search for `cafe theo` and turn on **Ignore accents** to highlight “Café”
in the titles and “Théo” in the details. Switching modes keeps the search and date range.
Remove individual filters or choose **Clear all filters** to restore the full timeline.

Copy [ActivityHistory](activity-history.tsx) from **Code examples** into a themed React app.
Pass `events` with stable IDs, ISO timestamps including a time zone, event titles and optional
text details. Supply optional date shortcuts via `presets`. Both date bounds are inclusive
and can be left open. The selected time zone (UTC by default) determines which events match
the dates, how they group by day and which times appear. The newest events always come first.
Try **6 Mar** with no search terms. Berlin includes the cover update, while in New York
even the approval falls on the previous day.

## Notification inbox template

Choose **Templates** or open `#example-notification-inbox`. Search for `notes Maya` to match
words across the sender and message in any order. Try `theo cafe` and turn on **Ignore accents**
to highlight **Théo** and **Café** in the invitation and the review request. Switching between
**All**, **Unread** and **Read** keeps the search and accent setting.
Search for `Studio notes` to see one read and one unread notification. **Mark matches as unread**
changes only the visible read notification. **Mark matches as read** changes only visible unread
notifications. Clear the search to apply either action to the entire current view. An action is
disabled when no visible notifications would change. **Undo** restores the last batch even if
you change the search or view. Later changes to individual notifications are kept.

Copy [NotificationInbox](notification-inbox.tsx) from **Code examples** into a themed React app.
Pass `notifications` with unique IDs, sender names, messages and read flags in display order.
Use `onMarkRead(ids)` and `onMarkUnread(ids)` to update one or more notifications at a time.
The demo keeps changes in memory.

## List and detail template

Choose **Templates** or open `#example-list-detail`. Search for `Maya north print` to see
matches highlighted across instructor, location and title. All words must match the same
workshop, regardless of order or case. Turn on **Ignore accents** and try `macrame cafe ines`
to highlight **Macramé**, **Café** terrace and **Inés** Ruiz in their original spelling.
Select a workshop to see its details alongside the list.
Set the card width to **320 px**, search for `studio`, scroll down and
open **Bookbinding**. **Back to workshops** returns focus to that workshop and preserves
the search text, accent setting and scroll position.

Copy [ListDetail](list-detail.tsx) from **Code examples** into a themed React app. Pass
`workshops` with stable, unique IDs. Keep the list mounted while viewing details to preserve
its scroll position. The layout switches to a single pane below 560 px of container width.

## Metrics dashboard template

Choose **Templates** or open `#example-metrics-dashboard`. Chart visits, orders or conversion
by source. **Compare with** defaults to the previous month. Choose any earlier month to
update the summary. Your choice stays selected while it precedes the reporting month.
Turn on **Compare sources** to see paired bars and sort by change in the table.
Switching months preserves the selected metric, its scale and the table's sort order.
At **320 px**, scroll the table horizontally to see conversion rates.

Copy [MetricsDashboard](metrics-dashboard.tsx) from **Code examples** into a themed React app.
Pass consecutive months in `periods`, oldest first, with unique labels and one row per source
in each period's `channels`. The chart matches rows by `source` and shows **No data** for
sources missing from the comparison month.
Overall conversion divides total orders by total visits. A dash indicates zero visits.

## Multi-step form template

Choose **Templates** or open `#example-multi-step-form`. Enter a sample name and email,
choose a workshop and add notes. On **Review**, use **Edit attendee** to correct the name.
**Return to review** keeps the workshop and notes. Submission stays in memory.

Copy [MultiStepForm](multi-step-form.tsx) from **Code examples** into a themed React app.
Replace the sample sessions and submit `draft` in the review branch of `advance`. Set
`submitted` only after a successful response and keep the draft available on failure.

## Interrupted save template

Open `#example-interrupted-save` under **Templates**. Edit the workshop and choose **Save draft**.
Both **Save draft** and **Retry save** flag missing details and focus the first empty field.
The first valid save simulates a dropped connection. Keep editing or retry right away.
The demo runs in memory. Reset the example to repeat the interruption.

Copy [DraftForm](interrupted-save.tsx) from **Code examples** into a themed React app. Pass
`initialDraft` and an `onSave` callback that resolves on success and rejects on connection loss.
Each retry submits the current draft. Use an idempotent save so a lost response cannot create
a duplicate.

## Sign-in form template

Open `#example-sign-in-form` under **Templates**. Change the sample password to see an error,
then retry with `Studio-42`. Use fictional details only. The demo checks the values locally
without sending, logging or saving them.

Copy [SignInForm](sign-in-form.tsx) from **Code examples** into a themed React app. Omit
`sample` and pass an async `onSignIn(email, password)`. Resolve with `true` for success or
`false` for invalid credentials. Reject when the service is unavailable.

## Team invitations template

Open `#example-team-invitations` under **Templates**. Use **Copy sample list** and paste
into **Email addresses** to try commas, semicolons and line breaks together. The form skips
duplicates and keeps your draft. Press Enter to add one address. Select each marked address
to correct it in place. The sample has a missing @ and a domain without a dot. Choose a shared
role and select **Simulate invitations**. The demo sends no email.

Copy [TeamInvitations](team-invitations.tsx) from **Code examples** into a themed React app.
Omit `initialEmails` to start empty. Adapt the roles and address checks to your team.
The example requires a dotted domain and treats addresses as case-insensitive.

## Page not found template

Open `#example-page-not-found` under **Templates**. Follow **Back to overview** to return to
the gallery header without losing filters or edits.

Copy [PageNotFound](page-not-found.tsx) from **Code examples** into a themed React app.
Pass your overview URL as `overviewHref`. The heading defaults to `h1` for a standalone 404 page.
Set `headingAs` to match the surrounding outline when embedding it.

## Keyboard shortcuts template

Choose **Templates** or open `#example-keyboard-shortcuts`. Select **Show keyboard shortcuts**
and search for `line` to see matching actions in **Navigation** and **Editing**. Try `↑` or
`Up arrow` for **Move line up**, or `Ctrl+K Ctrl+C` for **Comment selection**.

Copy [KeyboardShortcuts](keyboard-shortcuts.tsx) from **Code examples** into a themed React app.
Pass `groups` with unique names and distinct action names within each group. Use `keys` for
a combination or `sequence` for successive steps. Adapt `labels.keyNames` to your platform
and language for both speech and search. The dialog displays shortcuts without registering them.

## Follow the system in another app

With the theme CSS loaded, subscribe to the current mode and subsequent changes. The callback
receives the same two values used by the variable comparison and token search. It falls back to
Keynote if media queries are unavailable.

```js
import { watchSystemTheme } from '@slop2gether/theme/modes/system.mjs';

const stop = watchSystemTheme((mode) => {
  document.documentElement.dataset.s2gTheme = mode;
});
```

Call `stop()` before setting a fixed theme or removing the themed container.

## Try control transitions

Open **Choices** and toggle a switch, check an item or move between segments with the arrow keys.
The focus outline and selected text should be clear immediately. Hover the search field and press
Reset all to compare field and button feedback. Repeat in both themes with reduced motion enabled
to see the same states without transitions. To adjust the timing locally, override
`--s2g-motion-duration-fast` and `--s2g-motion-easing` on a card. Run
`node tools/find-token.mjs motion` from the repository root for the current defaults.

## Add a demo

Create `<Name>.example.tsx` here using the exact component name from
[its catalog entry](../../AGENTS.md#add-a-component). For example, the `Rating` entry uses
[Rating.example.tsx](Rating.example.tsx) with this default export alongside its demo function.

```tsx
import type { Example } from './gallery';

export default {
  group: 'Choices',
  render: RatingDemo,
  icon: 'M12 2 15 8.5 22 9.5 17 14.5 18.2 21.5 12 18.2 5.8 21.5 7 14.5 2 9.5 9 8.5Z',
} satisfies Example;
```

Write every field except `render` as a plain value or a constant in the same file. The build reads
them without running the demo. Keep state inside the demo and use public package exports. Run the
gallery build to discover new files. They appear in filename order after the existing demos in
`component-examples.tsx`. Leave that list unchanged. It loads with the overview, so its files import each component from its own module,
such as `@slop2gether/react/button`. Your demo loads separately and can use `@slop2gether/react`.
The gallery reads component descriptions from the manifest.

## Add a template

Build the page in its own files, then add `<slug>.template.tsx` beside them. The slug becomes
the deep link, so `tide-table.template.tsx` opens at `#example-tide-table`.

```tsx
import type { Template } from './gallery';
import { TideTable } from './tide-table';

export default {
  name: 'Tide table',
  order: 145,
  fullWidth: true,
  selector: 'TideTable DataTable SegmentedControl harbor high water low water',
  useWhen: 'Find the next high water and compare it with the rest of the week.',
  icon: 'M2 9q5-4 10 0t10 0 M2 15q5-4 10 0t10 0',
  render: TideTable,
} satisfies Template;
```

Import the rendered component by name from its own file. **Code examples** starts with that file
and follows its local imports. Write every field except `render` and `onReset` as a plain value or a
constant in the same file, and use a `name` that no other card has. List the page's components
and further search terms in `selector`. Use `onReset` to clear browser storage.

Choose an `order` between the templates it belongs with. Equal numbers follow filename order, and
templates without one come last. Existing numbers leave gaps, so keep them unchanged.

The build loads each template separately without further steps. To support shared links into a page,
start the ids and addresses of its sections with a common word, as in `#tide-table-week`. The gallery
finds the template from addresses written in its files and loads it before showing the section.

Put instructions for trying and copying the page in `<slug>.template.md` instead of this guide.
