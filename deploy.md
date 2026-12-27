# deploy.md

## Deploy

Install all npm dependencies, then compile the TypeScript source.
Start the test server with `node scripts/test-server.mjs start` (it runs in the background on port 3001,
records its pid in .run/server.pid and returns once /health answers).

## Smoke test

Send an HTTP GET to `http://localhost:3001/health`.
A 200 response with `{"status":"ok"}` means the deployment is healthy.
Any other response or connection failure means the deployment failed.

## CI

```yaml
trigger: auto
```

CI fires automatically on push via `.github/workflows/ci.yml`. It runs lint, tests, and build.

## Teardown

Stops only the server that the Deploy step started. Running it with nothing running is fine.

```
node scripts/test-server.mjs stop
```

Check: `node scripts/test-server.mjs check` prints `port 3001 is free`
