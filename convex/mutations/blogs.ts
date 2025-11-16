import { v } from "convex/values";

import { mutation } from "../_generated/server";
import { authMutation, authComponent } from "../auth";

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

    await ctx.db.patch(args.blogId, {
      heroImageUrl: args.heroImageUrl,
      updatedAt: Date.now(),
    });
  },
});

export const recordHeroRegeneration = mutation({
  args: {
    blogId: v.id("blogs"),
    type: v.union(v.literal("unsplash"), v.literal("ai")),
  },
  handler: async (ctx, args) => {
    const blog = await ctx.db.get(args.blogId);

    if (!blog) {
      throw new Error("Blog not found");
    }

    const regen = blog.heroRegenerations ?? { unsplash: 0, ai: 0 };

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
      updatedAt: Date.now(),
    });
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
      updatedAt: Date.now(),
    });
  },
});
