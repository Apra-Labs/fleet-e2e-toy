export const VERSION_STRING = "fleet-e2e-toy v1.0.0";

/**
 * Handles CLI flags. Writes the version and returns true when --version or -v
 * appears anywhere in argv; otherwise writes nothing and returns false.
 */
export function handleCliArgs(argv: string[], write: (s: string) => void): boolean {
  if (argv.includes("--version") || argv.includes("-v")) {
    write(`${VERSION_STRING}\n`);
    return true;
  }
  return false;
}
