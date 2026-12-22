# StoryTeaser

Announce one article on a front page, a section page or below another story. Set `data-rank` by
importance. Size, position and a picture then show the weight, so no badge or label is needed.
Use [FrontPage](front-page.md) to arrange a whole day and [MagazineIndex](magazine-index.md) for
a lead with a plain list.

| Rank       | Use it for                              | Picture                                       |
| ---------- | --------------------------------------- | --------------------------------------------- |
| `lead`     | The one story that matters most today   | Full width. Without one the headline grows.   |
| `major`    | One to three stories of the second rank | Above the text, or beside it from about 31rem |
| `standard` | Stories people choose by subject        | A small one at the end of the row             |
| `brief`    | News that fits in two paragraphs        | None                                          |

```html
<div data-s2g-theme="daylight">
  <article class="s2g-story-teaser" data-rank="lead">
    <a href="/news/weir" tabindex="-1" aria-hidden="true">
      <img src="/weir.jpg" alt="" width="1200" height="675" />
    </a>
    <div>
      <h2><a href="/news/weir">The weir gate has been stuck open since Sunday</a></h2>
      <p>Two divers found a fence post wedged under it. The mill pond is down to its mud.</p>
      <p class="s2g-story-teaser-meta">By Ada Renfrew</p>
      <ul role="list">
        <li>
          <time datetime="2027-03-02T14:20+00:00">14.20</time>
          <a class="s2g-text-link" href="/news/weir/1420">The crane has arrived</a>
        </li>
        <li><a class="s2g-text-link" href="/news/weir/carp">What happens to the carp</a></li>
      </ul>
    </div>
  </article>
  <article class="s2g-story-teaser" data-rank="brief">
    <div>
      <h2><a href="/news/ladder">Ladder found on the bypass, owner sought</a></h2>
    </div>
  </article>
</div>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/story-teaser.css`.

- **Headline** — Say what happened, so the headline alone is enough. It is the only link in the tab
  order that opens the story. The picture repeats it for pointers and is hidden from
  assistive technology, so give the image empty `alt` text and describe it in the article.
- **Related links** — Up to three direct ways into the story, or the latest entries of a
  [LiveReport](live-report.md) with their times. Omit them when they only repeat the headline.
- **Details** — Show a `s2g-story-teaser-meta` line when it helps to choose, such as the author of an
  opinion or the time of the last change. Leave it out when every story would carry the same.
- **Width** — Headline size and layout follow the width of the teaser itself, which fills its column.
  The lead places its links beside the summary from `44rem`.
- **Size** — Override `--s2g-story-teaser-title-size` for one story. Set
  `--s2g-story-teaser-media-width` for the preferred width of a `major` picture (default `15rem`)
  or the largest width of a `standard` one (default `9rem`).

## React

```tsx
import { StoryTeaser } from '@slop2gether/react/story-teaser';

<StoryTeaser
  rank="lead"
  title="The weir gate has been stuck open since Sunday"
  href="/news/weir"
  summary="Two divers found a fence post wedged under it. The mill pond is down to its mud."
  meta="By Ada Renfrew"
  media={<img src="/weir.jpg" alt="" width={1200} height={675} />}
  related={[
    {
      href: '/news/weir/1420',
      title: 'The crane has arrived',
      dateTime: '2027-03-02T14:20+00:00',
      timeLabel: '14.20',
    },
    { href: '/news/weir/carp', title: 'What happens to the carp' },
  ]}
/>;
```

`rank` defaults to `standard` and `headingAs` to `h2`. Give each related link a unique `href`.
Native attributes and the ref target the article.
