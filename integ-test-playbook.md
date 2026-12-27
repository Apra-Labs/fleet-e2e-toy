# integ-test-playbook.md

Integration test environment for NoteAPI. The app is stateless and in-memory — there
is no external database or message broker. All state is lost on restart, which makes
reset trivial.

## Setup

Install all npm dependencies and compile the TypeScript source.
If `http://localhost:3001/health` returns 200, the deployment's server is running: use it.
Otherwise start it with `node scripts/test-server.mjs start` (port 3001, returns once /health answers).

## Reset

Run `node scripts/test-server.mjs stop`, then `node scripts/test-server.mjs start`.
This clears all in-memory data, returning the app to a clean state.

## Teardown

Run `node scripts/test-server.mjs stop`. It stops only the server that was started with this script.
