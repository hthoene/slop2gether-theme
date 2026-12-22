# Film lesson template

Choose **Templates** or open `#example-film-lesson`. Play the film, choose **Deutsch** under captions
or open the chapters. Select a sentence in the transcript to go there and search for `knot`. The
transcript follows the film until you scroll it yourself. **Follow along** starts it again.
**Watch from** beside each step plays that part.

Copy [TwineLesson](twine-lesson.tsx) with the `twine-*` files into your themed React app and serve the
[twine](twine/) directory beside the page. Render `<TwineLesson />` for a standalone page. The gallery
sets `embedded` to fit its headings.

Replace the film first, then the captions and chapters in [twine-captions](twine-captions.ts). The
transcript uses the same text. The gallery passes tracks as data URLs because it also opens from disk.
On a server, use `.vtt` files. Keep the steps complete without the film, and say so if it has no
voice. The film was drawn for this project and its sounds were synthesized. The allotments are invented.
