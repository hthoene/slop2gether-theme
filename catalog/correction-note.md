# CorrectionNote

Correct a published text in the open. Fix the passage, then say what it said before and what is
right. Fixing a typo needs no note.

- **Correction** — A fact was wrong.
- **Clarification** — The facts were right but easy to misread.
- **Update** — Something changed after publication.

```html
<article data-s2g-theme="daylight">
  <h1>The weir gate has been stuck open since Sunday</h1>
  <aside class="s2g-correction-note">
    <p>
      <strong>Correction</strong>
      <time datetime="2027-03-02T11:30+00:00">2 March 2027, 11.30</time>
    </p>
    <p>
      We first wrote that the pond had lost two metres of water. It is one metre.
      <a class="s2g-text-link" href="#depth">Go to the corrected paragraph</a>
    </p>
  </aside>
  <p id="depth">The pond has lost one metre of water since Sunday.</p>
</article>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/correction-note.css`.

- Place the note below the headline when the error changes the meaning of the story, otherwise at the
  end. Several notes can follow each other, newest first.
- Give the date and time of the change. The date of publication stays as it was.
- Repeat the wrong statement once so people who read it can recognize it. Name the right one next.
- Collect all notes on one page of the site and link each to its article.
- Keep an `aside` without a name inside the article. It is read in place and adds no landmark.
- Set `--s2g-correction-note-max-width` (default `42rem`) to match the text column and
  `--s2g-correction-note-padding` (default `var(--s2g-space-3)`) for the space inside the lines.

## React

```tsx
import { CorrectionNote } from '@slop2gether/react/correction-note';

<CorrectionNote
  dateTime="2027-03-02T11:30+00:00"
  dateLabel="2 March 2027, 11.30"
  link={{ href: '#depth', title: 'Go to the corrected paragraph' }}
>
  We first wrote that the pond had lost two metres of water. It is one metre.
</CorrectionNote>;
```

`kind` is `correction` (default), `clarification` or `update`. Change these words with `label`, or
once for the project with `LanguageProvider`. Native attributes and the ref target the `aside`.
