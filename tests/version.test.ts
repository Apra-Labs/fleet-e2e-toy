import { spawnSync, type SpawnSyncReturns } from "child_process";
import path from "path";

const ROOT = path.resolve(__dirname, "..");
const ENTRY = path.join(ROOT, "src", "index.ts");
// Resolve ts-node's CLI entry directly and run it with node, so no shell or
// platform-specific .bin shim is required.
const TS_NODE_BIN = require.resolve("ts-node/dist/bin.js");
const VERSION_LINE = "fleet-e2e-toy v1.0.0";

/**
 * Spawn the real entrypoint via ts-node with the given arguments.
 * PORT=0 ensures the server branch (if reached) never binds a real port.
 */
function runEntrypoint(args: string[], timeoutMs: number): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, [TS_NODE_BIN, ENTRY, ...args], {
    cwd: ROOT,
    encoding: "utf-8",
    env: { ...process.env, PORT: "0" },
    timeout: timeoutMs,
  });
}

describe("CLI --version flag (end-to-end)", () => {
  jest.setTimeout(30000);

  it("prints the version and exits 0 with --version, without starting the server", () => {
    const result = runEntrypoint(["--version"], 20000);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(VERSION_LINE);
    expect(result.stdout).not.toContain("NoteAPI running");
  });

  it("prints the version and exits 0 with -v, without starting the server", () => {
    const result = runEntrypoint(["-v"], 20000);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(VERSION_LINE);
    expect(result.stdout).not.toContain("NoteAPI running");
  });

  it("still prints the version and exits 0 when other arguments are present", () => {
    const result = runEntrypoint(["--foo", "--version", "--bar"], 20000);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(VERSION_LINE);
    expect(result.stdout).not.toContain("NoteAPI running");
  });

  it("starts the server normally (no version output) when no version flag is given", () => {
    const result = runEntrypoint([], 8000);
    // The server keeps listening, so spawnSync kills it at the timeout;
    // that kill itself proves the process started normally instead of
    // exiting early (as the version branch would).
    expect(result.status).toBeNull();
    expect(result.error).not.toBeNull();
    expect((result.error as Error & { code?: string }).code).toBe("ETIMEDOUT");
    expect(result.stdout).toContain("NoteAPI running");
    expect(result.stdout).not.toContain(VERSION_LINE);
  });
});
