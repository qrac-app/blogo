"use node";

import { v } from "convex/values";
import { action } from "../../_generated/server";
import { api } from "../../_generated/api";
import { getFallbackImageUrl, inferCategory } from "../../lib/fallbackImages";
import { fetchUnsplashImage } from "../../lib/unsplash";

export const generateHeroImage = action({
  args: {
    topic: v.string(),
    title: v.string(),
    blogId: v.id("blogs"),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    const { topic, title, blogId } = args;
    const query = `${title} ${topic}`;
    const unsplash = await fetchUnsplashImage(query);
    const heroImageUrl =
      unsplash ?? getFallbackImageUrl(inferCategory(topic, title));

    await ctx.runMutation(api.mutations.blogs.setHeroImageUrl, {
      blogId,
      heroImageUrl,
    });

    return heroImageUrl;
  },
});
