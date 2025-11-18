import { describe, expect, it } from "vitest";

import { filterAndSortBlogs } from "./blogFiltering";

const makeBlog = (overrides: Record<string, any> = {}): any => ({
  _id: overrides._id || "id-" + Math.random().toString(36).slice(2),
  _creationTime: overrides._creationTime ?? Date.now(),
  userId: "user-1",
  title: "Sample Blog",
  slug: "sample",
  content: "content",
  frontmatter: {
    title: "Sample Blog",
    description: "desc",
    date: new Date().toISOString(),
    tags: [],
    image: "",
    seoScore: 0,
  },
  status: "draft",
  seoScore: 85,
  sources: [],
  heroImageUrl: "",
  heroRegenerations: { unsplash: 0, ai: 0 },
  scheduledFor: undefined,
  publishedAt: undefined,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  ...overrides,
});

describe("filterAndSortBlogs", () => {
  const now = Date.now();
  const blogs = Array.from({ length: 120 }).map((_, idx) =>
    makeBlog({
      _id: `blog-${idx}`,
      title: idx % 2 === 0 ? `Draft ${idx}` : `Published ${idx}`,
      status: idx % 3 === 0 ? "published" : idx % 2 === 0 ? "draft" : "scheduled",
      seoScore: idx % 5 === 0 ? 92 : idx % 2 === 0 ? 78 : 84,
      createdAt: now - idx * 1000 * 60,
    }),
  );

  it("filters by status, SEO bucket, and search term", () => {
    const filtered = filterAndSortBlogs(blogs, {
      status: "draft",
      seoScoreBucket: "lt80",
      searchTerm: "Draft",
      sortBy: "createdAt",
      sortDir: "desc",
    });

    expect(filtered.every((b) => b.status === "draft")).toBe(true);
    expect(filtered.every((b) => b.seoScore < 80)).toBe(true);
    expect(filtered.length).toBeGreaterThan(0);
  });

  it("applies date range filters", () => {
    const recentOnly = filterAndSortBlogs(blogs, {
      status: "all",
      dateFrom: now - 10 * 60 * 1000, // last 10 minutes
      dateTo: now,
      sortBy: "createdAt",
      sortDir: "desc",
    });

    expect(
      recentOnly.every(
        (b) => b.createdAt <= now && b.createdAt >= now - 10 * 60 * 1000,
      ),
    ).toBe(true);
  });

  it("sorts by SEO and title deterministically", () => {
    const sortedBySeo = filterAndSortBlogs(blogs, {
      status: "all",
      sortBy: "seoScore",
      sortDir: "desc",
    });
    expect(sortedBySeo[0].seoScore).toBeGreaterThanOrEqual(
      sortedBySeo[sortedBySeo.length - 1].seoScore,
    );

    const sortedByTitle = filterAndSortBlogs(blogs, {
      status: "all",
      sortBy: "title",
      sortDir: "asc",
    });
    expect(sortedByTitle[0].title <= sortedByTitle[1].title).toBe(true);
  });
});
