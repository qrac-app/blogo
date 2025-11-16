import { query } from "../_generated/server";
import { v } from "convex/values";
import { authComponent } from "../auth";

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

export const getBlog = query({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.blogId);
  },
});
