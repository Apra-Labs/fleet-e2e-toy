import { spawnSync } from "child_process";
import path from "path";
import { handleCliArgs } from "../src/cli";

const EXPECTED = "fleet-e2e-toy v1.0.0";

function run(argv: string[]): { out: string[]; result: boolean } {
  const out: string[] = [];
  const result = handleCliArgs(argv, (s) => out.push(s));
  return { out, result };
}

describe("handleCliArgs", () => {
  it.each([["--version"], ["-v"], ["--foo", "--version"], ["-v", "--bar"]])(
    "prints version and returns true for %j",
    (...argv: string[]) => {
      const { out, result } = run(argv);
      expect(result).toBe(true);
      expect(out.join("").trim()).toBe(EXPECTED);
    }
  );

  it.each([[[]], [["--foo"]], [["-x", "bar"]]])(
    "writes nothing and returns false for %j",
    (argv: string[]) => {
      const { out, result } = run(argv);
      expect(result).toBe(false);
      expect(out).toEqual([]);
    }
  );
});

describe("CLI entrypoint --version", () => {
  it("prints the version and exits 0 without starting the server", () => {
    const res = spawnSync(
      process.execPath,
      ["-r", "ts-node/register", "src/index.ts", "--version"],
      { cwd: path.resolve(__dirname, ".."), encoding: "utf8", timeout: 30000 }
    );
    expect(res.status).toBe(0);
    expect(res.stdout.trim()).toBe(EXPECTED);
  });
});
