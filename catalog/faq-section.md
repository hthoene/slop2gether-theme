# FaqSection

Use one [Section](section.md) for questions about a specific topic. Keep essential details
such as the workshop date and venue visible outside the FAQ. Put each complete question
in a [Disclosure](disclosure.md) summary and any links in its answer.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-faq-section">
    <header>
      <h2 class="s2g-section-title" id="zine-questions">Pocket zine workshop</h2>
    </header>
    <div>
      <div class="s2g-accordion" role="group" aria-labelledby="zine-questions">
        <details class="s2g-disclosure" open>
          <summary>What should I bring?</summary>
          <div>Bring a short poem or a few sketches. We supply A4 paper, pens and scissors.</div>
        </details>
        <details class="s2g-disclosure">
          <summary>
            Do I need to arrange all eight pages in the right order before the workshop?
          </summary>
          <div>
            No. We’ll fold a blank sheet and number each page before we unfold it to make a
            template.
          </div>
        </details>
      </div>
    </div>
  </section>
</div>
```

Give the heading a unique ID and use it to label the [Accordion](accordion.md).
Leave off the shared `name` so readers can compare answers. Mark any initially visible
answer with `open`. Use Tab to move through questions and links in open answers.
Click a question or press Enter or Space on it to toggle just that answer.

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/faq-section.css`.
The latter includes Section, Accordion and Disclosure styles. The single column wraps long
questions and defaults to a maximum width of `42rem`. Adjust `--s2g-section-max-width`,
`--s2g-section-gap` or `--s2g-disclosure-inset` locally in either mode.

## React

```tsx
import { FaqSection } from '@slop2gether/react/faq-section';

<FaqSection
  heading="Pocket zine workshop"
  items={[
    {
      id: 'materials',
      summary: 'What should I bring?',
      open: true,
      children: 'Bring a short poem or a few sketches. We supply A4 paper, pens and scissors.',
    },
    {
      id: 'layout',
      summary: 'Do I need to arrange all eight pages in the right order before the workshop?',
      children:
        'No. We’ll fold a blank sheet and number each page before we unfold it to make a template.',
    },
  ]}
/>;
```

The heading also labels the group. Choose `headingAs` for the page outline (default `h2`)
and pass an optional `intro` as in Section. Native attributes and the ref target the section.
Use stable, unique Accordion item IDs so open answers stay with their questions when reordered.
An empty array renders nothing. Accordion also supports Up and Down to move between questions
and Home and End to focus the first and last question.
