# Highlight

Mark a phrase or several search terms in a plain-text title or excerpt. Keep filtering in the app.
Pair with [SearchField](search-field.md) to let readers change or clear the query.

## HTML

Load `base.css` and `components/highlight.css`. Wrap each match in a native `mark` inside
`.s2g-highlight`. For dynamic results, pass the original text and query to `splitHighlights`.
Insert the returned parts as text so punctuation and HTML characters stay literal.

```html
<p data-s2g-theme="keynote">
  <span class="s2g-highlight"><mark>Print</mark> at the <mark>studio</mark>.</span>
</p>
<script type="module">
  import { splitHighlights } from '@slop2gether/theme/components/highlight.mjs';

  const result = document.querySelector('.s2g-highlight');
  const parts = splitHighlights(result.textContent, ['print', 'studio']);
  result.replaceChildren(
    ...parts.map(({ text, match }) => {
      if (!match) return text;
      const mark = document.createElement('mark');
      mark.textContent = text;
      return mark;
    }),
  );
</script>
```

To filter many results, create `const pattern = highlightPattern(query)` once for a nonempty
query. Import it from the same module and call `pattern.test(text)` on each candidate to
check for a match before rendering. For an array, any matching term is enough.

For accent-insensitive filtering and highlighting, import `createHighlightMatcher` from the
same module. Reuse the matcher for each result. Both methods treat an empty query as no match.

```js
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';

const matcher = createHighlightMatcher('cafe', { ignoreAccents: true });
const results = ['Café', 'Tea', 'Cafe'].filter(matcher.test).map(matcher.split);
```

## React

```tsx
import { Highlight } from '@slop2gether/react/highlight';

export function SearchResult({
  query,
  title,
}: {
  query: string | readonly string[];
  title: string;
}) {
  return <Highlight query={query}>{title}</Highlight>;
}
```

Pass a string as the child. Native attributes and the ref target the inline `span`.
Use `<Highlight query="cafe" ignoreAccents>Café</Highlight>` to mark the original spelling.

## Behavior

- Pass a string like `"print studio"` to mark non-overlapping occurrences of the whole phrase.
  Both APIs ignore case, preserve the original spelling and treat spaces and punctuation literally.
- Accents matter by default. Pass `{ ignoreAccents: true }` as the third argument to
  `splitHighlights` or set the React `ignoreAccents` prop to ignore combining accents in both
  text and query. The mark keeps each accent even when encoded separately from its letter.
- Pass an array like `["print", "studio"]` to mark each term independently. Terms can include
  spaces. To search individual words from an input, pass `search.split(/\s+/)`.
- Overlapping array matches share one mark, regardless of term order. For example,
  `["print", "inter"]` marks all of `printer` once.
- Empty terms are ignored. An empty query or no matches leaves the full text unmarked.
- Underlined matches use the theme accent without changing the text width.
- Marks add no tab stops or keyboard actions. Keep the search field focused while typing.

Try the [interactive example](../examples/gallery/Highlight.example.tsx).
