import { authQuery, authComponent } from "../auth";
import { v } from "convex/values";

export const getByBlog = authQuery({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }
    const userId = (user as any).userId || user._id.toString();

    const record = await ctx.db
      .query("generationProgress")
      .withIndex("by_blogId", (q) => q.eq("blogId", args.blogId))
      .first();

    if (!record) return null;
    if (record.userId !== userId) {
      return null;
    }
    return record;
  },
});
