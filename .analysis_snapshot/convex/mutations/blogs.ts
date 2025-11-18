import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { authMutation, authComponent } from "../auth";
import { r2 } from "../lib/r2";

export const createBlog = authMutation({
  args: {
    topic: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }

    const userId = (user as any).userId || user._id.toString();
    const now = Date.now();

    const baseSlug = args.topic
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const slug =
      baseSlug.length > 0 ? baseSlug : `blog-${now}`;

    const blogId = await ctx.db.insert("blogs", {
      userId,
      title: args.topic.trim(),
      slug,
      content: "",
      frontmatter: {
        title: args.topic.trim(),
        description: `Blog about ${args.topic.trim()}`,
        date: new Date(now).toISOString(),
        tags: [],
        image: "",
        seoScore: 0,
      },
      status: "generating",
      seoScore: 0,
      sources: [],
      heroImageUrl: undefined,
      heroRegenerations: {
        unsplash: 0,
        ai: 0,
      },
      publishAttempts: 0,
      publishError: undefined,
      scheduledFor: undefined,
      publishedAt: undefined,
      createdAt: now,
      updatedAt: now,
    });

    return blogId;
  },
});

export const setHeroImageUrl = mutation({
  args: {
    blogId: v.id("blogs"),
    heroImageUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);

    if (!blog) {
      throw new Error("Blog not found");
    }

    const history = blog.heroHistory ?? [];
    if (blog.heroImageUrl) {
      history.push(blog.heroImageUrl);
    }

    await ctx.db.patch(args.blogId, {
      heroImageUrl: args.heroImageUrl,
      heroHistory: history.slice(-5),
      updatedAt: Date.now(),
    });
  },
});

export const recordHeroRegeneration = mutation({
  args: {
    blogId: v.id("blogs"),
    type: v.union(v.literal("unsplash"), v.literal("ai")),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);

    if (!blog) {
      throw new Error("Blog not found");
    }

    const regen = blog.heroRegenerations ?? { unsplash: 0, ai: 0 };
    const history = blog.heroHistory ?? [];

    if (args.type === "unsplash") {
      if (regen.unsplash >= 3) {
        throw new Error("Unsplash regeneration limit reached");
      }
      regen.unsplash += 1;
    } else {
      if (regen.ai >= 1) {
        throw new Error("AI hero image already generated");
      }
      regen.ai += 1;
    }

    await ctx.db.patch(args.blogId, {
      heroRegenerations: regen,
      heroHistory: args.imageUrl && blog.heroImageUrl ? [...history, blog.heroImageUrl].slice(-5) : history,
      updatedAt: Date.now(),
    });
  },
});

export const deleteBlog = mutation({
  args: {
    blogId: v.id("blogs"),
    hard: v.optional(v.boolean()),
    heroImageUrl: v.optional(v.string()),
    inlineImageUrls: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);
    if (!blog) throw new Error("Blog not found");
    if (blog.status === "published") {
      throw new Error("Published blogs cannot be deleted");
    }

    if (args.hard) {
      await ctx.db.delete(args.blogId);
      // fire-and-forget cleanup best-effort
      try {
        if (args.heroImageUrl) {
          await ctx.runMutation(r2.component.lib.deleteObject, { key: args.heroImageUrl, ...r2.config });
        }
        if (args.inlineImageUrls) {
          for (const img of args.inlineImageUrls) {
            await ctx.runMutation(r2.component.lib.deleteObject, { key: img, ...r2.config });
          }
        }
      } catch {
        // ignore cleanup errors
      }
    } else {
      await ctx.db.patch(args.blogId, {
        status: "deleted",
        updatedAt: Date.now(),
      });
    }
  },
});

export const duplicateBlog = mutation({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);
    if (!blog) throw new Error("Blog not found");

    const now = Date.now();
    const copyTitle = `${blog.title} (Copy)`;
    const copySlug = `${blog.slug}-copy-${now}`;

    const newId = await ctx.db.insert("blogs", {
      userId: blog.userId,
      title: copyTitle,
      slug: copySlug,
      content: blog.content,
      frontmatter: {
        ...blog.frontmatter,
        title: copyTitle,
        date: new Date(now).toISOString(),
      },
      status: "draft",
      seoScore: blog.seoScore ?? 0,
      sources: blog.sources ?? [],
      heroImageUrl: blog.heroImageUrl,
      heroRegenerations: blog.heroRegenerations ?? { unsplash: 0, ai: 0 },
      heroHistory: blog.heroHistory ?? [],
      errorMessage: undefined,
      scheduledFor: undefined,
      publishedAt: undefined,
      createdAt: now,
      updatedAt: now,
    });

    return newId;
  },
});

export const updateGeneratedBlog = mutation({
  args: {
    blogId: v.id("blogs"),
    title: v.string(),
    content: v.string(),
    frontmatter: v.object({
      title: v.string(),
      description: v.string(),
      date: v.string(),
      tags: v.array(v.string()),
      image: v.string(),
      seoScore: v.number(),
    }),
    seoScore: v.number(),
    sources: v.array(
      v.object({
        url: v.string(),
        title: v.string(),
        snippet: v.string(),
      }),
    ),
    heroImageUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);

    if (!blog) {
      throw new Error("Blog not found");
    }

    await ctx.db.patch(args.blogId, {
      title: args.title,
      content: args.content,
      frontmatter: args.frontmatter,
      status: "draft",
      seoScore: args.seoScore,
      sources: args.sources,
      heroImageUrl: args.heroImageUrl,
      publishAttempts: 0,
      publishError: undefined,
      updatedAt: Date.now(),
    });
  },
});

export const markBlogFailed = mutation({
  args: {
    blogId: v.id("blogs"),
    errorMessage: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.blogId, {
      status: "failed",
      errorMessage: args.errorMessage,
      publishError: args.errorMessage,
      updatedAt: Date.now(),
    });
  },
});

export const updateContent = authMutation({
  args: {
    blogId: v.id("blogs"),
    title: v.string(),
    content: v.string(),
    frontmatter: v.object({
      title: v.string(),
      description: v.string(),
      date: v.string(),
      tags: v.array(v.string()),
      image: v.string(),
      seoScore: v.number(),
    }),
    seoScore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }

    const blog = await ctx.db.get(args.blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }

    await ctx.db.patch(args.blogId, {
      title: args.title,
      content: args.content,
      frontmatter: args.frontmatter,
      seoScore: args.seoScore ?? args.frontmatter.seoScore ?? 0,
      updatedAt: Date.now(),
    });
  },
});

export const updateScheduledFor = authMutation({
  args: {
    blogId: v.id("blogs"),
    scheduledFor: v.union(v.number(), v.null()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }
    const blog = await ctx.db.get(args.blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }
    const userId = (user as any).userId || user._id.toString();
    if (blog.userId !== userId) {
      throw new Error("Not authorized to update this blog");
    }

    const status = args.scheduledFor ? "scheduled" : "draft";
    await ctx.db.patch(args.blogId, {
      scheduledFor: args.scheduledFor ?? undefined,
      status,
      publishAttempts: status === "scheduled" ? 0 : blog.publishAttempts ?? 0,
      publishError: undefined,
      updatedAt: Date.now(),
    });
    return { status, scheduledFor: args.scheduledFor };
  },
});

export const recordPublishAttempt = mutation({
  args: {
    blogId: v.id("blogs"),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);
    if (!blog) throw new Error("Blog not found");
    const attempts = (blog.publishAttempts ?? 0) + 1;
    await ctx.db.patch(args.blogId, {
      publishAttempts: attempts,
      publishError: args.errorMessage ?? blog.publishError,
      updatedAt: Date.now(),
    });
    return { attempts };
  },
});

export const markPublished = mutation({
  args: {
    blogId: v.id("blogs"),
    commitSha: v.optional(v.string()),
    githubPath: v.optional(v.string()),
    slug: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }
    await ctx.db.patch(args.blogId, {
      status: "published",
      publishedAt: Date.now(),
      errorMessage: undefined,
      publishAttempts: 0,
      publishError: undefined,
      githubCommitSha: args.commitSha ?? blog.githubCommitSha,
      githubPath: args.githubPath ?? blog.githubPath,
      slug: args.slug ?? blog.slug,
      liveUrl: args.liveUrl ?? blog.liveUrl,
      updatedAt: Date.now(),
    });
  },
});

export const markFailed = mutation({
  args: {
    blogId: v.id("blogs"),
    errorMessage: v.string(),
    failurePhase: v.optional(
      v.union(
        v.literal("commit"),
        v.literal("build"),
        v.literal("deploy"),
      ),
    ),
    retryCount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }
    await ctx.db.patch(args.blogId, {
      status: "failed",
      errorMessage: args.errorMessage,
      publishError: args.errorMessage,
      deploymentError: args.errorMessage,
      failurePhase: args.failurePhase ?? blog.failurePhase,
      publishAttempts: args.retryCount ?? blog.publishAttempts,
      updatedAt: Date.now(),
    });
  },
});

export const cancelPublish = authMutation({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }
    const blog = await ctx.db.get(args.blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }
    const userId = (user as any).userId || user._id.toString();
    if (blog.userId !== userId) {
      throw new Error("Not authorized to cancel this publish");
    }

    await ctx.db.patch(args.blogId, {
      status: "failed",
      publishError: "Publishing cancelled by user",
      updatedAt: Date.now(),
    });

    const progress = await ctx.db
      .query("generationProgress")
      .withIndex("by_blogId", (q) => q.eq("blogId", args.blogId))
      .first();

    const now = Date.now();
    const logs = progress?.logs ?? [];
    const updatedLogs = [{ message: "Publishing cancelled by user", timestamp: now }, ...logs].slice(0, 50);

    if (progress) {
      await ctx.db.patch(progress._id, {
        phase: "failed",
        percentage: 100,
        statusText: "Publishing cancelled",
        errorMessage: "Publishing cancelled by user",
        logs: updatedLogs,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("generationProgress", {
        blogId: args.blogId,
        userId,
        phase: "failed",
        percentage: 100,
        statusText: "Publishing cancelled",
        errorMessage: "Publishing cancelled by user",
        logs: updatedLogs,
        createdAt: now,
        updatedAt: now,
      });
    }

    return { status: "failed" as const };
  },
});

export const archiveBlog = authMutation({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error("Not authenticated");
    }
    const blog = await ctx.db.get(args.blogId);
    if (!blog) {
      throw new Error("Blog not found");
    }
    const userId = (user as any).userId || user._id.toString();
    if (blog.userId !== userId) {
      throw new Error("Not authorized to archive this blog");
    }

    await ctx.db.patch(args.blogId, {
      status: "deleted",
      updatedAt: Date.now(),
    });

    return { status: "deleted" as const };
  },
});

export const recordFailure = mutation({
  args: {
    blogId: v.id("blogs"),
    userId: v.string(),
    phase: v.union(v.literal("commit"), v.literal("build"), v.literal("deploy")),
    message: v.string(),
    retryable: v.optional(v.boolean()),
    attempts: v.optional(v.number()),
    statusCode: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("deploymentFailures", {
      blogId: args.blogId,
      userId: args.userId,
      phase: args.phase,
      message: args.message,
      retryable: args.retryable,
      attempts: args.attempts,
      statusCode: args.statusCode,
      timestamp: Date.now(),
    });
  },
});
