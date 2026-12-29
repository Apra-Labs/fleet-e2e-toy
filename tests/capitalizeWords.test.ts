import { capitalizeWords } from "../src/utils/capitalizeWords";

describe("capitalizeWords", () => {
  it("capitalizes each word", () => {
    expect(capitalizeWords("hello world")).toBe("Hello World");
  });

  it("normalizes mixed case, inner spaces and surrounding whitespace", () => {
    expect(capitalizeWords("  hELLO   wORLD ")).toBe("Hello World");
  });

  it("returns empty string for empty input", () => {
    expect(capitalizeWords("")).toBe("");
  });

  it("returns empty string for whitespace-only input", () => {
    expect(capitalizeWords("   ")).toBe("");
  });

  it("leaves non-letter first characters as is", () => {
    expect(capitalizeWords("a1 2b")).toBe("A1 2b");
  });

  it("splits on tabs and newlines", () => {
    expect(capitalizeWords("foo\tbar\nbaz")).toBe("Foo Bar Baz");
  });
});
