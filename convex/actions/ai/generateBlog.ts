"use node";

import { v } from "convex/values";

import { internal, api } from "../../_generated/api";
import { action } from "../../_generated/server";
import { inferCategory } from "../../lib/fallbackImages";

export const generateBlog = action({
  args: {
    blogId: v.id("blogs"),
    topic: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args): Promise<void> => {
    try {
      const blog = await ctx.db.get(args.blogId);

      if (!blog) {
        throw new Error("Blog not found");
      }

      const category = inferCategory(args.topic, blog.title);

      const sources =
        category === "tech" || category === "ai"
          ? await ctx.runAction(
              internal.actions.ai.researchSources
                .researchTechnicalSources,
              {
                topic: args.topic,
                limit: 5,
              },
            )
          : await ctx.runAction(
              internal.actions.ai.researchSources.researchSources,
              {
                topic: args.topic,
                limit: 5,
              },
            );

      const {
        title,
        content,
        description,
        tags,
      } = await ctx.runAction(
        api.actions.ai.generateContent.generateContent,
        {
          topic: args.topic,
          sources,
        },
      );

      const heroImageUrl = await ctx.runAction(
        api.actions.ai.generateHeroImage.generateHeroImage,
        {
          topic: args.topic,
          title,
          userId: args.userId,
          blogId: args.blogId,
        },
      );

      const seoScore = await ctx.runAction(
        api.actions.ai.calculateSeoScore.calculateSeoScore,
        {
          content,
          title,
          description,
          tags,
        },
      );

      const simplifiedSources =
        (sources as Array<{
          url: string;
          title: string;
          snippet?: string;
          markdown?: string;
        }>).map((source) => ({
          url: source.url,
          title: source.title,
          snippet:
            source.snippet ??
            (source.markdown
              ? source.markdown.substring(0, 200)
              : ""),
        }));

      const now = Date.now();

      await ctx.db.patch(args.blogId, {
        title,
        slug: blog.slug,
        content,
        frontmatter: {
          title,
          description,
          date: new Date(now).toISOString(),
          tags,
          image: heroImageUrl,
          seoScore,
        },
        status: "draft",
        seoScore,
        sources: simplifiedSources,
        heroImageUrl,
        updatedAt: now,
      });
    } catch (error: any) {
      console.error("Blog generation failed:", {
        blogId: args.blogId,
        topic: args.topic,
        error: error?.message,
        stack: error?.stack,
      });

      await ctx.db.patch(args.blogId, {
        status: "failed",
        errorMessage:
          error instanceof Error ? error.message : String(error),
        updatedAt: Date.now(),
      });

      throw error;
    }
  },
});
