# KeyFigures

Use a short table to support one finding in a report or article. Keep values for the same
period and unit together. Choose [Metric](metric.md) for a single reading or
[BarChart](bar-chart.md) to emphasize relative sizes across categories.

## HTML

Load `base.css` and `components/key-figures.css`. The latter includes [TextLink](text-link.md).
Put the subject and period first in the caption, followed by the finding. Give both columns
and each row a scoped header. Keep the source immediately below the table.

```html
<article data-s2g-theme="daylight">
  <div class="s2g-key-figures">
    <table>
      <caption>
        <strong>Yellowstone in July</strong>
        The park recorded 2% more recreation visits in July 2024 than in July 2023.
      </caption>
      <thead>
        <tr>
          <th scope="col">Month</th>
          <th scope="col">Recreation visits</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">July 2023</th>
          <td>969,692</td>
        </tr>
        <tr>
          <th scope="row">July 2024</th>
          <td>992,352</td>
        </tr>
      </tbody>
    </table>
    <p>
      Figures from the
      <a class="s2g-text-link" href="https://www.nps.gov/yell/learn/news/24032.htm"
        >National Park Service</a
      >
    </p>
  </div>
</article>
```

## React

```tsx
import { KeyFigures } from '@slop2gether/react/key-figures';
import { TextLink } from '@slop2gether/react/text-link';

export function JulyVisits() {
  return (
    <KeyFigures
      caption="Yellowstone in July"
      finding="The park recorded 2% more recreation visits in July 2024 than in July 2023."
      category="Month"
      unit="Recreation visits"
      figures={[
        { label: 'July 2023', value: '969,692' },
        { label: 'July 2024', value: '992,352' },
      ]}
      source={
        <>
          Figures from the{' '}
          <TextLink href="https://www.nps.gov/yell/learn/news/24032.htm">
            National Park Service
          </TextLink>
        </>
      }
    />
  );
}
```

## Behavior

- Give each row a unique label and a localized value string. Use consistent precision and
  write out missing readings such as “Not measured”. Keep zero visible. The app supplies
  the order and calculates the finding. An empty array renders nothing.
- Put the period in the caption or use dated rows to compare periods. Name the shared
  measurement and unit in the second column header. Keep values short enough for phones.
  If necessary, scale the entire column and name the scale in the header.
- Supply inline content for `finding` and `source`. Identify the publication even without
  a link. Only links enter the tab order. Press Enter to open a focused source.
- Native attributes and the ref target the outer div. Adjust `--s2g-key-figures-max-width`
  (default 38rem), `--s2g-key-figures-value-size` (default `--s2g-font-size-lg`) or
  `--s2g-key-figures-row-padding` (default `--s2g-space-3`) locally.
