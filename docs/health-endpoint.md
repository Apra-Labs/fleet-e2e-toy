# Health endpoint

`GET /health` returns HTTP 200 with the JSON body `{"status":"ok"}`. It is defined in `src/app.ts` and covered by the test suite. It is a liveness probe only and has no dependencies on stored data.

## Deploy smoke-test caveat

The test deploy script hardcodes port 3001. On a shared machine another project's server may already hold that port. In that case the new instance fails with `EADDRINUSE`, while a `/health` check still returns 200 from the *other* process. A green smoke test therefore does not prove the build under test is the one answering. Verify the listener belongs to this build, or make the test-deploy port configurable, before trusting the result.
