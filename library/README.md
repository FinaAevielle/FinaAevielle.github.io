# Aevielle Library

A separate, static reading room for the Aevielle personal website. The original homepage remains independent.

## Structure

- `index.html` — library shelves and catalogue
- `reader.html?book=demo` — flipbook reader
- `css/` — library and reader styles
- `js/` — catalogue and reading controls
- `data/books.json` — book catalogue
- `data/<book-id>.json` — book text and chapters

## Add a story

1. Add a book entry to `data/books.json`. The `id` must match the JSON filename.
2. Create `data/<id>.json` with a `title`, `author`, and a `chapters` array.
3. Each chapter has a `title` and a `paragraphs` array of strings.
4. Optional cover fields: `coverLine`, `coverTone` (`rose`, `navy`, or `sage`), and `status`.

The included `demo` story is placeholder text used to test the reader layout. Replace it or remove it before publishing your own collection.

Reading progress is stored in the visitor's browser with localStorage. It does not sync across devices.
