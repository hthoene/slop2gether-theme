# Search the installed Slop2gether theme

Run these commands from the project that installed `@slop2gether/theme`. Both searches use
only the local package and match all query words regardless of case.

```sh
npm exec --offline -- s2g-find-component choose several
npm exec --offline -- s2g-find-token border control
```

- Search components by name, CSS selector or purpose. Open the path in the third column
  for markup, supported states and keyboard behavior.
- Search public CSS variables by name, with or without the `--s2g-` prefix. Results show
  shared or mode-specific values and any conditions that apply.

Use `--help` for usage. The exit code is 0 for matches or help, 1 for no matches and 2
for an empty query.
