import { query } from "../_generated/server";
import { v } from "convex/values";
import { authComponent } from "../auth";
import { filterAndSortBlogs } from "../lib/blogFiltering";

export const listDrafts = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }

    const userId = (user as any).userId || user._id.toString();

    const blogs = await ctx.db
      .query("blogs")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    return blogs
      .filter((blog) =>
        blog.status === "draft" ||
        blog.status === "generating" ||
        blog.status === "failed",
      )
      .sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const listBlogs = query({
  args: {
    page: v.number(),
    pageSize: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("all"),
        v.literal("draft"),
        v.literal("generating"),
        v.literal("scheduled"),
        v.literal("published"),
        v.literal("failed"),
      ),
    ),
    dateFrom: v.optional(v.number()),
    dateTo: v.optional(v.number()),
    seoScoreBucket: v.optional(
      v.union(v.literal("gt90"), v.literal("80-90"), v.literal("lt80"), v.literal("any")),
    ),
    searchTerm: v.optional(v.string()),
    sortBy: v.optional(
      v.union(v.literal("createdAt"), v.literal("seoScore"), v.literal("title")),
    ),
    sortDir: v.optional(v.union(v.literal("asc"), v.literal("desc"))),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }

    const userId = (user as any).userId || user._id.toString();
    const safePage = Math.max(0, args.page);
    const requestedPageSize = args.pageSize ?? 20;
    const pageSize = Math.min(Math.max(10, requestedPageSize), 50); // clamp 10-50

    const blogs = await ctx.db
      .query("blogs")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    const sorted = filterAndSortBlogs(
      blogs.filter((b) => b.status !== "deleted"),
      {
      status: args.status ?? "all",
      dateFrom: args.dateFrom,
      dateTo: args.dateTo,
      seoScoreBucket: args.seoScoreBucket ?? "any",
      searchTerm: args.searchTerm,
      sortBy: args.sortBy ?? "createdAt",
      sortDir: args.sortDir ?? "desc",
      },
    );

    const upTo = (safePage + 1) * pageSize;
    const items = sorted.slice(0, upTo);
    const hasMore = sorted.length > upTo;

    return {
      items,
      total: sorted.length,
      page: safePage,
      pageSize,
      hasMore,
    };
  },
});

export const getBlog = query({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.blogId);
  },
});

export const getForPublish = query({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.blogId);
  },
});

export const listDueBlogs = query({
  args: {
    now: v.number(),
  },
  handler: async (ctx, args) => {
    const records = await ctx.db
      .query("blogs")
      .withIndex("by_status", (q) => q.eq("status", "scheduled"))
      .collect();
    return records.filter((blog) => (blog.scheduledFor ?? 0) <= args.now);
  },
});
