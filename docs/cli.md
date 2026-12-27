# Command-line flags

The server entrypoint (`src/index.ts`) handles CLI flags before it starts listening.

## `--version` / `-v`

- Prints `fleet-e2e-toy v1.0.0` followed by a newline to stdout and exits with code 0.
- The check runs before the Express server binds a port, so the flag is safe to use while another instance already holds the port.
- The flag is matched anywhere in the argument list, not only in first position.

## Design notes

- Flag handling lives in `src/cli.ts` as a pure function, `handleCliArgs(argv, write)`. It takes the argument list and an output callback and returns `true` when it handled a flag. This keeps it unit-testable without spawning a process; `index.ts` only decides whether to exit.
- The version string is a hard-coded constant, not read from `package.json`, so the two can drift. Update both together when bumping the version.
- Tests cover the pure function and include a real spawn of `src/index.ts --version` to confirm exit code and output without a server start.
