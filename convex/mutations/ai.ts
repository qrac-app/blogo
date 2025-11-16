import { v } from "convex/values";

import { internal } from "../_generated/api";
import { authMutation, authComponent } from "../auth";

const internalApi = internal as any;

export const startGeneration = authMutation({
  args: {
    blogId: v.id("blogs"),
    topic: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const userId = (user as any).userId || user._id.toString();

    await ctx.scheduler.runAfter(0, internalApi.actions.ai.generateBlog, {
      blogId: args.blogId,
      topic: args.topic,
      userId,
    });
  },
});

export const retryGeneration = authMutation({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    const ctxAny = ctx as any;
    const db = ctxAny.db;

    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const userId = (user as any).userId || user._id.toString();

    const blog = await db.get(args.blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }

    if (blog.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await db.patch(args.blogId, {
      status: "generating",
      errorMessage: undefined,
      updatedAt: Date.now(),
    });

    const topic = blog.title;

    await ctx.scheduler.runAfter(0, internalApi.actions.ai.generateBlog, {
      blogId: args.blogId,
      topic,
      userId,
    });
  },
});
