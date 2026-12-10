import { describe, expect, test } from "bun:test";
import { EXCERPT_LENGTH, excerpt } from "@/app/_components/excerpt";

describe("excerpt", () => {
  test("returns short content unchanged", () => {
    expect(excerpt("A short post.")).toBe("A short post.");
  });

  test("returns content of exactly EXCERPT_LENGTH unchanged", () => {
    const text = "a".repeat(EXCERPT_LENGTH);
    expect(excerpt(text)).toBe(text);
  });

  test("cuts long content at the last space and adds an ellipsis", () => {
    const text = "word ".repeat(100);
    const result = excerpt(text);
    expect(result.endsWith("word…")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(EXCERPT_LENGTH + 1);
  });

  test("cuts mid-word when there is no space", () => {
    const text = "a".repeat(EXCERPT_LENGTH + 50);
    expect(excerpt(text)).toBe(`${"a".repeat(EXCERPT_LENGTH)}…`);
  });
});
