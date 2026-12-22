# MagazineIndex

Help readers pick a story from an issue or a curated collection. Give the lead a specific
headline and a short introduction. For each of the other articles, add only the context
readers need to choose. Use [ArticleHeader](article-header.md) on the destination page and
[FrontPage](front-page.md) for many stories of different importance.

## HTML

Load `base.css` and `components/magazine-index.css`. The latter imports [TextLink](text-link.md).
Place the lead first, followed by a list in editorial order. Keep the list role when
removing bullets so assistive technology still announces the group.

```html
<section data-s2g-theme="daylight">
  <h2>Early photography</h2>
  <div class="s2g-magazine-index">
    <div class="s2g-magazine-index-lead">
      <h3><a class="s2g-text-link" href="/algae">Printing a book with seaweed and sunlight</a></h3>
      <p>How Anna Atkins captured every torn tip of a frond on blue paper.</p>
    </div>
    <ul role="list">
      <li>
        <h3><a class="s2g-text-link" href="/tennis">A tennis swing, frame by frame</a></h3>
        <p class="s2g-magazine-index-meta">Six plates by Eadweard Muybridge, 1887</p>
      </li>
      <li>
        <h3><a class="s2g-text-link" href="/snow">Photographing a snowflake before it melts</a></h3>
      </li>
    </ul>
  </div>
</section>
```

## React

```tsx
import { MagazineIndex } from '@slop2gether/react/magazine-index';

export function PhotographyIssue() {
  return (
    <section>
      <h2>Early photography</h2>
      <MagazineIndex
        headingAs="h3"
        lead={{
          title: 'Printing a book with seaweed and sunlight',
          href: '/algae',
          summary: 'How Anna Atkins captured every torn tip of a frond on blue paper.',
        }}
        stories={[
          {
            title: 'A tennis swing, frame by frame',
            href: '/tennis',
            meta: 'Six plates by Eadweard Muybridge, 1887',
          },
          { title: 'Photographing a snowflake before it melts', href: '/snow' },
        ]}
      />
    </section>
  );
}
```

Each `MagazineStory` needs a descriptive `title` and a unique `href`. Pass inline content for
the optional `summary` and `meta` paragraphs. Use `headingAs` (default `h2`) for all story
headings according to the surrounding page. An empty `stories` array leaves the lead alone.
Native attributes and the ref target the outer div.

## Behavior

- Tab visits headline links in reading order. Enter follows the focused link. One link per
  story keeps the destination clear and lets readers open it in a new tab.
- Optionally place an image before the lead heading with `leadMedia`. Set dimensions and
  alternative text. Use [Figure](figure.md) with its CSS for a caption or credit.
  Keep titles meaningful when the image is unavailable.
- The list moves below the lead when both columns and the gap no longer fit. Adjust
  `--s2g-magazine-index-gap` (default `--s2g-space-8`) and `--s2g-magazine-index-lead-size`
  (default 8% of the lead width, bounded by `--s2g-font-size-xl` and 3rem) locally.
