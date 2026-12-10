import { describe, expect, test } from "bun:test";
import { makeSlug } from "@/app/_components/slug";

// makeSlug adds a random suffix, so tests match the shape with a regex.
describe("makeSlug", () => {
  test("lowercases and joins words with hyphens", () => {
    expect(makeSlug("Hello World")).toMatch(/^hello-world-[a-z0-9]{1,6}$/);
  });

  test("removes accents", () => {
    expect(makeSlug("Café Déjà Vu")).toMatch(/^cafe-deja-vu-[a-z0-9]{1,6}$/);
  });

  test("removes special characters", () => {
    expect(makeSlug("Next.js & React: 2026!")).toMatch(
      /^nextjs-react-2026-[a-z0-9]{1,6}$/,
    );
  });

  test("collapses repeated spaces and hyphens", () => {
    expect(makeSlug("  a   b--c  ")).toMatch(/^a-b-c-[a-z0-9]{1,6}$/);
  });

  test("returns only the suffix when the title has no usable characters", () => {
    expect(makeSlug("!!! ???")).toMatch(/^[a-z0-9]{1,6}$/);
  });

  test("limits the base part to 80 characters without a trailing hyphen", () => {
    const slug = makeSlug("word ".repeat(40));
    const base = slug.slice(0, slug.lastIndexOf("-"));
    expect(base.length).toBeLessThanOrEqual(80);
    expect(base.endsWith("-")).toBe(false);
  });

  test("gives different slugs for the same title", () => {
    expect(makeSlug("Same title")).not.toBe(makeSlug("Same title"));
  });
});
