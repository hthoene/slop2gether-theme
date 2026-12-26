# FrontPage

Arrange many stories that change every day. Decide the order first: one lead, one to three
stories of the second rank, then everything else. The layout turns that order into size and
position. Use [MagazineIndex](magazine-index.md) for a small collection and
[StoryTeaser](story-teaser.md) for each story.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-front-page">
    <div>
      <div class="s2g-front-page-lead">
        <article class="s2g-story-teaser" data-rank="lead">
          <div>
            <h2><a href="/news/weir">The weir gate has been stuck open since Sunday</a></h2>
            <p>Two divers found a fence post wedged under it. The mill pond is down to its mud.</p>
          </div>
        </article>
      </div>
      <div class="s2g-front-page-second">
        <article class="s2g-story-teaser" data-rank="major">
          <div>
            <h2>
              <a href="/news/bakery">The night bakery wants to sell at four in the morning</a>
            </h2>
          </div>
        </article>
      </div>
      <div class="s2g-front-page-more">
        <article class="s2g-story-teaser" style="--s2g-front-page-share: 2">
          <div>
            <h2><a href="/news/choir">A choir of eleven looks for a twelfth voice</a></h2>
            <p>The bass moved to the coast. The concert is in nine days.</p>
          </div>
        </article>
        <section>
          <h2>In brief</h2>
          <article class="s2g-story-teaser" data-rank="brief">
            <div>
              <h3><a href="/news/ladder">Ladder found on the bypass, owner sought</a></h3>
            </div>
          </article>
        </section>
      </div>
    </div>
  </div>
</div>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/front-page.css`. The latter
includes the teaser styles.

- **Without a picture** — The lead works with words alone and its headline then takes the space.
  Do not add a stock image to fill the place. A strong picture may also belong to a second story.
- **Reading order** — Lead, second rank, then the rest, in the source and on narrow screens. From
  `40rem` of available width the lower groups form columns. From `58rem` the second rank
  stands beside the lead.
- **Uneven columns** — Each child of `s2g-front-page-more` is one column, a teaser or a group of short
  items. Set `--s2g-front-page-share` on a child to give it more width (default `1`). Two to four
  columns stay readable.
- **Another character** — Place letters, prices or a long read in their own section below. Repeating the
  same block for every department hides what matters.
- **Local sizing** — `--s2g-front-page-gap` sets the space on either side of a line (default
  `var(--s2g-space-6)`) and `--s2g-front-page-second-width` the column beside the lead (default `32%`).

## React

```tsx
import { FrontPage } from '@slop2gether/react/front-page';
import { StoryTeaser } from '@slop2gether/react/story-teaser';

<FrontPage
  lead={
    <StoryTeaser
      rank="lead"
      title="The weir gate has been stuck open since Sunday"
      href="/news/weir"
      summary="Two divers found a fence post wedged under it. The mill pond is down to its mud."
    />
  }
  second={
    <StoryTeaser
      rank="major"
      title="The night bakery wants to sell at four in the morning"
      href="/news/bakery"
    />
  }
  more={[
    <StoryTeaser
      key="choir"
      title="A choir of eleven looks for a twelfth voice"
      href="/news/choir"
      style={{ '--s2g-front-page-share': 2 }}
    />,
    <section key="brief">
      <h2>In brief</h2>
      <StoryTeaser
        rank="brief"
        headingAs="h3"
        title="Ladder found on the bypass, owner sought"
        href="/news/ladder"
      />
    </section>,
  ]}
/>;
```

Pass several elements to `second` and `more` as an array or a fragment. Omit either when there is
nothing to show. Native attributes and the ref target the outer `div`.
