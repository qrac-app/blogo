"use node";
import { action } from "../_generated/server";
import { v } from "convex/values";
import { api } from "../_generated/api";

export const checkScheduledBlogs = action({
  args: {},
  handler: async (ctx) => {
    const due = await ctx.runQuery(api.queries.blogs.listDueBlogs, { now: Date.now() });
    for (const blog of due) {
      await ctx.runAction((api as any)["actions/publishScheduled"].publishScheduledBlog, { blogId: blog._id });
    }
  },
});

export const publishScheduledBlog = action({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    try {
      const result = await ctx.runAction((api as any)["actions/github/commitBlog"].commitBlog, {
        blogId: args.blogId,
      });
      return { status: result.status ?? "published" };
    } catch (err: any) {
      const message = err?.message ?? "Unknown publish error";
      await ctx.runMutation(api.mutations.blogs.markFailed as any, {
        blogId: args.blogId,
        errorMessage: message,
      });
      return { status: "failed" as const, error: message };
    }
  },
});
