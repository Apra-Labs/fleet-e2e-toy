# capitalizeWords utility

`src/utils/capitalizeWords.ts` exports a pure string helper, `capitalizeWords(text)`.
It has no I/O and is not yet wired into any API route.

## Behaviour

- Trims the input; if nothing remains, returns `''`.
- Splits on runs of any whitespace (spaces, tabs, newlines), so internal whitespace is
  collapsed to a single space in the output.
- Upper-cases the first character of each word and lower-cases the rest
  (`'  hELLO   wORLD '` -> `'Hello World'`).
- Non-letter leading characters are left unchanged (`'a1 2b'` -> `'A1 2b'`).

## Tests

`tests/capitalizeWords.test.ts` covers the cases above, including tab/newline splitting.
