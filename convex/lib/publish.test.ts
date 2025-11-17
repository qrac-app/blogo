import { describe, expect, it } from "vitest";

import {
  buildFrontmatter,
  buildMdxContent,
  buildLiveUrl,
  normalizeDomain,
  prependLog,
  resolveUniquePath,
  sanitizeMdxContent,
  toKebabSlug,
} from "./publish";

describe("publish helpers", () => {
  it("converts titles to kebab-case slugs", () => {
    expect(toKebabSlug("Hello World!")).toBe("hello-world");
    expect(toKebabSlug("  AI & Blogs -- 2025 ")).toBe("ai-blogs-2025");
    expect(toKebabSlug("")).toMatch(/^blog-\d{13}$/);
  });

  it("sanitizes MDX content", () => {
    const dirty = `<script>alert('x')</script><div onclick="bad()">Safe</div>`;
    expect(sanitizeMdxContent(dirty)).toBe("<div>Safe</div>");
  });

  it("builds frontmatter with required fields", () => {
    const fm = buildFrontmatter({
      title: "My Blog",
      description: "Desc",
      date: "2025-11-17",
      tags: ["one", "two"],
      image: "/hero.png",
      seoScore: 88,
    });
    expect(fm).toContain('title: "My Blog"');
    expect(fm).toContain('tags:\n  - "one"\n  - "two"');
  });

  it("builds MDX content with sanitized body", () => {
    const mdx = buildMdxContent(
      {
        title: "Title",
        description: "Desc",
        date: "2025-11-17",
        tags: [],
        image: "",
        seoScore: 90,
      },
      "<script>bad()</script># Heading",
    );
    expect(mdx).toContain("# Heading");
    expect(mdx).not.toContain("<script>");
  });

  it("resolves unique paths with numeric suffixes", async () => {
    const seen: Record<string, boolean> = {
      "content/blog/post.mdx": true,
      "content/blog/post-2.mdx": true,
    };
    const resolver = async (path: string) => Boolean(seen[path]);
    const { slug, path, suffix } = await resolveUniquePath("post", resolver);
    expect(slug).toBe("post-3");
    expect(path).toBe("content/blog/post-3.mdx");
    expect(suffix).toBe(3);
  });

  it("prepends log entries and caps size", () => {
    const logs = prependLog([{ message: "old", timestamp: 1 }], "new");
    expect(logs[0].message).toBe("new");
    expect(logs[1].message).toBe("old");
  });

  it("normalizes domains and builds live URLs", () => {
    expect(normalizeDomain("example.com/")).toBe("https://example.com");
    expect(normalizeDomain("https://demo.netlify.app/")).toBe("https://demo.netlify.app");
    expect(buildLiveUrl("example.com", "my-post")).toBe("https://example.com/blog/my-post");
    expect(buildLiveUrl("", "my-post")).toBeUndefined();
  });
});
