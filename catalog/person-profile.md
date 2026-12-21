# PersonProfile

Help readers identify who did what. Group contributors under a heading that names their
part of the work. Use a short biography to connect each person to a place, craft or story.
For a compact identity next to a comment, use [Avatar](avatar.md).

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/person-profile.css`.
Each article stands on its own. For several contributors, repeat it inside a
[Stack](stack.md) in each [Section](section.md).

```html
<div data-s2g-theme="daylight">
  <section>
    <h2>Towpath reporting</h2>
    <article class="s2g-person-profile">
      <div>
        <img src="/ruth.jpg" alt="" width="480" height="480" />
        <header>
          <h3>Ruth Bell</h3>
          <p>Guide editor</p>
        </header>
        <p>
          Ruth grew up above the lock office at Mill End. She walks the canal each spring to check
          every turn in the guide.
        </p>
      </div>
    </article>
  </section>
</div>
```

- Choose a name heading one level below the group heading. Keep the job title and biography
  visible. A [TextLink](text-link.md) in the name can lead to more work by that person.
  The profile itself adds no tab stops or keyboard commands.
- Place an optional `img`, `picture` or inline `svg` before the header. Reserve image dimensions
  and check the square crop. Use empty alt text or hide a decorative SVG from assistive
  technology when the adjacent name is sufficient. Describe any additional information.
  Omit the portrait when unavailable.
- The biography runs beside the portrait from `30rem` of available width. Below that it uses
  the full row. Below `14rem` the name also moves under the portrait.
- Set `--s2g-person-profile-size` to change the portrait's maximum side length (default
  `7rem`). Beside the name it uses at most 26% of the row. Set `--s2g-person-profile-gap`
  for the space between columns (default `var(--s2g-space-4)`).

## React

```tsx
import { PersonProfile } from '@slop2gether/react/person-profile';

export function TowpathReporting() {
  return (
    <section>
      <h2>Towpath reporting</h2>
      <PersonProfile
        name="Ruth Bell"
        jobTitle="Guide editor"
        portrait={<img src="/ruth.jpg" alt="" width="480" height="480" />}
      >
        Ruth grew up above the lock office at Mill End. She walks the canal each spring to check
        every turn in the guide.
      </PersonProfile>
    </section>
  );
}
```

Pass inline content as children for the biography paragraph. Use `headingAs` to change the
default `h3`. Native attributes and the ref target the article. Its HTML `role` is separate
from the visible `jobTitle`.
