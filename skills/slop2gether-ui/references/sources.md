# Further reading by question

Use these optional sources for general design decisions. If a link is unavailable, continue
without it. For components and styles,
[look up the theme](../SKILL.md#look-up-the-theme-each-time) in the project's version.

## Where does the current flow cost effort?

- [Nielsen Norman Group's usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
  help diagnose hidden system state, memory demands and missing ways back during a walkthrough.
- [NN/g on comparison tables](https://www.nngroup.com/articles/comparison-tables/)
  helps decide which attributes to align when people switch between options to compare them.
- [Web Vitals](https://web.dev/articles/vitals) distinguishes slow loading, delayed responses
  and shifting content. Use field data to see which problem affects visitors.

## Why does this page feel interchangeable?

- [Anthropic on generated frontend design](https://claude.com/resources/articles/improving-frontend-design-through-skills)
  explains why broad prompts produce familiar defaults. Consult it when refining a vague brief.
- [Impeccable's visual examples](https://impeccable.style/slop/) help spot patterns such as
  a decorative badge above every headline. Treat these as review prompts. Appearance alone
  cannot establish whether AI produced a page.
- [OpenAI on frontend design](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4/)
  helps specify the subject, composition and role of imagery when a generic opening obscures
  what the page offers.

## Which type works for this content?

- [Google Fonts Knowledge on choosing type](https://fonts.google.com/knowledge/choosing_type)
  offers a starting point for comparing typefaces against the job the text must do.
- [Practical Typography](https://practicaltypography.com/typography-in-ten-minutes.html)
  helps tune the relationship between type size, line spacing and column width in long passages.
- [Responsive typography on web.dev](https://web.dev/learn/design/typography) helps adapt those
  choices to small screens, wide windows and readers' preferred text sizes.

## How can people recover from a form error?

- [W3C on error suggestions](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)
  explains when to offer a specific correction after detecting invalid input.
- [W3C on redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)
  explains when a multi-step form should reuse information and when fresh input is justified.

## What should I verify for accessibility?

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) gives the exact criteria and exceptions when
  checking contrast, reflow, target size, keyboard access and focus visibility.
- [WAI's carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/)
  describes focus, naming and playback controls when a gallery rotates automatically.
