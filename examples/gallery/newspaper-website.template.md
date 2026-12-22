# Newspaper website template

Choose **Templates** or open `#example-newspaper-website`. The front page belongs to one day of a
fictional local paper. Open the transformer report and keep reading: after twelve seconds a new
entry waits behind **Show 1 new entry**, and nothing moves until you ask for it. The lead story
carries a dated correction with a link to the changed paragraph. **Yesterday’s front page** shows
the same layout on a day without a picture. Every page has its own address, such as
`#tally/convoy/1418` or `#tally/archive?q=hops`. **Back** returns to the same place and link.

Copy [TallyWebsite](tally-website.tsx) and the files it imports into your themed React app. Render
`<TallyWebsite />` for a standalone site.

- [tally-stories](tally-stories.tsx) holds the list of stories and `editions`, the order an editor
  gives each day. The front page takes rank and position from there and never from a picture.
- [tally-front](tally-front.tsx) arranges that order with [FrontPage](../../catalog/front-page.md) and
  [StoryTeaser](../../catalog/story-teaser.md). The long read, the letters and the price list below have
  their own form. Replace them with what only your publication has.
- [tally-convoy](tally-convoy.tsx) feeds [LiveReport](../../catalog/live-report.md). Replace the timer in
  `useArrivals` with your connection and rewrite the summary with each important entry.
- [tally-route](tally-route.ts) keeps addresses in the hash so the example runs as static files. With
  your own router, build the same addresses as paths. Save the reading position before leaving,
  render, then restore it.
- **Print this article** prints the article alone, with its figures, corrections and dates. On a
  standalone site the browser’s own print command does the same.

The drawings are made from numbers in the `tally-*` art files and follow both modes. Use your own
pictures of the event. Leave a story without one rather than adding a stock photograph.
