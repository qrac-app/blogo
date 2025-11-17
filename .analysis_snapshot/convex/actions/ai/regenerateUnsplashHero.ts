 "use node";

import { v } from "convex/values";

import { action } from "../../_generated/server";
import { internal, api } from "../../_generated/api";

const internalApi = internal as any;
const publicApi = api as any;

export const regenerateUnsplashHero = action({
  args: {
    blogId: v.id("blogs"),
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    const blog = await ctx.runQuery(internalApi.queries.blogs.getBlog, {
      blogId: args.blogId,
    });

    if (!blog) {
      throw new Error("Blog not found");
    }

    await ctx.runMutation(internalApi.mutations.blogs.recordHeroRegeneration, {
      blogId: args.blogId,
      type: "unsplash",
    });

    return await ctx.runAction(publicApi.actions.ai.generateHeroImage.generateHeroImage, {
      topic: blog.title,
      title: blog.title,
      blogId: args.blogId,
    });
  },
});
