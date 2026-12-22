# Linked collection template

Choose **Templates** or open `#example-linked-collection`. Search for `copper`, open the
dinghy, continue to the related spectacles and use **Back** in the browser. The search, the
reading position and the focused link return. **People**, **Places** and **Years** are three
other ways in. Every view has its own address, such as `#ostrey/dinghy?q=copper`.

Copy [OstreyWebsite](ostrey-website.tsx) and the `ostrey-*` files it imports into your themed
React app. Render `<OstreyWebsite />` for a standalone site. Replace the entries, people and
places in [ostrey-collection](ostrey-collection.ts) and the files it reads, and the drawings in
[ostrey-art](ostrey-art.ts). Write the reason for every related entry yourself.

[ostrey-route](ostrey-route.ts) keeps addresses in the hash so the example runs as a static file.
With your own router, build the same addresses as paths and queries. Save the reading position
before leaving, render, then restore it. Move focus to the heading only on a page the reader has
not come back to. Typing replaces the address, so one step back undoes the whole search.
