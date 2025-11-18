import type { Doc } from "../_generated/dataModel";

export type BlogStatus =
  | "draft"
  | "generating"
  | "scheduled"
  | "published"
  | "failed"
  | "all";

export type SeoScoreBucket = "gt90" | "80-90" | "lt80" | "any";

export type BlogListFilters = {
  status?: BlogStatus;
  dateFrom?: number;
  dateTo?: number;
  seoScoreBucket?: SeoScoreBucket;
  searchTerm?: string;
  sortBy: "createdAt" | "seoScore" | "title";
  sortDir: "asc" | "desc";
};

export function filterAndSortBlogs(
  blogs: Array<Doc<"blogs">>,
  filters: BlogListFilters,
): Array<Doc<"blogs">> {
  const {
    status = "all",
    dateFrom,
    dateTo,
    seoScoreBucket = "any",
    searchTerm,
    sortBy,
    sortDir,
  } = filters;

  const normalizedSearch = searchTerm?.trim().toLowerCase();

  const filtered = blogs.filter((blog) => {
    if (status !== "all" && blog.status !== status) {
      return false;
    }

    if (
      typeof dateFrom === "number" &&
      typeof blog.createdAt === "number" &&
      blog.createdAt < dateFrom
    ) {
      return false;
    }

    if (
      typeof dateTo === "number" &&
      typeof blog.createdAt === "number" &&
      blog.createdAt > dateTo
    ) {
      return false;
    }

    if (seoScoreBucket !== "any") {
      const score = blog.seoScore ?? 0;
      const matchesBucket =
        (seoScoreBucket === "gt90" && score > 90) ||
        (seoScoreBucket === "80-90" && score >= 80 && score <= 90) ||
        (seoScoreBucket === "lt80" && score < 80);
      if (!matchesBucket) {
        return false;
      }
    }

    if (normalizedSearch) {
      const title = (blog.title || "").toLowerCase();
      if (!title.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });

  const multiplier = sortDir === "asc" ? 1 : -1;

  const sorted = filtered.sort((a, b) => {
    const getValue = (blog: Doc<"blogs">) => {
      if (sortBy === "createdAt") return blog.createdAt ?? 0;
      if (sortBy === "seoScore") return blog.seoScore ?? 0;
      return (blog.title || "").toLowerCase();
    };

    const aValue = getValue(a);
    const bValue = getValue(b);

    if (aValue < bValue) return -1 * multiplier;
    if (aValue > bValue) return 1 * multiplier;

    // Stable-ish fallback: most recent first
    return (b.createdAt ?? 0) - (a.createdAt ?? 0);
  });

  return sorted;
}
