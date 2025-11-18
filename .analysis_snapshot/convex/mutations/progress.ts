import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const createProgress = mutation({
  args: {
    blogId: v.id("blogs"),
    userId: v.string(),
    phase: v.union(
      v.literal("analyzing"),
      v.literal("researching"),
      v.literal("generating"),
      v.literal("image"),
      v.literal("commit"),
      v.literal("build"),
      v.literal("deploy"),
      v.literal("live"),
      v.literal("complete"),
      v.literal("failed")
    ),
    percentage: v.number(),
    statusText: v.optional(v.string()),
    logs: v.array(
      v.object({
        message: v.string(),
        timestamp: v.number(),
      }),
    ),
    estimatedTimeRemaining: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    commitSha: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("generationProgress", {
      blogId: args.blogId,
      userId: args.userId,
      phase: args.phase,
      percentage: args.percentage,
      statusText: args.statusText,
      logs: args.logs,
      estimatedTimeRemaining: args.estimatedTimeRemaining,
      errorMessage: args.errorMessage,
      commitSha: args.commitSha,
      liveUrl: args.liveUrl,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateProgress = mutation({
  args: {
    progressId: v.id("generationProgress"),
    phase: v.union(
      v.literal("analyzing"),
      v.literal("researching"),
      v.literal("generating"),
      v.literal("image"),
      v.literal("commit"),
      v.literal("build"),
      v.literal("deploy"),
      v.literal("live"),
      v.literal("complete"),
      v.literal("failed")
    ),
    percentage: v.number(),
    statusText: v.optional(v.string()),
    logs: v.array(
      v.object({
        message: v.string(),
        timestamp: v.number(),
      }),
    ),
    estimatedTimeRemaining: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    commitSha: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.progressId, {
      phase: args.phase,
      percentage: args.percentage,
      statusText: args.statusText,
      logs: args.logs,
      estimatedTimeRemaining: args.estimatedTimeRemaining,
      errorMessage: args.errorMessage,
      commitSha: args.commitSha,
      liveUrl: args.liveUrl,
      updatedAt: Date.now(),
    });
  },
});
