# Notes count endpoint

`GET /api/notes/count` returns `200` with `{ "count": <number> }`, the number of notes currently in the in-memory store.

## Invariant

Express matches routes in registration order, so this route must be registered before `GET /api/notes/:id`. Otherwise `count` would be captured as an id and return a not-found error. A test guards against this shadowing.
