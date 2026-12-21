# Highlight

Mark a search term inside a plain-text result title or excerpt. Keep filtering in the app.
Pair with [SearchField](search-field.md) to let readers change or clear the query.

## HTML

Load `base.css` and `components/highlight.css`. Wrap each match in a native `mark` inside
`.s2g-highlight`. For dynamic results, pass the original text and query to `splitHighlights`.
Insert the returned parts as text so punctuation and HTML characters stay literal.

```html
<p data-s2g-theme="keynote">
  <span class="s2g-highlight"><mark>Print</mark> at the <mark>print</mark> studio.</span>
</p>
<script type="module">
  import { splitHighlights } from '@slop2gether/theme/components/highlight.mjs';

  const result = document.querySelector('.s2g-highlight');
  const parts = splitHighlights(result.textContent, 'print');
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
apply the same matching rules before rendering.

## React

```tsx
import { Highlight } from '@slop2gether/react/highlight';

export function SearchResult({ query, title }: { query: string; title: string }) {
  return <Highlight query={query}>{title}</Highlight>;
}
```

Pass a string as the child. Native attributes and the ref target the inline `span`.

## Behavior

- Both APIs find all non-overlapping matches from left to right, ignoring case and retaining
  the original spelling. Spaces and punctuation count, so `C++` matches only that literal text.
- An empty query or a query with no matches leaves the full text unmarked.
- Marks add no tab stops or keyboard actions. Keep the search field focused while typing.

Try the [interactive example](../examples/gallery/Highlight.example.tsx).
