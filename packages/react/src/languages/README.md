# Translations

Each folder holds one language, such as `de/`, with one file per component module. Exports carry
the component name and the type `ComponentTexts['<Name>']`, so TypeScript reports missing or
outdated texts. `packages/theme/languages/` holds the texts of the scripts for plain HTML in one
file per language. React reuses them from there.

`node tools/components.mjs` creates the public modules `@slop2gether/react/languages/<language>`
and `<language>-provider`. `node --run lint:languages` checks the HTML texts and German wording.

## Add a language

1. Create `packages/theme/languages/<language>.mjs` with all exports of `de.mjs`.
2. Create `packages/react/src/languages/<language>/` with the files of `de/`. Keep plural rules in
   its `text.ts`. Languages with more than two forms need `Intl.PluralRules`.
3. Run `node tools/components.mjs`, then `node --run compile` until TypeScript reports no gaps.
4. Add the language to `examples/gallery/example-language.ts` and the gallery's language choice.
   Check every example at 320 pixels and on a wide screen.

If a sentence can't be correct because its parts arrive separately, change the component to pass the
values to one function. Keep the English output the same.

## German

- Write for a careful German product instead of translating word by word.
- Never address the reader. Use infinitives, as in „Datum wählen“ and „Erneut versuchen“. The same
  texts then fit formal and informal products. The check reports pronouns such as „Sie“ and „dein“.
- Put the object before the verb, as in „Foto entfernen“. Quote names inside a sentence with „“.
- Use `counted` for a number with its noun and `number` for other numbers.
- Put a no-break space before an ellipsis: `'Wird geladen\u00a0…'`.

| English            | German                                                    |
| ------------------ | --------------------------------------------------------- |
| accept, reject     | annehmen, ablehnen                                        |
| accept, decline    | zustimmen, ablehnen (consent)                             |
| apply              | übernehmen                                                |
| cancel             | abbrechen                                                 |
| clear (search)     | leeren                                                    |
| clear (selection)  | Auswahl aufheben                                          |
| close, dismiss     | schließen, ausblenden                                     |
| delete             | löschen, for content that is gone afterwards              |
| discard            | verwerfen                                                 |
| edit               | bearbeiten                                                |
| expand, collapse   | aufklappen, zuklappen                                     |
| fit, actual size   | einpassen, Originalgröße                                  |
| limit              | Limit                                                     |
| match, result      | Treffer, Ergebnis                                         |
| pause, resume      | anhalten, fortsetzen                                      |
| pending            | offen, or ausstehend for something that starts on its own |
| play               | wiedergeben                                               |
| read-only          | schreibgeschützt                                          |
| remove             | entfernen                                                 |
| reset              | zurücksetzen                                              |
| retry              | erneut versuchen                                          |
| save               | speichern                                                 |
| start, end (dates) | Beginn, Ende                                              |
| tag                | Schlagwort                                                |
| undo, redo         | rückgängig, wiederholen                                   |
| unsaved changes    | nicht gespeicherte Änderungen                             |
| version            | Fassung (text), Version (saved file)                      |
| zoom in, zoom out  | vergrößern, verkleinern                                   |
